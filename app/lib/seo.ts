import { getPlainTop, getPublicTitle, getVisitableAnchor, getHistoricPhoto, getSites, type Site } from "@/lib/data";

// ---------------------------------------------------------------------------
// SEO foundation (Nov 20, 2026): the catalog is found through search, one
// entry at a time, so every entry page carries its own title, description,
// canonical URL and structured data. Everything here is derived from the
// entry's own record — the dossier's words, trimmed, never rewritten and
// never supplemented. Blank stays blank: no coordinates, no address parts,
// no claims the dossier does not print.
// ---------------------------------------------------------------------------

export const SITE_URL = "https://onoldground.com";
export const SITE_NAME = "On Old Ground";
export const SITE_DESCRIPTION =
  "A historical road trip reference built from primary sources — researched deep, honest about its gaps, with a scavenger hunt layered on the record.";

/** Strip dossier markdown down to plain prose for search metadata. */
export function plainText(md: string): string {
  return md
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images keep their alt text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links keep their label
    .replace(/\[(?:\d+[\s,;–-]*)+\]/g, "") // citation markers like [1], [2][3]
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Initials, dotted acronyms, titles, suffixes and common numbered labels
// are not sentence boundaries. A cut must not leave a dangling initial.
const ABBREVIATION = /(?:\b[A-Z]\.|\b(?:Mr|Mrs|Ms|Dr|Prof|Rev|Gen|Maj|Capt|Lt|Col|Sgt|St|Mt|Ft|Jr|Sr|No|Nos|Vol|Fig|etc|vs|e\.g|i\.e)\.|\b(?:[A-Za-z]\.){2,})$/i;
const TERMINAL = /[.!?…](?:["'”’])?$/;

export function trimForMeta(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= max && TERMINAL.test(clean)) return clean;
  if (clean.length < max) return clean + ".";
  const window = clean.slice(0, max);
  const ends = [...window.matchAll(/[.!?](?:["'”’])?(?=\s)/g)];
  const sentence = ends.reverse().find((m) => {
    const end = m.index! + m[0].length;
    return end > max * 0.55 && !ABBREVIATION.test(window.slice(0, end).replace(/["'”’]$/, ""));
  });
  if (sentence) return window.slice(0, sentence.index! + sentence[0].length);
  const limit = clean.slice(0, max - 1);
  const word = limit.lastIndexOf(" ");
  let clipped = (word > 0 ? limit.slice(0, word) : limit).trimEnd();
  while (ABBREVIATION.test(clipped)) clipped = clipped.slice(0, clipped.lastIndexOf(" ")).trimEnd();
  return clipped.replace(/[,:;—–-]+$/, "").trimEnd() + "…";
}

// Metadata must never be built from the dossier's subtitle, table cells,
// source apparatus or a process label. "Private property" and a historic
// draft are substantive prose, unlike "Private Part 2 draft".
const CHECK_STAMP = /\b(?:checked\s+(?:this run|(?:[A-Za-z]+\.?\s+\d{1,2}|\d{1,2}\s+[A-Za-z]+\.?))|source check|independently checked|not approved for publication|upload or contact|route activation|this (?:assignment|run|pass|draft)|publication approval|this dossier|uploads?\s+or|uploads?,\s*contact|no physical visitor anchor activated)\b/i;
const PROCESS = /\b(?:private\s+(?:part\s+\d+\s+|rebuilt\s+|research\s+|geology\s+)?(?:draft|dossier)|research\s+(?:draft|checked|dossier)|draft\s+for\s+independent|archive[- ]only|(?:this|winter|november|local)\s+draft|current[- ]mode(?:\s+result)?\s*:|local research dossier|desk review|dash qc|fred\s*→\s*dash|division\s+[A-Z]{2}\b|seed-catalog|checked\s+(?:(?:\d{1,2}\s+[A-Za-z]+)|(?:[A-Za-z]+\s+\d{1,2})),?\s+\d{4})\b/i;
function firstProse(raw = ""): string {
  for (const paragraph of raw.split(/\n\s*\n/)) {
    const lines = paragraph.split(/\n/).filter(line =>
      !/^\s*(?:#{1,6}\s|[-*+]\s|\|)/.test(line) &&
      !PROCESS.test(line) && !CHECK_STAMP.test(line) && !line.includes("|"));
    const text = plainText(lines.join(" ")).replace(/^(?:One-minute hook|Public access|Trip gate):\s*/i, "").trim();
    if (!text || PROCESS.test(text) || CHECK_STAMP.test(text) || text.includes("|") || !/\p{L}/u.test(text)) continue;
    // Exclude standalone info lines / addresses rather than letting a bare
    // place/location subtitle become metadata.
    if (text.split(/\s+/).length < 5 || !/[.!?](?:\s|$)/.test(text)) continue;
    return text;
  }
  return "";
}

export function entryDescription(site: Site): string {
  const top = getPlainTop(site.slug);
  const topParagraphs = top?.sections.flatMap(sec => sec.paragraphs ?? []) ?? [];
  // Pipe-delimited subtitle dossiers map their first Place and Identification
  // section to access; otherwise the story outranks operational access notes.
  const opening = site.standfirst.includes("|") ? [site.access, site.story] : [site.story, site.access];
  const subtitle = site.standfirst.split(/\n\s*\n/)[0] || "";
  const text = [...topParagraphs, subtitle, site.lead, ...opening,
    ...site.moreSections.filter(s => /place|identification|proposition|story/i.test(s.title)).map(s => s.body)]
    .map(firstProse).find(Boolean) ||
    [getPublicTitle(site.slug).name, site.town, site.state].filter(Boolean).join(", ");
  return trimForMeta(text.charAt(0).toUpperCase() + text.slice(1));
}

// The six historically duplicated town-only display names have exact
// subject names in their own dossier (Chase-Lloyd's source list names it).
// These do not alter the public H1, locator or catalog record.
const SPECIFIC_NAMES: Record<string, string> = {
  "MD-annapolis-chase-lloyd-house": "Chase-Lloyd House",
  "MD-annapolis-maryland-state-house": "Maryland State House",
  "NH-portsmouth-wentworth-coolidge-mansion": "Wentworth–Coolidge Mansion",
  "NH-portsmouth-wheelwright-house-strawbery-banke": "Wheelwright House",
  "RI-new-fort-adams": "Fort Adams",
  "RI-new-touro": "Touro Synagogue",
};
export function entryTitle(site: Site): string {
  const publicTitle = getPublicTitle(site.slug);
  const name = SPECIFIC_NAMES[site.slug] || publicTitle.name;
  const parts = [name, site.town, site.state].filter(Boolean);
  const base = [...new Set(parts.map(x => x.trim()))].join(", ");
  const branded = base + " — " + SITE_NAME;
  return branded.length <= 60 ? branded : base;
}

export function entryImage(site: Site) {
  // The lead selection already enforces existing attribution/license rules.
  // No unrelated stock photograph or licensed figure lacking credit context.
  const image = getHistoricPhoto(site.slug);
  return image ? {url: new URL(image.src, SITE_URL).href, width: image.width, height: image.height, alt: image.alt} : undefined;
}

export function entryBreadcrumbJsonLd(site: Site) {
  const items = [
    {name: "Home", item: SITE_URL},
    {name: site.state, item: SITE_URL + "/states/" + site.stateCode.toLowerCase()},
    {name: getPublicTitle(site.slug).name, item: entryUrl(site)},
  ];
  return {"@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((item, i) => ({"@type": "ListItem", position: i + 1, ...item}))};
}

/** Unique source-grounded descriptions for state and theme index pages. */
export function sectionDescription(label: string, rows: {slug: string}[]) {
  const names = [...new Set(rows.map(row => getPublicTitle(row.slug).name))].slice(0, 3);
  return trimForMeta(`${label}: ${rows.length} researched ${rows.length === 1 ? "place" : "places"}${names.length ? ", including " + names.join(", ") : ""}.`);
}

/** A relative public path comes only from a published Site record. */
export function entryPath(site: Site): string {
  return "/sites/" + encodeURIComponent(site.slug);
}

export function entryUrl(site: Site): string {
  return SITE_URL + entryPath(site);
}

/** Keep the homepage's existing six-card order. Its link, title and photo
 * always derive from the same actual catalog record, never a free-text slug
 * or a distinct visitor-center/locator field. */
export function homepagePhotoCards() {
  return getSites().flatMap(site => {
    const photo = getHistoricPhoto(site.slug);
    return photo ? [{site, photo, href: entryPath(site)}] : [];
  }).slice(0, 6);
}

/**
 * schema.org structured data for one entry. Place for everything;
 * TouristAttraction only where the entry is a view stop whose dossier names
 * lawful public ground a visitor can go to (the derived visitable anchor).
 * Reflection ground and anchorless entries stay Place — the record does not
 * offer them as attractions. Geo appears only where the entry actually
 * carries coordinates. No hours, offers, or ratings: the dossiers do not
 * print them as structured claims, so neither do we.
 */
export function entryJsonLd(site: Site) {
  const anchor = getVisitableAnchor(site);
  const isAttraction = site.stopType === "view" && anchor !== null;
  const address: Record<string, string> = {
    "@type": "PostalAddress",
    addressRegion: site.state,
    addressCountry: "US",
  };
  if (site.town) address.addressLocality = site.town;
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": isAttraction ? "TouristAttraction" : "Place",
    name: getPublicTitle(site.slug).name,
    description: entryDescription(site),
    url: entryUrl(site),
    address,
  };
  const image = entryImage(site);
  if (image) ld.image = image.url;
  // The Camp Santanoni dossier's sole point identifies DEC's trailhead,
  // five miles from the camp. Do not mark it as the camp's entity-level geo.
  if (site.coordinates && site.slug !== "NY-camp-santanoni") {
    ld.geo = {
      "@type": "GeoCoordinates",
      latitude: site.coordinates.lat,
      longitude: site.coordinates.lon,
    };
  }
  return ld;
}

/** Site-level structured data for the front door: the Organization that
 * publishes the research (with its public profiles as sameAs) and the
 * WebSite it publishes, whose publisher and copyright holder are that
 * Organization. */
export function siteJsonLd() {
  const organization = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    sameAs: [
      "https://www.youtube.com/@OnOldGround",
      "https://www.tiktok.com/@genejack47",
    ],
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      organization,
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        copyrightHolder: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };
}
