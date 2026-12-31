# QA_REPORT — Reading Aids（Summary Block + 可折叠 Outline Block）

## 第三轮复验（发布后 smoke，2026-12-31）

- mode: **smoke**（只读复验；仅在本报告顶部追加本节，未改代码/内容，未跑 `npm run build`）
- 复验对象：`feat/reading-aids` → PR #51 → `main`（merge `f94a170`）+ 本地 `28c1f48`（docs/progress）
- 生产域名：`https://wyf0931.cn`（来自 `docs/user-manual.md:371,390`、`.github/workflows/deploy.yml:36`、`src/lib/seo/site.ts:5`）

### 结论：**PASS**（发布后 smoke 全项通过；1 项环境性 UNVERIFIED + 1 项进行中，见下）

| 检查项 | 结果 | 证据（命令 + 关键输出） |
| --- | --- | --- |
| 1. Git 状态 | **PASS** | `git branch --show-current` = `main`；`git status --short` 为空（无未提交改动）；`git log -3 --oneline` = `28c1f48 docs(progress): 记录第五轮发布上线…` / `f94a170 Merge pull request #51 …` / `ab04b86 content(reading-aids): 回填 19 篇长译文的 summary 与 outline`；`git rev-list --left-right --count main...origin/main` = `0 0`（本地与远端一致，`28c1f48…`）；`git show --name-only ab04b86` = **21 files**（19 篇 `content/writing/…` + `.gitignore` + `PROGRESS.md` + `QA_REPORT.md`），`grep -E '^(\.omatelier/\|research/\|\.env\|\.next/\|out/\|test-results/)'` → **NONE_FORBIDDEN** |
| 2. 内容 schema 一致性 | **PASS** | node 扫描 `content/writing/`（41 个条目：40 目录 + 1 平铺 `.md`）：**19 篇**带 `summary`（其中 `how-to-become-a-marketing-engineer.md` 为平铺文件），**22 篇**未回填；`violations: 0`——summary 全部 1 行引号标量、最长 **179** 字符（≤400）；outline 全部 **3–12** 条、单条均 **≤120** 字符；无 block scalar summary |
| 3. 线上已回填页面 | **PASS** | `curl -L`：`/writing/llm-multi-agent-orchestration-survey/` HTTP **200**（435,046 B，outline 7 条）、`/writing/software-ate-the-world/` HTTP **200**（outline 10 条）、`/writing/how-to-become-a-marketing-engineer/` HTTP **200**（outline 12 条）；三者均含 `reading-aid reading-aid-summary` 与 `<details class="reading-aid reading-aid-outline">`（**无 `open` 属性**，默认折叠）、details 内 `<a href>` 计数 **0**；summary 文本与 frontmatter 逐字比对 **True**（`software-ate-the-world` len 145、`how-to-1000x-your-2027` len 113） |
| 3b. 线上未回填页面（空态） | **PASS** | `/writing/acorn/` HTTP 200、`reading-aid` 出现次数 **0**；`/notes/5w2h/`、`/notes/a2a-protocol/` 均 HTTP 200、`reading-aid` 计数 **0**（空态不渲染） |
| 4. Issue 状态 | **PASS** | `gh issue view 47/48/49/50 --json state` → 4 条均 **CLOSED**（47 常显 Summary Block / 48 可折叠 Outline Block / 49 离线脚本与内容回填 / 50 调研与设计决策） |
| 5. 生产部署状态 | **PASS（附进行中项）** | `gh run list --limit 5`：`52894669199` **completed success**（Deploy to Vercel，`main`，`Merge pull request #51`，8m57s）；`52894657472` CI success（PR）；最新 `52895882864`（`docs(progress)` 提交触发）当前 **in_progress**（非失败，属正常排队，不构成回归） |

### 本轮 UNVERIFIED
- Vercel 控制台内的部署详情 / 域名绑定 / 构建日志未直接查看（仅经 `gh run list` 间接确认 success）；如需以 Vercel 面板为准，请由 Hub 侧确认。
- 未复测上轮已列的长期项：在线摘要生成（无凭据）、WCAG 对比度量化、浅色/深色视觉回归、RSS/search-index/llms.txt 逐项 diff。

### 未发现新增缺陷（Proven-Findings：本轮 0 条 Blocker/Major/Minor）

---

## 第二轮复验（smoke，2026-12-28）

