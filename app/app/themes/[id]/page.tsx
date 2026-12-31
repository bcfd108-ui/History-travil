import { notFound } from "next/navigation";
import { Crumbs, GroundGroups, IndexLink, Pager } from "@/components/Browse";
import {
  PAGE,
  buckets,
  countLabel,
  pageNumber,
  pathName,
  query,
  selection,
  themeId,
  themeList,
  themeUrl,
  url,
  type RawQuery,
} from "@/lib/browse";
import { sectionDescription, SITE_NAME } from "@/lib/seo";
type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<RawQuery>;
};
export async function generateMetadata({ params, searchParams }: Props) {
  const { id } = await params;
  const theme = themeList().find(t => themeId(t) === id);
  if (!theme) return {title: "Theme — " + SITE_NAME};
  const rows = selection({from: "theme", group: theme});
  const n = pageNumber(query(await searchParams).page, rows.length);
  const label = pathName(theme) + (n > 1 ? " — Page " + n : "");
  const title = label + " — " + SITE_NAME;
  const description = sectionDescription(label, rows);
  const canonical = url(themeUrl(theme), {page: n > 1 ? String(n) : ""});
  return {title, description, alternates: {canonical}, openGraph: {title, description, url: canonical}, twitter: {card: "summary", title, description}};
}
export default async function Theme({ params, searchParams }: Props) {
  const { id } = await params;
  const theme = themeList().find((t) => themeId(t) === id);
  if (!theme) notFound();
  const ctx = { from: "theme", group: theme };
  const rows = selection(ctx);
  const states = buckets(rows, (r) => [r.state]);
  const n = pageNumber(query(await searchParams).page, rows.length);
  return (
    <>
      <Crumbs
        items={[{ name: "Themes", href: "/themes" }, { name: pathName(theme) }]}
      />
      <h1>{pathName(theme)}</h1>
      <p className="index-total">{countLabel(rows.length)}</p>
      {states.length > 1 && rows.length > PAGE && (
        <details className="state-fold">
          <summary>Jump to a state</summary>
          <div className="index-grid">
            {states.map(([name, members]) => {
              const firstPage = Math.floor(rows.indexOf(members[0]) / PAGE) + 1;
              const href =
                url(themeUrl(theme), { page: String(firstPage) }) +
                "#state-" +
                members[0].stateCode;
              return (
                <IndexLink
                  key={name}
                  href={href}
                  label={name}
                  count={members.length}
                />
              );
            })}
          </div>
        </details>
      )}
      <GroundGroups rows={rows.slice((n - 1) * PAGE, n * PAGE)} ctx={ctx} />
      <Pager
        n={n}
        total={rows.length}
        link={(i) => url(themeUrl(theme), { page: i > 1 ? String(i) : "" })}
      />
    </>
  );
}
