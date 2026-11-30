/* Step 7: PR and passport calculator (from prY/citY in data/countries.js) and a ranking of all countries. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;
  var sel = D.preferredCountry('canada'), onlyDual = false;
  var SPAN = 15; // years shown on the bar

  function pc(x) { return Math.max(0, Math.min(100, 100 * x / SPAN)) + '%'; }

  function renderCalc() {
    var c = D.country(sel), study = Number(D.$('#years').value), shift = study - 2; // data assumes a 2-year master's
    var prY = c.prY ? c.prY + shift : null, citY = c.citY ? c.citY + shift : null, keep = D.keepPassport(c);
    D.$('#stats').innerHTML = [
      ['Stay after graduating', c.psm ? c.psm + ' months' : 'None', false],
      ['Earliest PR', prY ? 'Year ' + prY : 'Not realistic', false],
      ['Earliest passport', citY ? 'Year ' + citY : 'Not realistic', false],
      ['Keep BD passport', keep, keep === 'No']
    ].map(function (s) { return '<div class="fact"><div class="label">' + s[0] + '</div><div class="big" style="font-size:24px;' + (s[2] ? 'color:var(--amber)' : '') + '">' + s[1] + '</div></div>'; }).join('');

    var post = c.psm / 12, used = study + post, bars = [['Study', study, '#0B5D45', '#fff']];
    if (post) bars.push(['Job search', post, '#5E9C83', '#fff']);
    if (prY && prY > used) bars.push(['Work to PR', prY - used, '#A9CDBC', 'var(--ink)']);
    var prEnd = prY || used;
    if (citY && citY > prEnd) bars.push(['PR to passport', citY - prEnd, '#DCEBE3', 'var(--ink)']);
    var last = citY || prY || used;
    if (last < SPAN) bars.push([citY ? 'Citizen' : 'No clear route', SPAN - last, citY ? '#F7FAF8' : '#FFF1E0', citY ? 'var(--muted)' : 'var(--amber)']);
    D.$('#tbar').innerHTML = bars.map(function (b) { return '<div title="' + b[0] + '" style="width:' + pc(b[1]) + ';background:' + b[2] + ';color:' + b[3] + '">' + b[0] + '</div>'; }).join('');
    D.$('#rules').innerHTML = '<b>Rules:</b> ' + esc(c.pr) + '. Citizenship: ' + esc(c.cit) + '.';
    D.$('#conf').textContent = 'Earliest-case estimates from our country data (' + c.conf + '); processing time comes on top. Rules change: check ' + c.src + '.';
  }

  function renderRank() {
    var rows = D.countries().filter(function (c) { return !onlyDual || D.keepPassport(c) === 'Yes'; })
      .slice().sort(function (a, b) { return (a.citY || 99) - (b.citY || 99); });
    D.$('#rank').innerHTML = rows.map(function (c) {
      var k = D.keepPassport(c);
      return '<tr><td><a href="countries.html?c=' + c.id + '" style="font-weight:600">' + esc(c.name) + '</a></td><td>' + (c.psm ? c.psm + ' months' : 'None') + '</td><td>' + (c.prY ? 'Year ' + c.prY : 'Not realistic') + '</td><td>' + (c.citY ? 'Year ' + c.citY : 'Not realistic') + '</td><td style="font-weight:600;color:' + (k === 'No' ? 'var(--amber)' : 'var(--green)') + '">' + k + '</td></tr>';
    }).join('');
  }

  D.$('#country').innerHTML = D.countryOptions(sel);
  D.$('#country').addEventListener('change', function (e) { sel = e.target.value; D.store.set('country', sel); renderCalc(); });
  D.$('#years').addEventListener('change', renderCalc);
  D.$('#only-dual').addEventListener('change', function (e) { onlyDual = e.target.checked; renderRank(); });
  renderCalc(); renderRank();
})();
