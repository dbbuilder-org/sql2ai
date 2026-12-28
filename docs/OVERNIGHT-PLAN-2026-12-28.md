# Overnight plan: sql2.ai site, December 28, 2026

Scope: the sql2.ai marketing site (`apps/site`) and its W0 work. The uncommitted API work in the main checkout
(`/Users/admin/dev2/products/sql2ai/sql-app`) isn't touched. Every branch starts from `origin/main` in its own worktree.

Chris's answers: none yet for this site. PR #1 is NEEDS-CHRIS 3.2, unanswered, so nothing merges. Merging any site PR
deploys sql2.ai, so the standing rules don't allow merging it anyway.

Load at start (00:43): 190 against an 18-core limit, so builds and test suites wait until the load drops.

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 1 | Independent adversarial review of PR #1 at 4d69a64 | No | **Done.** FIX-FIRST, no blockers; all should-fix items fixed in 3b6a758 (CurrentYear hydration, privacy-page claims, terms assent, demo icon). Re-review of 3b6a758 pending |
| 2 | Draft PR stacked on #1: remaining dead links pointed at real pages or unlinked (the W0 rule), contact-form error shows the email fallback | No (prepares 3.2's "second PR"; doesn't act on it) | **Done:** PR #2 (772c4ba). Link scan clean except /signup and /login; tsc clean; build pending load |
| 3 | Decisions file `docs/plans/2026-12-28-sql2ai-site-DECISIONS.md`: form backend, /signup and /login, plus PR #1's three | No | **Done** (SQL2-1 to SQL2-5) |
| 4 | Draft PR: site lint and test config, so CI's Frontend Lint, Build and E2E jobs run | No | **Lint done locally** on `fix/site-lint-ci` (ba480e7): lint passes with 0 errors. Not pushed yet: E2E would then run and fail (no Playwright dependency, no web server in its config), so one push after E2E is fixed |
| 5 | Fix whatever item 1's review finds, on PR #1's branch | No | **Done** (3b6a758) |
| 6 | Summary `docs/OVERNIGHT-SUMMARY-2026-12-28.md` | No | At 9:30 or when stopped |

Out of scope tonight: the form backend itself (decision SQL2-2), /signup and /login (SQL2-3), DNS, Render, anything in
the API.

## Added during the run

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 7 | E2E in CI: add `@playwright/test`, serve the static export in `playwright.config.ts`, install Chromium in CI, fix failing specs; verify locally | No | Waiting for load under 18 (heavy: browser download and build) |
| 8 | Full production build of PR #1 (3b6a758) and PR #2 (772c4ba) | No | Waiting for load under 18 |
| 9 | Independent re-review of PR #1 at 3b6a758 | No | Planned |

Found, not in scope: `apps/app` lint checks nothing (the root config ignores every file there too). The app is outside
this site work and has uncommitted changes in the main checkout, so it's reported, not changed.
