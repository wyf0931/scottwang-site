# Issue 04 — 长文阅读体验调研与设计决策记录

**类型**：docs · **级别**：S · **依赖**：无（阻塞 Issue 01/02 的**设计定稿**，不阻塞实现开工）

## 背景

用户明确要求：先调研 Hacker News 等社区的最佳产品设计与读者痛点，再决定 Summary/Outline 的形态。当前仓库没有任何阅读辅助相关调研或 ADR；如果不落盘，后续实现会反复争论"为什么默认折叠""为什么不可点击""为什么不做右侧栏"。

已产出：`docs/research/2026-12-28-reading-aids-research.md`（研究问题 → 证据表 → 9 条建议 → 未验证项）。

## 方案要点

- 调研文档保留原始来源 URL（NN/g、GOV.UK DS、Wikipedia MOS、HN 帖子/评论、产品页）。
- 在 `docs/architecture/` 增加 ADR：`ADR-00x-reading-aids.md`，记录 3 个决策与理由：
  1. 摘要常显、不进 `<details>`（GOV.UK details 反例 + NN/g 扫描证据）。
  2. 大纲默认折叠、正文内嵌、**不锚点跳转**（用户要求；NN/g 认为 TOC 的跳转价值通常重要，此处为有意取舍，需写明演进触发器）。
  3. 内容来自 frontmatter、离线生成、人工校订（AI 摘要失真风险证据）。
- 明确"未验证"清单，避免后续把轶事当事实。

## 验收标准

**Given** 调研文档已写入
**When** 检查文件
**Then** 每条结论均带可访问 URL；无法核验的（Substack TL;DR、NYT/Vox 折叠目录、Matter/Instapaper 能力）在"未验证"章节明示，且正文未把它们当证据

**Given** ADR 已写入
**When** 阅读 ADR
**Then** 包含 Context / Decision / Consequences / 演进触发器（量化：如 H2 > 15 或读者明确要求跳转时重评锚点）

**Given** 实现者只读 ADR
**When** 实现 Issue 01/02
**Then** 无需再询问"为什么折叠/为什么不跳转"，且能指出对应来源

**Given** 文档提交
**When** `git diff`
**Then** 只新增 `docs/` 下文件，未触碰 `src/`、`content/`、配置与格式

## 非目标

- 不做用户测试、不做 A/B 实验、不引入分析埋点。
- 不写成营销文案或产品宣传页。
- 不因调研结论顺手改动现有页面样式。
