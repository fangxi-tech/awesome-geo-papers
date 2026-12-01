<!-- GENERATED FILE: Do not edit directly. Edit data/papers.json and run `npm run render`. -->

# awesome-geo-papers

[English](./README.md) | [简体中文](./README.zh-CN.md)

A curated, machine-verified empirical paper tracker covering **Generative Engine Optimization (GEO)** and **AI Market Simulation / Synthetic User Calibration**.

- **Records tracked**: 18 (6 `peer-reviewed`, 12 `preprint`)
- **Last live bibliographic verification**: `2026-12-01`
- **Machine-readable exports**: [`data/papers.json`](./data/papers.json) · [`data/papers.bib`](./data/papers.bib) · [JSON Schema](./schemas/papers-v1.schema.json)

## Scope & Admission Criteria

Every entry in `data/papers.json` represents **one canonical work** (merging preprint and published versions into a single record while retaining both identifiers) and must satisfy four gates:

1. **Original empirical results**: Excludes opinion essays, unverified SEO tips, and marketing whitepapers without measured experiments.
2. **Primary resolvable identifier**: Must carry a verified DOI, versionless arXiv ID, or both.
3. **Explicit publication status**: Labeled `peer-reviewed` only after confirming the venue and article type; repository-only manuscripts are labeled `preprint`.
4. **Mandatory empirical limitation**: Every record must name an untested population, platform, condition, or outcome so practitioners know where findings stop generalizing.

## Four Research Tracks

Each paper is assigned to **exactly one track** based on its primary evaluated claim:

- **`geo-measurement`** — Measures visibility, citation, or attribution in generated answers.
- **`geo-intervention`** — Tests deliberate interventions on generated-answer visibility or citations against a baseline.
- **`market-simulation`** — Simulates buyers or firms to study aggregate demand, conjoint preference, market share, or pricing response.
- **`synthetic-user-calibration`** — Evaluates or calibrates synthetic respondents against observed human choices, surveys, or distributions.

## Curated Papers

### 1. GEO Measurement

Measures visibility, citation, or attribution in generated answers (excludes conventional search rankings alone).

