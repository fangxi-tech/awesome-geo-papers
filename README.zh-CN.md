<!-- GENERATED FILE: 请勿手工编辑。请修改 data/papers.json 后运行 `npm run render` 重新生成。 -->

# awesome-geo-papers

[English](./README.md) | [简体中文](./README.zh-CN.md)

面向 **GEO（生成式引擎优化）** 与 **AI 市场仿真 / 模拟用户一致性校准** 方向的可复核实证论文追踪库。

- **当前收录**：18 篇（`peer-reviewed` 6 篇，`preprint` 12 篇）
- **最近一次在线文献核验**：`2026-12-01`
- **机器可读导出**：[`data/papers.json`](./data/papers.json) · [`data/papers.bib`](./data/papers.bib) · [JSON Schema](./schemas/papers-v1.schema.json)

## 收录范围与准入门禁

`data/papers.json` 中每条记录对应**一项独立研究工作**（同一论文的预印本与正式发表版本合并为单条记录并同时保留两个标识符），必须满足以下 4 项准入条件：

1. **原创实证结果**：仅收录包含可验证实验或实证测量的研究，拒绝无对照的 SEO 经验帖与营销白皮书。
2. **可解析一手标识**：必须附带经核验的 DOI 或无版本号 arXiv ID（或两者兼备）。
3. **严格区分审稿状态**：仅在核实会议/期刊载体与论文类型后标注 `peer-reviewed`；纯仓储预印本一律标注 `preprint`。
4. **强制标注实证局限性**：每条记录均须写明未覆盖人群、平台、条件或指标边界，避免读者过度外推结论。

## 四条研究赛道

每篇论文按其**最核心的实证评估主张**归入唯一赛道：

- **`geo-measurement`** — 测量生成式回答中的可见度、引用召回/精度与归因偏差。
- **`geo-intervention`** — 在基线对照下检验主动优化干预对生成式引用或排位的影响。
- **`market-simulation`** — 用模拟买家或企业研究需求、联合分析偏好、份额或价格响应。
- **`synthetic-user-calibration`** — 将模拟受访者与真实人类选择、问卷或分布进行一致性检验与校准。

## 精选论文列表

### 1. GEO 可见度与引用测量（`geo-measurement`）

测量生成式回答中的品牌可见度、引用召回/精度与归因偏差（不含纯传统搜索引擎排名研究）。

