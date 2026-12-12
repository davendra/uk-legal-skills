#!/usr/bin/env node

/**
 * UK Legislation MCP Server
 *
 * Provides real-time access to UK statute data from legislation.gov.uk
 * using the Open Government Licence v3.0 (no API key required).
 *
 * Tools:
 *   1. lookup_statute    - Full Act/SI metadata and text
 *   2. lookup_section    - Specific section of an Act
 *   3. search_legislation - Search by title keywords
 *   4. check_amendments  - Amendments affecting a statute
 *   5. get_extent        - Territorial extent of a statute
 *   6. check_in_force    - Whether a provision is in force
 */

import { provisionStatus } from "./legislation-utils.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  bodyText, legislationUrl, nextPage, origin as BASE_URL, provisionKinds,
  readSource, sourceLines, titleFeed, type ProvisionKind,
} from "./source.js";
import { z } from "zod";
import {
  cleanText,
  extractText,
  findNodes,
  parseSearchResults,
  truncate,
} from "./legislation-utils.js";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_MAX_ENTRIES = 500;
const FETCH_TIMEOUT_MS = 30_000;
const LEGISLATION_TYPES = [
  "ukpga",
  "uksi",
  "asp",
  "asc",
  "anaw",
  "mwa",
  "nia",
  "nisi",
  "nisr",
  "ssi",
  "wsi",
  "ukla",
  "ukcm",
  "ukci",
  "uksro",
] as const;

type LegislationType = (typeof LEGISLATION_TYPES)[number];

// ---------------------------------------------------------------------------
// In-memory cache
// ---------------------------------------------------------------------------

interface CacheEntry {
  data: string;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();

function getCached(key: string): string | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key: string, data: string): void {
  // Evict oldest entries if cache is full
  if (cache.size >= CACHE_MAX_ENTRIES) {
    let oldestKey = "";
    let oldestTime = Infinity;
    for (const [k, v] of cache) {
      if (v.timestamp < oldestTime) {
        oldestTime = v.timestamp;
        oldestKey = k;
      }
    }
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { data, timestamp: Date.now() });
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

function log(msg: string): void {
  process.stderr.write(`[uk-legislation] ${msg}\n`);
}

async function fetchXml(url: string) {
  const cached = getCached(url);
  if (cached) {
    log(`Cache hit: ${url}`);
    return {xml: cached, parsed: readSource(cached, url)};
  }

  log(`Fetching: ${url}`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        Accept: "application/xml, text/xml, application/atom+xml, */*",
        "User-Agent": "uk-legal-skills-mcp/1.0",
      },
      redirect: "follow",
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeout);
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Request timed out after ${FETCH_TIMEOUT_MS / 1000}s: ${url}`);
    }
    throw err;
  }
  clearTimeout(timeout);

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`Not found: ${url}`);
    }
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }

  const text = await res.text();
  const parsed = readSource(text, url);
  setCache(url, text);
  return {xml:text, parsed};
}

// ---------------------------------------------------------------------------
// Text extraction helpers
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Tool implementations
// ---------------------------------------------------------------------------

async function lookupStatute(
  type: LegislationType,
  year: number,
  number: number,
): Promise<string> {
  const url = `${BASE_URL}/${type}/${year}/${number}/data.xml`;
  const {xml, parsed} = await fetchXml(url);

  // Extract metadata
  const metadata = parsed?.Legislation?.Metadata ?? parsed?.Legislation?.ukm?.Metadata ?? {};
  const title = extractText(metadata.title ?? metadata.Title) || "Unknown instrument";
  const description = extractText(metadata.Subject ?? metadata.subject);
  const made = metadata.SecondaryMetadata?.Made?.["@_Date"];
  const enacted = metadata.PrimaryMetadata?.EnactmentDate?.["@_Date"];

  // Extent
  const extentNodes = findNodes(parsed, "PrimaryPrelims") as Record<string, unknown>[];
  let extent = "";
  for (const node of extentNodes) {
    if (node && typeof node === "object" && "@_RestrictExtent" in node) {
      extent = String(node["@_RestrictExtent"]);
      break;
    }
  }
  if (!extent) {
    // Try top-level Legislation node
    const legNode = parsed?.Legislation;
    if (legNode && typeof legNode === "object" && "@_RestrictExtent" in legNode) {
      extent = String(legNode["@_RestrictExtent"]);
    }
  }

  // Body text
  const leg = parsed.Legislation;
  const body = leg.Body ?? leg.Primary?.Body ?? leg.Secondary?.Body;
  const fullText = bodyText(xml);

  // Count provisions (Parts/Sections)
  const parts = findNodes(body, "Part").flat();
  const sections = findNodes(body, "Pblock").flat();
  const pNumbers = findNodes(body, "P1").flat();

  const lines: string[] = [
    `# ${cleanText(title)}`,
    "",
    `- **Type:** ${type}`,
    `- **Year:** ${year}`,
    `- **Number:** ${number}`,
    made ? `- **Made:** ${made}` : `- **Enacted:** ${enacted || "N/A"}`,
    ...sourceLines(parsed, url),
    `- **Extent:** ${extent || "N/A"}`,
    `- **Parts:** ${parts.length}`,
    `- **Sections/Blocks:** ${sections.length}`,
    `- **Provisions (P1):** ${pNumbers.length}`,
  ];

  if (description) {
    lines.push(`- **Subject:** ${cleanText(description)}`);
  }

  lines.push("", "## Text", "", truncate(fullText));

  return lines.join("\n");
}

