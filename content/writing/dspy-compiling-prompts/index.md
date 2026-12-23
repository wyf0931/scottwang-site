---
title: "DSPy：把提示词当成参数，把 pipeline 当成程序"
description: "从 Predict 的内部实现讲到 MIPROv2 与 GEPA，再看 Flex 让优化器改写代码、RLM 把长上下文搬进解释器。附论文原表数字、编译成本与真实的边界。"
date: "2026-12-23"
type: "writing"
kind: "essay"
tags: ["DSPy", "大模型", "Agent", "软件工程"]
draft: false
---

## 一段很常见的失败

一个三步的 RAG：检索、判断上下文够不够、生成答案。第一版 prompt 调了两周，在主力模型上表现不错。为了省钱换到一个小模型，答对率掉了一半；后来加了一步"引用核对"，之前调好的 prompt 又要全部重来。

问题不在你写得不好，而在于那段字符串里混着两类东西：这一步要做什么，和为了讨好某个模型而写的具体措辞。前者是契约，后者是实现细节。把两者写死在同一段文本里，就等于把 pipeline 和某一个模型绑在了一起。

DSPy 的主张是把它们拆开：契约写成 Signature，措辞变成参数，参数由优化器在你有标注的数据上编译出来。名字来自 Declarative Self-improving Python，Stanford NLP 的 Omar Khattab 等人维护，MIT 许可。仓库当前版本 3.5.1（2026-12-18），约 3.96 万 star，文档在 dspy.ai。

## 三个抽象

Signature 声明输入输出的语义角色，Module 决定用什么策略实现它，Optimizer 负责把参数调好。先看代码。

```python
import dspy

dspy.configure(lm=dspy.LM("openai/gpt-4o-mini"))

def retrieve(query: str, k: int = 3) -> list[str]:
    """从向量库取回 top-k 段落。"""
    return index.search(query, k)

class RAG(dspy.Module):
    def __init__(self):
        super().__init__()
        self.answer = dspy.ChainOfThought("context: list[str], question -> answer")

    def forward(self, question):
        return self.answer(context=retrieve(question), question=question)
```

Signature 可以写成短串 `"question -> answer"`，也可以写成类，用 docstring 交代任务、用 `desc` 给字段加约束：

```python
from typing import Literal

class Emotion(dspy.Signature):
    """判断句子的情绪类别。"""

    sentence: str = dspy.InputField()
    sentiment: Literal["sadness", "joy", "love", "anger", "fear", "surprise"] = dspy.OutputField()
```

字段名是有语义的。`question` 和 `answer` 是两个角色，DSPy 用它们生成 prompt 的骨架；类型参与校验，`Literal[...]` 会约束输出取值，`dspy.Image` 走多模态输入。文档反复强调一件事：别提前给字段名和描述"加咒语"，那部分交给编译器，它试的组合比你多，而且直接对着 metric 调。

Module 决定"怎么实现这个契约"。`Predict` 直给；`ChainOfThought` 先写推理再给答案，返回值里多一个 `reasoning` 字段；`ReAct` 在中间插一个工具循环；`RLM` 把上下文搬进解释器。组合方式是普通 Python，循环、分支、异常都可以。

## 编译改的到底是什么

把 DSPy 理解成"自动写 prompt 的工具"，容易在第一次看到编译结果时失望：它没有变出更聪明的措辞，只是把指令和几条示例填进了固定模板。要理解它为什么仍然有用，得看 `Predict` 的实现。`dspy/predict/predict.py` 里 `forward` 的全部内容是：

```python
def forward(self, **kwargs):
    adapter, lm, config, signature, demos = self._forward_preprocess(kwargs)
    with self._stream_context():
        completions = adapter(lm, lm_kwargs=config, signature=signature, demos=demos, inputs=kwargs)
    return self._forward_postprocess(completions, signature, kwargs)
```

