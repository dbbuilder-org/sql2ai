# sql2.ai overnight summary: December 30, 2026

Brief: `/Users/admin/.claude/ccm-briefs/2026-12-30-overnight-run.md`. Ran from 00:38 to 00:56 PT (times from `date`).
I stopped early because nothing that doesn't need Chris was left. Plan: [OVERNIGHT-PLAN-2026-12-30.md](OVERNIGHT-PLAN-2026-12-30.md).
No new decisions tonight, so there is no December 30 DECISIONS file. The open ones are in
[2026-12-28-sql2ai-site-DECISIONS.md](plans/2026-12-28-sql2ai-site-DECISIONS.md) and
[2026-12-29-overnight-DECISIONS.md](plans/2026-12-29-overnight-DECISIONS.md).

**Ticked options not done:** none. Nothing is ticked in either file, and Chris left no PR comments.

## Done

| What | PR | Head | Review | Tests |
|---|---|---|---|---|
| Review nits from December 28, listed below | [#3](https://github.com/dbbuilder-org/sql2ai/pull/3) | 38ac099 | **MERGE-NOW on 38ac099** | Local: lint clean; E2E 52 passed, 3 failed. CI, one run: Lint, Build, backend, CodeQL and security checks pass; E2E 52 passed, 3 failed |

The nits:

- The Free, Professional and Team tiers are now matched as exact headings.
- The E2E server listens on 127.0.0.1 only.
- A directory without an index now returns the site's 404 instead of a file listing.

The 3 E2E failures are the same WCAG color contrast scans (home, features, pricing) as on the previous head. They wait on SQL2-7.

No merges, no deploys and no email. CI: one run on #3 (the brief allows one push per PR). The docs push runs no CI.

## Skipped, and why

| Item | Why |
|---|---|
| Merging #1, #2, #3, #5, #6 | Each merge into `main` deploys sql2.ai, and no tick names a merge. #3 also can't pass E2E until SQL2-7 is answered. #6 waits on ComplianceProof PR #29 (still open). Order: #1 → #2 → #5 → #6; #3 on its own |
| #4 (contrast proposal) | Waits on SQL2-7 |
| "Copyright 2024 SQL2.AI" in `apps/ssms-addin` (README, csproj) | Not site copy. The registry gives a site footer, not assembly metadata. I'm noting it only |

## Needs Chris (most urgent first)

1. **SQL2-7** (color contrast). It's the only thing between #3 and green CI, and #4 is the proposal for it.
2. **A merge go-ahead** for #1 → #2 → #5 → #6 (each one deploys sql2.ai), and for #3 once it's green.
3. **SQL2-8** (medium and semibold weights under Lato). Recommended: A.
4. **SQL2-1 to SQL2-6**, from December 28.