async function lookupSection(
  type: LegislationType,
  year: number,
  number: number,
  section: string,
  kind: ProvisionKind,
): Promise<string> {
  const url = legislationUrl(type, year, number, section, kind);
  const {xml, parsed} = await fetchXml(url);
  const leg = parsed.Legislation;
  const body = leg.Body ?? leg.Primary?.Body ?? leg.Secondary?.Body;
  const group = findNodes(body, "P1group").flat()[0] as Record<string, unknown> | undefined;
  const sectionTitle = cleanText(extractText(group?.Title)) || `${kind} ${section}`;
  const fullText = bodyText(xml);

  // Amendment notes (CommentaryRef or Annotations)
  const commentaryRefs = findNodes(parsed, "CommentaryRef");
  const commentaries = findNodes(parsed, "Commentary").flat();

  const amendmentNotes: string[] = [];
  for (const c of commentaries) {
    if (c && typeof c === "object") {
      const rec = c as Record<string, unknown>;
      const id = rec["@_id"] ?? "";
      const type_ = rec["@_Type"] ?? "";
      const text = cleanText(extractText(c));
      if (text) {
        amendmentNotes.push(`[${id}] (${type_}) ${text}`);
      }
    }
  }

  const lines: string[] = [
    `# ${sectionTitle}`,
    `*${type} ${year}/${number}, ${kind} ${section}*`,
    ...sourceLines(parsed, url),
    "",
    "## Text",
    "",
    truncate(fullText),
  ];

  if (amendmentNotes.length > 0) {
    lines.push("", "## Amendment Notes", "");
    for (const note of amendmentNotes) {
      lines.push(`- ${note}`);
    }
  }

  if (commentaryRefs.length > 0) {
    lines.push("", `*${commentaryRefs.length} commentary reference(s) in this section.*`);
  }

  return lines.join("\n");
}

async function searchLegislation(
  title: string,
  type?: LegislationType,
  year?: number,
): Promise<string> {
  const url = titleFeed(title, type, year);
  const {parsed} = await fetchXml(url);
  const entries = parseSearchResults(parsed);
  const entryList = entries.filter(entry =>
    (!type || entry.type === type) && (!year || entry.year === year));
  const next = nextPage(parsed.feed);
  const results = [`# Search Results for "${title}"`, "", "Source: " + url,
    `Matching entries on this page: ${entryList.length}.`, ""];
  if (next) results.push("Further results: " + next, "");
  if (entryList.length !== entries.length) {
    results.push("Some entries could not be matched to the requested filters and were excluded.", "");
  }
  for (const entry of entryList.slice(0, 20)) {
    const parts: string[] = [`### ${entry.title}`];
    if (entry.type) {
      parts.push(`- **Type:** ${entry.type}`);
      parts.push(`- **Year:** ${entry.year}`);
      parts.push(`- **Number:** ${entry.number}`);
    }
    if (entry.updated) parts.push(`- **Updated:** ${entry.updated}`);
    if (entry.uri) parts.push(`- **URI:** ${entry.uri}`);
    parts.push("");

    results.push(parts.join("\n"));
  }

  if (entryList.length > 20) {
    results.push(`\n*...and ${entryList.length - 20} more results.*`);
  }

  return results.join("\n");
}

