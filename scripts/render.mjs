// Deterministic renderer from data/papers.json -> README.md, README.zh-CN.md, and data/papers.bib (LF line endings).
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

export const TRACKS = [
  {
    id: 'geo-measurement',
    enTitle: '1. GEO Measurement',
    enDesc: 'Measures visibility, citation, or attribution in generated answers (excludes conventional search rankings alone).',
    zhTitle: '1. GEO 可见度与引用测量（`geo-measurement`）',
    zhDesc: '测量生成式回答中的品牌可见度、引用召回/精度与归因偏差（不含纯传统搜索引擎排名研究）。',
  },
  {
    id: 'geo-intervention',
    enTitle: '2. GEO Intervention',
    enDesc: 'Tests how a deliberate content, structural, or agentic change affects generated-answer outcomes against a baseline (excludes optimization advice without a comparison).',
    zhTitle: '2. GEO 干预与对照实验（`geo-intervention`）',
    zhDesc: '在明确基线对照下检验主动内容改写、引用修复或 Agent 优化对生成式回答结果的影响（不含无对照的经验建议）。',
  },
  {
    id: 'market-simulation',
    enTitle: '3. AI Market Simulation',
    enDesc: 'Uses simulated buyers or firms to study aggregate outcomes such as demand, conjoint preference, market share, or price response (excludes persona demos without a measured market outcome).',
    zhTitle: '3. AI 市场仿真（`market-simulation`）',
    zhDesc: '利用模拟买家或企业研究需求、联合分析偏好、市场份额或价格响应等聚合市场结果（不含无实证市场结果的空泛人设演示）。',
  },
  {
    id: 'synthetic-user-calibration',
    enTitle: '4. Synthetic User Calibration',
    enDesc: 'Fits or tests synthetic respondents against observed human choices, responses, or distributions (excludes plausibility judgments without human reference data).',
    zhTitle: '4. 模拟用户与真人一致性校准（`synthetic-user-calibration`）',
    zhDesc: '将模拟受访者与真实人类选择、问卷响应或分布进行对照检验与校准（不含缺乏真人基准的主观合理性评估）。',
  },
];

export function sortPapers(papers) {
  return [...papers].sort((a, b) => (b.year - a.year) || a.id.localeCompare(b.id));
}

function formatAuthors(authors) {
  if (authors.length <= 3) return authors.join(', ');
  return `${authors.slice(0, 3).join(', ')} et al.`;
}

function formatLinks(paper) {
  const parts = [];
  if (paper.doi) parts.push(`[DOI](https://doi.org/${paper.doi})`);
  if (paper.arxiv) parts.push(`[arXiv:${paper.arxiv}](https://arxiv.org/abs/${paper.arxiv})`);
  return parts.join(' · ');
}

function renderTrackTableEn(trackPapers) {
  const rows = trackPapers.map(p => {
    const statusBadge = p.status === 'peer-reviewed' ? '`peer-reviewed`' : '`preprint`';
    const esc = s => String(s).replaceAll('|', '\\|');
    return `| ${p.year} | **${esc(p.title)}**<br>${esc(formatAuthors(p.authors))} | ${esc(p.venue)} (${statusBadge}) | ${formatLinks(p)} | ${esc(p.limitation.en)} |`;
  });
  return [
    '| Year | Paper & Authors | Venue & Status | Identifiers | Empirical Limitation / Boundary |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
  ].join('\n');
}

function renderTrackTableZh(trackPapers) {
  const rows = trackPapers.map(p => {
    const statusBadge = p.status === 'peer-reviewed' ? '`peer-reviewed`' : '`preprint`';
    const esc = s => String(s).replaceAll('|', '\\|');
    return `| ${p.year} | **${esc(p.title)}**<br>${esc(formatAuthors(p.authors))} | ${esc(p.venue)}（${statusBadge}） | ${formatLinks(p)} | ${esc(p.limitation.zh)} |`;
  });
  return [
    '| 年份 | 论文与作者 | 发表载体与状态 | 官方标识 | 实证局限与适用边界 |',
    '| --- | --- | --- | --- | --- |',
    ...rows,
  ].join('\n');
}

