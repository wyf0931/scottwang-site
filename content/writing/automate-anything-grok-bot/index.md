---
title: "用 Grok Bot 自动化一切"
description: "lauren（poteto）那篇长文的中文译本：自动化只是一种谁都能学的思考方式——先想清目标，再讲清流程；用语音把过程整段倒给 bot，让它替你接管、自己找反馈改进流程、用 routines 定时自动跑，并顺带讲了跨数据源对 ID 的价值。"
date: "2026-11-18"
type: "writing"
kind: "essay"
canonical: "https://x.com/poteto/status/2123159537016533493"
tags: ["Grok Bot", "AI", "自动化", "Agent", "翻译"]
series: "x-essays"
draft: false
summary: "结论先行：自动化是一种谁都能学会的思考方式——先想清目标，再把流程讲清楚。作者示范如何用语音把过程整段倒给 bot，让它接管、自己找反馈改进，再用 routine 定时运行；并强调跨数据源统一 ID 的价值。"
outline:
  - "核心：自动化 = 一个目标 + 一个流程"
  - "常见错误：把流程当成了目标"
  - "第一步：先向 bot 说清目标，必要时让它采访你"
  - "第二步：用语音把流程整段倒出来，包括判断依据与检查方式"
  - "教 bot 你怎么思考：说出那些你从没意识到自己在做的决定"
  - "自我改进：给它看评价和反馈的权限，让它自己找问题"
  - "数据：业务越电子化越适合自动化，跨源统一 ID 很关键"
  - "触发：用 routine 定时或事件驱动，别让自己成为瓶颈"
  - "工具：Dr Eggbot 是一个 bot 设计师，可直接装上用"
---