async function checkAmendments(
  type: LegislationType,
  year: number,
  number: number,
): Promise<string> {
  const url = `${BASE_URL}/changes/affected/${type}/${year}/${number}/data.feed`;
  const {parsed} = await fetchXml(url);
  const next = nextPage(parsed.feed);
  const entries = parsed?.feed?.entry ?? [];
  const entryList = Array.isArray(entries) ? entries : entries ? [entries] : [];

  const lines: string[] = [
    `# Amendments Affecting ${type.toUpperCase()} ${year}/${number}`,
    "Source: " + url,
    `This feed page contains ${entryList.length} entries. Verify each effect against the instrument and commencement provisions.`,
    "",
  ];
  if (!entryList.length) lines.push("No entries returned. Amendment history remains unverified.");
  if (next) lines.push("Incomplete history. Next page: " + next, "");
  for (const entry of entryList.slice(0, 30)) {
    const title = cleanText(extractText(entry?.title ?? ""));
    const updated = extractText(entry?.updated ?? "");
    const content = cleanText(extractText(entry?.content ?? ""));

    // Extract affected provision and affecting legislation from UKLA-specific elements
    const affectingTitle = extractText(
      findNodes(entry, "AffectingTitle")?.[0] ??
        findNodes(entry, "affectingTitle")?.[0] ??
        "",
    );
    const affectedProvision = extractText(
      findNodes(entry, "AffectedProvisions")?.[0] ??
        findNodes(entry, "affectedProvisions")?.[0] ??
        "",
    );
    const effect = entry.content?.Effect;
    const effectType = extractText(
      findNodes(entry, "TypeOfEffect")?.[0] ??
        findNodes(entry, "typeOfEffect")?.[0] ??
        "",
    );

    lines.push(`### ${title || "Amendment"}`);
    if (affectingTitle) lines.push(`- **Amending instrument:** ${affectingTitle}`);
    const provision = effect?.["@_AffectedProvisions"] || affectedProvision;
    if (provision) lines.push(`- **Affected provision:** ${provision}`);
    if (effect?.["@_AffectingURI"]) lines.push("- **Source instrument:** " + effect["@_AffectingURI"]);
    if (effect?.["@_Applied"]) lines.push("- **Applied to the text:** " + effect["@_Applied"]);
    if (effectType || effect?.["@_Type"]) lines.push("- **Effect type:** " + (effectType || effect["@_Type"]));
    if (updated) lines.push(`- **Feed updated:** ${updated}`);
    if (content && content !== title) lines.push(`- **Details:** ${truncate(content, 300)}`);
    lines.push("");
  }

  if (entryList.length > 30) {
    lines.push(`*...and ${entryList.length - 30} more amendments.*`);
  }

  return lines.join("\n");
}

