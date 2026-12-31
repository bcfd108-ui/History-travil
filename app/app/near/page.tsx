import { getSites, getVisitableAnchor } from "@/lib/data";
import NearHere, { type NearRow } from "@/components/NearHere";

export const metadata = {
  description: "Find researched places near you with recorded coordinates and a documented lawful visitable anchor.", title: "Near Here — On Old Ground", alternates: { canonical: "/near" } };

export default function NearPage() {
  // Only entries with recorded coordinates AND a derivable visitable anchor
  // are offered as ground to stand on. Blank coordinates stay blank — the
  // list is short because the record is honest, not because the app is thin.
  const rows: NearRow[] = [];
  for (const s of getSites()) {
    if (!s.mapPoint) continue;
    const anchor = getVisitableAnchor(s);
    if (!anchor) continue;
    rows.push({
      slug: s.slug,
      title: s.title,
      town: s.town,
      state: s.state,
      stopType: s.stopType,
      approach: anchor.approach,
      lat: s.mapPoint.lat,
      lon: s.mapPoint.lon,
    });
  }

  return (
    <>
      <h1>Near Here</h1>
      <NearHere rows={rows} />
    </>
  );
}
