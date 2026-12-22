// Data layer — the ONLY module that knows where catalog data comes from.
// Stage 1: reads the JSON dataset produced by scripts/convert.mjs from the
// research dossiers. Stage 2 swaps these loaders for a database + accounts
// behind this same interface, so pages never change. See ARCHITECTURE.md.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { tiesFor, toV1, hasPoint, isPending, eraOf, libraryCounts } from "./maps-core.mjs";
import {
  indexCatalog,
  resolveFind,
  tierFor,
  huntCounts,
  isReflectionSite,
  REFLECTION_SLUG_DENYLIST,
  TIERS,
} from "./hunts-core.mjs";

export interface Locator {
  stableName: string;
  address: string;
  latitude: string;
  longitude: string;
  coordinateSource: string;
  nrhp: string;
  hmdb: string;
  ark: string;
  archiveId: string;
  registerUrl: string;
  operator: string;
  extra: { key: string; value: string }[];
}

export interface Site {
  id: string;
  slug: string;
  title: string;
  town: string;
  state: string;
  stateCode: string;
  division: string;
  themes: string[];
  stopType: "reflection" | "view" | "hunt";
  standfirst: string;
  lead: string;
  access: string;
  story: string;
  thenNow: string;
  stillThere: string;
  progression: string;
  gaps: string;
  photoRecord: string;
  photos: HistoricPhoto[];
  photoEligibility?: "PUBLIC GROUND" | "ARCHIVAL-ONLY" | "DESK REVIEW";
  moreSections: { title: string; body: string }[];
  sources: string;
  locator: Locator;
  coordinates: { lat: number; lon: number } | null;
  mapPoint: {lat:number; lon:number} | null;
  coordinateKind: string;
  candidateFinds: string[];
  publishedAs: string;
}

export interface IndexRow {
  slug: string;
  title: string;
  town: string;
  state: string;
  stateCode: string;
  themes: string[];
  stopType: "reflection" | "view" | "hunt";
  hasCoordinates: boolean;
  hasLocator: boolean;
  /** Derived at load by getVisitableAnchor() from the full record. */
  hasAnchor: boolean;
  /** The anchor's approach when one is derived; null when none is named. */
  approach: AnchorApproach | null;
}

// ---------------------------------------------------------------------------
// THE VISITABLE ANCHOR (owner's ruling, Nov 19, 2026 — the access doctrine).
//
// Every catalog entry is tied to a physical location a reader can actually
// go to: the ground where the history happened, or its surviving ground.
// The entry's VISITABLE ANCHOR is that ground as the dossier names it —
// reached by car (drive-up) or a short walk, as part of a city walk or a
// hike, or, where the exact parcel is private, gated, or not a public
// entrance, the nearest lawful public ground with the boundary printed
// (a historic pin is not a public entrance — that rule stands).
//
// Archives are SOURCES, never an entry's location: an archive, a reading
// room, or a research institution is never returned as an anchor, however
// the dossier phrases it.
//
// The derivation reads ONLY the dossier's locator record, in this order:
//   1. the locator's "Public anchor" field, when it names a place (a value
//      that opens with an archive-only declaration names no anchor);
//   2. other named public-anchor fields (principal stop, public locator,
//      public interpretation site, printed visitor destination, …);
//   3. a printed street address in the locator record, when it is not an
//      archive/repository address;
//   4. the recorded coordinate point, when the dossier prints one;
//   5. the operating authority named as operator, when it is a site
//      operator (park service, state parks, a museum, a cultural institute)
//      and not a research function ("…for conditional physical research"
//      and its kin are sources, not operators of a visit).
// Approach is classified from the anchor and gate wording (sidewalk /
// overlook / levee / parkway → nearest public ground; trail wording →
// hike; the Lewiston city-walk stops → city walk; explicit short-walk
// wording → short walk; otherwise drive-up, the doctrine's default).
//
// When NO anchor is derivable the entry is NOT dropped and NO anchor is
// invented: getVisitableAnchor returns null, the entry page says so
// plainly, and the entry is flagged for the owner's ruling on moving it to
// Research Desk reading. Type case: UT-saltair-amusement-workers — its
// dossier names only an archive, so it is flagged, even though its historic
// ground is the lakeshore; naming a lawful public anchor for it is a
// dossier act, not a code act.
// ---------------------------------------------------------------------------
export type AnchorApproach =
  | "drive-up"
  | "short walk"
  | "city walk"
  | "hike"
  | "nearest public ground";

