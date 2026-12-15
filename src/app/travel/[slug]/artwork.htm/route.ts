import fs from "node:fs";
import { getAllTravel, travelArtworkSourcePath, travelSlugPattern } from "@/lib/content/travel";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() { return getAllTravel().map((exhibit) => ({ slug: exhibit.slug })); }

// Publishes `content/travel/<slug>/artwork.html` byte-for-byte at
// `/travel/<slug>/artwork.htm`. The body is prerendered at build time, so the
// deployed response is the finished artwork and nothing here touches its markup.
// The route exists because Vercel never resolves a request for a `.html` path to a
// file: those requests fall through to the app router and end in a 404, so the page
// cannot be shipped from `public/` and cannot keep its `.html` URL.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!travelSlugPattern.test(slug) || !getAllTravel().some((exhibit) => exhibit.slug === slug)) return new Response("Not found", { status: 404 });
  const source = travelArtworkSourcePath(slug);
  if (!fs.existsSync(source)) return new Response(`Missing artwork for ${slug}`, { status: 404 });
  return new Response(fs.readFileSync(source), { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
