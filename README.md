# Disha (দিশা) · Honest study-abroad guidance for Bangladeshi students

A website that walks a student through seven steps: **Should I go → Where and what → Cost and visa → Apply → Avoid scams → Prepare and arrive → Career after (PR and passport)**, with guides for 47 countries (the site counts them automatically).

It is plain HTML, CSS and JavaScript: no build step, no database, nothing to install. It runs straight from your PC and can be published free on GitHub Pages.

---

## 1. Run it on your PC

### Quickest: double-click
Unzip the folder and double-click **`index.html`**. Every page works offline (Google Fonts need internet; without it the site falls back to system fonts).

### Better for development: a local server
A local server behaves exactly like the live website. In a terminal, inside the `disha-site` folder:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>. Stop it with `Ctrl + C`.

If you use **VS Code**, install the *Live Server* extension, right-click `index.html` → *Open with Live Server*. The page reloads every time you save a file.

---

## 2. What is where

```
disha-site/
├── index.html              Home
├── should-i-go.html        Step 1: 8 statements, cost calculator in taka, result
├── where.html              Step 2: field explorer and country matcher
├── cost-visa.html          Step 3: proof of funds, visa-risk check, funding
├── apply.html              Step 4: timeline, document tracker, universities, SOP coach
├── scams.html              Step 5: red-flag checker, verify a university, "I was cheated"
├── arrive.html             Step 6: checklists, page for parents
├── career.html             Step 7: PR and passport calculator, ranking
├── countries.html          All countries (countries.html?c=japan opens Japan) + compare
├── countries/sweden.html   Full hand-written guide (template for other countries)
├── data/
│   ├── countries.js        ALL country facts — the file you will edit most
│   ├── countries-bn.js     Bangla for the country facts
│   ├── calculator.js       Starting numbers for the Step 1 calculator
│   ├── fields.js           Study fields for Step 2
│   └── i18n-bn.js          Bangla text for the language toggle
├── assets/css/style.css    All styles; colours at the top
├── assets/js/core.js       Shared header, footer, step bar, language, saving
├── assets/js/pages/*.js    One script per page (logic and rules)
├── scripts/check_data.py   Checks data/countries.js for mistakes
└── docs/                   Data guide and roadmap
```

Each page loads, in order: `data/countries.js` → (other data) → `data/i18n-bn.js` → `assets/js/core.js` → its own `assets/js/pages/<page>.js`.

---

## 3. Everyday changes

### Change a country fact
1. Open `data/countries.js` and find the country (search for `"id":"canada"`).
2. Edit the value. Keep the double quotes and commas exactly as they are.
3. Update `"conf"` to say how sure you are, e.g. `"Verified Jan 2027"`.
4. Change that country's `"checked"` to today's date, e.g. `"2027-01-15"`. Students see it on the page, and after 6 months the page warns that the country may be out of date.
5. Run `python scripts/check_data.py` and fix anything marked ERROR.

Every field is explained in **`docs/data-guide.md`**.

### Add a country
Copy one country block in `data/countries.js` (from `{` to `},`), paste it, give it a new `"id"`, and fill every field. It appears automatically on the Countries page, in the matcher, the visa check, the arrival checklists and the PR ranking. To include it in the Step 1 cost calculator, also add it to `data/calculator.js` and make sure its currency has a rate in `"rates"`.

You don't need to change any country counts: page text such as "{n} countries" fills in the number from the data file by itself. To use the count in new text, write `{n}` in an element that has a `data-i18n` key.

### Write a full guide for another country
Copy `countries/sweden.html` to `countries/<id>.html`, replace the text, then link it: in `assets/js/pages/countries.js` and `home.js`, look for `c.id === 'sweden'` and add your country the same way.

### Update exchange rates
In `data/countries.js` → `"rates"`. Use Bangladesh Bank's daily rate sheet (bb.org.bd → Exchange rate) and update `"note"` with the date. It does not list every currency: the ones in `"market"` come from a currency website, and `"marketNote"` holds their date.

### Handle mistake reports
Each country has a **Report a mistake** link that opens a filled-in email to the contact address, plus a link to report on GitHub (Issues tab). The address is `EMAIL` at the top of `assets/js/core.js`; the footer and the story links use it too. To use a Google Form instead of email, paste its link into `REPORT.form` in the same place.

