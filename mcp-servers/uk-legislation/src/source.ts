import { XMLParser, XMLValidator } from "fast-xml-parser";
import { cleanText, extractText } from "./legislation-utils.js";

export const origin = "https://www.legislation.gov.uk";
export const provisionKinds = ["section", "regulation", "article", "rule"] as const;
export type ProvisionKind = typeof provisionKinds[number];

export function titleFeed(title: string, type?: string, year?: number): string {
  const path = [type ?? "all", year, "data.feed"].filter(Boolean).join("/");
  return `${origin}/${path}?title=${encodeURIComponent(title)}`;
}

export function legislationUrl(type: string, year: number, number: number,
                               section?: string, kind: ProvisionKind = "section"): string {
  return `${origin}/${type}/${year}/${number}${section ? "/" + kind + "/" + section : ""}/data.xml`;
}

const options = { ignoreAttributes: false, removeNSPrefix: true, parseTagValue: false };
const parser = new XMLParser(options);
const ordered = new XMLParser({ ...options, preserveOrder: true, trimValues: false, ignoreAttributes: true });

export function readSource(xml: string, url: string) {
  const root = url.includes("/data.feed") ? "feed" : "Legislation";
  if (XMLValidator.validate(xml) !== true) throw Error("Incomplete or invalid XML from " + url);
  const parsed = parser.parse(xml);
  if (!Object.hasOwn(parsed, root) || !parsed[root] || typeof parsed[root] !== "object") {
    throw Error("Expected " + root + " XML. Check the official source at " + url);
  }
  if (root === "Legislation") {
    const identifier = sourceId(parsed);
    const requested = new URL(url).pathname.replace(/\/data\.xml$/, "");
    if (identifier && ![requested, requested+"/made", requested+"/enacted"].includes(new URL(identifier).pathname)) {
      throw Error("Received a different provision or version. Check " + url);
    }
  }
  return parsed;
}

function sourceId(parsed: any): string {
  const id = extractText(parsed.Legislation?.Metadata?.identifier);
  return /^https?:\/\/www\.legislation\.gov\.uk\//.test(id) ? id.replace(/^http:/, "https:") : "";
}

export function sourceLines(parsed: any, url: string): string[] {
  const id = sourceId(parsed);
  const lines = ["Source: " + (id || url)];
  if (/\/(made|enacted)$/.test(id)) {
    lines.push("Original text only. Check later changes, commencement and the applicable version.");
  }
  return lines;
}

// Preserve the order of mixed content. Grouping repeated XML tags can otherwise
// move a condition or exception away from the words it qualifies.
export function bodyText(xml: string): string {
  const body = xml.match(/<(?:\w+:)?Body\b[^>]*>[\s\S]*?<\/(?:\w+:)?Body>/)?.[0];
  if (!body) throw Error("No body text available. Inspect the original document.");
  function render(nodes: Record<string, unknown>[]): string {
    let text = "";
    for (const node of nodes) {
      for (const [key, value] of Object.entries(node)) {
        if (key === "#text") text += String(value);
        else if (Array.isArray(value)) {
          const chunk = render(value);
          text += /^(Text|Pnumber|Number|Title|Para|P\d+|P\d+para|ListItem|Row|Cell)$/.test(key)
            ? " " + chunk + " " : chunk;
        }
      }
    }
    return text;
  }
  const result = cleanText(render(ordered.parse(body)));
  if (!result) throw Error("No extractable body text. Check the original document.");
  return result;
}

export function nextPage(feed: any): string {
  const links = [feed.link ?? []].flat();
  const href = links.find(link => link?.["@_rel"] === "next")?.["@_href"];
  return typeof href === "string" && /^https?:\/\/www\.legislation\.gov\.uk\//.test(href)
    ? href.replace(/^http:/, "https:") : "";
}
