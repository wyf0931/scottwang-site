import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";
import { afterAll, expect, it } from "vitest";

// `scripts/reading-aids.mjs` is plain ESM (allowJs is off), so the regression test drives the exported
// helper through node in a temp workspace instead of importing it into the TS test graph.
const scriptUrl = pathToFileURL(path.join(process.cwd(), "scripts", "reading-aids.mjs")).href;
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "reading-aids-script-"));
const driver = path.join(workspace, "driver.mjs");

fs.writeFileSync(
  driver,
  [
    'import fs from "node:fs";',
    `const { withFrontmatterBlock } = await import(${JSON.stringify(scriptUrl)});`,
    "const [input, output, lines] = process.argv.slice(2);",
    'const next = withFrontmatterBlock(fs.readFileSync(input, "utf8"), JSON.parse(lines));',
    "fs.writeFileSync(output, next);",
  ].join("\n"),
);

const fields = ['title: "样例"', 'description: "描述"', 'date: "2026-12-28"', 'type: "writing"', 'draft: false'];
const body = "\n## 第一节\n\n正文一\n\n## 第二节\n\n正文二\n\n## 第三节\n\n正文三\n";
const fixture = (eol: string) => `---${eol}${fields.join(eol)}${eol}---${eol}${body.replaceAll("\n", eol)}`;

const fixtures: Record<string, string> = {
  lf: fixture("\n"),
  crlf: fixture("\r\n"),
  withoutTrailingNewline: fixture("\n").replace(/\n$/, ""),
};
const additions = ['summary: "新摘要。"', "outline:", '  - "其一"', '  - "其二"', '  - "其三"'];

afterAll(() => {
  fs.rmSync(workspace, { recursive: true, force: true });
});

it("inserts new frontmatter keys before the closing delimiter and leaves the body byte-identical", () => {
  for (const [name, raw] of Object.entries(fixtures)) {
    const input = path.join(workspace, `${name}.md`);
    const output = path.join(workspace, `${name}.out.md`);
    fs.writeFileSync(input, raw);
    execFileSync(process.execPath, [driver, input, output, JSON.stringify(additions)], { stdio: "pipe" });

    const next = fs.readFileSync(output, "utf8");
    const before = matter(raw);
    const after = matter(next);

    // The new keys are inside the block gray-matter parses, so content validation sees them.
    expect(after.data.summary).toBe("新摘要。");
    expect(after.data.outline).toEqual(["其一", "其二", "其三"]);

    // Existing fields keep their order; the new keys are appended, never interleaved.
    expect(Object.keys(after.data)).toEqual([...Object.keys(before.data), "summary", "outline"]);

    // The body is untouched and the new lines sit above the closing delimiter, not after it.
    expect(after.content).toBe(before.content);
    expect(next.endsWith(before.content)).toBe(true);
    const closing = next.lastIndexOf("\n---");
    expect(next.slice(0, closing)).toContain("outline:");
    expect(next.slice(closing)).not.toContain("outline:");

    // The file's newline style is preserved (CRLF stays CRLF all the way through).
    if (name === "crlf") expect(next.replaceAll("\r\n", "")).not.toContain("\n");
    if (name === "withoutTrailingNewline") expect(next.endsWith("正文三")).toBe(true);
  }
});
