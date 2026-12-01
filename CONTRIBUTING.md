# Contributing to `awesome-geo-papers`

We welcome pull requests adding or updating empirical research on **Generative Engine Optimization (GEO)** and **AI Market Simulation / Synthetic User Calibration**.

## Admission Rules

1. **One canonical record per work**: Merge preprint and published versions into one entry in `data/papers.json`, keeping both `doi` and `arxiv` when available.
2. **Original empirical results required**: No opinion essays, marketing whitepapers, or optimization advice without a baseline comparison.
3. **Strict status labeling**: Use `peer-reviewed` only after verifying the proceedings/journal venue and article type; use `preprint` for repository-only manuscripts.
4. **Concrete `limitation` required (`en` + `zh`)**: Explicitly state an untested population, platform, condition, or outcome.

## Pull Request Workflow

```bash
# 1. Edit data/papers.json
# 2. Regenerate README.md, README.zh-CN.md, and data/papers.bib
npm run render

# 3. Run offline schema, deduplication, and zero-byte-drift checks
npm test

# 4. Verify live arXiv / Crossref APIs before submitting
npm run verify-live
```
