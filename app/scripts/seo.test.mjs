import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
registerHooks({resolve(specifier, context, nextResolve) {
  return nextResolve(specifier.startsWith("@/") ? new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href : specifier, context);
}});
const seo = await import("../lib/seo.ts");
const data = await import("../lib/data.ts");
const affected = {
  "CO-florissant-big-stump": /Big Stump|redwood/i,
  "ID-shoshone-falls": /Snake River|Shoshone Falls/i,
  "KY-cedar-sink": /Cedar Sink|Mammoth Cave/i,
  "MI-miners-castle": /Miners Castle|sandstone/i,
  "NE-toadstool-geologic-park": /Toadstool|sandstone/i,
  "NY-kaaterskill-falls": /Kaaterskill|Catskills/i,
  "OR-painted-hills-overlook": /Painted Hills/i,
  "UT-bryce-natural-bridge": /Natural Bridge|rock arch|window/i,
  "WV-grandview-main-overlook": /Grandview|New River Gorge|Quinnimont/i,
  "KS-rock-city-park": /Rock City|Minneapolis|sandstone/i,
  "NM-valley-of-fires-carrizozo": /Carrizozo|Valley of Fires|lava/i,
  "WI-copper-falls-bad-river": /Copper Falls|Bad River|waterfalls/i,
};
for (const [slug, prose] of Object.entries(affected)) {
  test(slug + " description rejects internal subtitle and uses source prose", () => {
    const site = data.getSite(slug);
    assert.ok(site);
    const description = seo.entryDescription(site);
    assert.match(description, prose);
    assert.doesNotMatch(description, /\||\bprivate (?:part|rebuild|draft|geology)|\bdraft\b|\barchive[- ]only\b/i);
    assert.match(description, /[.!?…]$/);
    assert.ok(description.length <= 155);
  });
}
test("does not split initials, country abbreviation, or honorifics at periods", () => {
  const examples = [
    "The historic records identify the hotel construction as part of the work of the A. G. Gaston family and its community. The surviving building remains.",
    "The record notes the extended military career and service of Major Frank S. Besson, who directed overseas transport during the conflict.",
    "This historic building has an enduring role in the story of the U.S. Supreme Court and the community that built it.",
    "The paper records a lengthy conversation with Dr. Jane Doe about the buildings and the families who lived nearby.",
  ];
  for (const source of examples) {
    const pivot = source.match(/(?:A\. G\.|S\.|U\.S\.|Dr\.)/);
    const max = pivot.index + pivot[0].length + 1;
    assert.doesNotMatch(seo.trimForMeta(source, max), /(?:\b[A-Z]\.|\bU\.S\.|\bDr\.)[.…]?$/);
  }
});
test("short descriptions without terminal punctuation close cleanly", () => assert.equal(seo.trimForMeta("A complete sentence without punctuation"), "A complete sentence without punctuation."));
test("titles are geographically grounded and globally distinct", () => {
  const titles = data.getSites().map(s => seo.entryTitle(s));
  assert.equal(new Set(titles).size, titles.length);
  assert.match(seo.entryTitle(data.getSite("RI-new-touro")), /Touro Synagogue.*Newport.*Rhode Island/i);
});
test("JSON-LD uses eligible source photo and coordinates, with no fake photo or geo", () => {
  for (const site of data.getSites()) {
    const image = data.getHistoricPhoto(site.slug);
    const graph = seo.entryJsonLd(site);
    assert.equal(Boolean(graph.image), Boolean(image));
    assert.equal(Boolean(graph.geo), Boolean(site.coordinates && site.slug !== "NY-camp-santanoni"));
    if (image) assert.equal(graph.image, new URL(image.src, seo.SITE_URL).href);
  }
});
test("BreadcrumbList points to actual home/state/place routes", () => {
  const site = data.getSite("RI-new-touro");
  const b = seo.entryBreadcrumbJsonLd(site);
  assert.equal(b["@type"], "BreadcrumbList");
  assert.deepEqual(b.itemListElement.map(x => x.item), [seo.SITE_URL, seo.SITE_URL + "/states/ri", seo.entryUrl(site)]);
});
test("catalog-wide descriptions never expose internal subtitle, labels or dangling punctuation", () => {
  const violations = data.getSites().map(s => [s.slug, seo.entryDescription(s)]).filter(([,d]) => /\||\b(?:research draft|private draft|private part \d+|archive[- ]only|division [A-Z]{2} seed-catalog|checked \d{1,2} [A-Z][a-z]+ \d{4})\b/i.test(d) || !/[.!?…](?:["'”’])?$/.test(d) || d.length >155);
  assert.deepEqual(violations, []);
});

test("archive-labeled Mountain Meadows description starts with the documented historical account", () => {
  assert.match(seo.entryDescription(data.getSite("UT-mountain-meadows-reflection")), /Ron Wright|Mountain Meadows Monument Foundation/i);
});
test("both audit archive-labeled routes and any additional archive labels never appear in metadata", () => {
  for (const slug of ["NV-yerington-immigrant-agriculture","UT-mountain-meadows-reflection","AZ-hopi-public-history","MT-fort-benton-river-labor","MT-miles-city-stockgrowers","WY-eastern-shoshone-public-history"]) {
    const site = data.getSite(slug);
    assert.ok(site);
    assert.doesNotMatch(seo.entryDescription(site), /\barchive[- ]only\b|\b(?:this|winter|private|research) draft\b/i, slug);
  }
});

test("abbreviated check-date and check-run apparatus never become descriptions", () => {
  const violations = data.getSites().map(s => [s.slug,seo.entryDescription(s)]).filter(([,d]) => /\bchecked\s+(?:this run|(?:[A-Za-z]+\.?\s+\d{1,2}|\d{1,2}\s+[A-Za-z]+\.?))\b|\b(?:source check|independently checked|not approved for publication|upload or contact|route activation|this (?:assignment|run|pass|draft)|publication approval|this dossier|uploads?\s+or|uploads?,\s*contact|no physical visitor anchor activated)\b/i.test(d));
  assert.deepEqual(violations, []);
});

test("homepage cards retain six real catalog entries and use the same canonical path builder", () => {
  const cards = seo.homepagePhotoCards();
  assert.equal(cards.length, 6);
  assert.deepEqual(cards.map(c => c.site.slug),
    data.getSites().filter(site => data.getHistoricPhoto(site.slug)).slice(0, 6).map(site => site.slug));
  for (const card of cards) {
    assert.equal(data.getSite(card.site.slug), card.site);
    assert.equal(card.href, new URL(seo.entryUrl(card.site)).pathname);
    assert.equal(data.getHistoricPhoto(card.site.slug), card.photo);
  }
  const gettysburg = data.getSite("PA-gettysburg-national-military-park");
  assert.ok(gettysburg);
  assert.equal(seo.entryPath(gettysburg), "/sites/PA-gettysburg-national-military-park");
  assert.equal(data.getSite("PA-gettysburg-visitor-center"), undefined);
  assert.ok(!cards.some(card => card.href === "/sites/PA-gettysburg-visitor-center"));
});