- mode: **smoke**（只读源码 + 临时副本实跑；只改本报告）
- 分支 / HEAD：`feat/reading-aids` @ `2d75fea7e95200639666ffe33c1ac454bd94cfd3`（`feat(reading-aids): add summary and collapsible outline blocks`）
- 复验范围：B1 / T1 / M1 / M2 + 回归单测 + 提交状态；未重审其余链路

### 结论：**B1 已关闭（PASS），T1 已关闭（PASS）**；M1、M2 已关闭；无新增 Blocker/Major。

| 检查项 | 结果 | 证据（命令 + 关键输出） |
| --- | --- | --- |
| B1 `withFrontmatterBlock` 插入点（LF） | **PASS** | 临时工作区（`$TMPDIR` 副本）实跑 `node scripts/reading-aids.mjs --slug sample-lf --offline`（非 dry-run）→ `wrote content/writing/sample-lf/index.md (outline, 3 outline items)`；gray-matter 解析：`data.outline = ["第一节","第二节","第三节"]`，`keys = title/description/date/type/draft/outline`，`content === 原文 content`（byte-identical），`beforeClosingHasOutline=true`、`afterClosingHasOutline=false`、`bodyHasOutline=false` |
| B1 CRLF 文件 | **PASS** | 同一副本 CRLF 变体：`crlfPure=true`（无裸 LF），`contentIdentical=true`，`outline` 落在闭合 `---` 之前；输出 `wrote … (outline, 3 outline items)` |
| 回归单测 | **PASS** | `tests/reading-aids-script.test.ts` 存在（1 test，覆盖 LF / CRLF / 无尾换行 + 字段顺序 + 正文一致）；`npm test` → **6 files / 38 tests passed**（较上轮 37 增 1） |
| T1 390px 断言收窄 | **PASS** | `tests/e2e/reading-aids.spec.ts:39-60` 已改为量测 `.reading-aid`（断言 `blocks.length===2`、`scrollWidth - clientWidth <= 1`、`right <= 391`），不再量测 `document`；`npx playwright test tests/e2e/reading-aids.spec.ts` → **5 passed (9.8s)** |
| M1 summary 不再 trim 后渲染 | **PASS** | `src/components/content/ArticleLayout.tsx:12`：`entry.summary && entry.summary.trim().length > 0 ? entry.summary : undefined`（仅用 trim 判空，原值传入） |
| M2 Issue 02 与 spec 对齐 | **PASS** | `docs/issues/02-outline-block.md:15,16,26,44` 与 `docs/superpowers/specs/2026-12-28-reading-aids-design.md:35,53` 一致：`string[]`、`min(3).max(12)`、单条 ≤120、「文章脉络 · N 条」；390px 验收已注明「reading aids 自身不横向溢出（正文宽表格另立 Issue）」 |
| 全链路命令（smoke 复用） | **PASS** | `npm run lint` / `npm run typecheck` / `npm test` 合并日志 exit 0；`npm run build` **仅 1 次** exit 0（改写 `next-env.d.ts` 已 `git checkout --` 复原，当前 `git status` 无该文件改动） |
| 提交状态 | **PASS（附 Minor）** | `git log -1 --oneline` = `2d75fea feat(reading-aids): add summary and collapsible outline blocks`；提交 22 files（含 `tests/reading-aids-script.test.ts`）；`git show --name-only` 不含 `.omatelier/`、`.runtime/`、`test-results/`、`.env*`、`out/`、`.next/`、`next-env.d.ts`；`git show HEAD \| grep -iE 'sk-[A-Za-z0-9]{10,}\|api_key=\|secret=\|token='` → 无命中（仅 `process.env.*` 读取变量名）；`git status --short` 仅剩 `?? .omatelier/`、`?? research/`（均非本功能产物；但未被 `.gitignore` 覆盖，见 Minor N1） |

### 新增 Minor（不阻断）
- **N1** 未跟踪目录 `.omatelier/`（`project-usage.json`）与 `research/`（`dspy-mipro-gepa/`）仍在 `git status --short` 中且未被 `.gitignore` 覆盖；建议由 Hub 决定纳入 `.gitignore` 或清理。
- **N2** 本次复验未重跑「在线摘要生成」「`--all-long` / `--limit` / `--type`」「主题对比度」等上轮 UNVERIFIED 项，仍维持 **UNVERIFIED**。

### 本轮 UNVERIFIED（沿用上轮，未扩大范围）
在线摘要生成（无凭据、不向外网请求）、WCAG 对比度量化、浅色/深色视觉回归、`--all-long`/`--limit`/`--type` 组合、RSS/search-index/llms.txt 逐项 diff。

