# Roadmap

What exists now is **version 1**: a static site with every tool working in the browser and answers saved on the student's own device. Grow it in this order; each phase is useful on its own.

## Phase 1 · Launch (weeks 1–4)
- Finish the "Before you launch" checklist in the README.
- Publish on GitHub Pages; share in 2–3 Bangladeshi student Facebook groups.
- Add a simple feedback link on every page (a Google Form is enough).
- Add privacy-friendly visit counts (e.g. GoatCounter or Plausible) and say so on the home page.

## Phase 2 · Content (months 1–3)
- Full hand-written guides (like `countries/sweden.html`) for the 8 most popular countries: Germany, UK, Canada, USA, Australia, Malaysia, Japan, Finland. Find one reviewer per country who lives or studied there.
- Full Bangla translation of all pages, reviewed by a native speaker.
- Real student stories (with written consent).
- A "What changed this month" page fed by the `changes` field.

## Phase 3 · Data you can maintain together (months 2–4)
- Keep facts in the shared Country Database sheet and export them to `data/countries.js` with a small script (CSV → JSON), so reviewers edit a sheet, not code.
- Add a `lastChecked` date per country and show a yellow "check official site" badge when it is older than 6 months.

## Phase 4 · Accounts and community (months 4–8, needs a backend)
- Optional sign-in so plans sync across phone and laptop (Supabase or Firebase have free tiers).
- Agency directory with verified listings, moderated reviews and complaint counts.
- Mentor marketplace: verified Bangladeshi students abroad, paid 30-minute sessions (bKash payments).
- Email reminders for deadlines from the Step 4 timeline.

## Phase 5 · Scale (when you have more than ~50 pages)
- Move to a static site generator (Astro or Eleventy) to share layouts and generate one page per country automatically from the data. The data files and page logic carry over.
- A mobile app wrapper (PWA first: add a manifest and service worker so the site installs on Android).

## Ideas parked for later
- AI feedback on SOP structure (never writing it for the student).
- Scholarship deadline calendar.
- Partnerships with Bangladeshi universities and colleges (B2B licences), as in the business plan.
