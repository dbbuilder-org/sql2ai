# sql2.ai site: decisions from the December 29, 2026 overnight run

Open decisions for Chris. Recommendations don't apply until a box is ticked. The earlier open list, SQL2-1 to SQL2-7, is in
[2026-12-28-sql2ai-site-DECISIONS.md](2026-12-28-sql2ai-site-DECISIONS.md).

### 1. SQL2-8: what `font-medium` and `font-semibold` should mean now that the site uses Lato

**Background.** PR #6 (CP-12 A) moves sql2.ai to Lato under the family type rule F-4 (ComplianceProof PR #29), which
loads Lato 400, 700 and 900 only. Lato has no 500 or 600 weight. The site uses `font-medium` (500) 106 times and
`font-semibold` (600) 9 times. Browsers pick the nearest weight: 500 renders as 400 (regular) and 600 as 700 (bold).
So labels, nav links and buttons that were a touch heavier than body text under Inter now look like body text. Nothing
is broken; it's a design call, and it affects every family site that inherits F-4, not just sql2.ai.

**Options**

- **A.** Follow F-4 as written: leave the classes as they are, so 500 renders regular and 600 renders bold. No code
  change; the same result on every family site.
- **B.** Ask the F-4 owner (ComplianceProof) to define medium and semibold for the family, for example both mapped to
  700 in the shared Tailwind preset, and adopt that on sql2.ai when it lands. Symmetric, but it waits on another
  session's PR.
- **C.** On sql2.ai alone, map `font-medium` to 700 in `tailwind.config.js`. One-line change, but 106 places turn bold,
  which is heavy, and it breaks symmetry with the family.
- **D.** On sql2.ai alone, review the 106 uses by hand and change the ones meant to stand out to `font-bold`. Most
  precise result; about an hour of work and a larger diff, again sql2.ai only.

**Recommended: A**, with B as the follow-up if the regular weight looks too light in review. It matches the family rule
today, costs nothing, and any change can then be made once for every brand instead of per site.

- [ ] A. Follow F-4 as written; no change
- [ ] B. Ask ComplianceProof to define medium and semibold for the family
- [ ] C. Map `font-medium` to 700 on sql2.ai only
- [ ] D. Review the 106 uses by hand on sql2.ai only
