# Data guide: `data/countries.js`

The file is JavaScript, but everything after `window.DISHA_DATA =` must stay valid JSON:
double quotes, `true` / `false` / `null`, no comma after the last item. Run `python scripts/check_data.py` after every edit.

## Top level

| Key | Meaning |
|---|---|
| `rates` | Taka per unit of each currency, plus a `note` with the source and date. Currencies listed in `market` show `marketNote` instead (Bangladesh Bank does not publish them). Used by the Step 1 calculator. |
| `countries` | List of countries (below). |

## Each country

### Text shown to students
| Field | What to write | Shown on |
|---|---|---|
| `id` | Short lowercase code, unique, no spaces (`newzealand`). Used in links: `countries.html?c=newzealand` | everywhere |
| `name` | Country name | everywhere |
| `region` | One of `Europe`, `Americas`, `Asia`, `Middle East`, `Oceania` | filters |
| `tuition` | Yearly tuition for international (non-EU) students, with currency | Countries, Step 3 |
| `funds` | Money to show for the student visa/permit | Countries, Step 3 |
| `work` | Work rules while studying | Countries |
| `post` | Post-study work or job-seeking visa | Countries |
| `pr` | How permanent residence works | Countries, Step 7 |
| `cit` | How citizenship works | Countries, Step 7 |
| `dual` | Does **the country** allow dual citizenship? | Countries |
| `changes` | Recent rule changes, newest first | Countries ("Recent changes") |
| `schol` | Main scholarships | Countries, Step 3 |
| `visa` | Any published refusal rate or visa signal for Bangladeshi applicants | Countries, Step 3 |
| `conf` | How sure we are: `Verified Nov 2026`, `Approximate; verify`, … Rows containing "verified" (and not "approximate") get a green tag | Countries |
| `checked` | Date you last checked **this country**, `YYYY-MM-DD`. After 180 days the page shows an "out of date" warning | Countries, footer |
| `src` | Official government page (https) | Countries, Step 4, Step 7 |
| `verify` | Official list of recognised universities (https) | Countries, Step 5 |
| `arrive` | List of first steps after landing | Countries, Step 6 |

Write `(approx.)` after anything you have not checked on an official page, so the checker counts it.

### Numbers used by the tools
| Field | Values | Used for |
|---|---|---|
| `tb` | Tuition band: `0` free/very low, `1` low, `2` medium, `3` high | Step 2 cost score |
| `lb` | Living cost band: `1` low, `2` medium, `3` high | Step 2 cost score |
| `en` | English programmes: `2` widely available, `1` limited | Step 2 fit |
| `cold` | `true` if winters are cold | Step 2 fit |
| `muslim` | `true` if Muslim-majority | Step 2 fit |
| `dist` | `asia`, `me` (Middle East) or `far` | Step 2 fit |
| `psm` | Months you may stay after graduating to look for work (`0` = none) | Step 2, Step 7, Home |
| `hrs` | Work hours per week allowed in term (`0` = not allowed or breaks only) | Step 2, Step 6, Home |
| `prY` | Earliest year of PR, counted from arrival, for a 2-year master's; `null` if not realistic | Step 7, Countries |
| `citY` | Earliest year of citizenship, same basis; `null` if not realistic | Step 2, Step 7, Countries, Home |
| `bdDual` | Is the country on Bangladesh's dual-citizenship list? `true`, `false`, or `null` if unconfirmed | "Keep BD passport" |
| `renounce` | `true` if the country makes you give up your Bangladeshi citizenship | "Keep BD passport" |
| `scholStrong` | `true` if there is a major government scholarship | Step 2 |

"Keep BD passport" shows **No** if `renounce` is true, **Yes** if `bdDual` is true, otherwise **Check**.

`prY` and `citY` are rough earliest-case estimates in this first version. Work them out from the rules: study years + post-study period + years of work needed, remembering which periods count. Note your reasoning in `pr` / `cit`.

## Other data files

- `data/countries-bn.js`: Bangla for the text fields above, keyed by the exact English text.
- `data/calculator.js`: starting numbers for the cost calculator per country (`cur`, `tuition`, `living`, notes, and `funded` when the numbers assume a full scholarship).
- `data/fields.js`: study fields (`name`, `jobs`, `licence`, `note`).
- `data/i18n-bn.js`: Bangla text, keyed by the `data-i18n` attribute in the HTML.