> 译注：本文是 lauren（[@poteto](https://x.com/poteto)）2026 年 11 月 18 日发布的英文长文的中文译本，[原文链接](https://x.com/poteto/status/2123159537016533493)。按站内惯例，专业术语与产品名（Grok Bot、routine、Dr Eggbot、Slack/Teams、Yelp、Google reviews 等）保留英文原词，行文贴合原作语气。文中提到的产品能力与案例均属原作者观点与其成文时的情况，请自行判断。

点击 订阅 到 poteto

[

![图像](https://pbs.twimg.com/media/HXYiI7zWwAAmsyD?format=jpg&name=medium)

](https://x.com/poteto/article/2123159537016533493/media/2122921811239157760)

用 Grok Bot 自动化一切

自动化这件事，做起来出人意料地难，哪怕是每天都做它的人也一样。我想分享一下我在工作里和生活里是怎么处理这件事的，以及 Grok Bot 怎么帮你把目标定得更大一些。

## 一种思考方式

自动化其实只是一种谁都能学会的思考方式。它讲的是系统地、合乎逻辑地思考，把一件事拆成小步骤，同时心里始终装着那个目标。

它有两部分：一个目标，一个流程。

一个日常的例子是烤一个苹果派（这是目标）。你照着一份食谱、也就是一个把步骤写得很清楚的流程做——买齐并处理好的食材、把派组装起来并做装饰、烤它、让它冷却，等等。或者如果换一条扁了的轮胎（也是一个目标），你可能得想办法把车用千斤顶顶起来才够得到轮胎，找到工具把它拆下来、换上新的，再把所有东西装回去。

简单说，目标是你在最后想要的东西，流程是你走到那一步的方式。

[

![图像](https://pbs.twimg.com/media/HXYjruhXQAAsM23?format=jpg&name=medium)

](https://x.com/poteto/article/2123159537016533493/media/2122923508481081344)

自动化是同一回事：一个目标和一个流程，只是多了一样像机器这样的东西，比如面包店用来烤大量苹果派的那种机器。或者代码，软件工程师过去用手写出来、把本来可以由计算机做的事自动化的东西。它讲的是把一件事拆成通向目标的步骤，然后把这个流程自动化，这样你就不必每次都亲自做一遍。

## Grok Bot 是人人都能用的自动化

就在一两年前，自动化还只限于那些懂技术、会搭机器或者会写代码的人。有了 Grok Bot，凡是用计算机能做到的事，现在即使不是技术人员、不是软件工程师，也能做到了！而真正让人意外的是计算机能干这么多事，甚至包括那些你可能不觉得是 bot 能干的活。

你不需要会写代码就能开始用 Grok Bot 自动化任务。你可以用平白的英语描述你想要什么，然后和你的 bot 一起把步骤弄清楚。Bot 能替你写代码，还能用它自己的计算机做几乎任何你在自己的电脑或手机上能做的事。

如果你不是技术人员，我希望你先暂时把怀疑放在一边。Bot 真的能做你在计算机上能做的任何事。它能自己移动鼠标、点击东西，安装或连上你每天在用的 app 和软件，用它自己的浏览器上网，替你参加会议、记笔记，还有非常多别的。

而且因为如今我们工作和生活中太多事情都依赖技术，这意味着越来越多的工作可以由 bot 来做，把你解放出来专注别的事。

从目标开始

要说得具体一点，我们一起搭一个新的 bot，让它替你自动化某件事。去 Grok Bot，然后新建一个 bot，给它起你喜欢的任何名字。如果你想不出名字，就叫它 Potato，让它以后自己取名。

在我们开始和 bot 聊天之前：我思考自动化时，总是先从想目标开始。我们在这里到底想做什么？

我经常看到的一个错误是，人们把流程当成了目标。举个例子，你可能对工作里那些任务已经有一套定义清楚的流程。但目标不是把一张表填满，或者发一封邮件。那只是流程里的一步。

换个角度，去想最后的目标：这个流程是为了什么，它在业务里处在什么位置？它是帮助增加收入（比如处理一笔销售、做新功能），还是降低成本（比如只订刚刚好的库存）？如果不确定，就跟你的经理或同事聊聊，甚至让 Bot 帮你一起想清楚！

把目标说清楚是最好的起点，因为它能让你和 Grok Bot 都聚焦在最终结果上。你可能还会发现，bot 也能想出办法让这个流程更高效，所以重要的是别太执着于某个特定流程，毕竟它只是达到目的的手段。

一旦把目标想清楚了，就先把它描述给这个新 bot，然后让它给自己取个名字——如果你不想叫它 Potato 的话。

> "Hi Potato, this is the goal I want you to be responsible for: &lt;goal&gt;. Pick out a name and picture for yourself based on it."

这里有一些入门的目标可以讲给你的 bot：

-   攒钱买一辆新车、一栋房子，或者孩子的大学基金

-   为我的小生意安排新客户的预约

-   改善小生意的客户体验，让他们给我留好评

-   为我的小生意雇一名新员工

-   收集我产品的反馈，好让我改进它

-   为周会准备幻灯片

-   为我的产品做新功能

如果你不太确定该怎么描述你的目标，让 Potato 帮你！跟它说：

> "Hi Potato, I'd like you to be responsible for a goal, but I'm not sure how to best describe it. Can you ask me some questions and interview me until we have a goal that I'm happy with?"

## 流程

一旦你把目标告诉了它，就想想如果是你来做，你会怎么达成这个目标，然后让 bot 看看它能在哪些地方把效率提得更高。如果你更愿意它完全按照你的流程做某件事，那也可以直接告诉它。

把这些信息给 bot 最好的方式，是在 Grok Bot 里用语音听写，说上一阵子，把干这份活需要知道的所有东西一股脑倒出来，不用管它是意识流，也不用先把思路整理好。告诉它：

-   你平时会走的步骤

-   你会留意、会注意到的事情

-   你用来干活的 app 和工具

-   你怎么检查活干对了

-   你从哪里拿到干活需要的信息（比如邮件、Slack/Teams、一张工单、某个 app 或网站）

-   你在哪里得到关于这次结果的反馈（比如客户反馈/评价、同事的反馈）

> "Potato, this is how I usually do this goal myself: &lt;process&gt; I want you to think about how you can take this over completely from me. Before you begin, restate what you think my goal and process is in simple English so I can give you feedback and confirm it. I don't want you to start executing on this yet, let's focus on getting the process planned first."

[

![图像](https://pbs.twimg.com/media/HXYkBAXW8AAX6yI?format=jpg&name=medium)

](https://x.com/poteto/article/2123159537016533493/media/2122923874048208896)

不用担心一遍就做对。看看 bot 说了什么，然后用更多信息去纠正它。这样弄上几次，你应该就能得到一个自己满意的东西了。然后你可以让 bot 继续往下做，开始连接它正确干活所需的 app 和工具。

如果你有更大的野心，你甚至可以让它对照目标去审一遍这个流程，看看它能不能想出更好或更高效的办法。

> "Review our process against my original goal, and if you see a way to make it better or more efficient, let me know."

## 教你的 bot 你怎么思考

讲一个流程时，很容易忘掉的一点是，你有太多事情是在没有真正思考的情况下就做了的。如果你在给客户排预约，你大概知道哪些服务耗时更长、谁能干哪一种活，以及预约之间该留多少额外时间。这些决定在你看来可能理所当然，但你的 bot 也需要这些背景。想想你自己干这件事时在注意什么，是什么让你换一种做法。

告诉它你在哪里拿到这些信息，以及你怎么检查活干对了。举个例子，如果一封邮件和你的预约系统显示的时间不一样，它该信哪个？一封预约也不是因为邮件发出去了就算完成的。这个预约需要被正确地保存下来，客户需要收到一个确认。如果你还在等细节，就让 bot 把这件事记着，这样它之后能接着往下做，而不会不小心又建一条预约。

不用担心一开始就把所有可能的情况都解释清楚。先从几个真实的例子开始，包括那些出了问题、或者你不得不换一种做法的例子。问问 bot 它会怎么处理，然后给它反馈。你也可以让它帮你想想，你还有哪些没讲清楚的地方！

> “Potato, help me figure out what I haven't told you about this process yet. Ask me questions about how I make decisions, where I get my information, how I check the work, and when you should ask me for help. Ask one question at a time, then walk me through a few examples so I can give you feedback before we automate this.”

## 让你的 bot 自我改进

一旦你的 bot 开始跑这个工作流，给它反馈就很关键，这样它才能改进。最好的做法是给你的 bot 配上它自己去拿这些反馈所需的 app 和工具。我的思路是：如果这是我自己在干这件事，而且我想自我改进，我会怎么做。

举个例子，如果你的 bot 在替你管理新客户的预约，让它自我改进的一个办法，是让它盯着你的邮件、社交媒体，或者 Google/Yelp 上的评价来找客户反馈。它可以留意这些反馈，然后主动提出对你这个流程的改进建议。

也许某个顾客在 Yelp 上说，他等了很久才有人来招呼他。如果你的 bot 能自己去 Yelp 上查到这条信息，同时查到你那天关于这位顾客的所有记录，它就能看出可能是哪里出了问题。

[

![图像](https://pbs.twimg.com/media/HXYkL-KXgAAKxft?format=jpg&name=medium)

](https://x.com/poteto/article/2123159537016533493/media/2122924062435409920)

从这个意义上说，你的业务越电子化，对 bot 和自动化就越有利。正是这些数据的可得性，给了你的 bot 想出更好改进方案的能力。而最妙的一点是，Grok Bot 能替你做出拿到这些数据用的工具！举个例子，如果你开的是一家汽车维修服务，你可以让 bot 给你做一个 app，让你在电脑和手机上都能用它记录一次客户到店的情况。

如果你记下这些时间：

-   他们到你们店里的时间

-   他们能和维修顾问说上话的时间

-   你拿到他们车钥匙的时间

-   服务开始和结束的时间

你就能算出他们等了多久，并且更好地判断原因。这只是个简单的例子，但这里的要点是：你能给 Grok Bot 的数据越多，它就能越好地帮到你、你的业务和你的工作。

如果你手上有某种 ID——某种数字或唯一文本，比如一个邮箱地址，能给这些数据一个身份——bot 还能在多个来源之间交叉核对数据。这可以是客户 ID 或邮箱地址、订单号、零件号、条码、员工 ID 等等。如果你在用多个 app 和服务，让所有这些工具之间都有唯一且一致的 ID，就能帮你把这些数据汇到一起，bot 才能完全搞明白发生了什么。

## 让 bot 自动干活

接下来的一件事是：bot 什么时候该干活？是邮件到达时开始，是有人发来消息时开始，还是按固定日程开始？在 Grok Bot 里，你用 routine 来设置这个。

没有 routine 的话，bot 只会在你要求它的时候干活。你刚开始用 bot 时，这样没问题；但如果你想把流程理顺，你就会想让 bot 自动去做这件事，这样你就不会再是那个瓶颈了。

通常，工作是靠某种触发来发生的，比如一封邮件或一条 Slack/Teams 消息。或者它按固定日程发生，比如一周一次，或者每隔一天一次。不管哪种，只要你让 bot 去设置，它就会设置好！

## 安装 Dr Eggbot

我把我知道的关于自动化工作的所有东西都教给了 Dr Eggbot，所以如果你想让工作自动化得更多，就装上它，让它帮你！Dr Eggbot 是一个 bot 设计师——它会为你做出高质量的 bot。

[![Grok Bot](https://pbs.twimg.com/card_img/2128234042730700800/y593ovvL?format=jpg&name=medium)](https://x.ai/bot/rJW52lmFLtCvy2tSHcIag)

dr eggbot v2 by Lauren

[](https://pbs.twimg.com/media/HXYiI7zWwAAmsyD?format=jpg&name=medium)[](https://pbs.twimg.com/media/HXYjruhXQAAsM23?format=jpg&name=medium)[](https://pbs.twimg.com/media/HXYkBAXW8AAX6yI?format=jpg&name=medium)[](https://pbs.twimg.com/media/HXYkL-KXgAAKxft?format=jpg&name=medium)[](https://pbs.twimg.com/card_img/2128234042730700800/y593ovvL?format=jpg&name=medium)

⏬ 仅图片

[来自 x.ai](https://x.ai/bot/rJW52lmFLtCvy2tSHcIag)

谢谢阅读！