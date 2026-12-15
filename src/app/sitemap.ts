import type { MetadataRoute } from "next";
import { getAllContent } from "@/lib/content/source";
import { contentPath } from "@/lib/content/paths";
import { site } from "@/lib/seo/site";
import { getAllProjects, projectPath } from "@/lib/content/projects";
import { getAllTravel, travelPath } from "@/lib/content/travel";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "/content", "/writing", "/notes", "/thoughts", "/projects", "/travel", "/sites", "/about", "/tags", "/series", "/archive"].map((path) => ({ url: `${site.url}${path}`, lastModified: new Date() }));
  const content = getAllContent();
  const projects = getAllProjects().map((project) => ({ url: `${site.url}${projectPath(project.slug)}`, lastModified: project.date }));
  const travel = getAllTravel().map((exhibit) => ({ url: `${site.url}${travelPath(exhibit.slug)}`, lastModified: exhibit.date }));
  return [...fixed, ...projects, ...travel, ...content.map((entry) => ({ url: `${site.url}${contentPath(entry.type, entry.slug)}`, lastModified: entry.updated ?? entry.date }))];
}
