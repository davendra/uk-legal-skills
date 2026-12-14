import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const registry = JSON.parse(fs.readFileSync(path.join(root, "registry/skill-registry.json"), "utf8"));
const skillCount = registry.length;
const failures = [];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory() && !["node_modules", ".vitepress"].includes(entry.name)) out.push(...walk(rel));
    else if (entry.name.endsWith(".md")) out.push(rel);
  }
  return out;
}

function fail(message) {
  failures.push(message);
}

const docs = ["README.md", "samples/README.md", ...walk("doc-site")];
const sampleCount = ["good", "mixed", "bad"].reduce((total, tier) =>
  total + fs.readdirSync(path.join(root, "samples/generated", tier))
    .filter(name => /\.(md|docx)$/.test(name)).length, 0);
const imageDir = "doc-site/public/images";
const usedImages = new Set();

for (const file of docs) {
  const text = fs.readFileSync(path.join(root, file), "utf8");
  for (const [sample] of text.matchAll(/samples\/generated\/[\w-]+\/[\w-]+\.(?:md|docx)\b/g)) {
    if (!fs.existsSync(path.join(root, sample))) fail(`${file} references missing sample ${sample}.`);
  }
  for (const [, count] of text.matchAll(/\b(\d+) fictional (?:documents|examples)\b/g)) {
    if (Number(count) !== sampleCount) fail(`${file} lists ${count} samples, expected ${sampleCount}.`);
  }
  for (const [, name] of text.matchAll(/(?:\(|src:\s*["']?)(?:doc-site\/public)?\/images\/([\w.-]+)/g)) {
    usedImages.add(name);
    if (!fs.existsSync(path.join(root, imageDir, name))) {
      fail(`${file} references missing image ${name}.`);
    }
  }
  if (/\b34 skills\b|\b34 Skills\b|\bAll 34 Commands\b|\b34 skill files\b|\b33 wired skills\b|\b33 skills wired\b/.test(text)) {
    fail(`${file} contains stale 34/33-skill wording.`);
  }
  if (/ailegal\.the-counsel\.co\.uk|the-counsel-logo\.svg|hero-broadsheet\.jpg/.test(text)) {
    fail(`${file} references the retired site or branding.`);
  }
  if (/received Royal Assent on 21 May 2025/.test(text)) {
    fail(`${file} contains incorrect Renters' Rights Act 2025 Royal Assent date.`);
  }
  if (/Real Claude analysis|Claude API integration|Claude Code CLI skills|Claude Code CLI only|uses Claude to perform|instructs Claude|only Claude Code|All 33 individual skill files|User's Anthropic API key|your Anthropic API key to run real Claude-powered/.test(text)) {
    fail(`${file} contains Claude-first or stale provider wording.`);
  }
}

for (const name of fs.readdirSync(path.join(root, imageDir))) {
  if (/\.(?:jpe?g|png|svg|webp|gif|avif)$/i.test(name) && !usedImages.has(name)) {
    fail(`${imageDir}/${name} is unused by the README and guides.`);
  }
}

const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
if (!readme.includes(`${skillCount}`)) {
  fail(`README.md does not mention canonical skill count ${skillCount}.`);
}

for (const target of readme.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
  if (!/^https?:/.test(target[1]) && !fs.existsSync(path.join(root, target[1]))) {
    fail(`README.md links to missing file ${target[1]}.`);
  }
}

if (failures.length > 0) {
  console.error("Docs parity audit failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Docs parity audit passed: ${docs.length} markdown files checked against ${skillCount}-skill registry.`);
