import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllTravel, travelArtworkPath, travelPath } from "@/lib/content/travel";

export const metadata: Metadata = {
  title: "Travel",
  description: "ScottWang 的旅行与旧城记录：以实景照片为参照画下来的桥、楼与城。",
  alternates: { canonical: "/travel" },
};

export default function TravelPage() {
  const exhibits = getAllTravel();
  return <section className="travel-page"><p className="eyebrow accent">/ places worth drawing twice</p><h1>Travel</h1><p className="lead">走过的地方，用实景照片作参照重新画一遍。每件作品是一页独立的交互长卷，另配一组可以单看的大图。</p><div className="travel-grid">{exhibits.map((exhibit) => <article className="travel-card" key={exhibit.slug}><figure><Image src={exhibit.cover.src} alt={exhibit.cover.title} width={1600} height={1067} sizes="(max-width: 720px) 100vw, 50vw" /></figure><div className="travel-card-body"><div className="project-meta"><span>{exhibit.place}</span><span>{exhibit.period ?? String(exhibit.date.getFullYear())}</span></div><h2><Link href={travelPath(exhibit.slug)}>{exhibit.title}</Link></h2><p>{exhibit.description}</p><div className="travel-card-links"><Link href={travelPath(exhibit.slug)}>作品与画记 →</Link><a href={travelArtworkPath(exhibit.slug)} target="_blank" rel="noreferrer">{exhibit.artworkLabel} ↗</a></div></div></article>)}</div></section>;
}
