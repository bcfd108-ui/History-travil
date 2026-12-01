// © 2026 On Old Ground — All rights reserved.
import { Crumbs, IndexLink } from "@/components/Browse";
import { getHubs, HUB_TIERS } from "@/lib/hubs";

export const metadata = {
  title: "Connection hubs — On Old Ground",
  description:
    "The threads that bind the catalog: events, routes, place clusters, and people's grounds, each read across the entries it connects.",
  alternates: { canonical: "/hubs" },
};

export default function HubsIndex() {
  const hubs = getHubs();
  return (
    <>
      <Crumbs items={[{ name: "Home", href: "/" }, { name: "Hubs" }]} />
      <h1>Connection hubs</h1>
      <p className="lede">
        Single entries are single grounds. These hubs are the threads the research record
        itself draws between them — one event across its grounds, one road stop by stop, one
        town&apos;s buildings in sequence, one life across the places it touched.
      </p>
      {HUB_TIERS.map(({ tier, label, blurb }) => {
        const group = hubs.filter((h) => h.tier === tier);
        if (!group.length) return null;
        return (
          <section key={tier}>
            <h2>{label}</h2>
            <p className="small">{blurb}</p>
            <div className="index-grid">
              {group.map((h) => (
                <IndexLink key={h.path} href={h.path} label={h.title} count={h.entries.length} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