export interface VisitableAnchor {
  name: string;
  approach: AnchorApproach;
  /** The boundary as the record prints it ("" when the record states none). */
  boundary: string;
  /** Which locator field named the anchor — the derivation's honesty trail. */
  basis: string;
}

const LEWISTON_CITY_WALK = new Set([
  "lewiston-locomotive-park",
  "lewiston-depot",
  "lewiston-main-street",
  "lewiston-normal-hill",
  "lewiston-confluence",
]);

const NAMED_ANCHOR_KEYS = [
  "Principal public stop",
  "Public visitor anchor",
  "Public interpretation site",
  "Public interpretation stop",
  "Permanent public visitor destination",
  "Permanent public destination",
  "Museum destination",
  "Existing visitor destinations",
  "Separate public alternative",
  "Public visitor locality",
  "Principal stop",
  "public interpretation site",
  "Public stop coordinates",
  "public locator",
  "Public visitor identification",
  "Printed public museum locator",
  "Public-facing operator/site",
  "Printed public visitor locator",
  "Printed public destination",
  "Public visitor destination",
];

const OPERATOR_POSITIVE =
  /national park service|state parks|parks and recreation|bureau of land management|forest service|fish and wildlife service|museum|cultural (center|institute|centre)|historical society|historic site|heritage (site|center|centre)/i;
const OPERATOR_NEGATIVE =
  /research option|conditional physical research|reading room|research appointments|appointment-only/i;

function cleanField(v: string): string {
  return (v || "").replace(/\*\*/g, "").trim();
}
function fieldHasContent(v: string): boolean {
  const c = cleanField(v);
  return c.length > 0 && !/^blank/i.test(c);
}
function extraField(site: Site, key: string): string {
  const e = site.locator.extra.find((x) => x.key === key);
  return e ? e.value : "";
}

function classifyApproach(site: Site, anchorName: string, basis: string): AnchorApproach {
  if (LEWISTON_CITY_WALK.has(site.slug)) return "city walk";
  if (site.slug === "NY-camp-santanoni" && basis === "Public anchor" && anchorName.startsWith("Gate Lodge Parking Area")) return "hike";
  const text = `${anchorName} ${(site.access || "").slice(0, 400)}`;
  if (basis === "public locator" || /sidewalk|overlook|levee|parkway|viewpoint|riverfront/i.test(text))
    return "nearest public ground";
  if (/trailhead|\btrail\b|hike|hiking/i.test(text)) return "hike";
  if (/short walk|walk from|walking distance/i.test(text)) return "short walk";
  return "drive-up";
}

function anchorBoundary(site: Site): string {
  for (const key of ["Visitor boundary", "Entrance scope"]) {
    const v = extraField(site, key);
    if (fieldHasContent(v)) return cleanField(v);
  }
  const entrance = extraField(site, "Permanent public entrance");
  if (fieldHasContent(entrance) && /not a public entrance|not an entrance/i.test(entrance))
    return cleanField(entrance);
  return "";
}

export function getVisitableAnchor(site: Site): VisitableAnchor | null {
  let name: string | null = null;
  let basis = "";

  const publicAnchor = extraField(site, "Public anchor");
  if (fieldHasContent(publicAnchor) && !/^archive-only/i.test(cleanField(publicAnchor))) {
    name = cleanField(publicAnchor);
    basis = "Public anchor";
  }
  if (!name) {
    for (const key of NAMED_ANCHOR_KEYS) {
      const v = extraField(site, key);
      if (fieldHasContent(v)) {
        name = cleanField(v);
        basis = key;
        break;
      }
    }
  }
  if (!name) {
    const addr = cleanField(site.locator.address || "");
    if (
      addr &&
      /\d{5}|\d+\s+[NSEW]\.?\s|street|avenue|ave\.|road|rd\.|highway|hwy|drive|blvd|lane|st\./i.test(addr) &&
      !/research institution|archive|repository/i.test(addr)
    ) {
      name = addr.split(";")[0];
      basis = "printed address";
    }
  }
  if (!name && site.coordinates) {
    name = `${site.town ? `${site.town}, ` : ""}${site.state} — point recorded in the dossier`;
    basis = "recorded point";
  }
  if (!name) {
    const op = cleanField(site.locator.operator || "");
    if (op && OPERATOR_POSITIVE.test(op) && !OPERATOR_NEGATIVE.test(op)) {
      const place = cleanField(extraField(site, "Place")) || site.title;
      name = `${place} — operated by ${op.split(";")[0].slice(0, 90)}`;
      basis = "operator";
    }
  }
  if (!name) return null;
  return {
    name,
    approach: classifyApproach(site, name, basis),
    boundary: anchorBoundary(site),
    basis,
  };
}

