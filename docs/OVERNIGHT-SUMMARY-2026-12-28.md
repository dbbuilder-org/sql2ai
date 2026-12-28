# sql2.ai overnight summary — December 28, 2026

Run from about 00:40 to 04:15 Pacific, in the sql2ai site session. **Nothing was merged or deployed.** Every merge into
`main` deploys sql2.ai (Render, plus CI's deploy job), so all four PRs wait for Chris. The run ended early because
the plan was done and every remaining step needs an answer below.

## Commits and PRs, in order

| When | PR / branch | Commits | What | Review | CI |
|---|---|---|---|---|---|
| Dec 21 to 28 | [#1](https://github.com/dbbuilder-org/sql2ai/pull/1) `fix/site-w0-broken-links` (draft → main) | 4d69a64, 3b6a758, baa15c3, **d7032e3** | Share image and `metadataBase`, robots.txt, sitemap, draft /privacy /terms /security (noindex, unconfirmed facts highlighted, registry operator name), /demo → /contact/, current year, dead status link removed | FIX-FIRST ×2 (fixed), **MERGE-NOW on d7032e3** | Lint fails as on `main` (fixed by #3); production build verified locally at 03:27 |
| 02:00 to 03:30 | [#2](https://github.com/dbbuilder-org/sql2ai/pull/2) `fix/site-dead-links` (draft → #1) | 6f5602f, 2ca1315, **cb227f8** | Remaining dead footer, docs and blog links removed; social links removed (unrelated or invalid accounts); contact-form error falls back to email; CP-8 A footer line | FIX-FIRST (fixed), **MERGE-NOW on cb227f8** | Production build verified locally at 03:31 |
| 03:00 to 04:05 | [#3](https://github.com/dbbuilder-org/sql2ai/pull/3) `fix/site-lint-ci` (draft → main) | ba480e7, 386f2c8, ece0efd, **b3afe00** | Site lint config (lint actually runs), CI project names fixed, Playwright and axe dependencies (lockfile additive only), a static-export test server that serves the site's 404, stale specs fixed and tightened | FIX-FIRST on ece0efd (3 findings, all fixed), **MERGE-NOW on b3afe00** | **First full CI run:** Lint, Build and backend pass; E2E 52 passed, 3 failed (the accessibility scans, see SQL2-7) |
| 03:50 | [#4](https://github.com/dbbuilder-org/sql2ai/pull/4) `proposal/a11y-contrast` (draft → #3) | 6d25b9d | Start of the contrast fix: muted gray and text-only platform colors | Not reviewed (a proposal waiting on SQL2-7) | Not run |
| through the night | `chore/overnight-2026-12-28` (no PR) | plan, decisions, this file | `docs/OVERNIGHT-PLAN-2026-12-28.md`, `docs/plans/2026-12-28-sql2ai-site-DECISIONS.md` | n/a | n/a |

**Merge order when approved:** #1, then #2 (retarget to `main`), then #3 (rebase onto `main`), then #4. Each merge deploys sql2.ai.

## Test status

- **Builds:** production `nx build site` passes on #1, #2 and #3; `nx build @sql2ai/app` passes without Clerk keys (local and CI).
- **Lint:** `nx lint site` has 0 errors and 39 warnings. `nx lint @sql2ai/app` passes but checks nothing, because the root ESLint config ignores every file. That is reported, not changed (see Skipped).
- **E2E (Chromium):** 52 passed, 3 failed, both locally and on CI run 52290868263. The 3 failures are real WCAG AA contrast failures on the home, features and pricing pages.
- **Type check:** `tsc --noEmit` is clean on #1, #2 and #3.
- **Unit tests:** `nx test site` fails because `apps/site/jest.config.ts` is missing. The site has no unit tests, so this was not set up.

## Skipped, and why

| Item | Why |
|---|---|
| Merging anything | Every merge deploys sql2.ai; the standing permission excludes merges that deploy production |
| Finishing the contrast fix (#4) | That acts on SQL2-7 before Chris answers. #4 is only a starting point |
| App lint config (`apps/app`) | The main checkout has uncommitted dashboard work. A config change there would collide with it |
| Review nits on #3 (exact match for "Free" and "Team", bind the test server to 127.0.0.1, directory listings) | They're small; changing the head would void the MERGE-NOW verdict. They're listed in the PR for a later pass |
| Contact form backend, /signup and /login targets | They wait on SQL2-2 and SQL2-3 |

**Load rule slip:** at about 03:57 I started one dashboard build (to check the CI fix) while the 1-minute load was 90. The load check read the load but didn't wait for it to drop. The build took about 2 minutes, and every heavy run after it waited for the load to drop below 18 before starting.

## Messages sent

- **CCM hub [5bf187]:** the start-of-run top 3, and the end-of-run report.
- **corp-plan:** two questions, the brand spelling (CP-13, still open) and the sql2.ai mailboxes. Both were answered.
- **GoToMarket Tracker:** four asymmetries, all four recorded by the Tracker:
  - the lead form;
  - the social accounts;
  - the muted-gray contrast;
  - startupvision.net's robots.txt.
- **Email:** none sent.

## What needs Chris

Full text, with "Blocks" and "After yes" lines and checkboxes, is in `docs/plans/2026-12-28-sql2ai-site-DECISIONS.md`
on branch `chore/overnight-2026-12-28`. Below, ordered by what they block.

### 1. SQL2-1: Merge PR #1?
**Background:** #1 fixes sql2.ai's live problems: 404s on /privacy, /terms, /security and /demo, a localhost share image, no robots.txt or sitemap, and a 2025 copyright year. The legal pages are noindex drafts with unconfirmed facts highlighted, the same pattern startupvision.net merged on December 21. It has MERGE-NOW on d7032e3, and merging deploys sql2.ai.
- A. Merge now with the draft legal pages
- B. Hold until Jerry reviews the legal text (the 404s stay until then)

**Recommended: A.** It fixes live breakage today and matches startupvision.net. PR #2 and PR #3 queue behind it.
- [ ] A
- [ ] B

### 2. SQL2-7: How should sql2.ai fix its color-contrast failures?
**Background:** E2E now runs in CI for the first time. The only failures are 3 real WCAG AA contrast problems, for example white on the blue buttons at 3.67:1 where 4.5:1 is needed. Until they're fixed or marked as expected, PR #3's CI stays red.
- A. Finish the fix in PR #4: darker button blue, lighter text shades, about 2 hours, with screenshots before and after
- B. Merge #3 with the 3 tests marked "fixme" until a design pass
- C. Leave both as drafts for now

**Recommended: A.** It's a real accessibility gap with minimal visual change, and CI then guards the site.
- [ ] A
- [ ] B
- [ ] C

### 3. SQL2-2: Where should the contact form send submissions?
**Background:** sql2.ai is a static export, so its `/api/contact` never runs, and live submissions go nowhere. PR #2 shows an email fallback in the meantime.
- A. Move the site to Vercel and use the standard `/api/lead` (Attio plus email)
- B. Add an endpoint on sql2ai-api
- C. Remove the form

**Recommended: A.** It's the shared standard; B is an exception with ongoing cost.
- [ ] A
- [ ] B
- [ ] C

### 4. SQL2-3: Where should "Start Free Trial", /signup and /login go?
**Background:** they point to /signup/ and /login/, which don't exist, and the dashboard app returns 503.
- A. Until the app is live, send them to /contact/ as "Request early access"
- B. Send them to the app's URL now (a 503 today)
- C. Remove the trial buttons and Log in until the app launches

**Recommended: A.**
- [ ] A
- [ ] B
- [ ] C

### 5. SQL2-4: Demo button, /contact/ or /book?
**Background:** #1 sends "Request a Demo" to /contact/. The brand standard (Bible decision 13) is `/book`, a redirect to the brand's Bookings page, which sql2.ai doesn't have yet.
- A. Keep /contact/ until a Bookings page exists
- B. Create a SQL2.AI Bookings page and the `/book` redirect now (Chris, about 15 minutes)

**Recommended: B when convenient, A until then.**
- [ ] A
- [ ] B

### 6. SQL2-5: Footer status link
**Background:** status.sql2.ai has no DNS, so #1 removed the link.
- A. Leave it out until a status page exists
- B. Build the status page and DNS now (about 30 minutes, plus cost)

**Recommended: A.**
- [ ] A
- [ ] B

### 7. SQL2-6: Contact address on the draft legal and security pages
**Background:** sql2.ai has no MX record yet. The aliases hello@, info@, security@ and privacy@sql2.ai arrive with corp-plan's mail rollout.
- A. Keep info@servicevision.net until then, and switch to the sql2.ai addresses as soon as they work
- B. Switch to security@ and privacy@sql2.ai now, and merge only after the mail rollout makes them live
- C. Show no address, only the contact form (which doesn't deliver; see SQL2-2)

**Recommended: A.** It works today.
- [ ] A
- [ ] B
- [ ] C

**Also open elsewhere:** CP-13, the brand spelling (SQL2.ai or SQL2.AI), is owned by corp-plan; the site keeps SQL2.AI until it's answered. Jerry's review of the draft legal pages needs Chris's go-ahead before anything is sent.
