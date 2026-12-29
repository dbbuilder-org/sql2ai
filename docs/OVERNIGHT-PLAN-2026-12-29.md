# sql2.ai overnight plan: December 29, 2026

Brief: `/Users/admin/.claude/ccm-briefs/2026-12-29-overnight-run.md`. Started at 01:40 (from `date`).

**Chris's answers that reach this site** (master -6): none of SQL2-1 to SQL2-7. Two corp-plan answers do:

- **CP-13 B "SQL2.ai"** (entry 173; hub verdict **GO**): "open a sql2.ai site PR for the pages, logo text and share image." The site repository belongs to this session, so this session opens it (corp-plan has been told). The tick names opening the PR, not merging it, and a merge deploys sql2.ai, so the PR stays a draft.
- **CP-12 A "Lato only, family-wide"** (entry 172; GO): corp-plan changes FAMILY-BRAND F-4 first, then each site's own session opens a small PR. This waits for corp-plan's F-4 change to merge.

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 1 | CP-13: SQL2.AI → SQL2.ai on every page, the logo text, titles and the share image. Draft PR stacked on #2 (the stack carries the footer and legal-page copy) | No (GO) | **Opened:** [#5](https://github.com/dbbuilder-org/sql2ai/pull/5). Review: MERGE-NOW on 9fff16a (nits), nits fixed, **MERGE-NOW on f5c6ddf**. tsc clean; **production build passed** at 03:13 (40 pages, all "SQL2.ai") |
| 2 | Independent adversarial review of item 1's head | No | **Done** (see item 1) |
| 3 | CP-12: Lato on sql2.ai. F-4 is ComplianceProof PR #29 (draft, c64986d); ComplianceProof said sites may open their PRs now | No (GO) | **Opened:** [#6](https://github.com/dbbuilder-org/sql2ai/pull/6), stacked on #5. FIX-FIRST on 5c5ebac (the CSS `@import` after `@tailwind` meant no web font ever loaded on sql2.ai), fixed with next/font, **MERGE-NOW on 9d2538d**. Must merge after ComplianceProof #29. **Production build passed** at 03:28 (6 Lato `.woff2` files, no Google Fonts import) |
| 4 | PR #3 review nits (exact-match "Free" and "Team", test server on 127.0.0.1, 404 for directories without an index), then re-review | No | **Skipped tonight:** a push to #3 runs full CI (it targets `main`), and the hub asked at 01:56 to save the organization's last ~$100 of Actions budget |
| 5 | Summary `docs/OVERNIGHT-SUMMARY-2026-12-29.md` | No | **Written** at 03:30; run stopped, nothing unblocked left |

Not tonight: SQL2-1 to SQL2-7 (unanswered); all merges (each one deploys sql2.ai, and no tick names one).