export function renderReadmeEn(papers) {
  const sorted = sortPapers(papers);
  const peerCount = sorted.filter(p => p.status === 'peer-reviewed').length;
  const preprintCount = sorted.filter(p => p.status === 'preprint').length;
  const latestVerified = sorted.map(p => p.verified_on).sort().at(-1) || '';

  const trackSections = TRACKS.map(track => {
    const items = sorted.filter(p => p.track === track.id);
    return `### ${track.enTitle}\n\n${track.enDesc}\n\n${renderTrackTableEn(items)}`;
  }).join('\n\n');

  return `<!-- GENERATED FILE: Do not edit directly. Edit data/papers.json and run \`npm run render\`. -->

# awesome-geo-papers

[English](./README.md) | [简体中文](./README.zh-CN.md)

A curated, machine-verified empirical paper tracker covering **Generative Engine Optimization (GEO)** and **AI Market Simulation / Synthetic User Calibration**.

- **Records tracked**: ${sorted.length} (${peerCount} \`peer-reviewed\`, ${preprintCount} \`preprint\`)
- **Last live bibliographic verification**: \`${latestVerified}\`
- **Machine-readable exports**: [\`data/papers.json\`](./data/papers.json) · [\`data/papers.bib\`](./data/papers.bib) · [JSON Schema](./schemas/papers-v1.schema.json)

## Scope & Admission Criteria

Every entry in \`data/papers.json\` represents **one canonical work** (merging preprint and published versions into a single record while retaining both identifiers) and must satisfy four gates:

1. **Original empirical results**: Excludes opinion essays, unverified SEO tips, and marketing whitepapers without measured experiments.
2. **Primary resolvable identifier**: Must carry a verified DOI, versionless arXiv ID, or both.
3. **Explicit publication status**: Labeled \`peer-reviewed\` only after confirming the venue and article type; repository-only manuscripts are labeled \`preprint\`.
4. **Mandatory empirical limitation**: Every record must name an untested population, platform, condition, or outcome so practitioners know where findings stop generalizing.

## Four Research Tracks

Each paper is assigned to **exactly one track** based on its primary evaluated claim:

- **\`geo-measurement\`** — Measures visibility, citation, or attribution in generated answers.
- **\`geo-intervention\`** — Tests deliberate interventions on generated-answer visibility or citations against a baseline.
- **\`market-simulation\`** — Simulates buyers or firms to study aggregate demand, conjoint preference, market share, or pricing response.
- **\`synthetic-user-calibration\`** — Evaluates or calibrates synthetic respondents against observed human choices, surveys, or distributions.

## Curated Papers

${trackSections}

## Verification Method & Offline CI

- **Offline CI (\`npm test\`)**: Runs \`node scripts/validate.mjs\` to enforce strict keys, types, enums, DOI/arXiv formats, duplicate detection (slugs, normalized DOIs, versionless arXiv IDs, and normalized titles), and **zero byte drift** against generated \`README.md\`, \`README.zh-CN.md\`, and \`data/papers.bib\`.
- **Live bibliographic check (\`npm run verify-live\`)**: Queries the official arXiv API and Crossref API to confirm every identifier resolves and that the recorded title and author list match the registry, retrying on rate limits. Venue and publication status are curated by hand and are not checked by this script.

## Contributing

To suggest a paper, open a Pull Request editing [\`data/papers.json\`](./data/papers.json) and running \`npm run render && npm test\`, or submit the [Paper Submission Issue Form](./.github/ISSUE_TEMPLATE/paper-submission.yml). See [CONTRIBUTING.md](./CONTRIBUTING.md) for full rules.

## Maintainer & Related Resources

Maintained by [FANGXI](https://fangxi.tech/) (Shenzhen Fangxi Intelligent Technology Co., Ltd.), Shenzhen, China. FANGXI builds **GoEO** (white-hat GEO measurement and optimization) and **Eupalo** (AI market simulation). The GEO measurement and intervention tracks inform GoEO; the market-simulation and synthetic-user-calibration tracks inform Eupalo.

- [FANGXI Research](https://fangxi.tech/research/) · [geo-site-audit](https://github.com/fangxi-tech/geo-site-audit) · [geo-buyer-prompts](https://github.com/fangxi-tech/geo-buyer-prompts) · [Fangxi Daily (GEO × Market Insights)](https://fangxi.tech/news/)

## License

[MIT](./LICENSE)
`;
}

