# sql2.ai site: open decisions (December 28, 2026)

Owner: this repository (product decisions, IDs `SQL2-`). Brand facts (entity, domains, footer) belong to corp-plan.
Ordered by what each one blocks. Recommendations never apply by default.

Reformatted January 2, 2027, so the hub's merge picks these up: `### <n>.` headings and the full option text on each box.
The questions and options are unchanged; their original IDs (SQL2-1 to SQL2-7) stay in the titles. Facts rechecked at
00:20 PT on January 2: sql2.ai still has no MX record, the app still returns 503, and /signup and /privacy still return 404.

### 1. SQL2-1: Merge PR #1 (same question as NEEDS-CHRIS 3.2)

**Background:** https://github.com/dbbuilder-org/sql2ai/pull/1 fixes sql2.ai's localhost share image, the 404s on
/privacy, /terms, /security and /demo, the missing robots.txt and sitemap, and the 2025 copyright year. The legal pages
are noindex drafts with every unconfirmed fact highlighted, the same pattern startupvision.net merged on December 21.
Merging deploys sql2.ai. CI's Frontend Lint fails on `main` too (see PR #3 below); the build was verified locally.

- A. Merge now with the draft legal pages (fixes the live 404s and share previews today)
- B. Hold until Jerry reviews the legal text (the 404s stay until then)

**Update, January 2, 2027:** #1 (d7032e3) has MERGE-NOW, but its CI isn't green: Frontend Lint fails, as it does on
`main`, and only PR #3 fixes that. So a merge needs #3 first (see decision 3, SQL2-7), then #1 rebased, one CI run and a
fresh review. The rest of the stack is #2 (cb227f8), #5 (b6677b8, the SQL2.ai name and footer) and #6 (5ab433b, Lato;
waits on ComplianceProof PR #29). Each one has MERGE-NOW on its head, and each reaches `main`, so each deploys sql2.ai.

**Recommended: A.** It matches startupvision.net.
**Blocks:** sql2.ai's 404s, share previews and sitemap (tracker S04-04); PR #2 is stacked on it.
**After yes:** mark #1 ready, merge, Render deploys; I check it with curl (10 minutes).

- [ ] A. Merge now with the draft legal pages (fixes the live 404s and share previews today)
- [ ] B. Hold until Jerry reviews the legal text (the 404s stay until then)

### 2. SQL2-6: Which contact address the draft legal and security pages show until sql2.ai mail exists

**Background:** corp-plan's registry gives sql2.ai the aliases hello@, info@, security@ and privacy@sql2.ai, all going to
the hub inbox (hello@compliancevia.com). sql2.ai has no MX record yet (checked December 28, 2026), so those addresses
bounce today, and setting them up belongs to the mail rollout. The drafts in PR #1 show info@servicevision.net (marked),
which works and is already on the live contact page, but corp-plan says it isn't the standard.

- A. Keep info@servicevision.net (marked) until the sql2.ai aliases are live, then switch (works today)
- B. Switch the pages to security@sql2.ai and privacy@sql2.ai now, and merge only after the mail rollout makes them live
  (symmetric, but delays the 404 fixes)
