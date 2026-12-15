# LLM 多智能体编排综述 — 翻译与发布计划

## 目标
将 MDPI Future Internet 论文《LLM-Based Multi-Agent Orchestration: A Survey of
Frameworks, Communication Protocols, and Emerging Patterns》(2026) 全文抓取、
转成 Markdown、翻译为中文、图片本地化，并发布到博客。

## 数据源
- HTML 页面: https://www.mdpi.com/1999-5903/18/6/326
- JATS 全文 XML (含全部 12 张表 + 7 张图): 
  https://mdpi-res.com/futureinternet/futureinternet-18-00326/article_deploy/futureinternet-18-00326.xml
- 图片: futureinternet-18-00326-g001..g007 (.png / -550.jpg)

## 元数据
- 标题: LLM-Based Multi-Agent Orchestration: A Survey of Frameworks,
  Communication Protocols, and Emerging Patterns
- 作者: Yiwen Zhu, Lihe Liu, Jiaqian Yang, Danding Zheng
- 期刊: Future Internet, 2026, 18(6), 326; DOI 10.3390/fi18060326
- 许可: CC BY 4.0

## 技术要点
- 数学公式为 MathML (218 处 inline + 6 处 block)，需转成 LaTeX/Unicode。
- 表格在 HTML 页面里是 JS 动态加载的占位图，必须从 XML 提取。

## 状态：已完成 (2026-12-12)
- 采集：defuddle 抓 HTML 会丢第 4 节与参考文献；改用 JATS XML 作为唯一数据源。
- 抽取：`scripts/jats_to_md.py` 自写 JATS→Markdown 转换器（处理浮动图表内联、MathML→Unicode、引用编号合并、表格 GFM 化）。
- 图片：7 张 g001..g007 下载后转 PNG、重命名为 figure-1..7.webp 风格，存于
  `public/blog/llm-multi-agent-orchestration-survey/`。
- 译文：`content/writing/llm-multi-agent-orchestration-survey/index.md`，约 76k 字符，
  11 节 + 附录 A/B + 后置材料（作者贡献/数据可用性/缩略语/参考文献指引）。
  7 图、13 表（含缩略语表）全部保留；数学公式转为 Unicode/列表以适配无 KaTeX 的渲染管道。
- 许可：原文 CC BY 4.0，译文署名并保留引用编号，文末标注来源与许可。
- 构建：`npm run lint`、`npm run typecheck` 通过；`npm run build` 生成了本文的
  公共 Markdown 与 OG 图，随后因既有的 `useOptimistic` 预渲染 bug（与本文无关的 tag 页）中断。
