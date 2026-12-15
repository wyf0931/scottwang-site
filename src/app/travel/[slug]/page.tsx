import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { renderMdx } from "@/lib/content/markdown";
import { getAllTravel, getTravelBySlug, travelArtworkPath, travelPath } from "@/lib/content/travel";
import { site } from "@/lib/seo/site";

export const dynamicParams = false;
export function generateStaticParams() { return getAllTravel().map((exhibit) => ({ slug: exhibit.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const exhibit = getTravelBySlug((await params).slug);
  if (!exhibit) return {};
  return { title: exhibit.title, description: exhibit.description, alternates: { canonical: travelPath(exhibit.slug) }, openGraph: { type: "article", title: exhibit.title, description: exhibit.description, images: [exhibit.cover.src] } };
}

export default async function TravelDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const exhibit = getTravelBySlug((await params).slug);
  if (!exhibit) notFound();
  const body = await renderMdx(exhibit.body);
  const hero = exhibit.panorama ?? exhibit.cover;
  const others = getAllTravel().filter((entry) => entry.slug !== exhibit.slug);
  const jsonLd = { "@context": "https://schema.org", "@type": "VisualArtwork", name: exhibit.title, description: exhibit.description, artform: "数字绘画", dateCreated: exhibit.date.toISOString(), creator: { "@type": "Person", name: site.author, url: site.url }, url: `${site.url}${travelPath(exhibit.slug)}`, image: [exhibit.cover.src, ...exhibit.gallery.map((image) => image.src)] };
  return <article className="travel-detail">
    <header className="travel-detail-header">
      <p className="eyebrow accent">/ travel</p>
      <h1>{exhibit.title}</h1>
      <p className="lead">{exhibit.description}</p>
      <div className="project-meta"><span>{exhibit.place}</span><time dateTime={exhibit.date.toISOString()}>{exhibit.period ?? exhibit.date.toLocaleDateString("zh-CN")}</time></div>
      <div className="travel-actions"><a className="button button-primary" href={travelArtworkPath(exhibit.slug)} target="_blank" rel="noreferrer">{exhibit.artworkLabel} ↗</a><a className="button" href={hero.src} target="_blank" rel="noreferrer">{hero.title} ↗</a></div>
      {exhibit.artworkNote && <p className="travel-note">{exhibit.artworkNote}</p>}
    </header>
    <figure className="travel-hero"><Image src={hero.src} alt={hero.title} width={exhibit.panorama ? 3232 : 1536} height={exhibit.panorama ? 2460 : 1024} sizes="(max-width: 1280px) 100vw, 1180px" priority />{hero.caption && <figcaption><span>{hero.title}</span>{hero.caption}</figcaption>}</figure>
    <div className="article-body">{body}</div>
    {exhibit.gallery.length > 0 && <section className="travel-gallery" aria-label="单幅作品"><div className="section-label"><span>单幅</span><span>{exhibit.gallery.length} 幅 · 点开看原图</span></div><div className="travel-gallery-grid">{exhibit.gallery.map((image) => <figure className="travel-figure" key={image.src}><a href={image.src} target="_blank" rel="noreferrer"><Image src={image.src} alt={image.title} width={1536} height={1024} sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw" /></a><figcaption><span>{image.title}</span>{image.caption && <small>{image.caption}</small>}</figcaption></figure>)}</div></section>}
    {exhibit.sources.length > 0 && <section className="travel-sources" aria-label="实景与文献参照"><div className="section-label"><span>参照</span><span>{exhibit.sources.length} 条</span></div><ul>{exhibit.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}</ul></section>}
    {others.length > 0 && <nav className="travel-more" aria-label="其他作品">{others.map((entry) => <Link href={travelPath(entry.slug)} key={entry.slug}>← {entry.title}</Link>)}</nav>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
  </article>;
}