| Year | Paper & Authors | Venue & Status | Identifiers | Empirical Limitation / Boundary |
| --- | --- | --- | --- | --- |
| 2026 | **Web search in Latin America: language models use less local and diverse news than search engines**<br>Francisco W. Kerche, Franziska Sofia Hafner, Felix M. Simon et al. | arXiv preprint (`preprint`) | [arXiv:2611.25955](https://arxiv.org/abs/2611.25955) | Examines regional news queries across Latin America; source-diversity gaps in commercial product, B2B procurement, or East Asian markets are outside the measured scope. |
| 2025 | **Evaluation of Attribution Bias in Generator-Aware Retrieval-Augmented Large Language Models**<br>Amin Abolghasemi, Leif Azzopardi, Seyyed Hadi Hashemi et al. | Findings of ACL 2025 (`peer-reviewed`) | [DOI](https://doi.org/10.18653/v1/2025.findings-acl.1087) · [arXiv:2410.12380](https://arxiv.org/abs/2410.12380) | Measures generator attribution sensitivity to synthetic source markers in controlled RAG setups; does not test longitudinal drift in live commercial answer engines. |
| 2025 | **Generative Engine Optimization: How to Dominate AI Search**<br>Mahe Chen, Xiaoxuan Wang, Kaiwen Chen et al. | arXiv preprint (`preprint`) | [arXiv:2509.08919](https://arxiv.org/abs/2509.08919) | Observational cross-engine audit showing earned-media and domain-authority skews across sampled English queries; does not establish causal uplift from controlled website edits over time. |
| 2023 | **Enabling Large Language Models to Generate Text with Citations**<br>Tianyu Gao, Howard Yen, Jiatong Yu et al. | EMNLP 2023 (`peer-reviewed`) | [DOI](https://doi.org/10.18653/v1/2023.emnlp-main.398) · [arXiv:2305.14627](https://arxiv.org/abs/2305.14627) | Evaluates citation recall and precision over fixed English QA corpora (ASQA, QAMPARI, ELI5) with controlled passages rather than live commercial web retrieval and product selection queries. |
| 2023 | **Evaluating Verifiability in Generative Search Engines**<br>Nelson F. Liu, Tianyi Zhang, Percy Liang | Findings of EMNLP 2023 (`peer-reviewed`) | [DOI](https://doi.org/10.18653/v1/2023.findings-emnlp.467) · [arXiv:2304.09848](https://arxiv.org/abs/2304.09848) | Audited four early 2023 English generative search engines (Bing Chat, NeevaAI, Perplexity.ai, YouChat); does not measure Chinese platforms or post-2024 multi-step agentic search pipelines. |

### 2. GEO Intervention

Tests how a deliberate content, structural, or agentic change affects generated-answer outcomes against a baseline (excludes optimization advice without a comparison).

| Year | Paper & Authors | Venue & Status | Identifiers | Empirical Limitation / Boundary |
| --- | --- | --- | --- | --- |
| 2026 | **IntentGEO: Intent-aware Generative Engine Optimization for Recommendation**<br>Runlin Lei, Shiqi Zhang, Xiaokui Xiao et al. | arXiv preprint (`preprint`) | [arXiv:2611.04225](https://arxiv.org/abs/2611.04225) | Optimizes recommendation visibility under structured intent distributions in experimental settings; cross-language stability and long-horizon model version updates remain untested. |
| 2026 | **GEO-Bench: Benchmarking Ranking Manipulation in Generative Engine Optimization**<br>Ojas Nimase, Zhe Chen, Yue Zhao et al. | arXiv preprint (`preprint`) | [arXiv:2605.29107](https://arxiv.org/abs/2605.29107) | Evaluates ranking-manipulation strength and detectability in offline benchmark suites; live production anti-spam defenses and policy penalties in commercial engines are untested. |
| 2026 | **Diagnosing and Repairing Citation Failures in Generative Engine Optimization**<br>Zhihua Tian, Yuhan Chen, Yao Tang et al. | NeurIPS 2026 (`peer-reviewed`) | [arXiv:2603.09296](https://arxiv.org/abs/2603.09296) | Tests diagnostic citation-failure repair against benchmark generative pipelines; real-world click-through and conversion outcomes on commercial domains are not directly measured. |
| 2026 | **Agent2UCB: Agentic System for Generative Engine Optimization**<br>Sheldon Yu, Rui Wang, Tong Yu et al. | arXiv preprint (`preprint`) | [arXiv:2608.29063](https://arxiv.org/abs/2608.29063) | Feedback-driven bandit optimization relies on repeated query-evaluation loops; real-world deployment faces index-refresh latency, query cost budgets, and compliance boundaries on automated rewriting. |
| 2024 | **GEO: Generative Engine Optimization**<br>Pranjal Aggarwal, Vishvak Murahari, Tanmay Rajpurohit et al. | KDD 2024 (`peer-reviewed`) | [DOI](https://doi.org/10.1145/3637528.3671900) · [arXiv:2311.09735](https://arxiv.org/abs/2311.09735) | Evaluates single-document text interventions on already-retrieved passages in GEO-bench; does not model multi-competitor game-theoretic adaptation or initial web crawl/index discovery. |

### 3. AI Market Simulation

Uses simulated buyers or firms to study aggregate outcomes such as demand, conjoint preference, market share, or price response (excludes persona demos without a measured market outcome).

| Year | Paper & Authors | Venue & Status | Identifiers | Empirical Limitation / Boundary |
| --- | --- | --- | --- | --- |
| 2026 | **Generative Augmented Inference of LLM-generated Data for Market Research: Theory and Empirical Evidence**<br>Cheng Lu, Mengxin Wang, Dennis J. Zhang et al. | arXiv preprint (`preprint`) | [arXiv:2604.14575](https://arxiv.org/abs/2604.14575) | Requires an unbiased human reference subsample to de-bias LLM auxiliary estimates; zero-human-data forecasts cannot inherit the theoretical variance and bias guarantees. |
| 2026 | **Synthetic Data in Marketing Research: How to Evaluate and When to Trust**<br>Oded Netzer, Rajan Sambandam | arXiv preprint (`preprint`) | [arXiv:2609.13995](https://arxiv.org/abs/2609.13995) | Framework and empirical boundaries draw primarily on Western survey-based marketing studies; applicability to high-context B2B procurement and emerging regional categories remains partially untested. |
| 2024 | **Large Language Models for Market Research: A Data-augmentation Approach**<br>Mengxin Wang, Dennis J. Zhang, Heng Zhang | arXiv preprint (`preprint`) | [arXiv:2412.19363](https://arxiv.org/abs/2412.19363) | Evaluates LLM data augmentation primarily in structured conjoint-analysis tasks; open-ended qualitative discovery and cross-cultural consumer segments require separate human validation. |
| 2023 | **Large Language Models as Simulated Economic Agents: What Can We Learn from Homo Silicus?**<br>John J. Horton, Apostolos Filippas, Benjamin S. Manning | arXiv preprint (`preprint`) | [arXiv:2301.07543](https://arxiv.org/abs/2301.07543) | Replicates classic stylized economic games (fairness, status-quo, minimum-wage scenarios) rather than novel proprietary product launches or multi-channel retail demand. |

### 4. Synthetic User Calibration

Fits or tests synthetic respondents against observed human choices, responses, or distributions (excludes plausibility judgments without human reference data).

| Year | Paper & Authors | Venue & Status | Identifiers | Empirical Limitation / Boundary |
| --- | --- | --- | --- | --- |
| 2026 | **Silicon Sampling via Cross-Survey Transfer**<br>Chan-Tung Ku, Chan Hsu, Pei-Cing Huang et al. | arXiv preprint (`preprint`) | [arXiv:2607.03091](https://arxiv.org/abs/2607.03091) | Evaluates respondent-level transfer on structured social-survey items; performance degrades on culturally nuanced or novel behavioral questions without prior respondent anchors. |
| 2026 | **Silicon Samples Match the Answers but Not the Respondents**<br>Yusuke Kumagae, Masahiro Kaneko | arXiv preprint (`preprint`) | [arXiv:2610.30900](https://arxiv.org/abs/2610.30900) | Demonstrates respondent-level mismatch on benchmark survey datasets; does not yet test whether post-hoc interview conditioning or hybrid human-calibration estimators close the respondent-coherence gap. |
| 2024 | **AI Simulations Grounded in Rich Self-Reports Increase Accuracy and Reduce Distortion**<br>Joon Sung Park, Carolyn Q. Zou, Jonne Kamphorst et al. | arXiv preprint (`preprint`) | [arXiv:2411.10109](https://arxiv.org/abs/2411.10109) | High individual replication accuracy relies on two-hour human voice interviews across 1,052 U.S. adults; demographic-only persona prompts without rich interview grounding exhibit substantially higher distortion. |
| 2023 | **Out of One, Many: Using Language Models to Simulate Human Samples**<br>Lisa P. Argyle, Ethan C. Busby, Nancy Fulda et al. | Political Analysis (`peer-reviewed`) | [DOI](https://doi.org/10.1017/pan.2023.2) · [arXiv:2209.06899](https://arxiv.org/abs/2209.06899) | Validated algorithmic fidelity on U.S. political-survey distributions (ANES) using GPT-3; does not guarantee calibration on non-U.S. populations, novel commercial products, or minority subgroup variance. |

## Verification Method & Offline CI

- **Offline CI (`npm test`)**: Runs `node scripts/validate.mjs` to enforce strict keys, types, enums, DOI/arXiv formats, duplicate detection (slugs, normalized DOIs, versionless arXiv IDs, and normalized titles), and **zero byte drift** against generated `README.md`, `README.zh-CN.md`, and `data/papers.bib`.
- **Live bibliographic check (`npm run verify-live`)**: Queries the official arXiv API and Crossref API to confirm every identifier resolves and that the recorded title and author list match the registry, retrying on rate limits. Venue and publication status are curated by hand and are not checked by this script.

## Contributing

To suggest a paper, open a Pull Request editing [`data/papers.json`](./data/papers.json) and running `npm run render && npm test`, or submit the [Paper Submission Issue Form](./.github/ISSUE_TEMPLATE/paper-submission.yml). See [CONTRIBUTING.md](./CONTRIBUTING.md) for full rules.

## Maintainer & Related Resources

Maintained by [FANGXI](https://fangxi.tech/) (Shenzhen Fangxi Intelligent Technology Co., Ltd.), Shenzhen, China. FANGXI builds **GoEO** (white-hat GEO measurement and optimization) and **Eupalo** (AI market simulation). The GEO measurement and intervention tracks inform GoEO; the market-simulation and synthetic-user-calibration tracks inform Eupalo.

- [FANGXI Research](https://fangxi.tech/research/) · [geo-site-audit](https://github.com/fangxi-tech/geo-site-audit) · [geo-buyer-prompts](https://github.com/fangxi-tech/geo-buyer-prompts) · [Fangxi Daily (GEO × Market Insights)](https://fangxi.tech/news/)

## License

[MIT](./LICENSE)
