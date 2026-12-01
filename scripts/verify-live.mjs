// Live bibliographic verifier querying official arXiv API and Crossref API.
// Intended for manual runs (`npm run verify-live`) and weekly scheduled GitHub Actions.
//
// Scope: confirms that every arXiv ID / DOI resolves and that the recorded title and author
// list match the registry. Venue and publication status are curated by hand and are NOT
// checked here.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const USER_AGENT = 'awesome-geo-papers/1.0 (https://github.com/fangxi-tech/awesome-geo-papers)';

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_BASE_DELAY_MS = 3_000; // arXiv asks API clients to pause ~3 s between requests
const MAX_BACKOFF_MS = 60_000; // ceiling for our own exponential backoff
const DEFAULT_MAX_RETRY_AFTER_MS = 120_000; // longest server-requested wait we will sit through

/** The registries could not be consulted, so no verdict about the records is possible. */
export class IncompleteVerificationError extends Error {}


/**
 * Fold case, diacritics, and punctuation so "José  Müller-Lüdenscheidt" equals
 * "Jose Muller Ludenscheidt". Letters and digits of every script are kept, so "王伟" and
 * "李明" stay distinct.
 */
export function normalizeName(name) {
  return String(name ?? '')
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Decode the XML entities and numeric character references used in Atom feed text. */
export function decodeXmlText(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return String(text ?? '').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, code) => {
    const lower = code.toLowerCase();
    if (lower.startsWith('#')) {
      const cp = lower.startsWith('#x') ? parseInt(lower.slice(2), 16) : parseInt(lower.slice(1), 10);
      return Number.isInteger(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : match;
    }
    return named[lower];
  });
}