---

- mode: **full**（独立复核，未修改任何源码/内容；只写本报告）
- 日期：2026-12-28
- 分支 / HEAD：`feat/reading-aids` @ `fb20228159fd8c3eb74c05709fb201e41351fb11`
- 验证对象指针：`docs/superpowers/specs/2026-12-28-reading-aids-design.md`（§3/§4/§8）、`docs/issues/01..03`

## 结论：**FAIL**

主链路（lint / typecheck / unit / build / 组件渲染 / schema / 离线 outline 提取）全部通过，但存在 **1 个 Blocker**：

> `scripts/reading-aids.mjs` 写回时把新字段插在 frontmatter 结束分隔符 `---` **之后**（正文里），而不是 frontmatter 内。实际写盘会把 `outline:` / `summary:` 写进正文，文章 schema 仍缺字段且正文被污染。

另有 1 个 e2e 失败（断言被正文宽表格污染，非 reading-aids 本身溢出）与若干 Minor。未提交状态与「工作区干净」的假设不符。

---

## 一、逐项检查表

| # | 检查项 | 结果 | 证据摘要 |
| --- | --- | --- | --- |
| 1.1 | `npm run lint` | **PASS** | exit 0，eslint 无输出，1.5s |
| 1.2 | `npm run typecheck` | **PASS** | exit 0，`tsc --noEmit` 无输出，0.7s |
| 1.3 | `npm test` | **PASS** | exit 0，5 files / **37 tests passed**（含 `tests/reading-aids.test.tsx` 全绿），0.8s |
| 1.4 | `npm run build`（仅跑 1 次） | **PASS** | exit 0，**15.2s**；Turbopack 编译 3.1s，432 个静态页 2.3s；仅 2 条既有 App Route warning。副作用：改写 `next-env.d.ts`（已用 `git checkout --` 复原，属 Next 构建自身行为） |
| 2 | `npm run test:e2e` | **FAIL（1/15）** | 14 passed / 1 failed，21.9s。失败：`tests/e2e/reading-aids.spec.ts:39` 「390px 无横向滚动」`overflow = 348 > 1`。已定位：`document.scrollWidth = 738` 由**正文宽表格**（`THEAD/TR/TH/TD` right 512–615px）造成；`.reading-aid` 两块均位于 14–376px（视口 390），且**移除全部 `.reading-aid` 后 scrollWidth 仍为 738**（移除前后一致）；对照 `/notes/udp-packet`（无宽表格）overflow = 0。属既有正文内容/测试断言设计问题，不是 reading-aids 组件回归 |
| 3.1 | 脚本 `--slug llm-multi-agent-orchestration-survey --dry-run` | **PASS** | exit 0，输出 `0 files changed (1 already have summary and outline; use --force to overwrite)`；该文已回填，故无 would-write 行；`git status --short` 无新增改动 |
| 3.2 | 同条不带 `--force` 重跑 | **PASS** | exit 0，`0 files changed (…)`，未写文件（幂等） |
| 3.3 | 无凭据路径（`env -u OPENAI_API_KEY -u DEEPSEEK_API_KEY … --slug asd-ste100`） | **PASS** | exit **1**，**66ms**（< 5s）；报错仅含变量名 `…, READING_AIDS_MODEL`，**无任何凭据值**；未写文件 |
| 3.4 | `--offline` 路径 | **PASS（dry-run）** | 用预加载脚本把 `globalThis.fetch` 替换为抛错后运行 `--slug asd-ste100 --offline --dry-run`：exit 0，`would write … (outline, 7 outline items)`，**未触发 fetch**，输出只含 outline、不含 summary。代码审读亦证实：`online = !offline && wantsSummary`，offline 时 `config === undefined`，`draftSummary` 永不调用 |
| 3.5 | 脚本写回（非 dry-run） | **FAIL — Blocker** | 在临时目录副本上用 `--offline` 实跑：新增 `outline:` 行被写在**闭合 `---` 之后**（见缺陷 B1）；已确认本仓库内容未被脚本改动（全部在 `$TMPDIR` 临时副本中执行） |
| 3.6 | 代码块内 `##` 不入 outline + 顺序 + 去重 | **PASS** | 临时副本正文含 ```` ```js ## not a heading ``` ```` + 重复 `## 第一节`：输出 3 条（去重、跳过代码块），顺序与文中一致 |
| 4.1 | schema 约束 | **PASS** | `src/lib/content/schema.ts:29-30`：`summary: z.string().min(1).max(400).optional()`；`outline: z.array(z.string().min(1).max(120)).min(3).max(12).optional()`；单测覆盖 3/2/13 条、121 字符、401 字符 |
| 4.2 | SummaryBlock 形态 | **PASS** | `SummaryBlock.tsx:2`：`<aside aria-label="文章摘要">` + `<p>`，无 `<details>`、无 `<a>`/`href`、无按钮，纯文本不进入 tab 序列（单测断言无 `<a`/`href`） |
| 4.3 | OutlineBlock 形态 | **PASS** | `OutlineBlock.tsx:4`：原生 `<details>`（无 `open` 属性）、`<summary>文章脉络 · N 条</summary>`、内部 `<ol>` 纯文本；无 `<a>`/`href`/`#` 锚点；e2e「keyboard reachable」通过（Tab + Enter 可展开） |
| 4.4 | ArticleLayout 顺序与空态 | **PASS** | `ArticleLayout.tsx:15-17`：`header → {summary && <SummaryBlock/>} → {outline.length >= 3 && <OutlineBlock/>} → article-body`；空串/空白 summary、`outline` 缺失或 2 条时单测确认不产出 `reading-aid` |
| 4.5 | 无构建期/运行时模型调用、未接入 build/test | **PASS** | `grep reading-aids` 在 `scripts/build.mjs`、`next.config.ts` 及其他 `scripts/*.mjs` 中**无引用**；`package.json` 仅新增 `reading-aids` 手动脚本，`build`/`test`/`prebuild` 未变；运行时零 JS（原生 `<details>`） |
| 4.6 | 写回不重排既有字段顺序 | **FAIL（受 B1 影响）** | 因 B1，新字段根本没落在 frontmatter 内，「不重排」无从成立；既有字段本身顺序未变（临时副本验证） |
| 4.7 | `.md` 路由 / RSS / llms.txt / 搜索索引不受影响 | **PASS（抽查）** | 构建产物 `out/writing/llm-multi-agent-orchestration-survey.md` 中 `reading-aid` 计数 **0**；build 全绿（432 页） |
| 5.1 | 分支 / 提交状态 | **FAIL（流程）** | 分支为 `feat/reading-aids` ✅；但 **HEAD 仍是 `fb20228`（内容提交，不是 reading-aids 提交）**，实现全部处于**未提交**状态（6 个 M + 11 个 `??`），与「工作区应已提交干净」不符；无 upstream，**未 push** ✅ |
| 5.2 | 改动文件与声明清单一致性 | **Minor 偏差** | 实际多出 `src/lib/content/source.ts`（frontmatter 报错带相对文件路径，属正向改动），声明清单未列；`content/writing/llm-multi-agent-orchestration-survey/index.md` 的 summary/outline **确实在 frontmatter 内**（当前脚本写不出这种结果，说明是人工或旧版本生成，需追溯） |

