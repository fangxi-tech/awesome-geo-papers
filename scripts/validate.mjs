// Offline strict schema, deduplication, and byte-drift validator for awesome-geo-papers.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderAll } from './render.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

const EXACT_KEYS = [
  'id', 'track', 'status', 'title', 'authors', 'year',
  'venue', 'doi', 'arxiv', 'verified_on', 'limitation',
];
const VALID_TRACKS = new Set([
  'geo-measurement',
  'geo-intervention',
  'market-simulation',
  'synthetic-user-calibration',
]);
const VALID_STATUS = new Set(['peer-reviewed', 'preprint']);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DOI_RE = /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/;
const ARXIV_RE = /^\d{4}\.\d{4,5}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function normalizeTitle(t) {
  return String(t ?? '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim();
}

function isValidIsoDate(s) {
  if (!ISO_DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function validatePapers(papers) {
  const errors = [];
  if (!Array.isArray(papers) || papers.length === 0) {
    return ['data/papers.json must be a non-empty JSON array'];
  }

  const seenIds = new Set();
  const seenDois = new Set();
  const seenArxivs = new Set();
  const seenTitles = new Set();

  papers.forEach((p, idx) => {
    const label = `papers[${idx}] (${p?.id || 'unknown'})`;
    if (!p || typeof p !== 'object' || Array.isArray(p)) {
      errors.push(`${label}: entry must be an object`);
      return;
    }

    const keys = Object.keys(p).sort();
    const expected = [...EXACT_KEYS].sort();
    if (keys.length !== expected.length || keys.some((k, i) => k !== expected[i])) {
      errors.push(`${label}: keys must match exact schema [${expected.join(', ')}]`);
      return;
    }

    if (typeof p.id !== 'string' || !SLUG_RE.test(p.id)) {
      errors.push(`${label}: id must be a lowercase immutable slug`);
    } else if (seenIds.has(p.id)) {
      errors.push(`${label}: duplicate id "${p.id}"`);
    } else {
      seenIds.add(p.id);
    }

    if (!VALID_TRACKS.has(p.track)) {
      errors.push(`${label}: invalid track "${p.track}"`);
    }
    if (!VALID_STATUS.has(p.status)) {
      errors.push(`${label}: invalid status "${p.status}"`);
    }
    if (typeof p.title !== 'string' || p.title.trim().length < 5) {
      errors.push(`${label}: title must be a non-empty string`);
    } else {
      const normTitle = normalizeTitle(p.title);
      if (seenTitles.has(normTitle)) errors.push(`${label}: duplicate normalized title "${p.title}"`);
      seenTitles.add(normTitle);
    }

    if (!Array.isArray(p.authors) || p.authors.length === 0 || p.authors.some(a => typeof a !== 'string' || a.trim().length < 2)) {
      errors.push(`${label}: authors must be a non-empty ordered string array`);
    }
    if (!Number.isInteger(p.year) || p.year < 2018 || p.year > 2035) {
      errors.push(`${label}: year must be an integer between 2018 and 2035`);
    }
    if (typeof p.venue !== 'string' || p.venue.trim().length < 2) {
      errors.push(`${label}: venue must be a non-empty string`);
    }
    if (p.status === 'preprint' && !/preprint|arxiv|ssrn|nber/i.test(p.venue)) {
      errors.push(`${label}: preprint status should reflect repository venue (got "${p.venue}")`);
    }

    if (p.doi !== null) {
      if (typeof p.doi !== 'string' || !DOI_RE.test(p.doi)) {
        errors.push(`${label}: invalid DOI format "${p.doi}"`);
      } else {
        const normDoi = p.doi.toLowerCase();
        if (seenDois.has(normDoi)) errors.push(`${label}: duplicate DOI "${p.doi}"`);
        seenDois.add(normDoi);
      }
    }

    if (p.arxiv !== null) {
      if (typeof p.arxiv !== 'string' || !ARXIV_RE.test(p.arxiv)) {
        errors.push(`${label}: arxiv must be a versionless ID (YYYY.NNNNN), got "${p.arxiv}"`);
      } else {
        if (seenArxivs.has(p.arxiv)) errors.push(`${label}: duplicate arXiv ID "${p.arxiv}"`);
        seenArxivs.add(p.arxiv);
      }
    }

    if (!p.doi && !p.arxiv) {
      errors.push(`${label}: must provide at least one resolvable identifier (doi or arxiv)`);
    }

    if (typeof p.verified_on !== 'string' || !isValidIsoDate(p.verified_on)) {
      errors.push(`${label}: verified_on must be a valid ISO date YYYY-MM-DD`);
    }

    if (!p.limitation || typeof p.limitation !== 'object' || Array.isArray(p.limitation)) {
      errors.push(`${label}: limitation must be an object with en and zh strings`);
    } else {
      const lKeys = Object.keys(p.limitation).sort();
      if (lKeys.join(',') !== 'en,zh') {
        errors.push(`${label}: limitation must contain exact keys [en, zh]`);
      }
      if (typeof p.limitation.en !== 'string' || p.limitation.en.trim().length < 12) {
        errors.push(`${label}: limitation.en must be a concrete non-empty limitation`);
      }
      if (typeof p.limitation.zh !== 'string' || p.limitation.zh.trim().length < 8) {
        errors.push(`${label}: limitation.zh must be a concrete non-empty limitation`);
      }
    }
  });

  return errors;
}

export async function checkByteDrift(rootDir = ROOT) {
  const papers = JSON.parse(await readFile(join(rootDir, 'data', 'papers.json'), 'utf8'));
  const expected = renderAll(papers);
  const targets = [
    ['README.md', expected.readmeEn],
    ['README.zh-CN.md', expected.readmeZh],
    ['data/papers.bib', expected.bibtex],
  ];
  const drift = [];
  for (const [rel, exp] of targets) {
    let actual = '';
    try {
      actual = await readFile(join(rootDir, rel), 'utf8');
    } catch {
      drift.push(`${rel}: missing generated file`);
      continue;
    }
    if (actual.includes('\r\n')) {
      drift.push(`${rel}: contains CRLF line endings (expected LF)`);
    } else if (actual !== exp) {
      drift.push(`${rel}: out of sync with data/papers.json (run \`npm run render\`)`);
    }
  }
  return drift;
}

// Compare as file URLs: a raw `file://${argv[1]}` never matches when the path contains spaces or
// non-ASCII characters, which silently skipped this entry point.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const papers = JSON.parse(await readFile(join(ROOT, 'data', 'papers.json'), 'utf8'));
  const schemaErrors = validatePapers(papers);
  const driftErrors = schemaErrors.length ? [] : await checkByteDrift(ROOT);
  const allErrors = [...schemaErrors, ...driftErrors];
  if (allErrors.length) {
    console.error('Validation failed:\n- ' + allErrors.join('\n- '));
    process.exit(1);
  }
  console.log(`Validation passed: ${papers.length} papers, 0 schema errors, 0 byte drift across README.md, README.zh-CN.md, and data/papers.bib.`);
}