adapter 把 signature、指令、示例和输入拼成这次请求的文本，再把返回解析回字段；lm 是 `dspy.configure` 里那个模型；demos 就是 few-shot 示例。

关键在于 `Predict` 自己是一个 Parameter，它只持有两样东西：instructions（默认取 signature 的 docstring 或 `instructions=` 参数）和 demos。`Module.named_parameters()` 递归找出程序里所有 `Predict`，优化器做的事就是遍历这些参数、反复 rollout、用你的 metric 打分、把更好的组合写回去。

所以"编译"这个词是准确的，产出物是参数而不是代码。参数可以序列化：`save()` 出来是一个 JSON，按 predictor 路径记录每条指令和示例。

```python
metric = dspy.evaluate.answer_exact_match
evaluate = dspy.Evaluate(devset=devset, metric=metric, num_threads=8, display_progress=True)

optimizer = dspy.MIPROv2(metric=metric, auto="light")
compiled = optimizer.compile(RAG(), trainset=trainset)
evaluate(compiled)                      # 先在 dev 集上看清基线
compiled.save("rag.2026-12.json")
```

这个性质比优化算法本身更重要。编译产物能进 git、能 code review、能回滚、能放进回归测试，它长得像模型权重，而不是像一段没人敢改的 prompt。

换模型不用改程序，但通常要重编译。instructions 和 demos 是照着某个模型的脾气调出来的，小模型往往需要更简单、更多条的示例。Adapter 决定 prompt 的物理格式，3.5 起 `XMLAdapter` 成为默认，`ChatAdapter`、`JSONAdapter` 仍在，换 adapter 等于换 prompt 合同，所以大版本升级后要重新评估产物，不能只看代码 diff。

## 优化器不是同一种东西

文档里列了十来个优化器（旧名叫 teleprompter，类还在 `dspy.teleprompt` 下）。它们的区别不在"高级程度"，而在动的是哪一层参数。

| 优化器 | 调什么 | 怎么搜 | 适用 |
| --- | --- | --- | --- |
| `LabeledFewShot` | 示例 | 随机抽 k 条 | 先要一个 few-shot 基线 |
| `BootstrapFewShot` | 示例 | 用 teacher 跑通、只保留过 metric 的轨迹 | 十条左右数据起步 |
| `BootstrapRS` | 示例 | 多次 bootstrap + 随机搜索选优 | 五十条以上 |
| `COPRO` | 指令 | 坐标上升（爬山） | 只调指令，保持 0-shot |
| `MIPROv2` | 指令 + 示例 | 贝叶斯优化 | 两百条以上、多模块程序 |
| `SIMBA` | 指令 + 示例 | 小批量采样挑难例，自省出规则 | 输出波动大的任务 |
| `GEPA` | 指令（新版还能改源码） | 反思 + Pareto 进化 | 有文本反馈、多目标 |
| `BootstrapFinetune` | 权重 | 把 prompt 程序蒸馏成微调 | 要小而快的专用模型 |
| `Ensemble` | 程序 | 多候选集成 | 愿意用推理成本换稳定 |
| `BetterTogether` | 指令 + 权重 | prompt 与微调交替 | 两种手段都想用 |

两个操作细节值得单独记。

一是数据划分反直觉：prompt 优化器建议 20% 训练、80% 验证，因为提示词在小训练集上过拟合得非常快；GEPA 反而按标准 ML 习惯，训练集尽量大，验证集只要能代表下游分布。同一个框架里两套相反的惯例，说明这些工具调的不是同一种东西。

二是成本量级。文档给的典型值是"一次简单优化约 2 美元、十分钟"，也明确说可以低到几美分、高到几十美元；生产复盘里，MIPROv2 的 `heavy` 在多模块程序上就是那个几十美元的上限。先用 `auto="light"` 探路，是这里最省钱的一条经验。