async function getExtent(
  type: LegislationType,
  year: number,
  number: number,
): Promise<string> {
  const url = `${BASE_URL}/${type}/${year}/${number}/data.xml`;
  const {xml, parsed} = await fetchXml(url);

  const extentMap: Record<string, string[]> = {};

  // Check top-level extent
  const legNode = parsed?.Legislation;
  if (legNode && typeof legNode === "object" && "@_RestrictExtent" in legNode) {
    extentMap["Whole Act"] = [String(legNode["@_RestrictExtent"])];
  }

  // Walk the tree for RestrictExtent attributes on provisions
  function collectExtents(node: unknown, path: string): void {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((item, i) => collectExtents(item, `${path}[${i}]`));
      return;
    }
    const rec = node as Record<string, unknown>;
    const extent = rec["@_RestrictExtent"];
    const id = rec["@_id"] ?? rec["@_IdURI"] ?? "";
    const title = rec["Title"] ? cleanText(extractText(rec["Title"])) : "";

    if (extent) {
      const label = title || String(id) || path;
      if (!extentMap[label]) extentMap[label] = [];
      const extStr = String(extent);
      if (!extentMap[label].includes(extStr)) {
        extentMap[label].push(extStr);
      }
    }

    for (const [key, value] of Object.entries(rec)) {
      if (key.startsWith("@_")) continue;
      if (typeof value === "object" && value !== null) {
        collectExtents(value, `${path}.${key}`);
      }
    }
  }

  collectExtents(parsed, "root");

  // Decode extent abbreviations
  const extentLabels: Record<string, string> = {
    "E+W+S+N.I.": "England, Wales, Scotland, Northern Ireland (UK-wide)",
    "E+W+S": "England, Wales, Scotland (Great Britain)",
    "E+W": "England and Wales",
    E: "England only",
    W: "Wales only",
    S: "Scotland only",
    "N.I.": "Northern Ireland only",
    "E+W+N.I.": "England, Wales, Northern Ireland",
    "E+S": "England and Scotland",
    "W+S": "Wales and Scotland",
  };

  const lines: string[] = [
    `# Territorial Extent: ${type.toUpperCase()} ${year}/${number}`,
    ...sourceLines(parsed, url),
    "",
  ];

  if (Object.keys(extentMap).length === 0) {
    lines.push(
      "No explicit territorial extent markers found in the legislation XML.",
      "",
      "Extent remains unknown. Check each relevant extent and application provision.",
    );
  } else {
    // Show whole-act extent first
    if (extentMap["Whole Act"]) {
      const codes = extentMap["Whole Act"];
      lines.push("## Overall Extent", "");
      for (const code of codes) {
        lines.push(`- **${code}** - ${extentLabels[code] ?? "See legislation for details"}`);
      }
      lines.push("");
      delete extentMap["Whole Act"];
    }

    // Show per-provision extents (summarised)
    const uniqueExtents = new Map<string, string[]>();
    for (const [label, codes] of Object.entries(extentMap)) {
      const key = codes.sort().join(", ");
      if (!uniqueExtents.has(key)) uniqueExtents.set(key, []);
      uniqueExtents.get(key)!.push(label);
    }

    if (uniqueExtents.size > 0) {
      lines.push("## Provision-level Extents", "");
      for (const [extent, labels] of uniqueExtents) {
        const decoded = extentLabels[extent] ?? extent;
        lines.push(`### ${extent} (${decoded})`);
        const displayLabels = labels.slice(0, 15);
        for (const label of displayLabels) {
          lines.push(`- ${label}`);
        }
        if (labels.length > 15) {
          lines.push(`- *...and ${labels.length - 15} more provisions*`);
        }
        lines.push("");
      }
    }
  }

  // Extent legend
  lines.push(
    "## Extent Code Reference",
    "",
    "| Code | Jurisdiction |",
    "|------|-------------|",
  );
  for (const [code, label] of Object.entries(extentLabels)) {
    lines.push(`| ${code} | ${label} |`);
  }

  return lines.join("\n");
}

