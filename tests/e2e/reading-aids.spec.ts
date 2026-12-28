import { expect, test } from "@playwright/test";

const article = "/writing/llm-multi-agent-orchestration-survey";

test("summary is visible and the outline starts collapsed", async ({ page }) => {
  await page.goto(article);
  const summary = page.getByRole("complementary", { name: "文章摘要" });
  await expect(summary).toBeVisible();
  await expect(summary).toContainText("摘要");

  const outline = page.locator("details.reading-aid-outline");
  await expect(outline).toHaveCount(1);
  await expect(outline).toHaveJSProperty("open", false);
  await expect(outline.locator("> summary")).toContainText("文章脉络 · 7 条");
  await expect(outline.locator(".reading-aid-list li").first()).toBeHidden();

  await outline.locator("> summary").click();
  await expect(outline).toHaveJSProperty("open", true);
  await expect(outline.locator(".reading-aid-list li")).toHaveCount(7);
  await expect(outline.locator(".reading-aid-list li").first()).toBeVisible();
});

test("reading aids carry no anchor links", async ({ page }) => {
  await page.goto(article);
  const aids = page.locator(".reading-aid");
  await expect(aids).toHaveCount(2);
  await expect(aids.locator("a")).toHaveCount(0);
  await expect(page.locator('a[href^="#"]')).toHaveCount(0);
});

test("the outline is keyboard reachable", async ({ page }) => {
  await page.goto(article);
  const toggle = page.locator("details.reading-aid-outline > summary");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details.reading-aid-outline")).toHaveJSProperty("open", true);
});

// The article body contains a wide table that already overflows at 390px (tracked separately), so this
// asserts that the reading aids themselves stay inside the viewport instead of measuring the document.
test("reading aids fit a 390px viewport without horizontal scrolling", async ({ page }) => {
  const viewportWidth = 390;
  await page.setViewportSize({ width: viewportWidth, height: 844 });
  await page.goto(article);
  await page.locator("details.reading-aid-outline > summary").click();
  await expect(page.locator(".reading-aid-list li").first()).toBeVisible();

  const blocks = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".reading-aid"), (element) => ({
      right: Math.round(element.getBoundingClientRect().right),
      overflow: element.scrollWidth - element.clientWidth,
    })),
  );
  expect(blocks).toHaveLength(2);
  for (const block of blocks) {
    expect(block.overflow).toBeLessThanOrEqual(1);
    expect(block.right).toBeLessThanOrEqual(viewportWidth + 1);
  }
});

test("articles without the fields render no reading aids", async ({ page }) => {
  await page.goto("/notes/udp-packet");
  await expect(page.locator(".article-body")).toBeVisible();
  await expect(page.locator(".reading-aid")).toHaveCount(0);
});