/** Parse an arXiv Atom feed into versionless id -> { title, authors }, with entities decoded. */
export function parseArxivFeed(xml) {
  const map = new Map();
  const clean = raw => decodeXmlText(raw).replace(/\s+/g, ' ').trim();
  for (const m of String(xml ?? '').matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const e = m[1];
    const id = (/<id>([\s\S]*?)<\/id>/.exec(e)?.[1] || '').trim().replace(/^https?:\/\/arxiv\.org\/abs\//, '').replace(/v\d+$/, '');
    const title = clean(/<title>([\s\S]*?)<\/title>/.exec(e)?.[1] || '');
    const authors = [...e.matchAll(/<author>[\s\S]*?<name>([\s\S]*?)<\/name>/g)].map(a => clean(a[1]));
    if (id && title) map.set(id, { title, authors });
  }
  return map;
}

/**
 * Compare the recorded author list with a registry's list, in order.
 * - arXiv returns full display names: require the same names in the same order.
 * - Crossref returns { given, family } and often abbreviates given names: require the same
 *   number of authors and that each recorded name ends with the registry's family name.
 * Returns null when they agree, otherwise a short description of the first difference.
 */
export function compareAuthors(recorded, live, { mode = 'full' } = {}) {
  if (!Array.isArray(live) || live.length === 0) return 'registry returned no authors';
  if (recorded.length !== live.length) return `${recorded.length} recorded vs ${live.length} in registry`;
  for (let i = 0; i < recorded.length; i++) {
    const mine = normalizeName(recorded[i]);
    if (mode === 'family') {
      const family = normalizeName(live[i]?.family ?? live[i]?.name ?? '');
      if (!family || !(mine === family || mine.endsWith(` ${family}`))) {
        return `author ${i + 1}: "${recorded[i]}" vs registry family name "${live[i]?.family ?? live[i]?.name ?? ''}"`;
      }
    } else if (mine !== normalizeName(live[i])) {
      return `author ${i + 1}: "${recorded[i]}" vs "${live[i]}"`;
    }
  }
  return null;
}

/**
 * Delay before the next attempt. A server-provided `Retry-After` (seconds or HTTP date) is
 * returned as-is, never shortened; only our own exponential backoff is capped.
 */
export function retryDelayMs(attempt, retryAfterHeader, baseDelayMs = DEFAULT_BASE_DELAY_MS, now = Date.now()) {
  const raw = String(retryAfterHeader ?? '').trim();
  if (raw) {
    const seconds = Number(raw);
    if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;
    const dateMs = Date.parse(raw);
    if (Number.isFinite(dateMs)) return Math.max(dateMs - now, 0);
  }
  return Math.min(baseDelayMs * 2 ** (attempt - 1), MAX_BACKOFF_MS);
}

/**
 * fetch() with bounded retries for rate limits (429), transient 5xx, and network/timeouts.
 * A definitive status (e.g. 404 for an unknown DOI) is returned to the caller untouched.
 * If the transient condition outlasts the attempt budget, or the server asks for a longer
 * wait than `maxRetryAfterMs`, it throws IncompleteVerificationError instead of retrying early.
 */
export async function fetchWithRetry(url, init = {}, options = {}) {
  const {
    maxAttempts = DEFAULT_MAX_ATTEMPTS,
    baseDelayMs = DEFAULT_BASE_DELAY_MS,
    timeoutMs = 20_000,
    maxRetryAfterMs = DEFAULT_MAX_RETRY_AFTER_MS,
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
    if (!RETRYABLE_STATUS.has(res.status)) return res;
    const host = new URL(url).host;
    if (attempt === maxAttempts) {
      throw new IncompleteVerificationError(`${host} still responded HTTP ${res.status} after ${maxAttempts} attempts`);
    }
    const delay = retryDelayMs(attempt, res.headers?.get?.('retry-after'), baseDelayMs);
    if (delay > maxRetryAfterMs) {
      throw new IncompleteVerificationError(`${host} responded HTTP ${res.status} and asked to wait ${Math.ceil(delay / 1000)} s, beyond the ${Math.round(maxRetryAfterMs / 1000)} s budget`);
    }
    onRetry({ url, attempt, delay, reason: `HTTP ${res.status}` });
    await res.arrayBuffer?.().catch(() => {});
    await sleep(delay);
  }
  throw new IncompleteVerificationError(`Request failed after ${maxAttempts} attempts: ${lastError?.message || lastError}`);
}

const logRetry = ({ url, attempt, delay, reason }) => {
  console.error(`retry ${attempt}: ${new URL(url).host} responded ${reason}; waiting ${Math.round(delay / 1000)} s`);
};

async function verifyArxivIds(ids) {
  if (!ids.length) return new Map();
  const url = `https://export.arxiv.org/api/query?id_list=${ids.join(',')}&max_results=${ids.length + 10}`;
  const res = await fetchWithRetry(url, { headers: { 'user-agent': USER_AGENT } }, { onRetry: logRetry });
  if (!res.ok) throw new IncompleteVerificationError(`arXiv API HTTP ${res.status}`);
  return parseArxivFeed(await res.text());
}

async function verifyDoi(doi) {
  // Outages and exhausted rate limits throw IncompleteVerificationError and reach the top-level
  // handler (exit 2). Only a definitive answer such as 404 is a record failure (exit 1).
  const res = await fetchWithRetry(
    `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
    { headers: { 'user-agent': USER_AGENT } },
    { timeoutMs: 15_000, onRetry: logRetry },
  );
  if (!res.ok) return { ok: false, error: `Crossref HTTP ${res.status}` };
  const json = await res.json();
  return { ok: true, title: json.message?.title?.[0] || '', authors: json.message?.author || [] };
}

async function main() {
  const papers = JSON.parse(await readFile(join(ROOT, 'data', 'papers.json'), 'utf8'));
  const arxivIds = papers.map(p => p.arxiv).filter(Boolean);
  const arxivMap = await verifyArxivIds(arxivIds);

  const failures = [];
  for (const p of papers) {
    if (p.arxiv) {
      const live = arxivMap.get(p.arxiv);
      if (!live) {
        failures.push(`${p.id}: arXiv:${p.arxiv} not found in live API`);
      } else {
        if (normalizeName(live.title) !== normalizeName(p.title)) {
          failures.push(`${p.id}: arXiv title mismatch ("${live.title}" vs "${p.title}")`);
        }
        const authorDiff = compareAuthors(p.authors, live.authors);
        if (authorDiff) failures.push(`${p.id}: arXiv author mismatch (${authorDiff})`);
      }
    }
    if (p.doi) {
      const cr = await verifyDoi(p.doi);
      if (!cr.ok) {
        failures.push(`${p.id}: DOI ${p.doi} failed (${cr.error})`);
      } else {
        if (normalizeName(cr.title) !== normalizeName(p.title)) {
          failures.push(`${p.id}: Crossref title mismatch ("${cr.title}" vs "${p.title}")`);
        }
        const authorDiff = compareAuthors(p.authors, cr.authors, { mode: 'family' });
        if (authorDiff) failures.push(`${p.id}: Crossref author mismatch (${authorDiff})`);
      }
    }
  }

  if (failures.length) {
    console.error('Live verification failed:\n- ' + failures.join('\n- '));
    process.exit(1);
  }
  console.log(`Live verification passed: ${papers.length} papers (${arxivIds.length} arXiv IDs + ${papers.filter(p => p.doi).length} DOIs resolve; titles and author lists match).`);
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
