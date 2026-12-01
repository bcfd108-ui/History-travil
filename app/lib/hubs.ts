// © 2026 On Old Ground — All rights reserved.
// Connection hubs: the desk's connection files, compiled by
// scripts/build-hubs.mjs into data/hubs.json, served as /hubs pages and as
// the "Part of" backlinks on member entry pages. A hub is one documented
// thread — an event, a route, a place cluster, a person's grounds — read
// across the entries it binds. The narrative and blurbs are the connection
// files' own words; nothing is composed here.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface HubEntry {
  slug: string;
  name: string;
  blurb: string;
}

export interface Hub {
  slug: string;
  tier: "events" | "routes" | "clusters" | "people";
  kind: "EVENT" | "ROUTE" | "PLACE" | "PERSON";
  path: string;
  title: string;
  hook: string;
  thread: string;
  entries: HubEntry[];
}

export const HUB_TIERS: { tier: Hub["tier"]; label: string; blurb: string }[] = [
  { tier: "events", label: "Events", blurb: "One event, read across every ground it touched." },
  { tier: "routes", label: "Routes", blurb: "One road, river, or line, stop by stop in the order the ground gives them." },
  { tier: "clusters", label: "Place clusters", blurb: "Grounds that stand together — one town, one street, one valley's work." },
  { tier: "people", label: "People", blurb: "One life, read across the grounds it moved through." },
];

let cached: Hub[] | undefined;
export function getHubs(): Hub[] {
  return (cached ??= (
    JSON.parse(readFileSync(join(process.cwd(), "data", "hubs.json"), "utf8")) as {
      hubs: Hub[];
    }
  ).hubs);
}

export function getHub(tier: string, slug: string): Hub | undefined {
  return getHubs().find((h) => h.tier === tier && h.slug === slug);
}

export function getHubsForSite(slug: string): Hub[] {
  return getHubs().filter((h) => h.entries.some((e) => e.slug === slug));
}
