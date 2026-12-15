import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getAllTravel, getTravelBySlug, travelArtworkPath, travelArtworkSourcePath, travelPath, travelSlugPattern } from "@/lib/content/travel";
import { site } from "@/lib/seo/site";
import sitemap from "@/app/sitemap";

const publicFile = (url: string) => path.join(process.cwd(), "public", url);

describe("travel exhibits", () => {
  it("loads every published exhibit with a URL-safe slug", () => {
    const exhibits = getAllTravel();
    expect(exhibits.map((exhibit) => exhibit.slug)).toEqual(expect.arrayContaining(["yunlong-qiao", "huili-chaomu"]));
    expect(exhibits.filter((exhibit) => !travelSlugPattern.test(exhibit.slug))).toEqual([]);
    expect(getTravelBySlug("yunlong-qiao")).toMatchObject({ place: "甘肃 · 榆中 · 兴隆山" });
    expect(getTravelBySlug("huili-chaomu")).toMatchObject({ place: "四川 · 凉山 · 会理古城" });
  });

  it("publishes each standalone artwork as a self-contained page", () => {
    for (const exhibit of getAllTravel()) {
      const file = travelArtworkSourcePath(exhibit.slug);
      expect(fs.existsSync(file)).toBe(true);
      // The artwork is authored elsewhere and shipped byte-for-byte, so the only
      // contract worth asserting is that the file is really the finished piece.
      const html = fs.readFileSync(file, "utf8");
      expect(html.startsWith("<!doctype html")).toBe(true);
      expect(html).toContain(exhibit.title.split(" · ")[0]);
      expect(html.length).toBeGreaterThan(1_000_000);
    }
  });

  it("serves each artwork at a route the static host can resolve", async () => {
    // Vercel never maps a request for a `.html` path to a file, so the artwork URL
    // must not end in `.html` and must be a prerendered route instead of a public file.
    const urls = getAllTravel().map((exhibit) => travelArtworkPath(exhibit.slug));
    expect(urls.filter((url) => url.endsWith(".html"))).toEqual([]);
    expect(urls).toEqual(getAllTravel().map((exhibit) => `/travel/${exhibit.slug}/artwork.htm`));
    const route = await import("@/app/travel/[slug]/artwork.htm/route");
    expect(route.generateStaticParams()).toEqual(getAllTravel().map((exhibit) => ({ slug: exhibit.slug })));
    expect(route.dynamicParams).toBe(false);
  });

  it("ships every image the pages reference", () => {
    const referenced = getAllTravel().flatMap((exhibit) => [exhibit.cover, ...(exhibit.panorama ? [exhibit.panorama] : []), ...exhibit.gallery].map((image) => image.src));
    expect(referenced.length).toBeGreaterThan(0);
    expect(referenced.filter((src) => !fs.existsSync(publicFile(src)))).toEqual([]);
    expect(referenced.filter((src) => fs.statSync(publicFile(src)).size === 0)).toEqual([]);
  });

  it("is reachable from the primary navigation, the sitemap and the feeds", () => {
    expect(site.navigation.map((item) => item.href)).toContain("/travel");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/travel`);
    expect(urls).toEqual(expect.arrayContaining(getAllTravel().map((exhibit) => `${site.url}${travelPath(exhibit.slug)}`)));
  });
});
