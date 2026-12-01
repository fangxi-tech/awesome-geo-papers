// Live bibliographic verifier querying official arXiv API and Crossref API.
// Intended for manual runs (`npm run verify-live`) and weekly scheduled GitHub Actions.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

function norm(s) {
  return String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

async function verifyArxivIds(ids) {
  if (!ids.length) return new Map();
  const url = `https://export.arxiv.org/api/query?id_list=${ids.join(',')}&max_results=${ids.length + 10}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`arXiv API HTTP ${res.status}`);
  const xml = await res.text();
  const map = new Map();
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const id = (/<id>([\s\S]*?)<\/id>/.exec(e)?.[1] || '').replace(/^https?:\/\/arxiv\.org\/abs\//, '').replace(/v\d+$/, '');
    const title = (/<title>([\s\S]*?)<\/title>/.exec(e)?.[1] || '').replace(/\s+/g, ' ').trim();
    if (id && title) map.set(id, title);
  }
  return map;
}

async function verifyDoi(doi) {
  const res = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, {
    headers: { 'user-agent': 'awesome-geo-papers/1.0 (https://github.com/fangxi-tech/awesome-geo-papers)' },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) return { ok: false, error: `Crossref HTTP ${res.status}` };
  const json = await res.json();
  return { ok: true, title: json.message?.title?.[0] || '' };
}

const papers = JSON.parse(await readFile(join(ROOT, 'data', 'papers.json'), 'utf8'));
const arxivIds = papers.map(p => p.arxiv).filter(Boolean);
const arxivMap = await verifyArxivIds(arxivIds);

const failures = [];
for (const p of papers) {
  if (p.arxiv) {
    const liveTitle = arxivMap.get(p.arxiv);
    if (!liveTitle) {
      failures.push(`${p.id}: arXiv:${p.arxiv} not found in live API`);
    } else if (norm(liveTitle) !== norm(p.title)) {
      failures.push(`${p.id}: arXiv title mismatch ("${liveTitle}" vs "${p.title}")`);
    }
  }
  if (p.doi) {
    const cr = await verifyDoi(p.doi);
    if (!cr.ok) {
      failures.push(`${p.id}: DOI ${p.doi} failed (${cr.error})`);
    } else if (norm(cr.title) !== norm(p.title)) {
      failures.push(`${p.id}: Crossref title mismatch ("${cr.title}" vs "${p.title}")`);
    }
  }
}

if (failures.length) {
  console.error('Live verification failed:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log(`Live bibliographic verification passed: ${papers.length} papers (${arxivIds.length} arXiv IDs + ${papers.filter(p => p.doi).length} DOIs matched verbatim).`);
