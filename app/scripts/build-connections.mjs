// Run from app: npm run connections:build -- /path/to/connections
// Sources stay read-only. Commit only the reader-facing title, cross-reference
// text, provenance and exact catalog identifiers. Never copy unpublished notes.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

const file = fileURLToPath(import.meta.url);
const data = join(dirname(file), "../data");
const target = join(data, "connections.json");
const read = name => JSON.parse(readFileSync(join(data, name), "utf8"));
const slugOf = id => id.replace(/^HT-(?:RES-)?/, "");
const ordered = array => [...array].sort();
const required = 318;

function catalog(rows) {
  const slugs = rows.map(r => r.slug);
  if (slugs.some(s => !s || typeof s !== "string") || new Set(slugs).size !== slugs.length)
    throw new Error("Invalid or duplicate slugs in catalog");
  return ordered(slugs);
}

export function compile(files, index) {
  const catalogSlugs = catalog(index);
  const live = new Set(catalogSlugs);
  const issues = [];
  const bySlug = Object.create(null);
  const seen = new Set();
  for (const [source, text] of files) {
    const warn = message => issues.push(source + ": " + message);
    if (seen.has(source)) warn("duplicate file");
    seen.add(source);
    const lines = text.split(/\r?\n/);
    const title = lines.find(l => l.startsWith("# "))?.slice(2);
    if (!title?.trim()) warn("missing title");
    const section = name => {
      const start = lines.indexOf("## " + name);
      if (start < 0 || start !== lines.lastIndexOf("## " + name)) {
        warn("expected one section named " + name);
        return [];
      }
      const end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
      return lines.slice(start + 1, end < 0 ? undefined : end).filter(l => l.trim());
    };
    const members = new Set();
    const refs = new Map();
    for (const line of section("The entries")) {
      const id = line.match(/^- (HT-[\w-]+)(?=\s|$)/)?.[1];
      if (!id) { warn("unparsed endpoint " + line); continue; }
      const explicit = line.match(/\(catalog (HT-[\w-]+)(?=[,;)\s]|$)/)?.[1];
      const slug = slugOf(explicit || id);
      if (line.includes("(catalog HT-") && !explicit) warn("unparsed catalog id " + line);
      if (explicit && slugOf(id) !== slug) warn("conflicting identifiers " + id + " / " + explicit);
      if (!live.has(slug)) warn("unresolved " + id + " -> " + slug + " | " + line);
      if (members.has(slug)) warn("duplicate endpoint " + id);
      members.add(slug);
    }
    for (const line of section("Suggested cross-reference lines")) {
      const ref = line.match(/^- For (HT-[\w-]+): (.+)$/);
      if (!ref || !ref[2].trim()) { warn("unparsed cross-reference " + line); continue; }
      const slug = slugOf(ref[1]);
      if (!members.has(slug)) warn("orphan cross-reference " + ref[1]);
      if (refs.has(slug)) warn("duplicate cross-reference " + ref[1]);
      // Preserve the whole passage, including punctuation and quotation marks.
      refs.set(slug, ref[2]);
    }
    if (members.size < 2) warn("fewer than two distinct endpoints");
    for (const slug of members) {
      if (!refs.has(slug)) warn("missing cross-reference for " + slug);
      (bySlug[slug] ??= []).push({
        source, title, line: refs.get(slug),
        others: [...members].filter(other => other !== slug),
      });
    }
  }
  if (!seen.size) issues.push("No connection sources found");
  if (issues.length) throw new Error(issues.join("\n"));
  return { sourceCount: seen.size, catalogSlugs, bySlug: { ...bySlug } };
}

// Check both directions on every build, including Vercel checkouts where the
// research directory is deliberately unavailable. No fuzzy title matching.
export function check(doc, index) {
  const current = catalog(index);
  const live = new Set(current);
  const threads = new Map();
  let endpoints = 0;
  const issues = [];
  if (!isDeepStrictEqual(doc.catalogSlugs, current))
    issues.push("Connection catalog does not match the current entry slugs. Recompile.");
  for (const [slug, rows] of Object.entries(doc.bySlug)) {
    if (!live.has(slug) || !rows.length) issues.push("Missing or empty entry " + slug);
    for (const { source, title, line, others } of rows) {
      endpoints++;
      if (!title || !source || !line?.trim() || !others.length)
        issues.push("Incomplete connection " + source + " / " + slug);
      if (others.includes(slug) || new Set(others).size !== others.length)
        issues.push("Self-link or duplicate at " + source + " / " + slug);
      for (const other of others)
        if (!live.has(other)) issues.push("Unresolved " + source + " / " + other);
      const group = threads.get(source) || { title, members: ordered([slug, ...others]), seen: new Set() };
      if (group.title !== title || !isDeepStrictEqual(group.members, ordered([slug, ...others])) || group.seen.has(slug))
        issues.push("Inconsistent connection " + source + " / " + slug);
      group.seen.add(slug);
      threads.set(source, group);
    }
  }
  for (const [source, group] of threads)
    for (const member of group.members)
      if (!group.seen.has(member)) issues.push("Missing reverse reference " + source + " / " + member);
  if (!threads.size || doc.sourceCount !== threads.size) issues.push("Connection count mismatch");
  if (issues.length) throw new Error(issues.join("\n"));
  const researched = Object.keys(doc.bySlug).length;
  return { files: threads.size, endpoints, researched, fallback: live.size - researched, catalog: live.size };
}

function main(args) {
  const index = read("index.json");
  const checking = args.includes("--check");
  const partial = args.includes("--partial");
  const dir = args.find(a => !a.startsWith("--"));
  if (args.some(a => a.startsWith("--") && !["--check", "--partial"].includes(a)))
    throw new Error("Unknown flag");
  if (!checking && !dir) throw new Error("Supply a directory of original CONN-*.md files");
  if (index.length < 1111) throw new Error("Stale working catalog: " + index.length + " entries");
  const doc = dir ? compile(readdirSync(dir).filter(f => /^CONN-.*\.md$/i.test(f)).sort()
    .map(f => [f, readFileSync(join(dir, f), "utf8")]), index) : read("connections.json");
  const stats = check(doc, index);
  console.log("Connected ground", stats);
  if (stats.files < required) {
    const msg = "Partial collection: " + stats.files + " of " + required + " connection files";
    if (!partial && (!checking || dir || process.env.VERCEL_ENV === "production")) throw new Error(msg);
    console.warn(msg);
  }
  if (checking && dir && !isDeepStrictEqual(doc, read("connections.json")))
    throw new Error("Committed connection data diverges from source files");
  if (!checking) writeFileSync(target, JSON.stringify(doc, null, 2) + "\n");
}
if (process.argv[1] && resolve(process.argv[1]) === file) main(process.argv.slice(2));
