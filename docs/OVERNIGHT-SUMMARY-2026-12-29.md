# sql2.ai overnight summary: December 29, 2026

Brief: `/Users/admin/.claude/ccm-briefs/2026-12-29-overnight-run.md`. Ran from 01:40 to 03:30 PT (times from `date`).
I stopped early because nothing unblocked was left. Plan: [OVERNIGHT-PLAN-2026-12-29.md](OVERNIGHT-PLAN-2026-12-29.md).
New decision: [plans/2026-12-29-overnight-DECISIONS.md](plans/2026-12-29-overnight-DECISIONS.md) (SQL2-8).

## Done

| What | PR | Head | Review | Tests |
|---|---|---|---|---|
| CP-13 B: SQL2.AI → SQL2.ai on every page, in titles, metadata, the logo text, the footer and the share image | [#5](https://github.com/dbbuilder-org/sql2ai/pull/5), stacked on #2 | b6677b8 | MERGE-NOW on b6677b8 (nits on 9fff16a fixed; footer commit added at corp-plan's request) | tsc clean; production build passed at 03:13; 40 of 40 built pages say "SQL2.ai", none say "SQL2.AI" |
| CP-12 A: Lato only (F-4), self-hosted through `next/font`; system monospace for code | [#6](https://github.com/dbbuilder-org/sql2ai/pull/6), stacked on #5 | 5ab433b | MERGE-NOW on 5ab433b (FIX-FIRST on 5c5ebac fixed; then rebased onto b6677b8, no content change) | tsc clean; production build passed at 03:28; 6 Lato `.woff2` files, no Google Fonts import, no Inter or JetBrains Mono left |

**Footer (after the stop, 10:14 from `date`):** corp-plan #35 (51e879a, Chris, December 29) changed the SQL2.ai footer to "© {year} ServiceVision. All rights reserved." #5 now uses it (b6677b8); the builds above ran before this one-line change, and tsc is clean on both new heads.

**Found along the way:** sql2.ai has never loaded a web font. Its CSS `@import` came after the `@tailwind` directives,
and browsers drop an `@import` in that position, so visitors see their system font today. #6 fixes this as a side
effect.

No deploys, no merges and no email. No CI minutes spent: every push went to a stacked branch or this docs branch.

## Not done, and why

| Item | Why |
|---|---|
| Merging #1, #2, #3, #5, #6 | Each merge into `main` deploys sql2.ai, and no tick names a merge. #6 must also wait for ComplianceProof PR #29 (F-4). Merge order: #1 → #2 → #5 → #6; #3 on its own |
| PR #3 review nits ("Free"/"Team" exact match, test server on 127.0.0.1, 404 for directories without an index) | A push to #3 runs full CI because it targets `main`; the hub asked at 01:56 to save the organization's last ~$100 of Actions budget (it resets December 31 at 4:00 PM). Do it after the reset |
| E2E for #5 and #6 | The static test server comes with #3, which this stack doesn't include; CI runs the suite once they target `main` |
| Screenshots of #6 | Headless Chrome couldn't reach a local server; worth a look in the preview before merging |
| #4 (contrast proposal) | Waits on SQL2-7 |

Both GOs (CP-13 B and CP-12 A) are finished as far as their ticks reach: each names opening the PR, not merging it.

## Needs Chris

- **SQL2-1 to SQL2-7** (December 28 file) are all still unanswered.
- **SQL2-8** (new): what `font-medium` and `font-semibold` mean under Lato. Recommended: A, follow F-4 as written.
- A merge go-ahead for the stack above, when you want the name and font changes live.
