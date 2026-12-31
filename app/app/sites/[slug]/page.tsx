import { notFound } from "next/navigation";
import SiteArticle from "@/components/SiteArticle";
import { getSite, getSites } from "@/lib/data";
import { entryDescription, entryTitle, entryImage, entryUrl, SITE_NAME } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getSites().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = getSite(slug);
  if (!site) return { title: SITE_NAME };
  const title = entryTitle(site);
  const image = entryImage(site);
  const description = entryDescription(site);
  return {
    title,
    description,
    alternates: { canonical: `/sites/${site.slug}` },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title,
      description,
      url: entryUrl(site),
      ...(image ? { images: [image] } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image.url] } : {}) },
  };
}

export default async function SitePage({params}:{params:Promise<{slug:string}>}) {
  const site=getSite((await params).slug);
  if (!site) notFound();
  return <SiteArticle site={site}/>;
}