export interface Stats {
  sitesConverted: number;
  perState: Record<string, number>;
  withCoordinates: number;
  blankCoordinates: number;
  withAnyLocatorId: number;
  reflection: number;
  view: number;
  [k: string]: unknown;
}

function load<T>(name: string): T {
  return JSON.parse(readFileSync(join(process.cwd(), "data", name), "utf8")) as T;
}

let sitesCache: Site[] | null = null;
let indexCache: IndexRow[] | null = null;
let statsCache: Stats | null = null;

interface PublicLocator {
  operator: string;
  access: string;
  listing: string;
  registerUrl: string;
  point: { lat: number; lon: number } | null;
}

let publicLocators: Record<string, PublicLocator> | null = null;
export function getPublicLocator(slug: string) {
  publicLocators ??= load<Record<string, PublicLocator>>("public-locators.json");
  return publicLocators[slug];
}

interface PublicTitle { name: string; dek: string; basis: string }
let publicTitles: Record<string, PublicTitle> | null = null;
export function getPublicTitle(slug: string) {
  publicTitles ??= load<Record<string, PublicTitle>>("public-titles.json");
  return publicTitles[slug] || { name: "Catalog entry", dek: "", basis: "hold: no verified name" };
}

export function getSites(): Site[] {
  if (!sitesCache) sitesCache = load<Site[]>("sites.json");
  return sitesCache;
}

export function getSite(slug: string): Site | undefined {
  return getSites().find((s) => s.slug === slug);
}

// ---------------------------------------------------------------------------
export interface HistoricPhoto {
  rowId: string;
  eraRole: "then" | "now";
  dateNote?: string;
  src: string;
  imageUrl: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: string;
  license: string;
  licenseUrl: string;
  modificationNote?: string;
  sourceName: string;
  sourceUrl: string;
  year: number | null;
}

let leadPhotos: Map<string, HistoricPhoto> | undefined;
export function getHistoricPhoto(slug: string): HistoricPhoto | undefined {
  // Browse and home lead tiles have no attribution block. License-bound
  // photos remain available only in their fully credited article figure.
  leadPhotos ??= new Map(getSites().flatMap((site) => {
    const photo = site.photos?.find((candidate) => candidate.license !== "Free Art License 1.3" && site.slug !== "NY-camp-santanoni");
    return photo ? [[site.slug, photo]] : [];
  }));
  return leadPhotos.get(slug);
}

// ---------------------------------------------------------------------------
// HISTORIC LOCATION AS INFORMATION (owner's refinement, Nov 19, 2026).
//
// An entry tells the reader where the place WAS, when the record knows it —
// including entries nobody can visit. That is location-as-information: it is
// displayed as record text, never as a map point, a directions offer, or a
// visit invitation. The standing rule governs: a historic pin is not a
// public entrance. Where the dossier deliberately omits the point (its value
// says so, or is blank), the omission is the record's own statement and is
// carried as-is — this helper returns only fields with real content; pure
// blanks remain in the source record.
// ---------------------------------------------------------------------------
const HISTORIC_LOCATION_KEY =
  /^(historic|historical|separate historical|discovery)/i;
const HISTORIC_LOCATION_NOUN = /(pin|place|site|locator|locus|junction|resource|locations)/i;

export function historicLocationFields(site: Site): { key: string; value: string }[] {
  return site.locator.extra.filter(
    (e) =>
      HISTORIC_LOCATION_KEY.test(e.key) &&
      HISTORIC_LOCATION_NOUN.test(e.key) &&
      e.value.replace(/\*\*/g, "").trim().length > 0 &&
      !/^\s*blank\s*$/i.test(e.value.replace(/\*\*/g, "")),
  );
}

