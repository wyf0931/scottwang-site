# Issue 02 — 文章详情页增加可折叠 Outline Block（默认折叠、无锚点跳转）

**类型**：feature · **级别**：M · **依赖**：可与 Issue 01 并行（共享 `ArticleLayout` 插槽，需按顺序合并）

## 背景

长译文/长文缺少可见结构：读者只能靠滚动试探。HN 读者描述自己的习惯是"skim articles headings and throw them to Pocket"（https://news.ycombinator.com/item?id=13988540），说明**标题层就是读者实际使用的结构**。有作者尝试"weighted outline instead of a summary"并获得正面反馈（https://news.ycombinator.com/item?id=47531349），说明大纲与摘要应并存。

NN/g 的目录设计指南：正文内嵌（in-body）目录适配所有屏幕尺寸，右栏方案存在 right-rail blindness 且仅大屏可用（https://www.nngroup.com/articles/table-of-contents/）。同时折叠控件会带来交互/决策成本，只适合"少数用户才需要"的信息（https://www.nngroup.com/articles/accordions-complex-content/ 、https://design-system.service.gov.uk/components/details/）。

本 Issue 采用**明确的产品取舍**：大纲只作为"阅读地图"，**不可点击、不做锚点跳转**（用户明确要求），默认折叠。

## 方案要点

- `frontmatterSchema` 增加可选 `outline: z.array(z.string().min(1).max(120)).min(3).max(12)`（`string[]`，与 spec §3 一致）。
- 新组件 `src/components/content/OutlineBlock.tsx`：原生 `<details>` + `<summary>`，标签形如 `文章脉络 · 6 条`；内部 `<ol>` 单列纯文本，不区分层级。
- **纯文本条目**：不渲染 `<a>`、不写 `href`、不依赖 `rehype-slug` 的 id；即便正文标题带 id 也不链接。
- 位置：`SummaryBlock` 之后、`article-body` 之前；不吸顶、不进侧栏。
- 展示条件：`entry.outline?.length >= 3`（短文不显示，避免折叠暗示不存在的内容）。
- 静态渲染，零运行时 JS；折叠状态不持久化（刷新回到默认折叠）。

## 验收标准

**Given** 一篇文章 frontmatter 有 ≥3 条 `outline`
**When** GET 文章页
**Then** 正文前出现 `<details>`（默认 **closed**，无 `open` 属性），`<summary>` 文本为「文章脉络 · N 条」

**Given** 大纲已渲染
**When** 检查 DOM
**Then** 大纲区域内 `<a href>` 数为 0，无 `#` 锚点；点击条目除文本选择外无跳转、URL hash 不变

**Given** 键盘用户
**When** `Tab` 到 `<summary>` 并按 `Enter`/`Space`
**Then** 大纲展开/收起，焦点可见，`aria` 语义由原生控件提供

**Given** 一篇文章 `outline` 缺失、为 `[]` 或少于 3 条
**When** 渲染页面
**Then** 不渲染 `<details>`，无空壳、无多余间距

**Given** 390px 视口
**When** 展开大纲
**Then** 条目单列、长条自然换行，reading aids 自身不横向溢出（正文既有宽表格的溢出另立 Issue 处理）

**Given** `outline` 条数不在 3–12 条，或单条超过 120 字符
**When** 运行内容校验
**Then** 构建/校验失败并指出具体文件

## 非目标

- 不做锚点跳转、不做 scroll-spy 高亮当前章节、不做右侧吸顶 TOC。
- 不做"回到顶部"、不做阅读进度条、不做折叠状态记忆（localStorage）。
- 不在运行时或构建期调用模型（生成由 Issue 03 离线完成）。
- 不改动正文标题的渲染与 `rehype-slug` 行为。
