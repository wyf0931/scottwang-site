# PROGRESS — Reading Aids Initiative

Single-writer status log. Update in place; do not append duplicates.

## Task triage
- Level: **L**（产品调研 + 设计规格 + 内容 schema + 详情页 UI + 生成脚本 + 文档 + 测试）
- Request: 文章详情页增加 Summary Block 与可折叠 Outline Block；基于 HN/社区最佳实践做产品审查；自建 issue 并逐个解决。

## Status board
| # | Stage | Owner | Status | Evidence |
| --- | --- | --- | --- | --- |
| 1 | 工作区盘点 / HANDBOOK | Hub | DONE | `HANDBOOK.md` |
| 2 | 调研 + Issue 创建 | coder | DONE | `docs/research/2026-12-28-reading-aids-research.md`；GitHub #47–#50 |
| 3 | 设计规格 | Hub | DONE | `docs/superpowers/specs/2026-12-28-reading-aids-design.md` |
| 4 | 实现（schema / UI / 脚本 / 测试） | coder | DONE（已提交） | commit `2d75fea`，分支 `feat/reading-aids` |
| 5 | 内容回填（长译文 summary + outline） | Hub（撰写）/ coder（提交） | DONE（19 篇） | commit `ab04b86`（21 files）；`QA_REPORT.md` 第三轮扫描 19 篇合规、违规 0 |
| 6 | 第一轮独立验证（full） | QA & Eval Engineer | FAIL（已修复） | `QA_REPORT.md` 下节：Blocker B1 + Major T1 |
| 7 | 修复 B1 / T1 / M1 / M2 并提交 | coder | DONE | commit `2d75fea`（22 files）；`scripts/reading-aids.mjs`、`tests/e2e/reading-aids.spec.ts`、`src/components/content/ArticleLayout.tsx`、`docs/issues/02-outline-block.md`、新增 `tests/reading-aids-script.test.ts` |
| 8 | 第二轮独立复验（smoke） | QA & Eval Engineer | PASS | `QA_REPORT.md` 顶部「第二轮复验」：B1/T1/M1/M2 全部关闭 |
| 9 | 内容回填（剩余长译文） | coder | DONE（19 篇，第五轮提交） | commit `ab04b86` |
| 10 | 发布上线（push → PR #51 → merge → Vercel） | coder | DONE | merge `f94a170`；run `52894669199` success；线上 3 篇核验 200 且含 summary + 折叠 `<details>` |
| 11 | Issue #47–#50 关闭 | coder | DONE | `gh issue view` 全部 CLOSED |
| 12 | 发布后独立复验（smoke） | QA & Eval Engineer | PASS | `QA_REPORT.md` 顶部「第三轮复验」：Git / schema / 线上页面 / 空态 / Issue / 部署 全 PASS |

## Verified facts
- 文章详情页由 `src/components/content/ArticleLayout.tsx` 组合：header → Summary → Outline → body → tags → series pagination → comments。
- 已发布长译文包括 `content/writing/llm-multi-agent-orchestration-survey/index.md`（859 行）与 X 长文译本若干。
- GitHub Issue 已创建：https://github.com/wyf0931/scottwang-site/issues/47 、/48 、/49 、/50 。
- 当前分支 `feat/reading-aids`，HEAD = `2d75fea`；`git status --short` 仅剩 `?? .omatelier/`、`?? research/`。

## Assumptions / open decisions
- Summary/outline 以 frontmatter 字段落盘（`summary: string`、`outline: string[]`），由 AI 起草、人工校订后提交；构建期/运行时不调用模型。
- 两个 Block 位于文章头部与正文之间，不做右侧吸顶栏；Outline 用原生 `<details>` 默认折叠、无锚点。
- 回填范围：长译文 + `readingTime ≥ 8` 或 H2 ≥ 3 的已发布长文。
- 用户决定（优先于调研建议 3）：Outline 由 AI 生成，不必与正文标题逐条对应；标题提取仅作 `--offline` 兜底。

