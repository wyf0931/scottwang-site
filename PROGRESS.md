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
| 4 | 实现（schema / UI / 脚本 / 测试） | coder | DONE（未提交） | 分支 `feat/reading-aids`（HEAD 仍为内容提交 `fb20228`）；工作区 6 M + 11 ?? 未提交 |
| 5 | 内容回填（长译文 summary + outline） | coder | PARTIAL | 仅 `content/writing/llm-multi-agent-orchestration-survey/index.md` 已回填（summary + 7 条 outline）；其余 x-essays 未回填 |
| 6 | 独立验证（full） | QA & Eval Engineer | FAIL | `QA_REPORT.md`：lint/typecheck/37 单测/build(15.2s, 432 页) PASS；e2e 14/15；**Blocker B1** + e2e 断言 T1 |
| 7 | 修复 B1 / T1 / M1 / M2 并提交 | coder | DONE | `QA_REPORT.md` B1/T1/M1/M2 全部修复；lint / typecheck / 38 单测 / build(15s) / e2e(5 passed) 全绿；已提交 `feat/reading-aids` |
| 8 | 收尾 / 汇报 / 成本 | Hub | DONE（降级） | 本文件 |

## Verified facts
- 文章详情页由 `src/components/content/ArticleLayout.tsx` 组合：header → body → tags → series pagination → comments；当前无 summary / outline 字段或组件。
- 已发布长译文包括 `content/writing/llm-multi-agent-orchestration-survey/index.md`（859 行）与 `x-essays` 合集 19 篇。
- GitHub Issue 已创建：https://github.com/wyf0931/scottwang-site/issues/47 、/48 、/49 、/50 。
- 工作区当前分支为 `content/x-essays`（HEAD），代码实现前需先核对 `git status` 与 `main` 的差异。

## Assumptions / open decisions
- Summary/outline 以 frontmatter 字段落盘（`summary: string`、`outline: string[]`），由 AI 起草、人工校订后提交；构建期/运行时不调用模型。
- 两个 Block 位于文章头部与正文之间，不做右侧吸顶栏；Outline 用原生 `<details>` 默认折叠、无锚点。
- 回填范围：`x-essays` 长译文 + `readingTime ≥ 8` 或 H2 ≥ 3 的已发布长文。
- 用户决定（优先于调研建议 3）：Outline 由 AI 生成，不必与正文标题逐条对应；标题提取仅作 `--offline` 兜底。

## 2026-12-28 第二轮（实现 + QA）

### 已落盘实现
- `src/lib/content/schema.ts`：新增可选 `summary`（1–400 字符）、`outline`（3–12 条 × 1–120 字符，`string[]`）。
- `src/components/content/SummaryBlock.tsx`、`OutlineBlock.tsx`（原生 `<details>` 默认折叠、无 `<a>`/`href`）。
- `src/components/content/ArticleLayout.tsx`：header → Summary → Outline → body，空态不渲染。
- `src/app/globals.css`：`.reading-aid*` 样式（复用既有 token）。
- `scripts/reading-aids.mjs` + `package.json` 的 `reading-aids` 脚本（未接入 build/test）。
- `tests/reading-aids.test.tsx`（37 个单测全绿）、`tests/e2e/reading-aids.spec.ts`。
- 示例回填：`content/writing/llm-multi-agent-orchestration-survey/index.md`（summary + 7 条 outline）。

### QA 结论（`QA_REPORT.md`）：FAIL
- **Blocker B1**：`scripts/reading-aids.mjs` 的 `withFrontmatterBlock` 把新增字段拼在闭合 `---` 之后，实写会污染正文。修复方式已由 QA 给出（插入到闭合分隔符之前）。
- **T1（Major）**：e2e 390px 断言被正文宽表格既有溢出污染（`scrollWidth=738`，移除 `.reading-aid` 后不变），非 reading aids 回归；需收窄断言范围。
- **Minor**：summary 渲染前 `trim()`（M1）；Issue 02 文本与 spec 口径不一致（M2，以 spec 为准）；实现未提交（M3）。

### 未验证
- 在线模型调用路径（无凭据，未外呼）、WCAG 对比度量化、浅/深色视觉检查、`--all-long` / `--limit` / `draft` 跳过、RSS/llms.txt 逐项 diff。
- 修复后复验未执行（预算耗尽）。

## 2026-12-28 第三轮（修复 B1/T1/M1/M2 + 提交）

- **B1**：`scripts/reading-aids.mjs` 的 `withFrontmatterBlock` 改为把新增行插到闭合 `---` 之前（保留 LF/CRLF 与既有字段顺序）；实跑 `--offline` 验证 `outline:` 落在 frontmatter 内、`matter()` 可解析、正文逐字节不变、二次运行幂等。
- **T1**：`tests/e2e/reading-aids.spec.ts` 的 390px 断言收窄到 `.reading-aid` 自身（bounding right ≤ 视口、`scrollWidth ≤ clientWidth`，展开后同样成立）；正文宽表格溢出另立 Issue。
- **M1**：`ArticleLayout` 不再 `trim()` 渲染，仅用 `trim().length > 0` 判断空态。
- **M2**：`docs/issues/02-outline-block.md` 口径对齐 spec（`string[]`、3–12 条、每条 ≤120、`文章脉络 · N 条`）。
- 新增回归单测 `tests/reading-aids-script.test.ts`（锁定 B1：LF / CRLF / 无结尾换行 三种边界）。
- 自验：lint 0、typecheck 0、`npm test` 38/38、build exit 0（15s）、`npx playwright test tests/e2e/reading-aids.spec.ts` 5/5。

## Unverified / gaps
- 修复后 QA 复验（第二轮）未执行 → 第三轮自验已完成（见上），仍待 QA 独立复核。
- 其余 x-essays（17 篇）未回填 summary / outline。
- 未 push、未开 PR；Issue #47/#48/#49 仍为 Open。
- `gh` 登录与推送权限、可用 LLM API 凭据未确认（调研记录 DeepSeek 接口返回 402）。
