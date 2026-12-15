// © 2026 On Old Ground — All rights reserved.
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumbs } from "@/components/Browse";
import { catalog } from "@/lib/browse";
import { getPublicTitle } from "@/lib/data";
import { getHub, getHubs, HUB_TIERS } from "@/lib/hubs";
import { Md } from "@/lib/md";
import { plainText, SITE_NAME, trimForMeta } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getHubs().map((h) => ({ tier: h.tier, slug: h.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tier: string; slug: string }>;
}) {
  const { tier, slug } = await params;
  const hub = getHub(tier, slug);
  if (!hub) return { title: SITE_NAME };
  const title = `${hub.title} — ${SITE_NAME}`;
  const description = trimForMeta(plainText(hub.hook || hub.thread));
  return {
    title,
    description,
    alternates: { canonical: hub.path },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title,
      description,
      url: hub.path,
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function HubPage({
  params,
}: {
  params: Promise<{ tier: string; slug: string }>;
}) {
  const { tier, slug } = await params;
  const hub = getHub(tier, slug);
  if (!hub) notFound();
  const tierLabel = HUB_TIERS.find((t) => t.tier === hub.tier)?.label || hub.tier;
  const rows = new Map(catalog().map((r) => [r.slug, r]));
  return (
    <article>
      <Crumbs
        items={[
          { name: "Home", href: "/" },
          { name: "Hubs", href: "/hubs" },
          { name: tierLabel, href: "/hubs" },
          { name: hub.title },
        ]}
      />
      <h1>{hub.title}</h1>
      {hub.hook && <p className="lede">{hub.hook}</p>}
      {hub.tier === "clusters" &&
        hub.slug === "lewiston-confluence-depot-main-normal-hill-1855-1917" && (
          <figure style={{ margin: "1.5rem 0" }}>
            <Image
              src="/maps/lewiston-confluence-house-map-v1.png"
              alt="Map of the Snake and Clearwater rivers meeting between Clarkston, Washington, and Lewiston, Idaho."
              width={1868}
              height={1542}
              unoptimized
              style={{ display: "block", width: "100%", height: "auto" }}
            />
            <figcaption className="small">
              Lewiston Confluence · Map data ©{" "}
              <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>
            </figcaption>
          </figure>
        )}
      <Md text={hub.thread} />
      <h2>The entries on this ground</h2>
      <div className="rows">
        {hub.entries.map((e) => {
          const row = rows.get(e.slug);
          return (
            <Link key={e.slug} className="row" href={`/sites/${e.slug}`}>
              <span className="t">{getPublicTitle(e.slug).name}</span>
              <span className="small">
                {[row?.town || row?.county, row?.state].filter(Boolean).join(", ")}
                {row?.stopType === "reflection" ? " · Reflection stop" : ""}
              </span>
              {e.blurb && <span>{e.blurb}</span>}
            </Link>
          );
        })}
      </div>
      <p className="small">
        This hub is compiled from the desk&apos;s connection file for this thread — the
        narrative and the entry lines are the research record&apos;s own words, with the
        evidence and the printed gaps held in the file behind each entry&apos;s dossier.
      </p>
    </article>
  );
}
