---
title: "Scarlet，AI 视频剪辑的分工设计"
description: 'Scarlet 是一个开源 AI 视频编辑器，它最值得看的地方不是它能自动剪，而是它把机械劳动交给 AI、把品味判断留给人的分工设计。'
date: "2026-12-04"
kind: "note"
tags: [AI, 视频编辑, 开源项目]
---

视频剪辑里真正费时间的，经常是那些不动脑子的活。拖着进度条找假启动，把停顿挪半秒，剪掉第四十个"um"，对齐两台摄像机的画面，再逐帧对字幕。这些活每个剪辑师都干过，琐碎，枯燥，还躲不掉。

Scarlet 就是一个开源 AI 视频编辑器，专做这块。仓库在 Forward-Future/scarlet，MIT 协议，TypeScript 写的，今年 11 月 13 日才建，到昨天已经推到 v0.1.954，3063 次提交。它给自己的定位很干脆，做剪辑里无聊的那部分。

## 分工，不替你拿主意

Scarlet 跟"AI 替你剪"是两回事。它把分工写成一串话："AI agents edit the cut list, Scarlet renders only the seconds that changed, and you make the creative calls." 翻过来就是，agent 改剪辑清单，Scarlet 只渲染改动的那几秒，创意决策留给人。

它公开拒绝当"有品味的编辑器"。README 承认大部分剪辑不靠创意，但 Scarlet 不打算替编辑者决定什么该进画面。它宁可把功能做少，也要守住这条线。

## 三层，各做各的

这个立场来自它最深的架构决定，把工作切成三层。

Model 层拥有编辑判断。哪些词删、哪个 take 留、停顿多长，理由怎么写给编辑者，都在这层。Harness 层跑 agent 的循环，工具调用、上下文压缩、会话续接、权限和沙箱。这层可以换成 Claude Code、Codex 或 Gemini。Scarlet 层管上下文、安全编辑和编辑者界面，测量素材、解析精确切点、每次编辑存版本、安全规则与回放。

三层各做各的，不越界。文档里写得很直白，代码一旦开始替模型决定什么该进视频，或者开始跑 agent 循环，就是放错层了。模型和 harness 几个月就换一代，Scarlet 于是保持稳定的契约，不把行为绑到某个模型的怪癖上。

## 用你已有的 AI 订阅

Scarlet 不跟模型商抢钱。你在设置里连上已有的 Claude Code、Codex 或 Gemini 订阅，它本地跑 agent 走 MCP，不产生额外账单，也不用配终端。想用本地模型也行，Ollama、LM Studio、OpenRouter 都能接，或者走任何兼容 Anthropic 接口的网关。编辑模型听不到音频时，还能让 Gemini 这类带听觉的模型自动听切点。

## 只渲染变化的几秒

性能上它用局部渲染。每次改动只重渲染周围几秒，其余从缓存拼接，几小时的录像也能流畅回放。每次编辑存成一个新时间线版本，undo 跨 keep、reject 和 revision 都有效。拿不准的判断置顶进 Needs review，常规剪裁按类型分组进 Safe edits，一键保留或逐条审。

本地感知是另一件值得看的事。转写捆绑 Whisper large-v3-turbo，本地跑，加强制对齐和声学填充词检测。OCR、人脸追踪、屏幕运动检测也都是本地做。项目、媒体、转写、波形、渲染全留本地，素材导入用零空间克隆，遥测默认关闭。这些写在 privacy.md 里，可核查。

## 品味装进 Markdown

谁拥有品味，Scarlet 给了套具体方法。它把编辑风格做成 Markdown 文件，在消息框打 / 就能跑内置技能，每个都能打开编辑、跨项目共享。内置有 /dialogue-pass、/short、/multi-cam、/clean-up-audio、/add-captions 这些，共 20 个。判断一个决策归谁，它用五问测试。两个好编辑会不同意的东西进 skill，删光所有 skill 也必须成立的东西归 Scarlet。

## 状态要诚实说

最后得说清它的现状。项目由 mberman84 一人主导，约 94% 的提交是他写的，三周推了 3063 次提交，版本还停在 v0.1.x。这是项目早期的高速爆发期，stars 长得快，离成熟稳定还有距离。值得盯的是分工设计和契约稳定性，别急着把它当生产工具。

## 小结

Scarlet 真正值得看的，是把机械劳动和品味判断分开。视频剪辑大部分时间花在不费脑的重复劳动上，Scarlet 把这块交给 agent 和自己，把需要判断的部分留给编辑者。三层分工、BYO AI、技能即 Markdown，都在为这个立场服务。

## 参考资料

- [Forward-Future/scarlet GitHub 仓库](https://github.com/Forward-Future/scarlet)
- [Scarlet README](https://github.com/Forward-Future/scarlet/blob/main/README.md)
- [How Scarlet works with AI agents](https://github.com/Forward-Future/scarlet/blob/main/docs/AI-AGENTS.md)
- [Skill and tool ownership](https://github.com/Forward-Future/scarlet/blob/main/docs/skills-and-tools.md)
- [Development guide](https://github.com/Forward-Future/scarlet/blob/main/docs/development.md)