## 2026-12-28 第二轮（实现 + QA）

### 已落盘实现
- `src/lib/content/schema.ts`：新增可选 `summary`（1–400 字符）、`outline`（3–12 条 × 1–120 字符，`string[]`）。
- `src/components/content/SummaryBlock.tsx`、`OutlineBlock.tsx`（原生 `<details>` 默认折叠、无 `<a>`/`href`）。
- `src/components/content/ArticleLayout.tsx`：header → Summary → Outline → body，空态不渲染。
- `src/app/globals.css`：`.reading-aid*` 样式（复用既有 token）。
- `scripts/reading-aids.mjs` + `package.json` 的 `reading-aids` 脚本（未接入 build/test）。
- `tests/reading-aids.test.tsx`、`tests/e2e/reading-aids.spec.ts`。
- 示例回填：`content/writing/llm-multi-agent-orchestration-survey/index.md`（summary + 7 条 outline）。

### 第一轮 QA 结论（`QA_REPORT.md` 下节）：FAIL
- **Blocker B1**：`withFrontmatterBlock` 把新增字段拼在闭合 `---` 之后。
- **T1（Major）**：e2e 390px 断言被正文宽表格既有溢出污染。
- **Minor**：M1 summary 渲染前 `trim()`；M2 Issue 02 文本与 spec 不一致；M3 实现未提交。

## 2026-12-28 第三轮（修复 + 复验，已完成）

### 修复（commit `2d75fea`，分支 `feat/reading-aids`）
- B1：`scripts/reading-aids.mjs` 的 `withFrontmatterBlock` 改为把新增字段插到闭合 `---` **之前**（保留 LF/CRLF 与既有字段顺序），并导出供测试；新增回归单测 `tests/reading-aids-script.test.ts`（LF / CRLF / 无尾换行 + 字段顺序 + 正文逐字节不变）。
- T1：`tests/e2e/reading-aids.spec.ts` 390px 断言收窄为量测 `.reading-aid` 自身（`scrollWidth - clientWidth <= 1`、`right <= 391`），不再量测 `document`（正文宽表格既有溢出另立 Issue）。
- M1：`ArticleLayout.tsx:12` 仅用 `trim()` 判空、原值传入 summary。
- M2：`docs/issues/02-outline-block.md` 口径对齐 spec（`string[]`、3–12 条、≤120 字符、「文章脉络 · N 条」）。

### QA 复验（`QA_REPORT.md` 顶部「第二轮复验」）
- B1（LF/CRLF 临时副本实跑）、T1、M1、M2、提交状态 **全部 PASS**；`npm test` 6 files / 38 tests passed；`npm run build` 1 次 exit 0；`npx playwright test tests/e2e/reading-aids.spec.ts` 5 passed。
- 提交 22 files，未含 `.omatelier/`、`.runtime/`、`test-results/`、`.env*`、`out/`、`.next/`、`next-env.d.ts`；凭据 grep 无命中。
- 新增 Minor N1：`.omatelier/` 与 `research/` 未被 `.gitignore` 覆盖（`git status --short` 仍有 `??`）。

## 2026-12-28 第四轮（内容回填）→ 第五轮已发布

### 已完成
- **18 篇 x-essays 长译文 + `how-to-become-a-marketing-engineer.md` 全部回填** `summary`（结论先行、约 90–160 字）与 `outline`（7–12 条，每条 ≤120 字），由 Hub（leader 模型）逐篇阅读原文后撰写；连同此前的 `llm-multi-agent-orchestration-survey`，`content/writing` 下现共 **19 篇**带 reading aids。
- 文件：`content/writing/{how-to-1000x-your-2027, claude-fck-you-money-2027, 2026-11-memory-skills-self-improving-agents, addictive-storytelling-psychology, unlearn-school, grok-bot-trading-desk, the-most-lucrative-ai-business-to-start-in-2027, compensate-employees-for-automation, non-slop-guide-ai-agents, smart-people-next-10-years, critical-thinking-when-agents-do-the-work, software-ate-the-world, learn-anything-so-fast, get-attention-lost-trust-era, automate-anything-grok-bot, think-like-top-1-percent-investors, good-writing-with-or-without-agent}/index.md` 与 `content/writing/how-to-become-a-marketing-engineer.md`。
- 生成方式说明：环境无任何模型凭据（`OPENAI_API_KEY` / `DEEPSEEK_API_KEY` 均未设置，`.env.local` 仅有 OIDC token），故 `scripts/reading-aids.mjs` 的在线摘要路径不可用；本次 summary 与 outline 均由 leader 模型人工撰写（用户指定「用 leader 的模型」），非脚本生成。