- C. Show no address, only the contact form (which doesn't deliver; see SQL2-2)

**Recommended: A** (the symmetric addresses as soon as they work).
**Blocks:** SQL2-1 (merging PR #1).
**After yes:** A: nothing now; a one-line PR when the aliases work. B: I change the pages now (10 minutes).

- [ ] A. Keep info@servicevision.net (marked) until the sql2.ai aliases are live, then switch (works today)
- [ ] B. Switch the pages to security@sql2.ai and privacy@sql2.ai now, and merge only after the mail rollout makes them live (symmetric, but delays the 404 fixes)
- [ ] C. Show no address, only the contact form (which doesn't deliver; see SQL2-2)

### 3. SQL2-7: How should sql2.ai fix its color-contrast failures?

**Background:** PR #3 made the site's E2E tests run for the first time (52 pass). The 3 accessibility scans fail on
real WCAG AA contrast problems on the home, features and pricing pages (axe-core, December 28, 2026). Examples: white on
the primary blue buttons at 3.67:1 and the site-wide muted gray at 3.65 to 4.1:1, where AA needs 4.5:1. Draft PR #4
fixes the muted gray and the PostgreSQL/SQL Server text colors. Still open: the primary buttons, primary blue as small
text, the violet and teal accents, and faded muted text. The brand-system playbook calls for a WCAG token check on
every family site.

- A. Finish the fix in PR #4: darker blue (#2563eb) behind white button text, lighter blue (#60a5fa) for blue text,
  lighter text shades of the accents, no faded body text. The site looks the same, slightly crisper (about 2 hours,
  screenshots before and after)
- B. Merge PR #3 with the 3 accessibility tests marked "fixme" until a design pass (CI goes green; the defects stay)
- C. Leave both as drafts for now (CI stays red, as it is on main today)

**Update, January 2, 2027:** PR #3's head is now 38ac099 (review nits fixed, MERGE-NOW). Its only CI failure is these
3 contrast scans: 52 passed, 3 failed (December 30). #1 needs #3 merged before it can go green (see decision 1).

**Recommended: A.** It fixes a real accessibility gap with minimal visual change, and CI then protects the site.
**Blocks:** a green CI on the site (PR #3) and the accessibility statement in the tracker.
**After yes:** A: I finish PR #4, attach screenshots and rerun E2E (about 2 hours).

- [ ] A. Finish the fix in PR #4: darker blue (#2563eb) behind white button text, lighter blue (#60a5fa) for blue text, lighter text shades of the accents, no faded body text. The site looks the same, slightly crisper (about 2 hours, screenshots before and after)
- [ ] B. Merge PR #3 with the 3 accessibility tests marked "fixme" until a design pass (CI goes green; the defects stay)
- [ ] C. Leave both as drafts for now (CI stays red, as it is on main today)

### 4. SQL2-3: Where should "Start Free Trial", /signup and /login go?

**Background:** the header on every page links "Log in" to /login and "Start Free" to /signup, and 29 other files (home, features, pricing, the hero, pricing table and closing call to action) also link to /signup. Neither page
exists on sql2.ai (404). The app (https://sql2ai-app.onrender.com) returned 503 on December 21 and 28, 2026, and has
no custom domain.

- A. Until the app is live, point them to /contact/ as "Request early access" (honest; keeps the call to action)
- B. Point them to the app's URL now (sends visitors to a 503 today)
- C. Remove the trial buttons and Log in until the app launches

**Recommended: A.**
**Blocks:** the main call to action on every page.
**After yes:** one small PR stacked on #2 (30 minutes).

- [ ] A. Until the app is live, point them to /contact/ as "Request early access" (honest; keeps the call to action)
- [ ] B. Point them to the app's URL now (sends visitors to a 503 today)
- [ ] C. Remove the trial buttons and Log in until the app launches

### 5. SQL2-2: Where should the contact form send submissions?

**Background:** the form on /contact/ posts to `/api/contact`, a Next.js route that can't run on a static export
hosted as a Render static site. Live, the POST returns an empty 200, the form shows an error, and no message reaches
anyone (checked December 21, 2026). The page's `info@servicevision.net` link still works. The shared standard
(gtm-bible OPERATIONS-STACK, FireProof, MeetingProof) is a per-site `/api/lead` route that writes to Attio and sends a
notification email.

- A. Move sql2.ai to Vercel, like the other brand sites, and use the standard `/api/lead` (Attio plus Resend, honeypot,
  never-lose-a-lead logging). Symmetric. Needs a Vercel project, DNS change and env vars (Chris, about 30 minutes) and
  an Attio key for this brand
- B. Stay on Render and post the form to a lead endpoint on `sql2ai-api` (FastAPI). No hosting move, but it's a second
  pattern to maintain, and that service currently returns 503
- C. Remove the form and keep only the email link (5 minutes; loses the structured fields)

**Recommended: A.** It's the shared standard; B is an exception with ongoing cost.
**Blocks:** every inbound lead from sql2.ai.
**After yes:** A: I build `/api/lead` on a branch once the Vercel project exists (about 2 hours plus review).

- [ ] A. Move sql2.ai to Vercel, like the other brand sites, and use the standard `/api/lead` (Attio plus Resend, honeypot, never-lose-a-lead logging). Symmetric. Needs a Vercel project, DNS change and env vars (Chris, about 30 minutes) and an Attio key for this brand
- [ ] B. Stay on Render and post the form to a lead endpoint on `sql2ai-api` (FastAPI). No hosting move, but it's a second pattern to maintain, and that service currently returns 503
- [ ] C. Remove the form and keep only the email link (5 minutes; loses the structured fields)

### 6. SQL2-4: Demo button: /contact/ or /book (from PR #1)

**Background:** no demo video exists, so PR #1 points "Request a Demo" to /contact/. The shared standard is `/book`, a
307 to the brand's Microsoft Bookings page (Bible decision 13). sql2.ai has no Bookings page, and a Render static
site's redirects are set in its dashboard.

- A. Keep /contact/ until a Bookings page exists
- B. Create a SQL2.ai Bookings page and the `/book` redirect now (Chris, about 15 minutes)

**Recommended: B when convenient, A until then.**
**Blocks:** /book symmetry for sql2.ai.
**After yes:** B: a follow-up PR points the button at /book.

- [ ] A. Keep /contact/ until a Bookings page exists
- [ ] B. Create a SQL2.ai Bookings page and the `/book` redirect now (Chris, about 15 minutes)

### 7. SQL2-5: Footer status link (from PR #1)

**Background:** status.sql2.ai has no DNS, so PR #1 removes the link. The tracker's status-page step (Better Stack)
triggers at first paying customers.

- A. Leave it removed until a status page exists
- B. Build the status page and DNS now (about 30 minutes, plus cost)

**Recommended: A.**
**Blocks:** nothing now.
**After yes:** A: nothing.

- [ ] A. Leave it removed until a status page exists
- [ ] B. Build the status page and DNS now (about 30 minutes, plus cost)

## Answered elsewhere

- Operator name: corp-plan's registry gives "DBBuilder, Inc., doing business as ServiceVision" for sql2ai. PR #1 uses
  it (d7032e3).
- Brand spelling: corp-plan CP-13, answered **B, "SQL2.ai"** by Chris on December 28, 2026. Done in PR #5.
- Footer: corp-plan #35 (51e879a, December 29, 2026) gives "© {year} ServiceVision. All rights reserved." Done in PR #5.
- Typeface: corp-plan CP-12 A (Lato only). Done in PR #6, which waits on ComplianceProof PR #29.
