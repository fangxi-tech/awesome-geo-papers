import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePapers, checkByteDrift } from '../scripts/validate.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const sample = {
  id: 'example-2026-study',
  track: 'geo-measurement',
  status: 'peer-reviewed',
  title: 'Measuring Citation Recall in Generative Answers',
  authors: ['Alice Smith', 'Bob Lee'],
  year: 2026,
  venue: 'KDD 2026',
  doi: '10.1145/0000000.0000001',
  arxiv: '2601.12345',
  verified_on: '2026-12-01',
  limitation: {
    en: 'Evaluated only on English queries across two engines; non-English markets remain untested.',
    zh: '仅在两个英文引擎上测试，未覆盖非英语市场。',
  },
};

test('repository data/papers.json passes strict schema validation with zero byte drift', async () => {
  const papers = JSON.parse(await readFile(join(ROOT, 'data', 'papers.json'), 'utf8'));
  assert.deepEqual(validatePapers(papers), []);
  assert.deepEqual(await checkByteDrift(ROOT), []);
});

test('rejects unknown/extra keys, versioned arXiv IDs, and missing identifiers', () => {
  const withExtra = { ...sample, extraField: true };
  assert.ok(validatePapers([withExtra]).some(e => e.includes('exact schema')));

  const versionedArxiv = { ...sample, arxiv: '2601.12345v2' };
  assert.ok(validatePapers([versionedArxiv]).some(e => e.includes('versionless')));

  const noIds = { ...sample, doi: null, arxiv: null };
  assert.ok(validatePapers([noIds]).some(e => e.includes('at least one resolvable identifier')));
});

test('rejects duplicate slugs, normalized DOIs, versionless arXiv IDs, and normalized titles', () => {
  const dupDoi = { ...sample, id: 'other-2026', title: 'Different Study Title', arxiv: null, doi: sample.doi.toUpperCase() };
  assert.ok(validatePapers([sample, dupDoi]).some(e => e.includes('duplicate DOI')));

  const dupArxiv = { ...sample, id: 'other-2026', title: 'Another Study Title', doi: null, arxiv: sample.arxiv };
  assert.ok(validatePapers([sample, dupArxiv]).some(e => e.includes('duplicate arXiv ID')));

  const dupTitle = { ...sample, id: 'other-2026', title: 'measuring citation recall in generative answers!', doi: null, arxiv: '2602.54321' };
  assert.ok(validatePapers([sample, dupTitle]).some(e => e.includes('duplicate normalized title')));
});

test('rejects invalid track enum or empty bilingual limitation', () => {
  const badTrack = { ...sample, track: 'seo-tips' };
  assert.ok(validatePapers([badTrack]).some(e => e.includes('invalid track')));

  const badLim = { ...sample, limitation: { en: 'short', zh: '' } };
  assert.ok(validatePapers([badLim]).some(e => e.includes('limitation.en')));
  assert.ok(validatePapers([badLim]).some(e => e.includes('limitation.zh')));
});
