// Twelve-route preview only. The curated sidecar preserves literal source
// excerpts, their dossier field and raw source digest; tests validate every
// selected date, event and attribution against the actual catalog.
import samplesJson from "./entry-presentation-samples.json" with { type: "json" };
import {
  getConnectedSites, getHistoricPhoto, getPublicTitle,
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
}
interface Sample {
  sourcePath: string;
  sourceSha256: string;
  dates: string[];
  glance: SourceText[];
  events: PresentationEvent[];
  quote?: PresentationQuote;
}
const samples = samplesJson as Record<string, Sample>;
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
    dates: sample.dates,
    glance: sample.glance,
    events: sample.events,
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
}
export function presentationCards(site: Site): PresentationCard[] {
  const view = getEntryPresentation(site);
  if (!view) return [];
  return getConnectedSites(site).map(({site: other, connection}) => ({
    site: other,
    connection,
    title: getPublicTitle(other.slug).name,
    href: entryPath(other),
    // Reflection/archive samples are intentionally plain. An unrelated or
    // attribution-limited substitute photo is never used.
    photo: view.quiet || other.stopType === "reflection" || other.photoEligibility === "ARCHIVAL-ONLY"
      ? undefined : getHistoricPhoto(other.slug),
  }));
}
