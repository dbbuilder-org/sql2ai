# sql2.ai overnight plan: December 30, 2026

Brief: `/Users/admin/.claude/ccm-briefs/2026-12-30-overnight-run.md`. Started at 00:38 (from `date`).

**Looked first (00:38 to 00:45):**

- **Ticks:** none in [2026-12-28-sql2ai-site-DECISIONS.md](plans/2026-12-28-sql2ai-site-DECISIONS.md) (SQL2-1 to SQL2-7) or [2026-12-29-overnight-DECISIONS.md](plans/2026-12-29-overnight-DECISIONS.md) (SQL2-8).
- **No comments or reviews from Chris** on PRs #1 to #6 since the December 29 summary.
- **The repository has no NEXT.md.**
- **Registry:** corp-plan main has no change for SQL2.ai since 51e879a (the footer, already in #5).
- **ComplianceProof #29 (F-4)** is still open, so #6 still waits on it.

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 1 | PR #3 review nits from December 28: exact heading match for the "Free", "Professional" and "Team" tiers; the E2E static server listens on 127.0.0.1 only; a directory without `index.html` returns 404 instead of a file listing. Then test locally, push once (one CI run, as the brief allows), and get an independent review of the new head | No | **Done:** 38ac099 pushed at 00:44, one CI run (E2E 52 passed, 3 failed, the SQL2-7 contrast scans; all else green), **MERGE-NOW on 38ac099** |
| 2 | Summary `docs/OVERNIGHT-SUMMARY-2026-12-30.md` | No | **Written** at 00:56; stopped, nothing unblocked left |

**Not tonight:**

- All merges. Each merge into `main` deploys sql2.ai, and no tick names one.
- SQL2-1 to SQL2-8, all unanswered.
- #4, which waits on SQL2-7.
- #6's merge, which waits on ComplianceProof #29.
- The "Copyright 2024 SQL2.AI" lines in `apps/ssms-addin` (README and csproj). They aren't site copy, and the registry gives a site footer, not assembly metadata. I'm noting them only, not adding work.
