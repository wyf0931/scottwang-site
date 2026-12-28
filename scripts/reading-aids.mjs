// Drafts reading aids (summary + outline) for long articles, offline-first.
// Not wired into build/test/CI: it is an authoring tool that writes files for human review.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const root = process.cwd();
const contentRoot = path.join(root, "content");
const types = ["writing", "notes", "thoughts"];
const MAX_OUTLINE = 12;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function parseArgs(argv) {
  const options = { type: undefined, slugs: [], allLong: false, dryRun: false, force: false, offline: false, limit: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--type") options.type = argv[++i];
    else if (arg === "--slug") options.slugs.push(argv[++i]);
    else if (arg === "--all-long") options.allLong = true;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--force") options.force = true;
    else if (arg === "--offline") options.offline = true;
    else if (arg === "--limit") options.limit = Number.parseInt(argv[++i], 10);
    else if (arg === "--help" || arg === "-h") options.help = true;
    else fail(`Unknown argument: ${arg}`);
  }
  if (options.type && !types.includes(options.type)) fail(`--type must be one of ${types.join(" | ")}`);
  if (options.limit !== undefined && (!Number.isInteger(options.limit) || options.limit < 1)) fail("--limit must be a positive integer");
  return options;
}

function contentFiles(type) {
  const directory = path.join(contentRoot, type);
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isFile() && /\.mdx?$/.test(entry.name)) return [path.join(directory, entry.name)];
    if (!entry.isDirectory()) return [];
    return ["index.md", "index.mdx"].map((name) => path.join(directory, entry.name, name)).filter((file) => fs.existsSync(file)).slice(0, 1);
  });
}

function slugFromFile(type, file) {
  return path.relative(path.join(contentRoot, type), file).replace(/\/index\.mdx?$/, "").replace(/\.mdx?$/, "").replaceAll(path.sep, "/");
}

function readingTime(markdown) {
  const text = markdown.replace(/```[\s\S]*?```/g, " ").replace(/\s+/g, " ").trim();
  return Math.max(1, Math.ceil(text.length / 500));
}

// Headings inside fenced code blocks are not structure, so the fences are tracked line by line.
function headings(markdown) {
  const found = [];
  let fence;
  for (const line of markdown.split("\n")) {
    const fenceMatch = /^\s*(?:`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[0].trim()[0];
      fence = fence ? (marker === fence ? undefined : fence) : marker;
      continue;
    }
    if (fence) continue;
    const match = /^#{2,3}\s+(.+)$/.exec(line.trim());
    if (match) found.push(match[1].replace(/[*_`]/g, "").replace(/\s+/g, " ").trim());
  }
  return found;
}

function outlineFrom(body) {
  const seen = new Set();
  const items = headings(body).filter((heading) => {
    if (seen.has(heading)) return false;
    seen.add(heading);
    return true;
  });
  if (items.length < 3) return undefined;
  return items.slice(0, MAX_OUTLINE).map((item) => (item.length > 120 ? `${item.slice(0, 119)}…` : item));
}

function plan(type, file) {
  const raw = fs.readFileSync(file, "utf8");
  const parsed = matter(raw);
  if (parsed.data.draft === true) return undefined;
  const slug = slugFromFile(type, file);
  const body = parsed.content;
  const entry = { type, slug, file, raw, data: parsed.data, body, readingTime: readingTime(body), headings: headings(body).length };
  entry.needsSummary = !(typeof parsed.data.summary === "string" && parsed.data.summary.trim().length > 0);
  entry.needsOutline = !(Array.isArray(parsed.data.outline) && parsed.data.outline.length >= 3);
  return entry;
}

function selectEntries(options) {
  const selected = [];
  for (const type of types) {
    if (options.type && options.type !== type) continue;
    for (const file of contentFiles(type)) {
      const entry = plan(type, file);
      if (!entry) continue;
      if (options.slugs.length > 0 && !options.slugs.includes(entry.slug)) continue;
      if (options.slugs.length === 0 && !options.allLong) continue;
      if (options.allLong && !(entry.readingTime >= 8 || entry.headings >= 3)) continue;
      selected.push(entry);
    }
  }
  return selected.sort((a, b) => b.readingTime - a.readingTime).slice(0, options.limit ?? Number.POSITIVE_INFINITY);
}

function credentials() {
  const apiKey = process.env.OPENAI_API_KEY || process.env.DEEPSEEK_API_KEY;
  const baseUrl = process.env.OPENAI_BASE_URL || (process.env.DEEPSEEK_API_KEY && !process.env.OPENAI_API_KEY ? "https://api.deepseek.com/v1" : "https://api.openai.com/v1");
  const model = process.env.READING_AIDS_MODEL || (process.env.DEEPSEEK_API_KEY && !process.env.OPENAI_API_KEY ? "deepseek-chat" : "gpt-4o-mini");
  return { apiKey, baseUrl: baseUrl.replace(/\/$/, ""), model };
}

