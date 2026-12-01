import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePapers, checkByteDrift } from '../scripts/validate.mjs';
import { fetchWithRetry, retryDelayMs, IncompleteVerificationError, compareAuthors, normalizeName, parseArxivFeed, decodeXmlText } from '../scripts/verify-live.mjs';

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

function fakeResponse(status, headers = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: { get: name => headers[name.toLowerCase()] ?? null },
    arrayBuffer: async () => new ArrayBuffer(0),
  };
}

test('verify-live retries rate limits and transient errors, then returns the successful response', async () => {
  const statuses = [429, 503, 200];
  const sleeps = [];
  let calls = 0;
  const res = await fetchWithRetry('https://export.arxiv.org/api/query', {}, {
    fetchImpl: async () => fakeResponse(statuses[calls++], calls === 1 ? { 'retry-after': '7' } : {}),
    sleep: async ms => { sleeps.push(ms); },
    baseDelayMs: 1_000,
  });
  assert.equal(res.status, 200);
  assert.equal(calls, 3);
  assert.deepEqual(sleeps, [7_000, 2_000]); // Retry-After honored first, then exponential backoff

  // Network failures are retried too.
  let attempts = 0;
  const recovered = await fetchWithRetry('https://api.crossref.org/works/x', {}, {
    fetchImpl: async () => {
      attempts += 1;
      if (attempts < 3) throw new Error('socket hang up');
      return fakeResponse(200);
    },
    sleep: async () => {},
  });
  assert.equal(recovered.status, 200);
  assert.equal(attempts, 3);
});

test('verify-live does not retry definitive answers and gives up after the attempt budget', async () => {
  let calls = 0;
  const notFound = await fetchWithRetry('https://api.crossref.org/works/10.0000/missing', {}, {
    fetchImpl: async () => { calls += 1; return fakeResponse(404); },
    sleep: async () => { throw new Error('must not sleep on a 404'); },
  });
  assert.equal(notFound.status, 404);
  assert.equal(calls, 1);

  // Exhausted rate limits and outages are "verification incomplete", never a record failure.
  let limited = 0;
  await assert.rejects(
    fetchWithRetry('https://export.arxiv.org/api/query', {}, {
      fetchImpl: async () => { limited += 1; return fakeResponse(429); },
      sleep: async () => {},
      maxAttempts: 3,
    }),
    err => err instanceof IncompleteVerificationError && /still responded HTTP 429 after 3 attempts/.test(err.message),
  );
  assert.equal(limited, 3);

  await assert.rejects(
    fetchWithRetry('https://api.crossref.org/works/x', {}, {
      fetchImpl: async () => { throw new Error('ENOTFOUND'); },
      sleep: async () => {},
      maxAttempts: 2,
    }),
    err => err instanceof IncompleteVerificationError && /failed after 2 attempts: ENOTFOUND/.test(err.message),
  );

  // A server-requested cooldown is honored in full; one beyond the budget stops the run
  // instead of retrying early.
  const waits = [];
  let longCalls = 0;
  const afterCooldown = await fetchWithRetry('https://export.arxiv.org/api/query', {}, {
    fetchImpl: async () => (longCalls++ === 0 ? fakeResponse(429, { 'retry-after': '90' }) : fakeResponse(200)),
    sleep: async ms => { waits.push(ms); },
  });
  assert.equal(afterCooldown.status, 200);
  assert.deepEqual(waits, [90_000]);

  let overBudgetCalls = 0;
  await assert.rejects(
    fetchWithRetry('https://export.arxiv.org/api/query', {}, {
      fetchImpl: async () => { overBudgetCalls += 1; return fakeResponse(429, { 'retry-after': '300' }); },
      sleep: async () => { throw new Error('must not sleep past the budget'); },
    }),
    err => err instanceof IncompleteVerificationError && /asked to wait 300 s/.test(err.message),
  );
  assert.equal(overBudgetCalls, 1);

  assert.equal(retryDelayMs(1, null, 3_000), 3_000);
  assert.equal(retryDelayMs(3, null, 3_000), 12_000);
  assert.equal(retryDelayMs(9, null, 3_000), 60_000); // only our own backoff is capped
  assert.equal(retryDelayMs(1, '5', 3_000), 5_000);
  assert.equal(retryDelayMs(1, '300', 3_000), 300_000); // server value is never shortened
});