MIPROv2 内部三段：bootstrap 出示例候选，用程序代码、数据摘要和示例起草大量指令候选，再用贝叶斯优化在验证集上找组合。

## GEPA：把"为什么错"喂回去

标量分数丢信息。"这条轨迹 0.7 分"没有告诉优化器下一步该改什么；"把相对时间当成了因果判断"才是一句能改 prompt 的话。

GEPA（Genetic-Pareto）整个设计都围绕这个观察：采样轨迹，让反思模型读失败原因，提出新指令，再在 Pareto 前沿上选下一个要改的候选。metric 可以返回文本反馈，解析错误、约束违反、单测输出、子模块级评价都能接进来：

```python
def metric(gold, pred, trace=None, pred_name=None, pred_trace=None):
    ok = pred.answer.strip().lower() == gold.answer.strip().lower()
    if ok:
        return dspy.Prediction(score=1.0, feedback="与标注一致。")
    return dspy.Prediction(
        score=0.0,
        feedback=f"答案是 {pred.answer}，标注是 {gold.answer}；检索段落里没有支持标注的证据。",
    )

gepa = dspy.GEPA(metric=metric, reflection_lm=reflection_lm, auto="light")
compiled = gepa.compile(RAG(), trainset=trainset, valset=valset)
```

Pareto 那部分解决的是另一个问题：只追全局最优会卡在局部，而不同候选往往各自擅长不同样本。GEPA 保留"至少在某个样本上最好"的候选集合，按覆盖度采样，边缘 case 的策略不会被平均值抹掉。

论文（ICLR 2026，六个任务）给的数字：比 GRPO 平均高 6 个百分点、最多高 19 个百分点，rollout 最多只用 GRPO 的 1/35；比 MIPROv2 高 10 个百分点以上（AIME-2025 上 +12）；聚合增益 +13pp，MIPROv2 是 +5.6pp。

代价同样具体。反思模型必须够强，3.5 里 `reflection_lm` 是必填参数；metric 只返回布尔值时反思退化成噪声，收益会塌回 MIPROv2 的水平。样本量也不是越多越好。社区里反复出现的经验是 20–100 条已经够用，堆到几百条后反思模型会试图覆盖所有失败模式，指令膨胀、效果反降。

## 效果的量级，和它的保质期

用论文自己的表（dev 集，200–300 样本，2023 年底的模型）：

GSM8K 上，GPT-3.5 的 vanilla 程序从 24.0 编译到 44.0，CoT 从 56.0 到 80.3，再加 ensemble 到 88.3；Llama2-13b 的 vanilla 从 9.4 到 28.0，CoT 从 26.7 到 43.3。HotPotQA 上，multihop 程序的 few-shot 从 36.9 到 48.7，Llama2 从 34.7 到 42.0，段落命中率从 38.3 到 47.0。

这些数字要放回它出生的年代：基线是 GPT-3.5 和 Llama2-13b，没有 reasoning 模型，没有原生长上下文。今天同一任务的手写基线高得多，编译带来的相对增益会明显变小。网上流传的"提升 25–65%"是相对某个基线的换算，换一行基线这个区间就不成立，引用时最好回到原表。

## 2026 年的新东西：优化器开始改代码

有两件事把 DSPy 从"prompt 编译器"推到了别的位置。

一是 `dspy.Flex`。它的定义是：实现本身是可优化的代码。默认只是 signature 上的一层 `Predict`，但交给 GEPA 之后，反思模型可以重写这个模块的整段源码，拆成多个 predictor、把确定性的步骤折成 Python、自己写辅助函数。优化对象从指令字符串扩大到程序结构，判定标准仍然是你的 metric，连成本也可以算进去：让它学会在简单样本上走代码、只在难题上调用模型。生成的代码在沙箱里执行（默认 Deno），候选源码绑定失败只记一次失败，不会中断整轮优化。

