import { CatalogBrowse } from "@/components/Browse";
import { inState, query, stateUrl, selection, pageNumber, url, pathName, type RawQuery } from "@/lib/browse";
import { sectionDescription, SITE_NAME } from "@/lib/seo";
type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<RawQuery>;
};
export async function generateMetadata({ params, searchParams }: Props) {
  const { code } = await params;
  const p = query(await searchParams);
  const rows = inState(code);
  const state = rows[0]?.state || "State";
  const view = ["theme", "stop"].includes(p.view) ? p.view : "area";
  const items = p.group ? selection({from: view, group: p.group, state: code}) : rows;
  const n = pageNumber(p.page, items.length);
  const label = p.group ? pathName(p.group) + ", " + state : state;
  const title = label + (n > 1 ? " — Page " + n : "") + " — " + SITE_NAME;
  const description = sectionDescription(label + (n > 1 ? " (page " + n + ")" : ""), items);
  const canonical = url(stateUrl(code), {view: p.group || view !== "area" ? view : "", group: p.group || "", page: n > 1 ? String(n) : ""});
  return { title, description, alternates: {canonical}, openGraph: {title, description, url: canonical}, twitter: {card: "summary", title, description} };
}
export default async function StatePage({ params, searchParams }: Props) {
  return (
    <CatalogBrowse
      code={(await params).code.toUpperCase()}
      p={query(await searchParams)}
    />
  );
}