### If the site does not update after a merge
GitHub publishes it by itself within a minute or two. If it does not, open the **Actions** tab → **Deploy site** → **Run workflow**. Every pull request also runs **Check data**: do not merge when it shows a red cross.

### Change the advice the tools give
The rules are plain code at the top of each page script, with comments:
- Step 1 result → `decide()` in `assets/js/pages/should-i-go.js`
- Step 2 ranking → `score()` in `assets/js/pages/where.js`
- Step 3 visa risk points → `QUESTIONS` in `assets/js/pages/cost-visa.js`
- Step 5 red flags → `FLAGS` in `assets/js/pages/scams.js`
- Step 4 timeline and country tips → `STEPS` and `COUNTRY` in `assets/js/pages/apply.js`

### Update the Bangla for a country fact
`data/countries-bn.js` holds one line per fact: the exact English text, then the Bangla. When you change an English fact, its Bangla line stops matching and the site shows the new English, so nobody reads an old fact in Bangla. To fix it, find the old English line, replace the English with the new text and update the Bangla. `python scripts/check_data.py` lists every fact without Bangla, and every line where the numbers in the two languages differ.

### Translate into Bangla
1. Add `data-i18n="some.key"` to the element in the HTML, e.g. `<h2 data-i18n="home.stories">From students who went</h2>`.
2. Add the same key with the Bangla text in `data/i18n-bn.js`.
The English stays in the HTML, so untranslated text simply shows in English. Text built by the page scripts can use `Disha.t('key', 'English text')`. Have a native speaker review `i18n-bn.js` and `countries-bn.js`: they are drafts.

### Change colours or fonts
Edit the variables at the top of `assets/css/style.css` (`--green`, `--amber`, `--font`, …).

### Add a new page
Copy a simple page (e.g. `arrive.html`), keep the `<header id="site-header">`, `<footer id="site-footer">` and the script tags, and write your content. Add it to the menu in `NAV` (or the step list in `STEPS`) in `assets/js/core.js`.

---

## 4. Saving and privacy

Students' answers (Step 1 statements, calculator values, document tracker, universities, SOP drafts, checklists) are saved in the browser's local storage on **their own device only**. Nothing is sent anywhere. Clearing browser data erases them. If you later add accounts or analytics, update the privacy note on the home page.

---

## 5. Publish it free on GitHub Pages

You already use GitHub Pages for `abu85.github.io`, so either option works.

### Option A: its own address (recommended), `https://abu85.github.io/disha/`
1. On GitHub, create a new public repository named `disha`.
2. Upload the contents of `disha-site/` (drag and drop in the browser works, or use git):
   ```bash
   cd disha-site
   git init
   git add .
   git commit -m "First version of Disha"
   git branch -M main
   git remote add origin https://github.com/abu85/disha.git
   git push -u origin main
   ```
3. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save**.
4. After a minute or two the site is live at `https://abu85.github.io/disha/`.

The empty `.nojekyll` file tells GitHub to serve the files as they are.

### Option B: inside your existing site
Copy the folder into your `abu85.github.io` repository as `disha/`, commit and push. It will appear at `https://abu85.github.io/disha/`.

### Your own domain later
Buy a domain (e.g. `disha.com.bd` or a `.org`), add it under **Settings → Pages → Custom domain**, and follow GitHub's DNS instructions.

### Publishing changes
Edit files → check locally → `git add . && git commit -m "Update Canada rules" && git push`. The live site updates in about a minute.

---

## 6. Before you launch

- [x] Fill every `[bracket]` placeholder
- [ ] Review Sweden and Germany (you), and verify every value marked `approx.` or `verify`
- [ ] Check the PR and passport years (`prY`, `citY`): they are rough estimates
- [ ] Native-speaker review of `data/i18n-bn.js`
- [ ] Add real, consented student stories (the home page now invites students to send one)
- [ ] Ask 5–10 students to use every step on their phones and note where they get stuck
- [ ] Run `python scripts/check_data.py` with no errors

## 7. Keeping it accurate

Rules change often (15 of the first 32 countries changed something in 2025–26). A light routine:
- **Monthly:** check the official sites of the 10 most popular countries; update facts, `conf` and `changes`.
- **When news breaks** (a visa rule, a scam wave): update the country and the home page scam alert.
- **Every 6 months:** re-verify every country and update its `"checked"` date. The checker lists countries older than 180 days.

See **`docs/roadmap.md`** for what to build next.

---

*Disha gives information, not legal or immigration advice. Always link to and defer to official sources.*
