// Live bibliographic verifier querying official arXiv API and Crossref API.
// Intended for manual runs (`npm run verify-live`) and weekly scheduled GitHub Actions.
//
// Scope: confirms that every arXiv ID / DOI resolves and that the recorded title matches the
// canonical title. Authors, venue, and publication status are curated by hand and are NOT
// checked here.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const USER_AGENT = 'awesome-geo-papers/1.0 (https://github.com/fangxi-tech/awesome-geo-papers)';

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_BASE_DELAY_MS = 3_000; // arXiv asks API clients to pause ~3 s between requests
const MAX_DELAY_MS = 60_000;

function norm(s) {
  return String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Delay before the next attempt: honor `Retry-After` (seconds or HTTP date), else exponential backoff. */
export function retryDelayMs(attempt, retryAfterHeader, baseDelayMs = DEFAULT_BASE_DELAY_MS, now = Date.now()) {
  const raw = String(retryAfterHeader ?? '').trim();
  if (raw) {
    const seconds = Number(raw);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, MAX_DELAY_MS);
    const dateMs = Date.parse(raw);
    if (Number.isFinite(dateMs)) return Math.min(Math.max(dateMs - now, 0), MAX_DELAY_MS);
  }
  return Math.min(baseDelayMs * 2 ** (attempt - 1), MAX_DELAY_MS);
}

/**
 * fetch() with bounded retries for rate limits (429), transient 5xx, and network/timeouts.
 * A non-retryable status (e.g. 404 for an unknown DOI) is returned to the caller untouched.
 */
export async function fetchWithRetry(url, init = {}, options = {}) {
  const {
    maxAttempts = DEFAULT_MAX_ATTEMPTS,
    baseDelayMs = DEFAULT_BASE_DELAY_MS,
    timeoutMs = 20_000,
    fetchImpl = fetch,
    sleep = ms => new Promise(resolve => setTimeout(resolve, ms)),
    onRetry = () => {},
  } = options;

  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let res;
    try {
      res = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts) break;
      const delay = retryDelayMs(attempt, null, baseDelayMs);
      onRetry({ url, attempt, delay, reason: err?.message || String(err) });
      await sleep(delay);
      continue;
    }
    if (!RETRYABLE_STATUS.has(res.status) || attempt === maxAttempts) return res;
    const delay = retryDelayMs(attempt, res.headers?.get?.('retry-after'), baseDelayMs);
    onRetry({ url, attempt, delay, reason: `HTTP ${res.status}` });
    await res.arrayBuffer?.().catch(() => {});
    await sleep(delay);
  }
  throw new Error(`Request failed after ${maxAttempts} attempts: ${lastError?.message || lastError}`);
}

const logRetry = ({ url, attempt, delay, reason }) => {
  console.error(`retry ${attempt}: ${new URL(url).host} responded ${reason}; waiting ${Math.round(delay / 1000)} s`);
};

async function verifyArxivIds(ids) {
  if (!ids.length) return new Map();
  const url = `https://export.arxiv.org/api/query?id_list=${ids.join(',')}&max_results=${ids.length + 10}`;
  const res = await fetchWithRetry(url, { headers: { 'user-agent': USER_AGENT } }, { onRetry: logRetry });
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
  let res;
  try {
    res = await fetchWithRetry(
      `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
      { headers: { 'user-agent': USER_AGENT } },
      { timeoutMs: 15_000, onRetry: logRetry },
    );
  } catch (err) {
    return { ok: false, error: err.message };
  }
  if (!res.ok) return { ok: false, error: `Crossref HTTP ${res.status}` };
  const json = await res.json();
  return { ok: true, title: json.message?.title?.[0] || '' };
}

async function main() {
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
  console.log(`Live title verification passed: ${papers.length} papers (${arxivIds.length} arXiv IDs + ${papers.filter(p => p.doi).length} DOIs resolve and match recorded titles).`);
}

// Compare as file URLs: a raw `file://${argv[1]}` never matches when the path contains spaces or
// non-ASCII characters, which silently skipped this entry point.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main();
  } catch (err) {
    // Distinguish "the registry was unreachable" from "a record is wrong" for the scheduled job.
    console.error(`Live verification could not complete: ${err?.message || err}`);
    process.exit(2);
  }
}
