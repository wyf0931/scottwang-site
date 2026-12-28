import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ArticleLayout } from "@/components/content/ArticleLayout";
import { OutlineBlock } from "@/components/content/OutlineBlock";
import { SummaryBlock } from "@/components/content/SummaryBlock";
import { frontmatterSchema, type ContentRecord } from "@/lib/content/schema";
import { getContentBySlug } from "@/lib/content/source";

const base = { title: "标题", description: "描述", date: "2026-12-28", type: "writing" };
const items = (count: number) => Array.from({ length: count }, (_, index) => `第 ${index + 1} 条脉络`);

function record(overrides: Partial<ContentRecord> = {}): ContentRecord {
  return {
    ...frontmatterSchema.parse(base),
    kind: "essay",
    slug: "sample",
    sourcePath: "content/writing/sample.md",
    raw: "",
    body: "",
    plainText: "",
    readingTime: 9,
    ...overrides,
  };
}

function markup(entry: ContentRecord) {
  return renderToStaticMarkup(createElement(ArticleLayout, { entry, content: createElement("p", null, "正文"), structuredData: {} }));
}

describe("reading aids frontmatter", () => {
  it("accepts a summary and a 3-12 item outline", () => {
    const parsed = frontmatterSchema.safeParse({ ...base, summary: "结论先行的摘要。", outline: items(3) });
    expect(parsed.success).toBe(true);
  });

  it("rejects a summary longer than 400 characters", () => {
    const parsed = frontmatterSchema.safeParse({ ...base, summary: "摘".repeat(401) });
    expect(parsed.success).toBe(false);
  });

  it("rejects fewer than three outline items", () => {
    expect(frontmatterSchema.safeParse({ ...base, outline: items(2) }).success).toBe(false);
  });

  it("rejects an outline item longer than 120 characters", () => {
    expect(frontmatterSchema.safeParse({ ...base, outline: ["长".repeat(121), ...items(2)] }).success).toBe(false);
  });

  it("rejects more than twelve outline items", () => {
    expect(frontmatterSchema.safeParse({ ...base, outline: items(13) }).success).toBe(false);
  });

  it("keeps both fields optional and reads the backfilled article", () => {
    expect(frontmatterSchema.safeParse(base).success).toBe(true);
    const entry = getContentBySlug("writing", "llm-multi-agent-orchestration-survey");
    expect(entry?.summary?.length).toBeGreaterThan(0);
    expect(entry?.outline?.length).toBe(7);
  });
});

describe("SummaryBlock", () => {
  it("renders a labelled paragraph without links", () => {
    const html = renderToStaticMarkup(createElement(SummaryBlock, { summary: "结论先行的摘要。" }));
    expect(html).toContain('aria-label="文章摘要"');
    expect(html).toContain("摘要");
    expect(html).toContain("结论先行的摘要。");
    expect(html).not.toMatch(/<a[\s>]/);
    expect(html).not.toContain("href");
  });
});

describe("OutlineBlock", () => {
  it("renders collapsed by default with plain-text items", () => {
    const html = renderToStaticMarkup(createElement(OutlineBlock, { outline: items(5) }));
    expect(html).toMatch(/^<details[^>]*>/);
    expect(html.slice(0, html.indexOf(">"))).not.toContain("open");
    expect(html).toContain("文章脉络 · 5 条");
    expect(html).toContain("<ol");
    expect(html).toContain("第 5 条脉络");
    expect(html).not.toMatch(/<a[\s>]/);
    expect(html).not.toContain("href");
    expect(html).not.toContain("#");
  });
});

describe("ArticleLayout reading aids", () => {
  it("places the summary before the outline, both above the body", () => {
    const html = markup(record({ summary: "结论先行的摘要。", outline: items(4) }));
    const summary = html.indexOf("reading-aid-summary");
    const outline = html.indexOf("reading-aid-outline");
    const body = html.indexOf("article-body");
    expect(summary).toBeGreaterThan(-1);
    expect(summary).toBeLessThan(outline);
    expect(outline).toBeLessThan(body);
  });

  it("renders nothing extra when the fields are absent", () => {
    const html = markup(record());
    expect(html).not.toContain("reading-aid");
    expect(html).not.toContain("文章脉络");
  });

  it("skips a blank summary and a short outline", () => {
    const html = markup(record({ summary: "   ", outline: items(2) }));
    expect(html).not.toContain("reading-aid");
  });
});
