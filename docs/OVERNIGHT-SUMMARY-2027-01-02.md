# sql2.ai overnight summary: January 2, 2027

Brief: `/Users/admin/.claude/ccm-briefs/2027-01-02-overnight-run.md`. Ran from 00:16 to 00:24 PT (times from `date`).
I stopped early because nothing that doesn't need Chris was left. Plan: [OVERNIGHT-PLAN-2027-01-02.md](OVERNIGHT-PLAN-2027-01-02.md).
No new questions tonight, so there is no January 2 DECISIONS file.

**Ticked options not done:** none. Nothing is ticked in either sql2.ai DECISIONS file.

## Done

- **SQL2-1 to SQL2-7 were never in a master list.** The December 28 file used `## SQL2-n.` headings, and the hub's merge
  reads `### <n>.` only, so the January 1 master has just SQL2-8. I reformatted the file without changing any question
  ([2026-12-28-sql2ai-site-DECISIONS.md](plans/2026-12-28-sql2ai-site-DECISIONS.md)):
  - It now has `### <n>.` headings, ordered by what each blocks, with the original SQL2-IDs in the titles.
  - Each box now carries the full option text.
  - The facts are rechecked (00:20).
  - "Answered elsewhere" now covers CP-13 B, the footer and Lato.
  - Decisions 1 and 3 have a note on the #1 → #3 CI dependency.

No merges, deploys or email. No CI: the only push went to the docs branch.

## Ready, but deploys production (needs Chris's go)

| PR | Head | Review | CI | Blocked by |
|---|---|---|---|---|
| [#1](https://github.com/dbbuilder-org/sql2ai/pull/1) | d7032e3 | MERGE-NOW | Red: Frontend Lint, which fails on `main` too | #3 first, then a rebase, one CI run and a re-review. SQL2-1, SQL2-6 |
| [#2](https://github.com/dbbuilder-org/sql2ai/pull/2) | cb227f8 | MERGE-NOW | None (stacked on #1) | #1 |
| [#5](https://github.com/dbbuilder-org/sql2ai/pull/5) | b6677b8 | MERGE-NOW | None (stacked on #2) | #2 |
| [#6](https://github.com/dbbuilder-org/sql2ai/pull/6) | 5ab433b | MERGE-NOW | None (stacked on #5) | #5; ComplianceProof PR #29 (still open) |
| [#3](https://github.com/dbbuilder-org/sql2ai/pull/3) | 38ac099 | MERGE-NOW | Red: 3 WCAG contrast scans only (52 of 55 E2E pass) | SQL2-7 |

[#4](https://github.com/dbbuilder-org/sql2ai/pull/4) (6d25b9d) is a contrast proposal, not reviewed; it waits on SQL2-7.

## Needs Chris (most urgent first)

1. **SQL2-7, color contrast** (decision 3 in the December 28 file). It's the only thing keeping #3 red, and #1 can't go green without #3. Recommended: A.
2. **SQL2-1 and SQL2-6: merge #1, and which contact address its draft legal pages show.** Recommended: A for both. Then the stack #2 → #5 → #6 follows, and each merge deploys sql2.ai.
3. **SQL2-3, SQL2-2, SQL2-4 and SQL2-5** (the call to action, the contact form, the demo button and the status link).
4. **SQL2-8, font weights under Lato** (master entry 179). Recommended: A.
