// Starting values for the Step 1 cost calculator. Students can change every number on the page.
// Keep this valid JSON after the "=" (double quotes, no trailing commas) so scripts/check_data.py can read it.
// cur: must match a currency in "rates" in data/countries.js.
// tuitionNote / livingNote: where the number comes from. Write "Example" when it is not official.
// longRoute: true when PR takes about 10 years and you must give up your Bangladeshi passport to naturalise.
window.DISHA_CALC = {
  "sweden":    { "cur": "SEK", "tuition": 150000, "living": 10000, "tuitionNote": "Example; real range on the Sweden page", "livingNote": "Example; use the Migrationsverket figure", "longRoute": false },
  "germany":   { "cur": "EUR", "tuition": 600, "living": 992, "tuitionNote": "Semester fees, approx.; free tuition in most states", "livingNote": "Blocked account: €992/month (2026)", "longRoute": false },
  "uk":        { "cur": "GBP", "tuition": 18000, "living": 1171, "tuitionNote": "Example", "livingNote": "Visa figure outside London (verify)", "longRoute": false },
  "canada":    { "cur": "CAD", "tuition": 30000, "living": 1954, "tuitionNote": "Example", "livingNote": "CA$23,448 a year ÷ 12 (from 1 Sep 2026)", "longRoute": false },
  "australia": { "cur": "AUD", "tuition": 40000, "living": 2476, "tuitionNote": "Example", "livingNote": "AUD 29,710 a year ÷ 12", "longRoute": false },
  "japan":     { "cur": "JPY", "tuition": 540000, "living": 120000, "tuitionNote": "National universities, approx.", "livingNote": "Example", "longRoute": true },
  "usa":       { "cur": "USD", "tuition": 35000, "living": 1500, "tuitionNote": "Example", "livingNote": "Example; your I-20 shows the real figure", "longRoute": false }
};
