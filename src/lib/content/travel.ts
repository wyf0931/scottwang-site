import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { CONTENT_ROOT } from "./paths";

const TRAVEL_ROOT = path.join(CONTENT_ROOT, "travel");

const travelImageSchema = z.object({
  // A path inside `public/`, e.g. /travel/yunlong-qiao/cover.webp.
  src: z.string().startsWith("/", "Expected a path inside public/, e.g. /travel/<slug>/cover.webp"),
  title: z.string().min(1),
  caption: z.string().min(1).optional(),
});

const travelSourceSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
});

export const travelSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  date: z.coerce.date(),
  place: z.string().min(1),
  period: z.string().min(1).optional(),
  artworkLabel: z.string().min(1).default("进入作品"),
  artworkNote: z.string().min(1).optional(),
  cover: travelImageSchema,
  panorama: travelImageSchema.optional(),
  gallery: z.array(travelImageSchema).default([]),
  sources: z.array(travelSourceSchema).default([]),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});

export type TravelImage = z.infer<typeof travelImageSchema>;
export type TravelRecord = z.infer<typeof travelSchema> & { slug: string; body: string; raw: string };

// Slugs become public URLs, so they stay lowercase kebab-case like every other route.
export const travelSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function getAllTravel(includeDrafts = false): TravelRecord[] {
  if (!fs.existsSync(TRAVEL_ROOT)) return [];
  return fs.readdirSync(TRAVEL_ROOT).filter((file) => file.endsWith(".md")).map((file): TravelRecord => {
    const raw = fs.readFileSync(path.join(TRAVEL_ROOT, file), "utf8");
    const parsed = matter(raw);
    return { ...travelSchema.parse(parsed.data), slug: file.replace(/\.md$/, ""), body: parsed.content.trim(), raw };
  }).filter((entry) => includeDrafts || !entry.draft)
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
}

export function getTravelBySlug(slug: string, includeDrafts = false) {
  return getAllTravel(includeDrafts).find((entry) => entry.slug === slug);
}

export function travelPath(slug: string) {
  return `/travel/${slug}`;
}

// The artwork is a self-contained HTML page authored outside this repository. It is
// published byte-for-byte by a route handler rather than served from `public/`: on
// Vercel, requests for a `.html` path never resolve to a file (they fall through to
// the app's own routing), so a public HTML page is unreachable. A prerendered route
// at a non-`.html` path is a registered static route and is served as-is.
export function travelArtworkSourcePath(slug: string) {
  return path.join(CONTENT_ROOT, "travel", slug, "artwork.html");
}

export function travelArtworkPath(slug: string) {
  return `/travel/${slug}/artwork.htm`;
}