### 环境/命令备注
- 沙箱内 `/tmp` 不可写（`Operation not permitted`），日志统一写入 `$TMPDIR`；未影响结论。
- 沙箱内 Playwright **可正常启动**，e2e 无需标记 UNVERIFIED。

---

## 二、实现缺陷清单

### B1（Blocker）脚本写回位置错误：新字段被写到 frontmatter 之外
- 文件：`scripts/reading-aids.mjs:152-159`（`withFrontmatterBlock`），调用点 `:217`
- 原因：正则 `/^---\r?\n[\s\S]*?\r?\n---(?=\r?\n|$)/` 的 `match[0]` **已包含闭合 `---`**，`head = raw.slice(0, match[0].length)` 之后直接拼 `addition`，导致新增行落在闭合分隔符**之后**。
- 复现（只读，临时副本）：
  1. `mkdir -p $W/content/writing/sample`，写入带 `title/description/date/tags/draft/canonical` + 3 个 `##` 标题的 `index.md`；
  2. `cd $W && node <repo>/scripts/reading-aids.mjs --slug sample --offline`；
  3. 结果：`canonical: "https://example.com/x"` 后紧跟 `---`，随后正文中出现 `outline:` / `  - "第一节"`。frontmatter 仍无 `outline`（schema 校验必失败），正文被污染。
- 影响：Issue 03 全部写盘验收（回填、幂等、frontmatter 字段顺序）在真实使用时均不成立；`npm run build` 也会因正文多出 `outline:` 文本而不报错地带着脏内容上线（比报错更隐蔽）。
- Owner：`coder`（`ESCALATE_TO_HUB` — 需改脚本，QA 不改源码）

