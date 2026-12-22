import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { compile, check } from "./build-connections.mjs";

const app = new URL("../", import.meta.url);
const read = name => readFileSync(new URL(name, app), "utf8");
const index = JSON.parse(read("data/index.json"));
const paths = readdirSync(new URL("hub-sources/", app)).filter(f => f.startsWith("CONN-"));
const files = paths.map(f => [f, read("hub-sources/" + f)]);

test("each original cross-reference survives intact, even beyond four links", () => {
  const doc = compile(files, index);
  assert.deepEqual(doc, JSON.parse(JSON.stringify(doc)));
  assert.equal(check(doc, index).files, paths.length);
  let max = 0;
  for (const [file, text] of files) {
    for (const [, id, line] of text.matchAll(/^- For HT-(?:RES-)?([\w-]+): (.+)$/gm)) {
      const row = doc.bySlug[id].find(r => r.source === file);
      assert.equal(row.line, line);
      assert.ok(!row.others.includes(id));
      max = Math.max(max, row.others.length);
    }
  }
  assert.ok(max > 4);
});

test("multiple unknown endpoints are reported together, in their original case", () => {
  const entries = Object.keys(compile(files, index).bySlug).slice(0, 2);
  assert.throws(() => compile(files, index.filter(r => !entries.includes(r.slug))),
    err => entries.every(id => err.message.includes(id)) && err.message.includes("unresolved"));
});

test("unparsed or missing research lines cannot silently become derived links", () => {
  const [name, text] = files[0];
  assert.throws(() => compile([[name, text.replace(/^- For HT-.+$/m, "")]], index), /missing cross-reference/);
  assert.throws(() => compile([[name, text.replace(/^(- For HT-.+)$/m, "$1\n  continuation")]], index), /unparsed cross-reference/);
  assert.throws(() => compile([files[0], files[0]], index), /duplicate file/);
});

test("every generated link has the correct reverse endpoint and catalog", () => {
  const doc = JSON.parse(read("data/connections.json"));
  assert.ok(check(doc, index).endpoints);
  assert.throws(() => check(doc, index.slice(0, 754)), /does not match/);
  const [slug, rows] = Object.entries(doc.bySlug)[0];
  rows[0].others.push(slug);
  assert.throws(() => check(doc, index), /Self-link/);
});