二是 `dspy.RLM`。它把长上下文当成外部数据，模型在 Python REPL 里查看、切分、递归调用子模型，而不是把十万 token 塞进 prompt。论文（Zhang、Kraska、Khattab，arXiv 2512.24601，NeurIPS 2025）报告能处理比上下文窗口大一个数量级以上的输入，10M token 规模仍然可用；在 GPT-5 上四个长上下文任务的中位数相对提升是：比上下文压缩（compaction）高 26%，比带子调用的 CodeAct 高 130%，比 Claude Code 高 13%，成本相当。

3.5 里 `RLM`、`Flex`、`GEPA` 一起从 experimental 转正，同一版本里 `CodeAct` 和 `ProgramOfThought` 被移除。也就是说，照 2024 年的教程写，会直接 import 失败。`ProgramOfThought` 的位置现在由 `RLM` 承担，而且它是替代品不是兼容别名，旧产物里的 predictor 状态和轨迹格式都不通用。

顺带一个容易被忽略的工程细节：3.5 把 LiteLLM 和 OpenAI 官方库变成可选，改用内置的 lm15 引擎，官方给的对比是安装体积从 206.7 MiB 降到 30.9 MiB，依赖从 65 个降到 25 个，冷启动 import 从 1.01 秒降到 0.49 秒。框架变轻，通常是它开始被当成基础设施而不是玩具的信号。

## 边界：metric 是天花板

DSPy 的所有优化都指向你写的那个 metric。metric 浅，编译就会稳定地优化出一个"看起来更好、业务上仍然不达标"的程序，而且这个过程很贵。

Hacker News 上那篇"If DSPy is so great, why isn't anyone using it?"下面的讨论几乎都指向同一件事：多数团队没有可自动化的指标，而先把指标做出来这件事，本身往往比调 prompt 更贵、更慢。DSPy 不会替你做这一步。认真定义 metric 之后，很多人会发现手写 prompt 的收益也没那么差了，但那已经是另一个故事的开始。

其余几条边界，在公开的生产复盘里反复出现：

编译要花钱，而且和推理成本是两笔账。优化跑完，线上调用可能更省（示例更精准、模型可以更小），但每次模型换代、任务定义变动都要重跑。

产物要像模型一样管。编译 JSON 进 git，配回归测试，模型或供应商一换就重编译；手改 JSON 会让优化保证失效，因为那些示例不再是"通过 metric 验证过的轨迹"。

调试得看原文。编译后的行为读代码推不出来，`lm.history` 和 `program.inspect_history(n=1)` 是必备动作，看的是实际发出去的 prompt，不是你以为的 prompt。

它不是编排框架。`ReAct` 是一个很薄的工具循环，不是状态机；审批、重试、断点续跑、多智能体协作交给 LangGraph 之类的层，DSPy 只负责其中那几个 LM 调用的质量。把它和编排框架放在一张表里比较，见[那篇多智能体编排综述](/writing/llm-multi-agent-orchestration-survey)。

版本漂移是真实成本。从 2.x 到 3.5，框架换了默认 adapter、换了 LM 层、删掉了模块；锁版本，并在编译产物旁边记下版本号，是最便宜的对冲。

## 什么时候用

同时满足下面几条，再上：

- pipeline 至少有两个 LM 调用，或者有一个关键调用值得反复调优；
- 有、或者能造出 metric（LLM judge 也算，但要按 metric 的严格程度去硬化它）；
- 会换模型、加步骤，或者要迭代很多轮；
- 能接受每轮编译 2–10 美元、五到六十分钟。

反过来，单次任务、metric 造不出来、任务定义每周都在变、真正的问题是编排和可观测性，这些情况下 DSPy 帮不上忙，它只会让你多写一层抽象。

DSPy 真正的贡献不是让人少写 prompt，而是把"提示词质量"变成一个带指标、带预算、带版本、可回滚的工程变量。它的上限由 metric 决定，这既是它最诚实的地方，也是它最容易被误用的地方。