export function renderReadmeZh(papers) {
  const sorted = sortPapers(papers);
  const peerCount = sorted.filter(p => p.status === 'peer-reviewed').length;
  const preprintCount = sorted.filter(p => p.status === 'preprint').length;
  const latestVerified = sorted.map(p => p.verified_on).sort().at(-1) || '';

  const trackSections = TRACKS.map(track => {
    const items = sorted.filter(p => p.track === track.id);
    return `### ${track.zhTitle}\n\n${track.zhDesc}\n\n${renderTrackTableZh(items)}`;
  }).join('\n\n');

  return `<!-- GENERATED FILE: 请勿手工编辑。请修改 data/papers.json 后运行 \`npm run render\` 重新生成。 -->

# awesome-geo-papers

[English](./README.md) | [简体中文](./README.zh-CN.md)

面向 **GEO（生成式引擎优化）** 与 **AI 市场仿真 / 模拟用户一致性校准** 方向的可复核实证论文追踪库。

- **当前收录**：${sorted.length} 篇（\`peer-reviewed\` ${peerCount} 篇，\`preprint\` ${preprintCount} 篇）
- **最近一次在线文献核验**：\`${latestVerified}\`
- **机器可读导出**：[\`data/papers.json\`](./data/papers.json) · [\`data/papers.bib\`](./data/papers.bib) · [JSON Schema](./schemas/papers-v1.schema.json)

## 收录范围与准入门禁

\`data/papers.json\` 中每条记录对应**一项独立研究工作**（同一论文的预印本与正式发表版本合并为单条记录并同时保留两个标识符），必须满足以下 4 项准入条件：

1. **原创实证结果**：仅收录包含可验证实验或实证测量的研究，拒绝无对照的 SEO 经验帖与营销白皮书。
2. **可解析一手标识**：必须附带经核验的 DOI 或无版本号 arXiv ID（或两者兼备）。
3. **严格区分审稿状态**：仅在核实会议/期刊载体与论文类型后标注 \`peer-reviewed\`；纯仓储预印本一律标注 \`preprint\`。
4. **强制标注实证局限性**：每条记录均须写明未覆盖人群、平台、条件或指标边界，避免读者过度外推结论。

## 四条研究赛道

每篇论文按其**最核心的实证评估主张**归入唯一赛道：

- **\`geo-measurement\`** — 测量生成式回答中的可见度、引用召回/精度与归因偏差。
- **\`geo-intervention\`** — 在基线对照下检验主动优化干预对生成式引用或排位的影响。
- **\`market-simulation\`** — 用模拟买家或企业研究需求、联合分析偏好、份额或价格响应。
- **\`synthetic-user-calibration\`** — 将模拟受访者与真实人类选择、问卷或分布进行一致性检验与校准。

## 精选论文列表

${trackSections}

## 核验方法与离线 CI 门禁

- **离线 CI（\`npm test\`）**：执行 \`node scripts/validate.mjs\` 强制校验字段完整性、类型枚举、DOI/arXiv 格式、防重（slug、规范化 DOI、无版本号 arXiv ID、规范化标题），并在内存中重新渲染 \`README.md\`、\`README.zh-CN.md\` 与 \`data/papers.bib\`，**出现任何字节漂移立即拦截**。
- **在线元数据核验（\`npm run verify-live\`）**：直接调用官方 arXiv API 与 Crossref API 复核每一条标识符的解析状态，以及标题与作者列表的一致性（遇到限流自动重试）。会议/期刊与发表状态为人工维护，不在脚本核验范围内。

## 贡献与提交通道

欢迎通过 Pull Request 修改 [\`data/papers.json\`](./data/papers.json) 并运行 \`npm run render && npm test\`，或使用 [论文提交模板](./.github/ISSUE_TEMPLATE/paper-submission.yml) 推荐新论文。完整规范见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 维护团队与相关资源

本项目由位于中国深圳的[深圳市方曦智能科技有限公司（方曦 FANGXI）](https://fangxi.tech/)维护。方曦的两条产品线是 **GoEO**（白帽 GEO 监测与优化）和 **Eupalo**（AI 市场仿真）：GEO 测量与干预两个方向支撑 GoEO，市场仿真与模拟用户校准两个方向支撑 Eupalo。

- [方曦科研学术](https://fangxi.tech/research/) · [geo-site-audit 开源体检工具](https://github.com/fangxi-tech/geo-site-audit) · [geo-buyer-prompts 买家提问题库](https://github.com/fangxi-tech/geo-buyer-prompts) · [方曦日报（GEO × 市场洞察）](https://fangxi.tech/news/)

## 开源协议

[MIT](./LICENSE)
`;
}

