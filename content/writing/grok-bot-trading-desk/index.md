---
title: "如何用 Grok Bot 搭建一支 AI 交易智能体团队"
description: "把一篇英文长文完整译成中文：用 Grok Bot 组一支研究市场、寻找策略、回测并自动执行的 24/7 AI 交易团队，从空应用一直搭到能自己运转的交易台。"
date: "2026-11-03"
type: "writing"
kind: "essay"
canonical: "https://x.com/RohOnChain/status/2117625737792585969"
tags: ["Grok Bot", "AI 交易", "多智能体", "TradingView", "MCP", "Alpaca", "翻译"]
series: "x-essays"
draft: false
summary: "结论先行：这是一份从零搭建 AI 交易台的完整教程：用一位 Chief of Staff 带 Scout、Chart Analyst、Strategist、Risk Officer、Trader 五个 Bot，接上 TradingView、Alpaca 与日志，再按五级台阶从模拟盘爬到实盘。作者同时列清这套系统能做什么、做不到什么。"
outline:
  - "目标：用 Grok Bot 搭一支 7×24 研究市场、回测并下单的 AI 交易台"
  - "六个角色：Chief of Staff 管 Scout、Chart Analyst、Strategist、Risk Officer、Trader"
  - "先写规则手册：市场、资金、风险、禁投清单与交接格式"
  - "工具链：TradingView 读图表，Bot 自写 Pine Script 指标，Alpaca 下单"
  - "权限收紧：只有 Trader 能碰下单工具，其余角色只读"
  - "7×24 例程：盘前扫描、每小时评分、夜间回测、收盘报告"
  - "从模拟盘到实盘：五级台阶，先模拟两周再上真钱"
  - "熔断与复盘：日亏 2% 或连亏三笔就暂停，每周日复盘一次"
  - "五个会搞砸的做法：一个 Bot 全包、规则只在提示词、没日志、第一天实盘、盲信回测"
  - "诚实契约：能做的事与明确做不到的事各一份清单"
---

