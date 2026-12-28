# Overnight plan: sql2.ai site, December 28, 2026

Scope: the sql2.ai marketing site (`apps/site`) and its W0 work. The uncommitted API work in the main checkout
(`/Users/admin/dev2/products/sql2ai/sql-app`) isn't touched. Every branch starts from `origin/main` in its own worktree.

Chris's answers: none yet for this site. PR #1 is NEEDS-CHRIS 3.2, unanswered, so nothing merges. Merging any site PR
deploys sql2.ai, so the standing rules don't allow merging it anyway.

Load at start (00:43): 190 against an 18-core limit, so builds and test suites wait until the load drops.

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 1 | Independent adversarial review of PR #1 | No | **Done.** Three rounds: FIX-FIRST at 4d69a64 and at 3b6a758 (all fixed), then **MERGE-NOW on d7032e3** |
| 2 | Draft PR stacked on #1: remaining dead links, contact-form error with email fallback | No (prepares 3.2's "second PR") | **Done:** PR #2. FIX-FIRST at 2ca1315 (fixed), **MERGE-NOW on cb227f8**. Also carries the CP-8 A footer line |
| 3 | Decisions file `docs/plans/2026-12-28-sql2ai-site-DECISIONS.md`: form backend, /signup and /login, plus PR #1's three | No | **Done** (SQL2-1 to SQL2-5) |
| 4 | Site lint config so CI's Frontend Lint passes | No | **Done:** PR #3 (with item 7). `nx lint site` 0 errors; CI's app project name fixed |
| 5 | Fix what the reviews find | No | **Done:** 3b6a758, baa15c3, d7032e3 (registry operator name) on #1; cb227f8 on #2 |
| 6 | Summary `docs/OVERNIGHT-SUMMARY-2026-12-28.md` | No | **Done** at 04:15 (plan finished; the rest needs Chris) |

Out of scope tonight: the form backend itself (decision SQL2-2), /signup and /login (SQL2-3), DNS, Render, anything in
the API.

## Added during the run

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 7 | E2E: Playwright dependencies, static-export web server, stale specs | No | **Done:** PR #3 (386f2c8, ece0efd, b3afe00; MERGE-NOW on b3afe00, CI E2E ran: 52 passed, 3 failed). Chromium 52 passed, 3 failed: real WCAG AA contrast failures, left failing (SQL2-7). Started PR #4 (contrast, stacked) |
| 8 | Full production build of PR #1 (d7032e3) and PR #2 (cb227f8) | No | **Done** at 03:27 and 03:31: both pass; exported HTML checked |
| 9 | Independent re-review of PR #1 at 3b6a758 | No | **Done** (see item 1) |

Found, not in scope: `apps/app` lint checks nothing (the root config ignores every file there too). The app is outside
this site work and has uncommitted changes in the main checkout, so it's reported, not changed.