function escapeBib(str) {
  return String(str ?? '').replaceAll('{', '\\{').replaceAll('}', '\\}');
}

export function renderBibtex(papers) {
  const sorted = sortPapers(papers);
  const entries = sorted.map(p => {
    const key = p.id.replace(/[^a-z0-9]/gi, '_');
    const isArticle = p.status === 'peer-reviewed' && !/(KDD|EMNLP|ACL|NeurIPS|ICML|ICLR|SIGIR|WWW|UIST)/i.test(p.venue);
    const entryType = p.status === 'preprint' ? 'misc' : isArticle ? 'article' : 'inproceedings';
    const venueField = entryType === 'article' ? 'journal' : entryType === 'inproceedings' ? 'booktitle' : 'howpublished';
    const venueValue = entryType === 'misc' && p.arxiv ? `arXiv preprint arXiv:${p.arxiv}` : p.venue;
    const fields = [
      `  title = {${escapeBib(p.title)}}`,
      `  author = {${escapeBib(p.authors.join(' and '))}}`,
      `  year = {${p.year}}`,
      `  ${venueField} = {${escapeBib(venueValue)}}`,
    ];
    if (p.doi) fields.push(`  doi = {${p.doi}}`);
    if (p.arxiv) {
      fields.push(`  eprint = {${p.arxiv}}`);
      fields.push(`  archivePrefix = {arXiv}`);
    }
    const url = p.doi ? `https://doi.org/${p.doi}` : `https://arxiv.org/abs/${p.arxiv}`;
    fields.push(`  url = {${url}}`);
    return `@${entryType}{${key},\n${fields.join(',\n')}\n}`;
  });
  return `% GENERATED FILE: Do not edit directly. Run \`npm run render\` from data/papers.json.\n\n${entries.join('\n\n')}\n`;
}

export function renderAll(papers) {
  return {
    readmeEn: renderReadmeEn(papers),
    readmeZh: renderReadmeZh(papers),
    bibtex: renderBibtex(papers),
  };
}

if (process.argv.includes('--write')) {
  const papers = JSON.parse(await readFile(join(ROOT, 'data', 'papers.json'), 'utf8'));
  const { readmeEn, readmeZh, bibtex } = renderAll(papers);
  await writeFile(join(ROOT, 'README.md'), readmeEn, 'utf8');
  await writeFile(join(ROOT, 'README.zh-CN.md'), readmeZh, 'utf8');
  await writeFile(join(ROOT, 'data', 'papers.bib'), bibtex, 'utf8');
  console.log(`Rendered README.md, README.zh-CN.md, and data/papers.bib from ${papers.length} verified records.`);
}