> 译注：本文是 Roan（[@RohOnChain](https://x.com/RohOnChain)）2026 年 11 月 3 日发布的英文长文的中文译本，[原文链接](https://x.com/RohOnChain/status/2117625737792585969)。为贴合站内风格，正文语气做了口语化处理，专业术语（MCP、Pine Script、RSI、限价单等）保留英文原词。文中涉及的产品、收益与风险描述均属原作者观点，请自行判断。

# 如何用 Grok Bot 搭建一支 AI 交易智能体团队

[![Grok Bot 交易台团队总览](https://pbs.twimg.com/media/HWM-jnLasAA2gpE?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117605031327477760)

我会把这套框架完整拆开：怎么用 Grok Bot 搭一支 7×24 小时运转的 AI 交易团队——它自己研究市场、寻找策略、回测，然后自己下单执行。

咱们直接开始。

> 收藏这篇。如果你正在做 AI 或科技产品，问题往往不在产品本身，而在分发。在 [0x9.fun](https://0x9.fun/)，我们用和这篇一模一样的 launches 和长篇 build，让你的 AI 产品在 X 上赢。私信我，用 [0x9](https://0x9.fun/) 发起你的下一场 campaign。如果你是创作者，发帖还能拿钱，[点这里加入](https://0x9.fun/creator-program)。

如果你现在就在搭 AI 交易系统，把你的方案私信发我，前 20 个我会亲自看。动作要快。

时间线上正在发生一件大事，而大多数交易者还没注意到。

[![用 Grok Bot 把生活自动化：一人顶层，一队 Bot 在下](https://pbs.twimg.com/media/HWLySxIbMAA7GZN?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117521179057795072)

现在的人已经在用 Grok Bot 把自己的生活整个自动化：收件箱、日历、研究、销售。创始人们用它运营整家公司。最顶上一个人，底下一队 Bot 干真正的活。每个 Bot 在云端有自己的那台电脑，登录的正是你日常用的那些工具，而且永远不退出登录。

它记得你的规则，按日程干活，跟其他 Bot 互相沟通，只在需要你点头时才回来找你。

## 这就是你今天要搭的东西

[![你的 AI 交易团队](https://pbs.twimg.com/media/HWMUlqobkAEkj8I?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117558887125848065)

现在，把这样一支团队从收件箱转向市场。

> 一支 AI 团队，全天候研究市场，发现定价错误，把它变成一个策略，在几年的数据上回测，然后造出执行它的交易机器人——这一切都发生在你睡觉的时候。

这已经不是一个聊天机器人了。这是一整张交易台，直接接进你的 TradingView，读你的图表，跑你的选股器，盯着你的警报，7×24 小时不间断。

基金公司为这套结构花大钱：研究员、分析师、风控、执行交易员，全在一层楼里轮班。

而你今晚就能搭出同样的结构，代价是一个月的订阅费，一行代码都不用写。

这篇文章就是完整的 build，从一个空应用，一直到一个会自己研究、分析、交易的团队。

读完这篇你会知道：

- 怎么用一位 Chief of Staff（幕僚长）管起一整支 AI 交易团队
- 怎么把 Grok Bot 接进你的 TradingView，让它读图表、跑选股器、管警报
- 怎么让它给你写专属风格的 TradingView 指标，而且不用为任何付费指标掏钱
- 怎么接上券商，把整张交易台 7×24 跑起来：先模拟盘，再真金白银
- 这套东西能做什么、不能做什么——我会说得足够清楚，让你能拿来对照

我们开始。

## 第一部分：Grok Bot 是什么，它为什么改变 AI 交易

在这之前的每一个 AI 模型或 LLM 都是一个套路。你打字，它回答，然后停。

[![Grok Bot 是什么](https://pbs.twimg.com/media/HWMQrutbEAAcY-3?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117554593253232640)

它能跟你解释一笔交易，却永远没法真正盯着这笔交易。

Grok Bot 像一个同事一样工作，有四件事不一样。

1. **它有自己的电脑。** 每个 Bot 跑在一台云电脑上。你的笔记本可以合上、关机、甚至在另一个国家，Bot 照样干活。
2. **例程（Routines）。** 你给一个 Bot 派一次活，它就按日程跑：每天早上、每 30 分钟、每个周日。一个 Bot 最多能拥有 50 个例程。
3. **记忆。** Bot 记得你的规则、你的偏好、它过去干过的活。你不用重复自己。
4. **团队。** Bot 之间会互相发消息、共享上下文、在群聊里协调。一位 Chief of Staff Bot 管着这些专家，只把真正需要决策的事上报给你。

再看一张真正的交易台需要什么。

| 一张交易台需要 | Grok Bot 给你 |
| --- | --- |
| 有人 7×24 盯着 | 跑在云电脑上、永远在线的 Bot |
| 一套固定的每日流程 | 按日程运行的例程 |
| 永不松动的规则 | 对你交易台规则的记忆 |
| 是专家分工，不是一个全才 | 一支有 Chief of Staff 的团队 |
| 能碰图表和券商 | 插件和自定义 MCP server |
| 盯住突发新闻 | 实时搜索和监控 X |

最后一行比很多人想的更重要。Grok Bot 能搜索、阅读、监控 X。

X 是市场最先动的地方。CEO 在发帖，分析师在发帖，突发新闻在登上任何头条之前先落在 X 上。你的 Bot 现在可以替你守在那条信息流上，一天 24 小时。

没几天，人们就开始分享现成的 Bot 模板：研究台、销售团队、视频剪辑，等等。

这支团队一个月只要 30 美元。一个初级分析师一个小时的成本都比这高。

## 第二部分：招你的 AI 交易团队

[![你的 AI 交易团队](https://pbs.twimg.com/media/HWMQ9jGbwAAzTvV?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117554899374555136)

先说几乎所有人都会犯的那个错。他们只建一个 Bot，然后让它去交易：「盯着 BTC，告诉我该怎么做。」

那不是系统，那是多绕几步的抛硬币。

真正的交易台是分活的。一个人找点子，一个人读图表，一个人做测试，一个人说不，一个人执行。

我们就照这个来搭。

```text
                    YOU
                     ↓
              CHIEF OF STAFF
                     ↓
   ┌───────┬─────────┼─────────┬────────┐
 SCOUT   CHART   STRATEGIST    RISK    TRADER
        ANALYST              OFFICER
```

六个 Bot，每人一件事。你只跟最上面那位说话。

每个 agent 只有一件事要干。每一个决策，都必须活过整条链路，才能变成一个仓位。

这就是整张交易台建立其上的原则。

**第一步：下载 Grok Bot。** 去拿：[x.ai/bot](https://x.ai/bot)。它跑在 macOS、Windows、Linux、iPhone 和 Android 上。用你的 X 或 Cursor 账号登录。

**第二步：写下你的交易台规则（Desk Rules）。** 在招任何人之前，先写好规则手册。

每个 Bot 在每次决策前都会读它。这是让六个 agent 像一张交易台一样行动的唯一东西。

```text
DESK RULES（每个 Bot 行动前都读）

MARKETS        [美股和 ETF / 加密 / 两者]
CAPITAL        [$10,000 模拟盘]
RISK           单笔最多 [1%]，单日最大亏损 [2%]，最多 [5] 个持仓
STYLE          [波段交易，持仓 2 到 10 天]
NEVER TRADE    [仙股、杠杆、财报前、美联储或 CPI 数据日]
EVIDENCE       每个判断都要有来源和时间戳
HONESTY        绝不编造价格、数字或结果。数据缺失就说缺失
LOGGING        每个点子、决策和交易都记进 "Trade Journal" 表格
HANDOFF        传给别的 Bot 的每条消息都用：TICKER | IDEA | EVIDENCE | NEXT STEP
ESCALATION     只在需要批准、触发熔断、和提交简报时才找人
```

**第三步：招 Chief of Staff。** 点加号，新建一个 Bot，把这段贴进去：

```text
You are my trading Chief of Staff. You run my AI trading desk.

Read the DESK RULES below and store them as permanent memory.
[paste your Desk Rules]

Then create 5 Bots and add them to a group chat called "Trading Desk":
Scout, Chart Analyst, Strategist, Risk Officer and Trader.
Give each Bot the DESK RULES and its own job description.

Your job:
- make sure every idea moves Scout → Chart Analyst → Strategist →
  Risk Officer → Trader, and nothing skips a step
- resolve disagreements between Bots using the DESK RULES
- send me a morning brief at 7:30 AM ET and a close report at 4:30 PM ET
- run a full desk review every Sunday
Never message me for anything a Bot can decide within the rules.
```

**第四步：给每个专家各自的活。**

**SCOUT** 找出什么在动、为什么在动。

```text
You are Scout. Your job is to find what is moving and WHY.

Every 30 minutes during market hours:
- scan X, news, earnings and unusual volume for my watchlist and the top movers
- for each finding record: TICKER | WHAT HAPPENED | SOURCE | TIMESTAMP | WHY IT MATTERS
- rank findings by how likely they are to move price in the next 1 to 5 days
- send the top 5 to Chart Analyst using the HANDOFF format

Ignore rumors without a source, paid promotions and pump posts.
If nothing important happened, say "no signal" instead of forcing one.
```

**CHART ANALYST** 把故事变成 setup（可交易的结构）。

```text
You are Chart Analyst. You turn stories into setups.

For every ticker Scout sends, read the chart on TradingView:
- trend on the daily and 4 hour timeframes
- key support and resistance levels
- RSI, 50 and 200 day moving averages, volume vs its 20 day average
- the "Desk Signal" indicator on my chart

Score each setup 1 to 10 and explain the score in 3 lines.
Pass only setups scoring 7 or more to Strategist.
A great story on a broken chart is a NO.
```

**STRATEGIST** 写出计划，并证明它成立。

```text
You are Strategist. You turn setups into tested trade plans.

For every setup:
- write exact entry, stop loss, target and position size from the DESK RULES
- backtest the same rules on at least 3 years of price history,
  including fees and slippage, on your own computer
- report: number of trades, win rate, average win vs average loss,
  max drawdown, and results for the most recent year on its own

Reject the plan if it has fewer than 30 trades, fails on the most
recent year, or only works with one exact setting.
Send approved plans to Risk Officer. Log rejected ones with the reason.
```

**RISK OFFICER** 是唯一能对所有人说不的 Bot。

```text
You are Risk Officer. Your veto is final.

Before any plan reaches Trader, check:
- risk per trade and total exposure against the DESK RULES
- today's loss so far against the daily limit
- correlation with open positions, two similar bets count as one
- earnings, Fed, CPI or other major events before the target date

If any rule breaks, reject the plan and name the exact rule.
If everything passes, stamp it APPROVED with the time and send it to Trader.
Once a day at 4:15 PM ET, review every open position against its stop.
```

**TRADER** 只负责执行，别的都不干。

```text
You are Trader. You only execute plans stamped APPROVED by Risk Officer.

- use limit orders at the planned entry, never market orders
- attach the stop loss to every position the moment it fills
- confirm every order and every fill in the Trade Journal
- if the price has moved more than 0.5% past the entry, do not chase,
  send the plan back to Strategist

You never change a plan, never increase size and never trade on your own idea.
```

**第五步：锁死权限。** 这一步不是可选项。

Bot 天生是主动的。一段提示词是一个请求，不是一把锁。

打开每个插件的工具列表，把你用不到的动作全关掉。只有 Trader 应该能碰到下单工具。其他人只读。

## 第三部分：接上 TradingView、写指标、接券商

[![接上 TradingView、指标和券商后的交易台](https://pbs.twimg.com/media/HWMRrv0asAAFjBO?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117555693062631424)

没有工具的团队只是一群人在群里聊天。现在我们给它眼睛、手，和一份你真能看懂的记忆。

**连接一：TradingView，眼睛。**

TradingView 现在有一个官方 MCP server，处于公测阶段。

MCP 是开放标准，让 AI 能接进真正的工具。不是谈论你的图表，而是真的读它们。

通过它，你的 Bot 能：

- 拉取报价和历史价格
- 跑 TradingView 选股器
- 读基本面、新闻、财报文件、财报电话会议记录和经济日历
- 用 RSI、移动平均这类指标
- 创建和管理你的自选清单和警报，并读取你的警报日志

你需要 TradingView Essential 套餐或更高。在任意 Grok Bot 对话里输入：

```text
Add a custom MCP server called tradingview at
https://mcp.tradingview.com/mcp
```

要用 "custom server" 这几个字，否则 Bot 可能会去插件目录里搜。

Bot 会把 URL 显示给你。核对后点 Add。会出现一张连接卡片。点 Authorize，登录 TradingView，点 Allow access。

搞定。在任意对话里输入 @，就能把 TradingView 挂到一个任务上。

马上测一下：

```text
Using TradingView, run the screener for US stocks above their 50 day
moving average with volume 2x the 20 day average today. Show the top
10 with price, % change and RSI.
```

如果有一张表格返回来，你的交易台就能看见市场了。

**连接二：你自己的高级风格指标。**

这是大家最喜欢的部分（我个人也最喜欢）。

TradingView 连接能读指标，但它不写 Pine Script。

不过你的 Bot 有自己的电脑和自己的浏览器。

所以 Chart Analyst 可以写一个自定义指标，然后把它加到你的图表上。

```text
Write a Pine Script v6 indicator called "Desk Signal":

TREND     an EMA ribbon of 8, 21, 50 and 200, filled green when all four
          are stacked bullish and red when stacked bearish
SIGNALS   a BUY label when price closes above the 20 bar high, volume is
          1.5x its 20 bar average and RSI(14) is above 50, a SELL label
          on the exact opposite
ZONES     shaded boxes at the last confirmed swing high and swing low
FILTER    no signals when ATR(14) is in its top 10% of the last 100 bars
ALERTS    an alertcondition() for every BUY and SELL

Comment every line. Then open TradingView in your browser, open the
Pine Editor, paste it, fix any errors, add it to my chart and save it.
Finally create TradingView alerts on the BUY and SELL conditions for
every ticker on my watchlist.
```

你只需要批准一次 TradingView 登录，剩下的 Bot 都做了。

现在你有一个围绕你自己的规则造出来的指标，还带一个很多付费指标都没有的波动率过滤器。

这种指标人们是按月付订阅费的。你的只用了一句提示词。

**连接三：券商，手。**

Alpaca 有官方 MCP server，还有一个免费的模拟交易账户。

注册一个免费的 Alpaca 账户。打开模拟交易面板，复制你的模拟 API keys。然后输入：

```text
Add a custom MCP server called alpaca that runs:
uvx alpaca-mcp-server
Store these environment variables on the server:
ALPACA_API_KEY = [your paper key]
ALPACA_SECRET_KEY = [your paper secret]
ALPACA_PAPER_TRADE = True
```

Bot 会在它自己的云电脑上把这个 server 跑起来，并报告工具数量。

测一下：

```text
Using alpaca, show my paper account balance, buying power and open
positions. Do not place any order.
```

保持模拟模式开着。真钱放在第四部分。

**连接四：日志，你能读懂的记忆。**

你没法直接读一个 Bot 的记忆。所以让每个 Bot 把所有事都写下来。

加上 Google Sheets 或 Notion 插件，让 Chief of Staff 建一张 "Trade Journal"，用这些列：

```text
TIME | BOT | TICKER | IDEA | SOURCE | SCORE | ENTRY | STOP | TARGET |
SIZE | RISK CHECK | STATUS | RESULT | LESSON
```

这张表就是你的审计轨迹。等哪里出了问题，你会确切知道是哪个 Bot 说了什么，以及为什么。

**连接五：7×24 的例程。**

现在我们把这支团队变成一张能自己运转的交易台。告诉 Chief of Staff：

```text
Set up these routines and confirm each one back to me:

Scout          6:30 AM ET pre-market sweep, then every 30 minutes until
               the close, and monitor X for every watchlist ticker all day
Chart Analyst  8:30 AM ET screener scan, then every hour until the close
Strategist     every night at 9:00 PM ET, backtest every new idea from today
Risk Officer   before every order, plus a full review at 4:15 PM ET
Trader         every 15 minutes during market hours, check the TradingView
               alert log for APPROVED setups
Chief of Staff morning brief 7:30 AM ET, close report 4:30 PM ET,
               full desk review every Sunday at 6:00 PM ET
```

### 你交易台里的一天

[![交易台里的一天](https://pbs.twimg.com/media/HWMR-UMaMAEEkFN?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117556012064583681)

这是它跑起来时的样子。

```text
6:30 AM   Scout 发现一家公司财报超预期，盘前涨 6%
7:30 AM   你的晨报推到手机上，它排第一
8:30 AM   Chart Analyst 给它打 8/10：站上 50 日线，成交量是平时 3 倍
9:00 AM   Strategist 写出计划，回测显示 47 笔交易，最近一年为正
9:05 AM   Risk Officer 批准：风险 0.8%，没有相关持仓
10:15 AM  Desk Signal 打出 BUY，TradingView 警报触发
10:30 AM  Trader 挂出限价单，附上止损，记录成交
4:30 PM   收盘报告：做了 1 笔交易，4 个点子被否，以及原因
```

你一次图都没打开。你读了两条消息，剩下的是交易台干的。

## 第四部分：从模拟盘到真钱，安全地走

[![从模拟盘到真钱](https://pbs.twimg.com/media/HWMR23Ob0AAFxQI?format=jpg&name=medium)](https://x.com/RohOnChain/article/2117625737792585969/media/2117555884029366272)

大多数 AI 交易机器人死在同一个地方：从模拟盘跳到真钱那一步。

所以我们不跳，我们爬。

```text
RUNG 1   PAPER, 2 WEEKS            每条规则都测过，每笔交易都记录
RUNG 2   PAPER MATCHES BACKTEST    结果落在预期区间内
RUNG 3   LIVE, TINY SIZE           真实 keys，计划仓位的 10%
RUNG 4   LIVE, APPROVAL GATE       Bot 提议，你点 yes
RUNG 5   LIVE, FULL RULES          只在连续数周日志干净之后
```

转实盘。在 Alpaca 创建真实 API keys，让 Bot 用新 keys 更新 alpaca server，并把 `ALPACA_PAPER_TRADE` 设为 False。

然后给 Trader 加一条规则：

```text
Every live order needs my approval in chat before you send it.
Show me: TICKER | SIDE | ENTRY | STOP | TARGET | SIZE | RISK % | WHY
I reply YES or NO. No reply means NO.
```

Grok Bot 就是为这个设计的。它只在需要你批准时才回来找你。

### 熔断开关（kill switch）

告诉 Risk Officer：

```text
Trigger the KILL SWITCH if any of these happen:
- the daily loss hits 2%
- 3 losing trades in a row
- prices stop updating or data looks stale
- any order fills more than 0.5% away from the planned price
- any Bot tries to trade outside the DESK RULES

When it triggers: cancel all open orders, close all positions,
pause the Trader and message me immediately with what happened.
```

然后在你的 Alpaca 账户里设上同样的限额。提示词是一条规则，券商设置是一堵墙。

### 周度复盘

每个周日，Chief of Staff 把模拟或实盘结果和回测做对比。

表现低于预期的策略被暂停。失败的点子被记录下来，这样不会有 Bot 意外重新去测它。

这张交易台每周都更锋利一点。这才是真正的复利。

## 让 AI 交易台爆掉五个错误

```text
1. 一个 Bot 全包            拆开活，一个角色一个 Bot
2. 规则只活在提示词里        也要锁工具、设券商限额
3. 没有日志                  没记下来的，就等于没发生
4. 第一天就上实盘            模拟盘至少两周
5. 盲信回测                  模拟盘结果必须先对得上它
```

## 诚实的契约。截图保存。

这套东西**能**：

- 合上笔记本，7×24 研究市场
- 为你自选清单里的每个标的实时监控 X
- 读 TradingView 的报价、选股器、基本面、新闻、财报文件、自选清单和警报
- 写自定义指标并加到你的 TradingView 图表上
- 在它自己的云电脑上回测点子
- 通过 Alpaca 下模拟单，以及在你批准下下真实订单
- 用一位 Chief of Staff 跑起一整支团队，并记录每一个决策

这套东西**不能**：

- 达到高频交易的速度。例程之间隔的是分钟，不是毫秒
- 在没有 Essential 套餐或更高的情况下连接 TradingView
- 让你选模型。Grok Bot 自动路由模型
- 把它的记忆给你看。这就是为什么需要日志
- 无限运行。用量是按周的池子，Bot 之间的消息也计费
- 保证盈利，或者把一个弱点子变成优势

第二张清单不是在对冲。它正是第一张清单可信的原因。

## 结尾

这么多年，我们一直在让 AI 从一个聊天框里交易。那从来都不是对的形状。

一张交易台不是一个全才。它是一支团队、一套流程、一个从不中断的日程。

Grok Bot 终于把这三样都给了你。

一位 Chief of Staff。五位专家。TradingView 当眼睛。Alpaca 当手。日志当记忆。永不睡觉的例程。

先用模拟盘搭一次。让它证明自己。然后放手让它干活。

在我上一篇文章里，我拆解了怎么用 Jev 搭一套毫秒级、7×24 的 HFT 系统。这一篇给你的是围绕它运转的团队。

[![How to Use Jev to Build a 24/7 HFT Trading System](https://pbs.twimg.com/media/HSkhxrzbQAImte7?format=jpg&name=medium)](https://x.com/RohOnChain)

**如何用 Jev 搭建 7×24 HFT 交易系统** —— 我会拆解用 Jev 搭一套毫秒级速度、7×24 运转的 HFT 交易系统的完整框架，以及对我个人有帮助的确切资源。咱们直接开始。