### T1（Major）e2e「390px 无横向滚动」断言被正文宽表格污染
- 文件：`tests/e2e/reading-aids.spec.ts:39-46`
- 现象：`overflow = 348`；溢出源为正文 `table`（TH/TD 宽 164–600px），与 `.reading-aid` 无关（移除 reading aids 后 scrollWidth 不变）。
- 定性：**测试断言设计缺陷 + 既有正文内容在 390px 溢出**，非 reading-aids 回归。建议：断言范围收窄到 `.reading-aid` 自身（`el.scrollWidth <= el.clientWidth` 或 bounding right ≤ clientWidth），或另立 Issue 处理表格横向溢出。

### M1（Minor）summary 渲染前被 `trim()`
- 文件：`src/components/content/ArticleLayout.tsx:11`
- Issue 01 要求「文本与 frontmatter 完全一致」；若 frontmatter 含首尾空白，渲染文本会与之不同（当前内容无空白，无实际影响）。建议改为 `entry.summary && entry.summary.trim().length > 0 ? <SummaryBlock summary={entry.summary}/> : null`。

### M2（Minor）文档口径不一致（非实现问题，需在 Issue 里对齐）
- `docs/issues/02-outline-block.md` 要求 `<summary>` 文本含「大纲」、`outline > 20 条` 才校验失败；spec §4/§3 为「文章脉络 · N 条」、上限 12。实现与 spec 一致（「文章脉络」、max 12），Issue 02 文本已过期。

### M3（Minor）提交状态与声明不符
- 实现未提交（HEAD 为内容提交 `fb20228`），工作区 17 项未跟踪/修改；`git status --short` 不为空，Issue 03 的「`git status --short` 为空」验收项不成立。请由 Hub 决定提交范围（含 `docs/`、`research/`、`.omatelier/` 等未跟踪目录是否应入库）。

---

## 三、UNVERIFIED 项与原因

| 项 | 原因 |
| --- | --- |
| 在线摘要生成（`draftSummary` 实际 HTTP 请求与响应解析、`--force` 覆盖语义） | 环境无 `OPENAI_API_KEY`/`DEEPSEEK_API_KEY`，且规范要求不向外网发请求；仅完成代码审读（超时 60s、非 2xx 抛错、空响应抛错、截断 400 字符） |
| WCAG AA 对比度量化 | 未用对比度工具测量（`.reading-aid` 背景为 `color-mix(--code 72%)`，文字 `--text`/`--muted`）；仅确认样式 token 复用、无新设计系统 |
| 浅色/深色主题下的视觉回归 | e2e 未覆盖主题切换，未截图比对 |
| `--all-long` / `--limit` / `--type` 组合与 `draft: true` 跳过 | 仅代码审读，未实测（无对应单测） |
| RSS / `search-index.json` / `llms.txt` 实际内容 | 仅抽查构建产物 `.md` 路由无 reading-aid 注入；未逐项 diff 输出文件 |

---

## 四、实现缺陷 vs 环境/外部依赖受限

- **实现缺陷**：B1（脚本写回位置）、T1（e2e 断言被正文表格污染，测试侧）、M1（trim 导致与 frontmatter 不完全一致）、M3（未提交/工作区不干净，流程）。
- **环境/外部依赖受限**：在线模型调用路径（无凭据、不应外呼）；`/tmp` 不可写（已改用 `$TMPDIR`，不影响结论）；Next 构建改写 `next-env.d.ts`（框架自身副作用，已复原）。
- **非缺陷**：Issue 02 与 spec 的文案/上限差异（M2，文档口径）。

## 五、复现证据（关键命令与输出，均已落日志）
- lint/typecheck/test：`exit 0`，37/37 tests passed。
- build：`exit 0`，`real 15.246s`，`✓ Compiled successfully in 3.1s`，`Generating static pages (432/432)`。
- e2e：`14 passed, 1 failed`；失败断言 `expect(overflow).toBeLessThanOrEqual(1)` → `Received: 348`。
- 脚本：A `0 files changed`（exit 0）；B `0 files changed`（exit 0）；C `Missing model credentials: ***, READING_AIDS_MODEL). Nothing was written.` exit 1 / 66ms；D（fetch 被禁用）`would write … (outline, 7 outline items)` exit 0；E 临时副本实跑 → `outline:` 落在闭合 `---` 之后（B1）。