### 未完成
- ~~发布未执行~~ → 第五轮已完成发布（见下节）。
- ~~`npm run build` 未在回填后运行~~ → 第五轮已实证 build exit 0。
- 回填范围仍远小于 `--all-long` 的 105 条候选：其余 86 条（40 writing 中的 23 篇 + 64 notes + 1 thought）尚无 summary/outline。

## 2026-12-31 第五轮（发布上线，已完成）

- 验证链：`npm run lint` / `npm run typecheck` / `npm test`（6 files / 38 tests）/ `npm run build`（1 次，exit 0，13.5s）/ `npx playwright test tests/e2e/reading-aids.spec.ts`（5 passed）。19 篇 frontmatter 全通过 Zod（summary 1–400、outline 3–12 × ≤120），无超限修正。
- 提交：`ab04b86 content(reading-aids): 回填 19 篇长译文的 summary 与 outline`（21 files：18 篇内容 + `.gitignore`（新增 `.omatelier/`、`research/`）+ PROGRESS/QA 文档）。
- 发布：push `feat/reading-aids` → PR #51 → merge（merge commit `f94a170`）→ Deploy to Vercel run `52894669199` success。
- 线上核验：`/writing/llm-multi-agent-orchestration-survey/`、`/writing/how-to-1000x-your-2027/`、`/writing/software-ate-the-world/` 均 200，含 `.reading-aid-summary` 与折叠 `<details class="reading-aid reading-aid-outline">`（7 / 7 / 10 条）。
- Issue：#47 / #48 / #49 由 PR 自动 close 并补完成评论；#50 归档于 `docs/research/` 后 close。

## 2026-12-31 第六轮（发布后独立复验，PASS）

- QA & Eval Engineer（smoke，只读）：Git 状态 `main...origin/main = 0 0`、`git status --short` 空（仅 QA 自己改的 `QA_REPORT.md`）；`ab04b86` 21 文件无禁止路径；19 篇 frontmatter 合规（违规 0，summary 最长 179 字符）；线上 `https://wyf0931.cn` 3 篇回填页 200、`<details class="reading-aid reading-aid-outline">` 无 `open`、outline 内 `<a href>` = 0；3 个未回填页 `reading-aid` 计数 0；Issue #47–#50 全部 CLOSED；部署 run `52894669199` success，docs 触发的 `52895882864` 当时 in_progress。
- 新增缺陷 0。本轮收尾：提交 `QA_REPORT.md` 与 `PROGRESS.md` 的文档改动并 push。

## Unverified / gaps
- 内容回填：19 篇长译文已有 `summary` + `outline`（已发布）；其余 86 条 `--all-long` 候选尚无（后续可用 `scripts/reading-aids.mjs --all-long --offline` 批量产出 outline，summary 仍需模型撰写）。
- 在线摘要生成路径（无凭据、未外呼）、`--all-long` / `--limit` / `--type` 组合、WCAG 对比度量化、浅色/深色视觉回归、RSS/search-index/llms.txt 逐项 diff 均未验证。
- ~~未 push、未开 PR~~ → 已合并 PR #51 并上线；Issue #47–#50 均已 close。
- 正文宽表格在 390px 的既有横向溢出尚未立 Issue 处理。
