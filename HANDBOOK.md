# HANDBOOK — ScottWang Personal Site (blog)

Stable facts, architecture, and artifact index. Single source of truth for the team.

## 1. Product
- ScottWang 的 Markdown-first 个人站点：文章、笔记、想法、资源、项目、站点、旅行作品。
- 静态生成，部署在 Vercel（Next.js 16 App Router, React 19）。无数据库、无 CMS、无运行时搜索服务。
- 视觉基调：克制、安静、文本优先、技术感；浅/深色主题；中文排版；移动端优先（390px 必须可用）。

## 2. Content model
- 文章源：`content/writing`（essay）、`content/notes`（note）、`content/thoughts`（thought）。支持单文件 `*.md(x)` 或目录 `slug/index.md(x)`。
- 解析：`src/lib/content/source.ts`（`getAllContent` / `getContentBySlug`）；校验：`src/lib/content/schema.ts`（Zod `frontmatterSchema`）。
- 渲染：`src/lib/content/markdown.ts`（`renderMdx` / `renderMarkdown`）；MDX 组件：`Callout`、`YouTubeEmbed`、`BilibiliEmbed`、`GithubRepoCard`、`LinkCard`。
- 文章详情路由：`src/app/[type]/[slug]/page.tsx` → `src/components/content/ArticleLayout.tsx`。
- 公开输出：页面、`.md` 路由、`/rss.xml`、`/sitemap.xml`、`/llms.txt`、`/search-index.json`。草稿（`draft: true`）不得泄漏。
- 长译文集中在新合集 `x-essays`（`content/series/x-essays.md`），以及 `llm-multi-agent-orchestration-survey`、`handbook-md-benchmark` 等长文。

## 3. Engineering guardrails
- 保持静态生成与 Vercel 兼容；不引入数据库 / CMS / 运行时服务。
- 内容解析与渲染分离；优先小模块。
- 自动格式化关闭（`.pi-lens.json` `format.enabled: false`）：按现有紧凑单行风格手工编辑，禁止整文件重排。
- 保留语义 HTML、键盘可访问、可见 focus、中文排版与移动端布局。
- 验证链：`npm run lint`、`npm run typecheck`、`npm test`、`npm run build`；涉及路由/交互/响应式/渲染内容时加 `npm run test:e2e`。
- 分支：`main` 必须可部署。代码/配置走 `feat/…`/`fix/…`/`docs/…` 分支（仓库规范为独立 worktree + PR）；纯内容走 `content/…` 分支。不要提交 Token / secret。
- GitHub 仓库：`git@github.com:wyf0931/scottwang-site.git`。

## 4. Team & artifacts
| 角色 | Agent | 交付物 |
| --- | --- | --- |
| 总参谋（协调） | Hub | 设计决策、任务分级、最终汇报 |
| 架构与实现 | `coder` | 代码、`ARCHITECTURE.md` / ADR、自验 |
| 独立验证 | `QA & Eval Engineer` | `QA_REPORT.md`（PASS/FAIL/UNVERIFIED） |
| 项目与成本 | `Project Manager` | `PROGRESS.md`、成本/效率复盘 |

## 5. Current initiative: Reading Aids (Summary + Outline)
- 目标：文章详情页增加 **Summary Block**（常显）与 **Outline Block**（AI 生成、可折叠、默认折叠、不做锚点跳转）。
- 数据来源：内容 frontmatter（构建期静态读取），AI 生成后落盘，不在运行时调用模型。
- 产物索引（随进度更新）：
  - 调研：`docs/research/2026-12-28-reading-aids-research.md`
  - Issue 草案：`docs/issues/`
  - 设计规格：`docs/superpowers/specs/2026-12-28-reading-aids-design.md`
  - 验证：`QA_REPORT.md`