| 年份 | 论文与作者 | 发表载体与状态 | 官方标识 | 实证局限与适用边界 |
| --- | --- | --- | --- | --- |
| 2026 | **Web search in Latin America: language models use less local and diverse news than search engines**<br>Francisco W. Kerche, Franziska Sofia Hafner, Felix M. Simon et al. | arXiv preprint（`preprint`） | [arXiv:2611.25955](https://arxiv.org/abs/2611.25955) | 聚焦拉美地区新闻时事检索的信源集中度差异，商业商品推荐、B2B 采购及东亚语种市场不在该研究实测范围内。 |
| 2025 | **Evaluation of Attribution Bias in Generator-Aware Retrieval-Augmented Large Language Models**<br>Amin Abolghasemi, Leif Azzopardi, Seyyed Hadi Hashemi et al. | Findings of ACL 2025（`peer-reviewed`） | [DOI](https://doi.org/10.18653/v1/2025.findings-acl.1087) · [arXiv:2410.12380](https://arxiv.org/abs/2410.12380) | 在受控 RAG 实验下衡量生成器对来源标记的归因偏差，尚未验证商业线上回答引擎中的长期动态漂移。 |
| 2025 | **Generative Engine Optimization: How to Dominate AI Search**<br>Mahe Chen, Xiaoxuan Wang, Kaiwen Chen et al. | arXiv preprint（`preprint`） | [arXiv:2509.08919](https://arxiv.org/abs/2509.08919) | 以英文采样观测为主，揭示了 AI 搜索对第三方媒体与高权域名的偏好，尚未通过对照改动实验确立长期因果增益。 |
| 2023 | **Enabling Large Language Models to Generate Text with Citations**<br>Tianyu Gao, Howard Yen, Jiatong Yu et al. | EMNLP 2023（`peer-reviewed`） | [DOI](https://doi.org/10.18653/v1/2023.emnlp-main.398) · [arXiv:2305.14627](https://arxiv.org/abs/2305.14627) | 基于固定英文问答语料（ASQA、QAMPARI、ELI5）和受控候选段落评测引用准确度，未覆盖真实联网商业搜索与商品选型提问。 |
| 2023 | **Evaluating Verifiability in Generative Search Engines**<br>Nelson F. Liu, Tianyi Zhang, Percy Liang | Findings of EMNLP 2023（`peer-reviewed`） | [DOI](https://doi.org/10.18653/v1/2023.findings-emnlp.467) · [arXiv:2304.09848](https://arxiv.org/abs/2304.09848) | 仅评测 2023 年初的 4 个英文生成式搜索系统（Bing Chat、NeevaAI、Perplexity.ai、YouChat），未覆盖中文平台及 2024 年后的多步 Agent 检索架构。 |

### 2. GEO 干预与对照实验（`geo-intervention`）

在明确基线对照下检验主动内容改写、引用修复或 Agent 优化对生成式回答结果的影响（不含无对照的经验建议）。

| 年份 | 论文与作者 | 发表载体与状态 | 官方标识 | 实证局限与适用边界 |
| --- | --- | --- | --- | --- |
| 2026 | **IntentGEO: Intent-aware Generative Engine Optimization for Recommendation**<br>Runlin Lei, Shiqi Zhang, Xiaokui Xiao et al. | arXiv preprint（`preprint`） | [arXiv:2611.04225](https://arxiv.org/abs/2611.04225) | 在实验意图分布下测试推荐可见度干预，跨语种稳定性及底层大模型换版后的长期保持率尚未验证。 |
| 2026 | **GEO-Bench: Benchmarking Ranking Manipulation in Generative Engine Optimization**<br>Ojas Nimase, Zhe Chen, Yue Zhao et al. | arXiv preprint（`preprint`） | [arXiv:2605.29107](https://arxiv.org/abs/2605.29107) | 在离线评测基准中对比排序操纵力度与可检测性，未覆盖商业平台线上实时反作弊拦截与降权惩罚机制。 |
| 2026 | **Diagnosing and Repairing Citation Failures in Generative Engine Optimization**<br>Zhihua Tian, Yuhan Chen, Yao Tang et al. | NeurIPS 2026（`peer-reviewed`） | [arXiv:2603.09296](https://arxiv.org/abs/2603.09296) | 在基准生成式流水线上验证引用失效诊断与修复效果，未直接测量真实商业官网的下游点击与询盘转化。 |
| 2026 | **Agent2UCB: Agentic System for Generative Engine Optimization**<br>Sheldon Yu, Rui Wang, Tong Yu et al. | arXiv preprint（`preprint`） | [arXiv:2608.29063](https://arxiv.org/abs/2608.29063) | 依赖多轮采样反馈迭代优化内容，真实业务落地需受限于搜索引擎索引刷新延迟、采样成本及自动改写的事实合规红线。 |
| 2024 | **GEO: Generative Engine Optimization**<br>Pranjal Aggarwal, Vishvak Murahari, Tanmay Rajpurohit et al. | KDD 2024（`peer-reviewed`） | [DOI](https://doi.org/10.1145/3637528.3671900) · [arXiv:2311.09735](https://arxiv.org/abs/2311.09735) | 主要在 GEO-bench 已召回文档集合内测试单页改写干预，未建模多竞品同时博弈及站点冷启动抓取收录环节。 |

### 3. AI 市场仿真（`market-simulation`）

利用模拟买家或企业研究需求、联合分析偏好、市场份额或价格响应等聚合市场结果（不含无实证市场结果的空泛人设演示）。

| 年份 | 论文与作者 | 发表载体与状态 | 官方标识 | 实证局限与适用边界 |
| --- | --- | --- | --- | --- |
| 2026 | **Generative Augmented Inference of LLM-generated Data for Market Research: Theory and Empirical Evidence**<br>Cheng Lu, Mengxin Wang, Dennis J. Zhang et al. | arXiv preprint（`preprint`） | [arXiv:2604.14575](https://arxiv.org/abs/2604.14575) | 去偏估计依赖无偏的真人校准子样本；在完全缺乏真人基准数据的零样本预测场景下不具备同等统计保证。 |
| 2026 | **Synthetic Data in Marketing Research: How to Evaluate and When to Trust**<br>Oded Netzer, Rajan Sambandam | arXiv preprint（`preprint`） | [arXiv:2609.13995](https://arxiv.org/abs/2609.13995) | 实证边界主要基于欧美调研型营销研究，在高语境 B2B 采购与新兴区域品类的外推边界仍需补充验证。 |
| 2024 | **Large Language Models for Market Research: A Data-augmentation Approach**<br>Mengxin Wang, Dennis J. Zhang, Heng Zhang | arXiv preprint（`preprint`） | [arXiv:2412.19363](https://arxiv.org/abs/2412.19363) | 重点在结构化联合分析（conjoint analysis）任务中评估大模型数据增强，开放式定性洞察与跨文化细分人群仍需独立真人核验。 |
| 2023 | **Large Language Models as Simulated Economic Agents: What Can We Learn from Homo Silicus?**<br>John J. Horton, Apostolos Filippas, Benjamin S. Manning | arXiv preprint（`preprint`） | [arXiv:2301.07543](https://arxiv.org/abs/2301.07543) | 主要复现经典经济学 stylized 实验场景，未覆盖全新非标商品立项、复杂渠道定价及真实市场动态竞争。 |

### 4. 模拟用户与真人一致性校准（`synthetic-user-calibration`）

将模拟受访者与真实人类选择、问卷响应或分布进行对照检验与校准（不含缺乏真人基准的主观合理性评估）。

| 年份 | 论文与作者 | 发表载体与状态 | 官方标识 | 实证局限与适用边界 |
| --- | --- | --- | --- | --- |
| 2026 | **Silicon Sampling via Cross-Survey Transfer**<br>Chan-Tung Ku, Chan Hsu, Pei-Cing Huang et al. | arXiv preprint（`preprint`） | [arXiv:2607.03091](https://arxiv.org/abs/2607.03091) | 在结构化社会调查题项上检验个体级跨问卷迁移能力，对高文化语境或缺乏前置锚点的新行为题项预测精度会明显下降。 |
| 2026 | **Silicon Samples Match the Answers but Not the Respondents**<br>Yusuke Kumagae, Masahiro Kaneko | arXiv preprint（`preprint`） | [arXiv:2610.30900](https://arxiv.org/abs/2610.30900) | 在基准问卷数据集上揭示了“答案分布贴近但个体受访者不一致”的失真现象，尚未检验深度访谈锚定或混合真人校准能否弥补该缺口。 |
| 2024 | **AI Simulations Grounded in Rich Self-Reports Increase Accuracy and Reduce Distortion**<br>Joon Sung Park, Carolyn Q. Zou, Jonne Kamphorst et al. | arXiv preprint（`preprint`） | [arXiv:2411.10109](https://arxiv.org/abs/2411.10109) | 高个体复现度建立在 1,052 名美国成年人的 2 小时深度语音访谈之上；若仅凭人口统计标签提示词模拟，失真度会显著升高。 |
| 2023 | **Out of One, Many: Using Language Models to Simulate Human Samples**<br>Lisa P. Argyle, Ethan C. Busby, Nancy Fulda et al. | Political Analysis（`peer-reviewed`） | [DOI](https://doi.org/10.1017/pan.2023.2) · [arXiv:2209.06899](https://arxiv.org/abs/2209.06899) | 基于 GPT-3 与美国政治民调（ANES）验证分布一致性，不能直接外推至非美人群、全新商业产品或少数细分群体方差。 |

## 核验方法与离线 CI 门禁

- **离线 CI（`npm test`）**：执行 `node scripts/validate.mjs` 强制校验字段完整性、类型枚举、DOI/arXiv 格式、防重（slug、规范化 DOI、无版本号 arXiv ID、规范化标题），并在内存中重新渲染 `README.md`、`README.zh-CN.md` 与 `data/papers.bib`，**出现任何字节漂移立即拦截**。
- **在线元数据核验（`npm run verify-live`）**：直接调用官方 arXiv API 与 Crossref API 复核每一条标识符的解析状态，以及标题与作者列表的一致性（遇到限流自动重试）。会议/期刊与发表状态为人工维护，不在脚本核验范围内。

## 贡献与提交通道

欢迎通过 Pull Request 修改 [`data/papers.json`](./data/papers.json) 并运行 `npm run render && npm test`，或使用 [论文提交模板](./.github/ISSUE_TEMPLATE/paper-submission.yml) 推荐新论文。完整规范见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 维护团队与相关资源

本项目由位于中国深圳的[深圳市方曦智能科技有限公司（方曦 FANGXI）](https://fangxi.tech/)维护。方曦的两条产品线是 **GoEO**（白帽 GEO 监测与优化）和 **Eupalo**（AI 市场仿真）：GEO 测量与干预两个方向支撑 GoEO，市场仿真与模拟用户校准两个方向支撑 Eupalo。

- [方曦科研学术](https://fangxi.tech/research/) · [geo-site-audit 开源体检工具](https://github.com/fangxi-tech/geo-site-audit) · [geo-buyer-prompts 买家提问题库](https://github.com/fangxi-tech/geo-buyer-prompts) · [方曦日报（GEO × 市场洞察）](https://fangxi.tech/news/)

## 开源协议

[MIT](./LICENSE)
