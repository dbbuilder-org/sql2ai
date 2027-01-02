# sql2.ai overnight plan: January 2, 2027

Brief: `/Users/admin/.claude/ccm-briefs/2027-01-02-overnight-run.md`. Started at 00:16 PT (from `date`). No other live
session owns this repository (ListAgents, 00:17).

**Looked first (00:16 to 00:22):**

- **Ticks:** none in [2026-12-28-sql2ai-site-DECISIONS.md](plans/2026-12-28-sql2ai-site-DECISIONS.md) or
  [2026-12-29-overnight-DECISIONS.md](plans/2026-12-29-overnight-DECISIONS.md), on disk or on the pushed branch.
- **The January 1 master** (`/Users/admin/dev2/tooling/claude-code-manager/working/2027-01-01/2027-01-01-all-open-DECISIONS.md`):
  - It has SQL2-8 as its entry 179, unticked.
  - **It has none of SQL2-1 to SQL2-7.** That file used `## SQL2-n.` headings, and the merge picks up `### <n>.` only.
- **No NEXT.md.** Main hasn't moved (3152301), and every PR merges cleanly.

| # | Item | Needs Chris? | Status |
|---|---|---|---|
| 1 | Reformat the December 28 file so the hub's merge picks up SQL2-1 to SQL2-7. Give it `### <n>.` headings, ordered by what each blocks, and the full option text on each box. Recheck its facts: no MX record, app 503, /signup and /privacy 404, all still true at 00:20. Update "answered elsewhere" (CP-13 B, footer, Lato). Add the #1 → #3 CI dependency | No | **Done** |
| 2 | Lingering PRs: merge any with MERGE-NOW, green CI and no production deploy | No | **None qualify.** #1, #2, #5, #6 and #3 all end in `main`, so each deploys sql2.ai, and none is ticked. #1's CI is red on Lint, which #3 fixes. #3's CI is red on the 3 contrast scans (SQL2-7). #2, #5 and #6 target stacked branches, where CI doesn't run |
| 3 | Summary | No | Written when I stop |