// ---------------------------------------------------------------------------
// THEN/NOW PAIR STATE (owner's refinement, Nov 19, 2026).
//
// Then/now is a standard entry element: the entry's then/now section renders
// on every entry that carries one, read-remotely entries included. Where the
// record identifies a historic photograph of the ground (the "then") but
// states no obtained modern counterpart (the "now"), the entry invites a
// reader submission to complete the pair — into a pending-approval queue,
// never straight into the record (see photo_submissions in the migration).
//
// The dataset carries no structured photo-pair field, so this derivation is
// deliberately conservative TEXT evidence from the dossier's own photo
// record: an explicit historic/period photograph identification, and no
// statement of an obtained modern/repeat/current photograph. The durable
// fix is a structured field in the converter when the dossiers gain one;
// until then this signal errs toward silence (no invitation).
//
// Two product-law carve-outs: reflection ground carries no invitation (the
// game goes quiet there; no prompts to go and photograph loss ground), and
// an entry with no derivable visitable anchor carries none either — the
// invitation is a visit-shaped prompt, and it is only honest where the
// record names ground a reader may stand on.
// ---------------------------------------------------------------------------
const THEN_PHOTO = /(historic(al)? photograph|period photograph|photographic research candidate|candidate photo)/i;
const NOW_PHOTO =
  /(repeat|modern|current|now) (photo|photograph|image)[^.]{0,90}(obtained|taken|made|supplied|published|appears|was made|was taken)/i;

export function thenNowInvitation(site: Site): boolean {
  if (site.photoEligibility !== "PUBLIC GROUND") return false;
  if (site.stopType === "reflection") return false;
  // The invitation's logic is the access doctrine: the ground is visitable,
  // so a reader can go and take the "now" photo. No derivable visitable
  // anchor, no invitation — the prompt never sends a reader to ground the
  // record has not named as theirs to stand on.
  if (!getVisitableAnchor(site)) return false;
  if (site.photos?.some(photo => photo.eraRole === "now")) return false;
  if (!THEN_PHOTO.test(site.photoRecord || "")) return false;
  if (NOW_PHOTO.test(`${site.photoRecord || ""} ${site.thenNow || ""}`)) return false;
  return true;
}

export function getIndex(): IndexRow[] {
  if (!indexCache) {
    const rows = load<Omit<IndexRow, "hasAnchor" | "approach">[]>("index.json");
    const bySlug = new Map(getSites().map((s) => [s.slug, s]));
    indexCache = rows.map((r) => {
      const full = bySlug.get(r.slug);
      const anchor = full ? getVisitableAnchor(full) : null;
      return { ...r, hasAnchor: !!anchor, approach: anchor ? anchor.approach : null };
    });
  }
  return indexCache;
}

export function getStats(): Stats {
  if (!statsCache) statsCache = load<Stats>("stats.json");
  return statsCache;
}