function requireCredentials() {
  const { apiKey } = credentials();
  if (apiKey) return;
  fail("Missing model credentials: set OPENAI_API_KEY or DEEPSEEK_API_KEY (optionally OPENAI_BASE_URL, READING_AIDS_MODEL). Nothing was written.");
}

async function draftSummary(entry, config) {
  const excerpt = entry.body.replace(/```[\s\S]*?```/g, " ").replace(/\s+/g, " ").trim().slice(0, 6000);
  const reply = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${config.apiKey}` },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.2,
      messages: [
        { role: "system", content: "你在为一篇中文长文写摘要。结论先行，2-4 句，中文不超过 120 字，只输出摘要正文，不要标题、不要项目符号、不要 Markdown。若原文是译文，保留必要英文术语。" },
        { role: "user", content: `标题：${entry.data.title}\n描述：${entry.data.description}\n\n正文摘录：\n${excerpt}` },
      ],
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!reply.ok) throw new Error(`model request failed: HTTP ${reply.status}`);
  const payload = await reply.json();
  const text = payload?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || text.trim().length === 0) throw new Error("model returned an empty summary");
  return text.replace(/\s+/g, " ").trim().slice(0, 400);
}

function quote(value) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\s+/g, " ").trim()}"`;
}

// Inserts the new keys just before the closing delimiter, so existing field order is preserved.
// The regex match already contains the closing "---", so the addition must be spliced in ahead of it.
function withFrontmatterBlock(raw, lines) {
  const match = /^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/.exec(raw);
  if (!match) return undefined;
  const block = match[0];
  const closing = block.length - 3; // the closing "---" is always the tail of the match
  const eol = block.slice(closing - 2, closing) === "\r\n" ? "\r\n" : "\n";
  const body = raw.slice(block.length);
  if (lines.length === 0) return raw;
  const head = block.slice(0, closing); // ends with the newline before the closing "---"
  return `${head}${lines.join(eol)}${eol}${block.slice(closing)}${body}`;
}

function serialize(changes) {
  const lines = [];
  if (changes.summary !== undefined) lines.push(`summary: ${quote(changes.summary)}`);
  if (changes.outline !== undefined) {
    lines.push("outline:");
    for (const item of changes.outline) lines.push(`  - ${quote(item)}`);
  }
  return lines;
}

function report(label, message) {
  console.log(`${label} ${message}`);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log("Usage: node scripts/reading-aids.mjs [--type writing|notes|thoughts] [--slug <slug> ...] [--all-long] [--limit N] [--offline] [--dry-run] [--force]");
    return;
  }
  if (options.slugs.length === 0 && !options.allLong) fail("Nothing selected: pass --slug <slug> (repeatable) or --all-long.");

  const entries = selectEntries(options);
  if (entries.length === 0) fail("No content matched the selection.");

  const pending = entries.filter((entry) => options.force || entry.needsSummary || entry.needsOutline);
  if (pending.length === 0) {
    report("0 files changed", `(${entries.length} already have summary and outline; use --force to overwrite)`);
    return;
  }

  const wantsSummary = pending.some((entry) => options.force || entry.needsSummary);
  const online = !options.offline && wantsSummary;
  if (online) requireCredentials();
  const config = online ? credentials() : undefined;

  let changed = 0;
  for (const entry of pending) {
    const changes = {};
    if (options.force || entry.needsOutline) {
      const outline = outlineFrom(entry.body);
      if (outline) changes.outline = outline;
      else report("skip outline", `${entry.type}/${entry.slug} has fewer than 3 headings`);
    }
    if (config && (options.force || entry.needsSummary)) {
      try {
        changes.summary = await draftSummary(entry, config);
      } catch (error) {
        report("skip summary", `${entry.type}/${entry.slug}: ${error.message}`);
      }
    }
    const lines = serialize(changes);
    if (lines.length === 0) {
      report("skip", `${entry.type}/${entry.slug}: nothing to write`);
      continue;
    }
    const next = withFrontmatterBlock(entry.raw, lines);
    if (!next) {
      report("skip", `${entry.type}/${entry.slug}: no frontmatter block to extend`);
      continue;
    }
    const relative = path.relative(root, entry.file);
    const fields = Object.keys(changes).join(" + ");
    if (options.dryRun) {
      report("would write", `${relative} (${fields}${changes.outline ? `, ${changes.outline.length} outline items` : ""})`);
      continue;
    }
    fs.writeFileSync(entry.file, next);
    changed += 1;
    report("wrote", `${relative} (${fields}${changes.outline ? `, ${changes.outline.length} outline items` : ""})`);
  }

  if (options.dryRun) report("dry run", `no files written (${pending.length} would change)`);
  else report(`${changed} files changed`, `(${pending.length - changed} skipped)`);
}

const invokedPath = process.argv[1] ? fs.realpathSync(process.argv[1]) : undefined;
if (invokedPath === fs.realpathSync(fileURLToPath(import.meta.url))) await main();

// Exported for the regression test that pins the insertion point inside the frontmatter block.
export { withFrontmatterBlock };
