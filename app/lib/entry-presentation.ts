// Source-audited presentation waves; no catalog/dossier changes. The curated sidecar preserves literal source
// excerpts, their dossier field and raw source digest; tests validate every
// selected date, event and attribution against the actual catalog.
import samplesJson from "./entry-presentation-samples.json" with { type: "json" };
import arizonaJson from "./entry-presentation-arizona.json" with { type: "json" };
import {
  getConnectedSites, getHistoricPhoto, getPublicTitle, getSite,
  type HistoricPhoto, type Site,
} from "@/lib/data";
import { entryPath } from "@/lib/seo";

export type SourceField = "story" | "thenNow" | "stillThere" | "access";
export interface SourceText { field: SourceField; text: string; sourceIndex: number }
export interface PresentationEvent extends SourceText { date: string }
export interface PresentationQuote extends SourceText {
  attribution: string;
  anchor: string;
  context: string;
  anchorField?: SourceField;
  anchorIndex?: number;
}
interface Sample {
  sourcePath: string;
  sourceSha256: string;
  dates: string[];
  glance: SourceText[];
  events: PresentationEvent[];
  quote?: PresentationQuote;
}
const samples = { ...samplesJson, ...arizonaJson } as Record<string, Sample>;

// Stable approximate ordering only. Dates remain quoted verbatim. Range/geologic
// bounds are sorting keys, not invented dates or displayed precision.
export function chronologyKey(date: string): number {
  if (/years ago|year-old/.test(date)) {
    const amounts = [...date.matchAll(/[0-9][0-9,.]*/g)].map(m=>Number(m[0].replaceAll(",","")));
    if (amounts.length) return -Math.max(...amounts) * (/million/.test(date) ? 1_000_000 : 1);
  }
  const century = date.match(/(\d+)(?:th|st|nd|rd) century/);
  if (century) return (Number(century[1])-1)*100;
  const year = date.match(/\b(\d{3,4})(?:s)?\b/);
  if (!year) return Number.POSITIVE_INFINITY;
  const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const month=months.findIndex(m=>date.includes(m));
  const day=date.match(/(?:January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2})\b/) || date.match(/^([0-9]{1,2}) /);
  return Number(year[1])+(month>=0?(month+1)/13:0)+(day?Number(day[1])/403:0);
}
export function orderedEvents(events: PresentationEvent[]): PresentationEvent[] { return [...events].sort((a,b)=>chronologyKey(a.date)-chronologyKey(b.date)); }
export interface EntryPresentation {
  quiet: boolean;
  remote: boolean;
  place: string;
  dates: string[];
  glance: SourceText[];
  events: PresentationEvent[];
  quote?: PresentationQuote;
  access: string;
}
export function getEntryPresentation(site: Site): EntryPresentation | null {
  const sample = samples[site.slug];
  if (!sample) return null;
  const remote = site.photoEligibility === "ARCHIVAL-ONLY";
  return {
    quiet: remote || site.stopType === "reflection",
    remote,
    place: [site.town, site.state].filter(Boolean).join(", "),
    dates: [...sample.dates].sort((a,b)=>chronologyKey(a)-chronologyKey(b)),
    glance: sample.glance,
    events: orderedEvents(sample.events),
    quote: sample.quote,
    access: site.access,
  };
}

export interface PresentationCard {
  site: Site;
  connection: string;
  title: string;
  href: string;
  photo?: HistoricPhoto;
  textOnlyReason?: string;
}
export function presentationCards(site: Site): PresentationCard[] {
  const view = getEntryPresentation(site);
  if (!view) return [];
  const connected = getConnectedSites(site);
  // Approved sample correction: compare two documented Texas maritime-work
  // histories without claiming the sites share a route, corridor or location.
  if (site.slug === "TX-port-isabel-lighthouse-maritime-work") {
    const port=getSite("TX-houston-ship-channel-port-work");
    if (port && site.thenNow.includes("this light could guide anyone") &&
        port.story.includes("ocean-going ships") &&
        !connected.some(c=>c.site.slug===port.slug)) {
      connected.push({site:port,connection:"Texas maritime work — keeping navigation reliable and making a channel for ocean-going ships"});
    }
  }
  return connected.map(({site: other, connection}) => {
    const photo=getHistoricPhoto(other.slug);
    return {site:other, connection, title:getPublicTitle(other.slug).name,
      href:entryPath(other), photo,
      textOnlyReason: photo ? undefined : "No verified lead photo assigned to the connected entry"};
  });
}