test('verify-live compares author lists in order, tolerant of case, diacritics, and punctuation', () => {
  assert.equal(normalizeName('  José  Müller-Lüdenscheidt '), 'jose muller ludenscheidt');

  // arXiv: full display names, same order.
  const recorded = ['Nelson F. Liu', 'Tianyi Zhang', 'Percy Liang'];
  assert.equal(compareAuthors(recorded, ['Nelson F. Liu', 'Tianyi Zhang', 'Percy Liang']), null);
  assert.equal(compareAuthors(recorded, ['nelson f liu', 'TIANYI ZHANG', 'Percy  Liang']), null);
  assert.match(compareAuthors(recorded, ['Nelson F. Liu', 'Percy Liang', 'Tianyi Zhang']), /author 2/);
  assert.match(compareAuthors(recorded, ['Nelson F. Liu', 'Tianyi Zhang']), /3 recorded vs 2 in registry/);
  assert.match(compareAuthors(recorded, ['Nelson F. Liu', 'Tianyi Zhang', 'Percy Lang']), /author 3/);
  assert.match(compareAuthors(recorded, []), /no authors/);

  // Crossref: { given, family }, given names may be abbreviated.
  const crossref = [{ given: 'N. F.', family: 'Liu' }, { given: 'Tianyi', family: 'Zhang' }, { given: 'Percy', family: 'Liang' }];
  assert.equal(compareAuthors(recorded, crossref, { mode: 'family' }), null);
  assert.match(compareAuthors(recorded, [crossref[0], crossref[2], crossref[1]], { mode: 'family' }), /author 2/);
  assert.match(compareAuthors(recorded, [crossref[0], crossref[1], { given: 'P.', family: 'Iang' }], { mode: 'family' }), /author 3/);
  // A family name must match a whole trailing word, not a suffix of one.
  assert.match(compareAuthors(['Xi Wang'], [{ given: 'X.', family: 'ang' }], { mode: 'family' }), /author 1/);
  assert.equal(compareAuthors(['Maarten de Rijke'], [{ given: 'Maarten', family: 'de Rijke' }], { mode: 'family' }), null);
});

test('verify-live keeps non-Latin names distinct and decodes XML-escaped feed text', () => {
  // Names in other scripts must not collapse to an empty string.
  assert.equal(normalizeName('王伟'), '王伟');
  assert.match(compareAuthors(['王伟', '李明'], ['李明', '王伟']), /author 1/);
  assert.equal(compareAuthors(['王伟', '李明'], ['王伟', '李明']), null);
  assert.match(compareAuthors(['Иван Петров'], ['Пётр Иванов']), /author 1/);

  assert.equal(decodeXmlText('ATLAS &amp; CMS &#x4e2d;&#25991; &lt;x&gt; &quot;q&quot; &unknown;'), 'ATLAS & CMS 中文 <x> "q" &unknown;');

  const feed = `<feed>
    <entry>
      <id>http://arxiv.org/abs/2601.00001v3</id>
      <title>Search &amp; Retrieval:
        a &lt;Benchmark&gt;</title>
      <author><name>ATLAS &amp; CMS Collaborations</name></author>
      <author><name>Jos&#233; Garc&#xed;a</name></author>
    </entry>
  </feed>`;
  const parsed = parseArxivFeed(feed);
  assert.deepEqual([...parsed.keys()], ['2601.00001']);
  const entry = parsed.get('2601.00001');
  assert.equal(entry.title, 'Search & Retrieval: a <Benchmark>');
  assert.deepEqual(entry.authors, ['ATLAS & CMS Collaborations', 'José García']);
  assert.equal(compareAuthors(['ATLAS & CMS Collaborations', 'Jose Garcia'], entry.authors), null);
  assert.equal(normalizeName('Search & Retrieval: a <Benchmark>'), normalizeName(entry.title));
});