export function getStates(): { code: string; name: string; count: number }[] {
  const idx = getIndex();
  const by = new Map<string, { code: string; name: string; count: number }>();
  for (const r of idx) {
    const cur = by.get(r.stateCode) || { code: r.stateCode, name: r.state, count: 0 };
    cur.count++;
    by.set(r.stateCode, cur);
  }
  return [...by.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getThemes(): string[] {
  const set = new Set<string>();
  for (const r of getIndex()) r.themes.forEach((t) => set.add(t));
  return [...set].sort();
}

// ---------------------------------------------------------------------------
// TOURS (recovered from the owner's app records, Nov 19, 2026): chained
// routes — stops in the order the story happened. Records live in
// data/tours.json, a hand-maintained sidecar the converter does not
// generate. A stop links to its catalog entry where one is published;
// where none is yet, the stop stands on its own text. Every tour is free
// and self-guided; where a town runs its own free walking tour, the tour
// page links it (localLinks).
// ---------------------------------------------------------------------------
export interface TourStop {
  name: string;
  place: string;
  hook: string;
  siteSlug?: string;
  gateShort?: string;
}

export interface LocalTour {
  name: string;
  org: string;
  kind: "Free" | "Paid";
  note: string;
  url: string;
}

export interface Tour {
  id: string;
  name: string;
  meta: string;
  description: string;
  drive?: string;
  season?: string;
  landing?: string;
  stops: TourStop[];
  localTours?: LocalTour[];
}

let toursCache: Tour[] | null = null;

export function getTours(): Tour[] {
  if (!toursCache) {
    try {
      toursCache = load<Tour[]>("tours.json");
    } catch {
      toursCache = [];
    }
  }
  return toursCache;
}

export function getTour(id: string): Tour | undefined {
  return getTours().find((t) => t.id === id);
}

/** Every tour (route) whose stop list includes this catalog entry. */
export function getToursForSite(slug: string): Tour[] {
  return getTours().filter((t) => t.stops.some((s) => s.siteSlug === slug));
}

// ---------------------------------------------------------------------------
// HISTORIC MAPS (owner's direction, Nov 20, 2026 — "historic maps should be
// part of it"): an entry or a route may carry a historic map — a Sanborn
// sheet, a USGS quadrangle, a period plat — when one has been honestly
// sourced from the entry's own dossier record: public domain, with the
// repository, date and credit printed alongside, and a stable source URL
// verified before adoption. Records live in data/historic-maps.json, a
// hand-maintained sidecar keyed by entry slug or tour id, same pattern as
// historic-photos.json. No verified map, no figure — the slot renders
// nothing and the gap stays in the record. No image is ever generated or
// guessed into this slot.
// ---------------------------------------------------------------------------
export interface HistoricMap {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  sourceName: string;
  sourceUrl: string;
  dateNote?: string;
}

// THE MAP LIBRARY (Nov 21, 2026): records now live in
// data/historic-map-library.json — sheets[] and ties[] as filed by the map
// lane (rules in lib/maps-core.mjs, enforced at build by
// scripts/check-maps.mjs). Swapping in a newer library version is a
// one-file change. data/historic-maps.json (v1) is kept only as the frozen
// migration fixture the build check compares Boone against.
export interface MapSheet {
  id: string;
  title: string;
  maker: string | null;
  publisher: string | null;
  date: string;
  dateSort: string;
  type: string;
  source: {
    collection?: string | null;
    itemId?: string | null;
    sheetFile?: string | null;
    pageUrl: string;
    itemJsonUrl?: string | null;
    metadataUrl?: string | null;
    /** Non-display source files (GeoTIFF/GeoPDF). Never used as image.src. */
    sourceFiles?: Record<string, string> | null;
  };
  image: {
    src: string | null;
    /** v3: "pending-conversion-upload" until a stable display URL is hosted. */
    status?: string | null;
    large?: string | null;
    iiifService?: string | null;
    iiifInfo?: string | null;
    master?: string | null;
    width?: number | null;
    height?: number | null;
    host?: string | null;
    commonsPage?: string | null;
    displayDerivativeNeeded?: boolean;
    conversion?: string | null;
    plannedCommonsFile?: string | null;
    plannedSrcAfterUpload?: string | null;
    rule?: string | null;
    geopdf?: string | null;
    thumbnail?: string | null;
  };
  addedIn?: string | null;
  credit: string;
  rights?: string | null;
  place: { town: string; county?: string | null; state: string };
  coverage: {
    bounds: string | Record<string, string> | null;
    basis: string;
    description?: string | null;
  };
  sheetNumber?: string | null;
  setSize?: number | null;
  setNote?: string | null;
  printedScale?: string | null;
  printedNorth?: string | null;
  limitsNote: string;
  caption?: string | null;
  alt?: string | null;
  sourceName?: string | null;
}

export interface MapTie {
  sheetId: string;
  entrySlug: string;
  entryKind: "site" | "tour";
  entryUrl?: string;
  position: { x: number; y: number } | null;
  status: "checked" | "no-point-by-rule";
  caption?: string | null;
  dateNote?: string | null;
  basisNote?: string | null;
  addedIn?: string | null;
}

export interface MapLibrary {
  version: number | string;
  generated?: string;
  sheets: MapSheet[];
  ties: MapTie[];
}

let libraryCache: MapLibrary | null = null;

export function getMapLibrary(): MapLibrary {
  if (!libraryCache) {
    try {
      libraryCache = load<MapLibrary>("historic-map-library.json");
    } catch {
      libraryCache = { version: 0, sheets: [], ties: [] };
    }
  }
  return libraryCache;
}

export function getMapSheet(id: string): MapSheet | undefined {
  return getMapLibrary().sheets.find((s) => s.id === id);
}

/** Every tie on one sheet. */
export function getTiesForSheet(id: string): MapTie[] {
  return getMapLibrary().ties.filter((t) => t.sheetId === id);
}

/** All sheets tied to an entry slug or tour id, oldest sheet first. */
export function getHistoricMapsFor(key: string): { tie: MapTie; sheet: MapSheet }[] {
  return tiesFor(getMapLibrary(), key) as { tie: MapTie; sheet: MapSheet }[];
}

/** One v1-shaped record for a key (first sheet in date order), rebuilt from
 *  the library by its backCompat mapping. Kept for callers of the old API. */
export function getHistoricMap(key: string): HistoricMap | undefined {
  for (const { tie, sheet } of getHistoricMapsFor(key)) {
    const rec = toV1(tie, sheet);
    if (rec) return rec as HistoricMap;
  }
  return undefined;
}

export { hasPoint as mapTieHasPoint, isPending as mapSheetPending, eraOf as mapSheetEra, libraryCounts as mapLibraryCounts };

// ---------------------------------------------------------------------------
// Fallback only for entries without a researched thread. Entries link to each
// other only on connections the record itself supports — never on a
// resemblance invented by the code. Three kinds, in this order:
//   1. ROUTE — the two entries are stops on the same tour in tours.json.
//   2. CORRIDOR — a named corridor, river, or trail (the lexicon below)
//      appears in BOTH entries' own record text (title, story, then/now,
//      what's-still-there). A phrase present in only one record links
//      nothing.
//   3. TOWN — both entries carry the same town in their locator-derived
//      record (many desk-published entries carry no town; they simply
//      earn no town link).
// Themes are NOT used: they are broad subject buckets, and sharing one is
// not a connection. The result is capped; route-mates come first.
// ---------------------------------------------------------------------------
const CORRIDORS: { phrase: string; label: string }[] = [
  { phrase: "lincoln highway", label: "The Lincoln Highway" },
  { phrase: "pony express", label: "The Pony Express line" },
  { phrase: "route 66", label: "Route 66" },
  { phrase: "santa fe trail", label: "The Santa Fe Trail" },
  { phrase: "oregon trail", label: "The Oregon Trail" },
  { phrase: "lewis and clark", label: "The Lewis and Clark route" },
  { phrase: "mississippi river", label: "The Mississippi River" },
  { phrase: "missouri river", label: "The Missouri River" },
  { phrase: "columbia river", label: "The Columbia River" },
  { phrase: "snake river", label: "The Snake River" },
  { phrase: "clearwater river", label: "The Clearwater River" },
];

interface ConnectionThread {
  source: string;
  title: string;
  line: string;
  others: string[];
}

let researchCache: Record<string, ConnectionThread[]> | undefined;

/** Choose one source for the entire panel, before deriving even the tours. */
export function getConnectionPanel(site: Site) {
  researchCache ??= load<{ bySlug: Record<string, ConnectionThread[]> }>("connections.json").bySlug;
  const rows = Object.hasOwn(researchCache, site.slug) ? researchCache[site.slug] : undefined;
  if (rows?.length) {
    const threads = rows.map(({ source, title, line, others }) => ({
      source, title, line,
      sites: others.map(slug => {
        const other = getSite(slug);
        if (!other) throw new Error("Missing connection endpoint " + slug + " in " + source);
        return other;
      }),
    }));
    return { kind: "researched" as const, threads };
  }
  return { kind: "derived" as const, tours: getToursForSite(site.slug), connected: getConnectedSites(site) };
}

export interface ConnectedSite {
  site: Site;
  /** The connection, named in a few words — printed beside the link. */
  connection: string;
}

let recordTextCache: Map<string, string> | null = null;

function recordText(site: Site): string {
  if (!recordTextCache) recordTextCache = new Map();
  let text = recordTextCache.get(site.slug);
  if (text === undefined) {
    text = [site.title, site.story, site.thenNow, site.stillThere]
      .join("\n")
      .toLowerCase();
    recordTextCache.set(site.slug, text);
  }
  return text;
}

export function getConnectedSites(site: Site, limit = 4): ConnectedSite[] {
  const out: ConnectedSite[] = [];
  const seen = new Set<string>([site.slug]);
  const push = (other: Site, connection: string) => {
    if (seen.has(other.slug) || out.length >= limit) return;
    seen.add(other.slug);
    out.push({ site: other, connection });
  };

  // 1. Route-mates.
  for (const tour of getToursForSite(site.slug)) {
    for (const stop of tour.stops) {
      if (!stop.siteSlug || stop.siteSlug === site.slug) continue;
      const other = getSite(stop.siteSlug);
      if (other) push(other, `Same route — ${tour.name}`);
      if (out.length >= limit) return out;
    }
  }

  // 2. A named corridor, river, or trail in both records.
  const myText = recordText(site);
  const myCorridors = CORRIDORS.filter((c) => myText.includes(c.phrase));
  if (myCorridors.length > 0) {
    for (const other of getSites()) {
      if (seen.has(other.slug)) continue;
      const otherText = recordText(other);
      const shared = myCorridors.find((c) => otherText.includes(c.phrase));
      if (shared) push(other, `Both on ${shared.label}`);
      if (out.length >= limit) return out;
    }
  }

  // 3. Same town, where the record carries one.
  if (site.town) {
    for (const other of getSites()) {
      if (seen.has(other.slug)) continue;
      if (other.town === site.town && other.stateCode === site.stateCode) {
        push(other, `Same town — ${site.town}`);
      }
      if (out.length >= limit) return out;
    }
  }

  return out;
}

// ---------------------------------------------------------------------------
// HUNTS — data-driven (Nov 21, 2026 rebuild). Records live in
// data/hunts.json (hand-maintained, desk-owned) and render against the
// catalog (data/sites.json, regenerated from the corpus every build).
//
// The rules live in lib/hunts-core.mjs, shared with the build-time check
// (scripts/check-hunts.mjs):
//   • A find is TIED when its entrySlug is a published catalog entry, or
//     when exactly one published entry declares the find's appSite in its
//     locator record (`App site: <id>`). Tying happens at build time — when
//     the desk publishes the entry, the find lights up on the next build
//     with no edit to hunts.json.
//   • An untied find shows "catalog entry in preparation" and counts toward
//     nothing — not the tied/total, not completion, not the badge.
//   • Reflection ground never carries a find. A find that would tie to a
//     reflection entry fails the build; at render it is never shown as tied.
//   • The tier is computed from the tied finds' ground (rule written in
//     lib/hunts-core.mjs), never hand-labelled per hunt.
//   • Theme and region are data fields on each hunt; the theme vocabulary is
//     data/hunt-themes.json — a new themed hunt is a data drop, not code.
// No hunt copy is written here: every label, task, hint and ground name is
// carried from hunts.json exactly as written.
// ---------------------------------------------------------------------------

export interface HuntFind {
  n: number;
  /** Catalog entry this find is tagged on, or null when no published entry
   *  is named for the find's ground yet. */
  entrySlug: string | null;
  /** The original app's site id for this find's ground. A catalog entry
   *  that declares this id (`App site:` in its locator) ties the find. */
  appSite: string;
  /** Per-find ground key for resolving shared-appSite claims by ground. */
  groundKey: string;
  groundName: string;
  place: string;
  /** The find's name — the label a claim records when it is tagged. */
  label: string;
  task: string;
  hint?: string;
  status: "active";
  sourceNote: string;
}

export interface Hunt {
  slug: string;
  name: string;
  ground: string;
  about: string;
  badge: string;
  badgeTheme: string;
  /** The hunt's original descriptor (e.g. "Signature hunt") — printed as
   *  written; the difficulty tier is computed separately. */
  tier: string;
  /** Theme id from data/hunt-themes.json. */
  theme: string;
  /** Region name the tab groups by (within the state, computed). */
  region: string;
  status: "active";
  finds: HuntFind[];
  related: { slug: string; label: string }[];
}

export interface HuntTheme {
  id: string;
  label: string;
  mark: string;
  stage: string;
}

export type FindTieStatus = "tied" | "untied" | "reflection" | "ambiguous";

export interface ResolvedFind extends HuntFind {
  tie: { status: FindTieStatus; slug: string | null; title: string | null; via: string };
}

export interface HuntTier {
  n: 1 | 2 | 3 | 4 | null;
  name: string;
  plain: string;
  reasons: string[];
}

export interface ResolvedHunt extends Hunt {
  findsResolved: ResolvedFind[];
  counts: { total: number; tied: number; untied: number };
  /** State(s) of the tied finds' entries, computed from the catalog. */
  states: { code: string; name: string }[];
  themeInfo: HuntTheme;
  difficulty: HuntTier;
}

let huntsCache: Hunt[] | null = null;
let themesCache: HuntTheme[] | null = null;
let resolvedCache: ResolvedHunt[] | null = null;

export function getHunts(): Hunt[] {
  if (!huntsCache) {
    try {
      huntsCache = load<Hunt[]>("hunts.json");
    } catch {
      huntsCache = [];
    }
  }
  return huntsCache;
}

export function getHuntThemes(): HuntTheme[] {
  if (!themesCache) {
    try {
      themesCache = load<HuntTheme[]>("hunt-themes.json");
    } catch {
      themesCache = [];
    }
  }
  return themesCache;
}

export function getHunt(slug: string): Hunt | undefined {
  return getHunts().find((h) => h.slug === slug);
}

function cleanTitle(t: string): string {
  return t.replace(/^HT-RES-[A-Z]{2}(?:-[\w-]+)?\s*[—–:]\s*/i, "");
}

export function getResolvedHunts(): ResolvedHunt[] {
  if (resolvedCache) return resolvedCache;
  const hunts = getHunts();
  const idx = indexCatalog(getSites(), hunts);
  const themes = getHuntThemes();
  resolvedCache = hunts.map((h) => {
    const findsResolved: ResolvedFind[] = h.finds.map((f) => {
      const r = resolveFind(f, idx) as { status: FindTieStatus; site: Site | null; via: string };
      return {
        ...f,
        tie: {
          status: r.status,
          slug: r.status === "tied" && r.site ? r.site.slug : null,
          title: r.status === "tied" && r.site ? cleanTitle(r.site.title) : null,
          via: r.via,
        },
      };
    });
    const tiedSites = findsResolved
      .filter((f) => f.tie.status === "tied" && f.tie.slug)
      .map((f) => getSite(f.tie.slug!)!)
      .filter(Boolean);
    const t = tierFor(tiedSites, (s: Site) => getVisitableAnchor(s), (s: Site) => cleanTitle(s.title));
    const tierMeta = t.tier ? (TIERS as Record<number, { name: string; plain: string }>)[t.tier] : null;
    const stateMap = new Map<string, string>();
    for (const s of tiedSites) if (s.stateCode) stateMap.set(s.stateCode, s.state);
    return {
      ...h,
      findsResolved,
      counts: huntCounts(findsResolved),
      states: [...stateMap.entries()].map(([code, name]) => ({ code, name })),
      themeInfo: themes.find((x) => x.id === h.theme) || { id: h.theme, label: h.theme, mark: "?", stage: "" },
      difficulty: {
        n: (t.tier ?? null) as HuntTier["n"],
        name: tierMeta ? tierMeta.name : "Not yet rated",
        plain: tierMeta ? tierMeta.plain : "No find is tied to a catalog entry yet.",
        reasons: t.reasons,
      },
    };
  });
  return resolvedCache;
}

export function getResolvedHunt(slug: string): ResolvedHunt | undefined {
  return getResolvedHunts().find((h) => h.slug === slug);
}

/** The tier table, for the rule printed on the Hunts tab. */
export function getTierTable(): { n: number; name: string; plain: string }[] {
  return Object.values(TIERS as Record<number, { n: number; name: string; plain: string }>);
}

/** True when a slug names a reflection entry in the catalog. */
function isReflectionSlug(slug: string): boolean {
  if (REFLECTION_SLUG_DENYLIST.has(slug)) return true;
  const s = getSite(slug);
  return isReflectionSite(s);
}

/**
 * The finds of a hunt as they may be rendered: a find whose tie lands on
 * reflection ground is dropped (the build check fails first; this is the
 * render-side guard so no path can surface one).
 */
export function huntFindsForRender(hunt: Hunt): ResolvedFind[] {
  const r = getResolvedHunt(hunt.slug);
  return (r ? r.findsResolved : []).filter((f) => f.tie.status !== "reflection");
}

/**
 * Hunt finds tied to one catalog entry — the finds that entry's ClaimFind
 * panel can offer. Uses the build-time resolution, so a find tied through
 * an `App site` declaration appears on its entry automatically.
 * Reflection entries return none, whatever the data says.
 */
export function getHuntFindsForSite(
  siteSlug: string,
): { hunt: Hunt; find: ResolvedFind }[] {
  if (isReflectionSlug(siteSlug)) return [];
  const out: { hunt: Hunt; find: ResolvedFind }[] = [];
  for (const hunt of getResolvedHunts()) {
    for (const find of hunt.findsResolved) {
      if (find.tie.status === "tied" && find.tie.slug === siteSlug) out.push({ hunt, find });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// PLAIN TOPS (owner's ruling, Nov 19, 2026): every entry gets a short,
// plain-language top — what it is, what happened there, what you can see
// now, before-you-go facts — readable by a 12-year-old standing in a
// parking lot. The full dossier stays below under "The full record."
// Hand-written sidecar, same pattern as historic-photos.json; the
// converter does not generate it. Sample entry: st-joe-st-maries.

export interface PlainTopSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface PlainTop {
  sections: PlainTopSection[];
}

let plainTopsCache: Record<string, PlainTop> | null = null;

export function getPlainTop(slug: string): PlainTop | undefined {
  if (!plainTopsCache) {
    try {
      plainTopsCache = load<Record<string, PlainTop>>("plain-tops.json");
    } catch {
      plainTopsCache = {};
    }
  }
  return plainTopsCache[slug];
}