async function checkInForce(
  type: LegislationType,
  year: number,
  number: number,
  section: string | undefined,
  kind: ProvisionKind,
): Promise<string> {
  const url = legislationUrl(type, year, number, section, kind);
  const {parsed} = await fetchXml(url);

  const statusInfo: {
    status: string;
    startDate: string;
    endDate: string;
    provisions: string[];
  }[] = [];

  function collectStatus(node: unknown, label: string): void {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach((item, i) => collectStatus(item, `${label}[${i}]`));
      return;
    }
    const rec = node as Record<string, unknown>;
    const startDate = rec["@_RestrictStartDate"];
    const endDate = rec["@_RestrictEndDate"];
    const status = rec["@_Status"];
    const match = rec["@_Match"];
    const id = rec["@_id"] ?? rec["@_IdURI"] ?? "";
    const title = rec["Title"] ? cleanText(extractText(rec["Title"])) : "";

    if (startDate || endDate || status || match) {
      const provLabel = title || String(id) || label;
      statusInfo.push({
        status: String(status ?? ""),
        startDate: String(startDate ?? ""),
        endDate: String(endDate ?? ""),
        provisions: [provLabel],
      });
    }

    for (const [key, value] of Object.entries(rec)) {
      if (key.startsWith("@_")) continue;
      if (typeof value === "object" && value !== null) {
        collectStatus(value, `${label}.${key}`);
      }
    }
  }

  collectStatus(parsed, "root");

  // Check commencement orders in metadata
  const commencementOrders = findNodes(parsed, "CommencementOrder");
  const ukCommencements = findNodes(parsed, "UnappliedEffect");

  const lines: string[] = [
    `# In-Force Status: ${type.toUpperCase()} ${year}/${number}${section ? ` ${kind} ${section}` : ""}`,
    "",
  ];

  lines.push(...sourceLines(parsed, url), "These are XML indicators. Confirm extent, commencement orders and transitional rules separately.", "");
  if (ukCommencements.length) lines.push("Unapplied effects are recorded. Check outstanding changes before relying on this version.", "");
  if (statusInfo.length === 0) {
    lines.push(
      "No explicit commencement or status attributes found in the XML.",
      "",
      "Status unknown. A version date alone does not establish commencement.",
      "",
      "**Recommendation:** Check the commencement section of the Act itself,",
      "or search for related Commencement Orders (Statutory Instruments).",
    );
  } else {
    // Summarise status
    const inForce: string[] = [];
    const notInForce: string[] = [];
    const prospective: string[] = [];
    const repealed: string[] = [];

    const unknown: string[] = [];
    const today = new Date().toISOString().slice(0, 10);
    for (const info of statusInfo) {
      const label = `${info.provisions[0]}${info.startDate ? ` (from ${info.startDate})` : ""}${info.endDate ? ` (until ${info.endDate})` : ""}`;

      switch (provisionStatus(info.status, info.startDate, info.endDate, today)) {
        case "current": inForce.push(label); break;
        case "repealed": repealed.push(label); break;
        case "prospective": prospective.push(label); break;
        case "future": notInForce.push(label); break;
        case "unknown": unknown.push(label); break;
      }
    }

    if (unknown.length) {
      lines.push("## Unknown — verify commencement and version dates", "");
      for (const item of unknown.slice(0, 20)) lines.push(`- ${item}`);
      if (unknown.length > 20) lines.push(`- ...and ${unknown.length - 20} more`);
      lines.push("");
    }

    if (inForce.length > 0) {
      lines.push("## In Force", "");
      for (const item of inForce.slice(0, 20)) {
        lines.push(`- ${item}`);
      }
      if (inForce.length > 20) lines.push(`- *...and ${inForce.length - 20} more*`);
      lines.push("");
    }

    if (notInForce.length > 0) {
      lines.push("## Future version start — check earlier versions", "");
      for (const item of notInForce.slice(0, 20)) {
        lines.push(`- ${item}`);
      }
      if (notInForce.length > 20) lines.push(`- *...and ${notInForce.length - 20} more*`);
      lines.push("");
    }

    if (prospective.length > 0) {
      lines.push("## Prospective", "");
      for (const item of prospective.slice(0, 20)) {
        lines.push(`- ${item}`);
      }
      lines.push("");
    }

    if (repealed.length > 0) {
      lines.push("## Repealed", "");
      for (const item of repealed.slice(0, 20)) {
        lines.push(`- ${item}`);
      }
      lines.push("");
    }
  }

  if (commencementOrders.length > 0) {
    lines.push("## Commencement Orders Referenced", "");
    for (const order of commencementOrders.slice(0, 10)) {
      lines.push(`- ${cleanText(extractText(order))}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// MCP Server setup
// ---------------------------------------------------------------------------

const server = new McpServer({
  name: "uk-legislation",
  version: "1.0.0",
});

// Tool 1: lookup_statute
server.tool(
  "lookup_statute",
  "Get metadata and full text of a specific UK Act or Statutory Instrument from legislation.gov.uk",
  {
    type: z
      .enum(LEGISLATION_TYPES)
      .describe(
        "Legislation type: ukpga (Public General Acts), uksi (Statutory Instruments), asp (Scottish Acts), nia (NI Acts), etc.",
      ),
    year: z.number().int().min(1200).max(2100).describe("Year of the legislation"),
    number: z.number().int().min(1).describe("Number of the legislation within that year"),
  },
  async ({ type, year, number }) => {
    try {
      const result = await lookupStatute(type, year, number);
      return { content: [{ type: "text" as const, text: result }] };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
    }
  },
);

// Tool 2: lookup_section
server.tool(
  "lookup_section",
  "Get an Act section or an instrument regulation, article or rule, with its source and amendment notes",
  {
    type: z.enum(LEGISLATION_TYPES).describe("Legislation type (e.g. ukpga, uksi)"),
    year: z.number().int().min(1200).max(2100).describe("Year of the legislation"),
    number: z.number().int().min(1).describe("Number of the legislation"),
    section: z.string().regex(/^[A-Za-z]*[0-9]+[A-Za-z]*$/).describe("Provision identifier, for example 10A"),
    kind: z.enum(provisionKinds).default("section").describe("Choose regulation, article or rule for an instrument"),
  },
  async ({ type, year, number, section, kind }) => {
    try {
      const result = await lookupSection(type, year, number, section, kind);
      return { content: [{ type: "text" as const, text: result }] };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
    }
  },
);

// Tool 3: search_legislation
server.tool(
  "search_legislation",
  "Search UK legislation by title keywords, optionally filtered by type and year",
  {
    title: z.string().trim().min(1).describe("Search keywords for the legislation title"),
    type: z
      .enum(LEGISLATION_TYPES)
      .optional()
      .describe("Optional: filter by legislation type"),
    year: z.number().int().min(1200).max(2100).optional().describe("Optional: filter by year"),
  },
  async ({ title, type, year }) => {
    try {
      const result = await searchLegislation(title, type, year);
      return { content: [{ type: "text" as const, text: result }] };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
    }
  },
);

// Tool 4: check_amendments
server.tool(
  "check_amendments",
  "Get amendments affecting a specific UK statute from the changes feed",
  {
    type: z.enum(LEGISLATION_TYPES).describe("Legislation type"),
    year: z.number().int().min(1200).max(2100).describe("Year"),
    number: z.number().int().min(1).describe("Number"),
  },
  async ({ type, year, number }) => {
    try {
      const result = await checkAmendments(type, year, number);
      return { content: [{ type: "text" as const, text: result }] };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
    }
  },
);

// Tool 5: get_extent
server.tool(
  "get_extent",
  "Check the territorial extent of UK legislation (which jurisdictions it applies to: E+W, S, NI)",
  {
    type: z.enum(LEGISLATION_TYPES).describe("Legislation type"),
    year: z.number().int().min(1200).max(2100).describe("Year"),
    number: z.number().int().min(1).describe("Number"),
  },
  async ({ type, year, number }) => {
    try {
      const result = await getExtent(type, year, number);
      return { content: [{ type: "text" as const, text: result }] };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
    }
  },
);

// Tool 6: check_in_force
server.tool(
  "check_in_force",
  "Check if a UK statute or specific provision is currently in force, with commencement dates",
  {
    type: z.enum(LEGISLATION_TYPES).describe("Legislation type"),
    year: z.number().int().min(1200).max(2100).describe("Year"),
    number: z.number().int().min(1).describe("Number"),
    section: z.string().regex(/^[A-Za-z]*[0-9]+[A-Za-z]*$/).optional().describe("Provision identifier"),
    kind: z.enum(provisionKinds).default("section").describe("Choose the same kind as lookup_section"),
  },
  async ({ type, year, number, section, kind }) => {
    try {
      const result = await checkInForce(type, year, number, section, kind);
      return { content: [{ type: "text" as const, text: result }] };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: `Error: ${msg}` }], isError: true };
    }
  },
);

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  log("Starting UK Legislation MCP server...");
  await server.connect(transport);
  log("Server connected and ready.");
}

main().catch((err) => {
  log(`Fatal error: ${err}`);
  process.exit(1);
});
