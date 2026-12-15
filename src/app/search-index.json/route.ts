import { getAllContent } from "@/lib/content/source";
import { contentPath } from "@/lib/content/paths";
import { site } from "@/lib/seo/site";
import { getAllProjects, projectPath } from "@/lib/content/projects";
import { getAllSites } from "@/lib/content/sites";
import { getAllTravel, travelPath } from "@/lib/content/travel";

export const dynamic = "force-static";

export function GET() {
  const documents: Array<{ id: string; title: string; description: string; body: string; type: string; tags: string; date: string; url: string }> = getAllContent().map((entry) => ({
    id: `${entry.type}-${entry.slug}`,
    title: entry.title,
    description: entry.description,
    body: entry.plainText,
    type: entry.kind as string,
    tags: [entry.kind, entry.resourceType, ...entry.tags].filter(Boolean).join(" "),
    date: entry.date.toISOString(),
    url: `${site.url}${contentPath(entry.type, entry.slug)}`,
  })).concat(getAllProjects().map((project) => ({ id: `project-${project.slug}`, title: project.title, description: project.description, body: project.body, type: "projects", tags: `${project.visibility} ${project.stack.join(" ")}`, date: project.date.toISOString(), url: `${site.url}${projectPath(project.slug)}` }))).concat(getAllTravel().map((exhibit) => ({ id: `travel-${exhibit.slug}`, title: exhibit.title, description: exhibit.description, body: `${exhibit.body} ${exhibit.gallery.map((image) => `${image.title} ${image.caption ?? ""}`).join(" ")}`.trim(), type: "travel", tags: `travel ${exhibit.place} ${exhibit.tags.join(" ")}`.trim(), date: exhibit.date.toISOString(), url: `${site.url}${travelPath(exhibit.slug)}` }))).concat(getAllSites().map((entry) => ({ id: `site-${entry.slug}`, title: entry.title, description: entry.description, body: `${entry.body} ${entry.license ?? ""}`.trim(), type: "sites", tags: `site ${entry.license ?? ""} ${entry.github ?? ""} ${entry.tags.join(" ")}`.trim(), date: entry.date.toISOString(), url: `${site.url}/sites#${entry.slug}` })));
  return Response.json(documents, { headers: { "Cache-Control": "public, max-age=3600" } });
}
