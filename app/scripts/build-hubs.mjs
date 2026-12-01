// © 2026 On Old Ground — All rights reserved.
// Hub data compiler: turns the desk's connection files (hub-sources/*.md,
// copied verbatim from the research connections folder) into data/hubs.json,
// the single data source for the /hubs pages and the "Part of" backlinks on
// entry pages. Re-run after adding or editing a source file:
//   npm run hubs:build
// Every member slug is validated against the committed catalog index
// (data/index.json); a source file naming an entry the catalog does not
// carry fails the compile instead of shipping a dead link.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(appDir, "hub-sources");
const index = JSON.parse(readFileSync(join(appDir, "data", "index.json"), "utf8"));
const catalogSlugs = new Set(index.map((r) => r.slug));

const TIERS = { EVENT: "events", ROUTE: "routes", PLACE: "clusters", PERSON: "people" };
const slugOf = (id) => id.replace(/^HT-(RES-)?/, "");

function section(text, heading) {
  const start = text.indexOf(`## ${heading}\n`);
  if (start < 0) return "";
  const from = start + heading.length + 4; // "## " + heading + "\n"
  const next = text.indexOf("\n## ", from);
  return next < 0 ? text.slice(from) : text.slice(from, next + 1);
}

function parseHub(file) {
  const text = readFileSync(join(srcDir, file), "utf8");
  const fm = file.match(/^CONN-(EVENT|ROUTE|PLACE|PERSON)-(.+)\.md$/);
  if (!fm) throw new Error(`${file}: filename does not match CONN-<KIND>-<slug>.md`);
  const kind = fm[1];
  const slug = fm[2];
  const tier = TIERS[kind];
  const title = (text.match(/^# (.+)$/m) || [])[1]?.trim();
  if (!title) throw new Error(`${file}: no # title`);
  const kindWord = (text.match(/^Kind: (\w+)/m) || [])[1];
  if (kindWord !== kind) throw new Error(`${file}: Kind line "${kindWord}" != filename kind "${kind}"`);

  // Cross-reference lines, keyed by catalog slug.
  const blurbs = new Map();
  for (const line of section(text, "Suggested cross-reference lines").split("\n")) {
    const m = line.match(/^- For (HT-[\w-]+):\s*(.+)$/);
    if (!m) continue;
    blurbs.set(slugOf(m[1]), m[2].trim().replace(/^["“]|["”]$/g, ""));
  }

  const entries = [];
  for (const line of section(text, "The entries").split("\n")) {
    if (!line.startsWith("- ")) continue;
    const cat = line.match(/\(catalog (HT-[\w-]+)[,)]/);
    const lead = line.match(/^- (HT-[\w-]+)/);
    const id = cat?.[1] || lead?.[1];
    if (!id) throw new Error(`${file}: entry line without an id: ${line.slice(0, 80)}`);
    const slugEntry = slugOf(id);
    if (!catalogSlugs.has(slugEntry))
      throw new Error(`${file}: entry ${id} -> slug "${slugEntry}" is NOT in the catalog index`);
    const name = line
      .replace(/^- HT-[\w-]+\s*—\s*/, "")
      .replace(/\s*\(catalog HT-[\w-]+\)[\s\S]*$/, "")
      .replace(/;[\s\S]*$/, "")
      .trim();
    const blurb = blurbs.get(slugEntry) || "";
    if (!blurb) console.warn(`WARN ${file}: no cross-reference line for ${slugEntry}`);
    entries.push({ slug: slugEntry, name, blurb });
  }
  if (entries.length === 0) throw new Error(`${file}: no entries parsed`);

  const thread = section(text, "The thread").trim();
  if (!thread) throw new Error(`${file}: empty thread`);
  const hook = (section(text, "VIDEO").match(/^- \(c\) Hook:\s*(.+)$/m) || [])[1]?.trim() || "";

  return { slug, tier, kind, path: `/hubs/${tier}/${slug}`, title, hook, thread, entries };
}

const files = readdirSync(srcDir).filter((f) => f.endsWith(".md")).sort();
const hubs = files.map(parseHub);
const out = {
  rights:
    "© 2026 On Old Ground. All rights reserved. The connection narratives, entry blurbs, and compilation in this file are the property of On Old Ground. Unauthorized reproduction or republication is prohibited.",
  generatedFrom: "app/hub-sources/*.md (desk connection files) by app/scripts/build-hubs.mjs",
  hubs,
};
writeFileSync(join(appDir, "data", "hubs.json"), JSON.stringify(out, null, 2) + "\n");
console.log(
  `hubs: compiled ${hubs.length} hubs, ${hubs.reduce((n, h) => n + h.entries.length, 0)} member slots -> data/hubs.json`,
);
for (const h of hubs) console.log(`  ${h.path} (${h.entries.length}) — ${h.title}`);
