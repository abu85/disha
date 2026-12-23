/* Countries hub: filter, search, one guide per country (countries.html?c=id) and a compare table. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;
  var REGIONS = ['All', 'Europe', 'Americas', 'Asia', 'Middle East', 'Oceania'];
  var s = { region: 'All', onlyDual: false, q: '', sel: D.preferredCountry('sweden'), cmp: D.store.get('compare', []) || [] };

  function sure(t) { return /verified/i.test(t) && !/approximate|pending/i.test(t); }
  function yrs(v) { return v ? 'Year ' + v : 'Not realistic'; }

  function renderRegions() {
    D.$('#regions').innerHTML = REGIONS.map(function (r) { return '<button type="button" class="opt pill-btn" data-region="' + r + '" aria-pressed="' + (r === s.region) + '">' + r + '</button>'; }).join('');
  }
  function renderList() {
    var q = s.q.toLowerCase();
    var list = D.countries().filter(function (c) {
      return (s.region === 'All' || c.region === s.region) && (!s.onlyDual || D.keepPassport(c) === 'Yes') && (!q || c.name.toLowerCase().indexOf(q) >= 0);
    });
    D.$('#list').innerHTML = list.length ? list.map(function (c) {
      return '<button type="button" class="country-btn" data-c="' + c.id + '" aria-pressed="' + (c.id === s.sel) + '"><b>' + esc(c.name) + '</b><span>' + esc(c.region) + '</span></button>';
    }).join('') : '<p class="muted">No country matches.</p>';
  }
  function dateLine(c) {
    var f = D.freshness(c);
    return f.verified ? 'Last checked ' + f.date : 'Added ' + f.date + ', not yet verified';
  }
  function renderDetail() {
    var c = D.country(s.sel), keep = D.keepPassport(c), inCmp = s.cmp.indexOf(c.id) >= 0;
    var facts = [['Tuition per year', c.tuition], ['Money to show', c.funds], ['Work while studying', c.work], ['After graduating', c.post], ['Permanent residence', c.pr], ['Citizenship', c.cit], ['Dual citizenship (country)', c.dual], ['Visa signal for Bangladesh', c.visa]];
    document.title = c.name + ' guide · Disha';
    D.$('#detail').innerHTML =
      '<div class="row" style="justify-content:space-between;--align:baseline"><h2 style="font-size:34px">' + esc(c.name) + '</h2><span class="tag' + (sure(c.conf) ? '' : ' warn') + '">' + esc(c.conf) + '</span></div>' +
      '<p class="small muted" id="checked">' + esc(dateLine(c)) + '</p>' +
      (D.freshness(c).stale ? '<div class="notice stale"><strong>This may be out of date.</strong> We last checked it more than 6 months ago. Use the official source below before you decide anything.</div>' : '') +
      '<div class="notice warn"><strong>Recent changes:</strong> ' + esc(c.changes) + '</div>' +
      '<div class="grid" style="--min:220px;--gap:12px">' + facts.map(function (f) { return '<div class="fact"><div class="label">' + f[0] + '</div><div class="value">' + esc(f[1]) + '</div></div>'; }).join('') + '</div>' +
      '<div class="grid" style="--min:200px;--gap:12px">' +
      '<div class="card"><span class="tiny muted">Earliest PR, master\'s path</span><div class="big">' + yrs(c.prY) + '</div></div>' +
      '<div class="card"><span class="tiny muted">Earliest passport, master\'s path</span><div class="big">' + yrs(c.citY) + '</div></div>' +
      '<div class="card"><span class="tiny muted">Keep Bangladeshi passport</span><div class="big" style="' + (keep === 'No' ? 'color:var(--amber)' : '') + '">' + keep + '</div></div></div>' +
      '<p class="tiny muted">Years count from the day you arrive, earliest case, before processing time. Estimates; check the official rules.</p>' +
      '<div class="row" style="--gap:24px"><div class="side stack" style="--gap:8px;flex:1 1 260px"><h3>Scholarships</h3><p>' + esc(c.schol) + '</p></div>' +
      '<div class="side stack" style="--gap:8px;flex:1 1 260px"><h3>First steps after you land</h3><ul style="margin:0;padding-left:20px;line-height:1.6">' + c.arrive.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="row" style="--gap:16px;--align:center"><a href="' + esc(c.src) + '" style="font-weight:600" rel="noopener">Official source</a>' +
      '<a href="' + esc(c.verify) + '" style="font-weight:600" rel="noopener">Check a university is real</a>' +
      (c.id === 'sweden' ? '<a href="countries/sweden.html" style="font-weight:600">Read the full Sweden guide</a>' : '') +
      '<a href="career.html?c=' + c.id + '" style="font-weight:600">PR timeline</a>' +
      '<button type="button" class="opt" style="margin-left:auto" data-cmp="' + c.id + '" aria-pressed="' + inCmp + '">' + (inCmp ? 'Remove from compare' : 'Add to compare') + '</button></div>' + reportBox(c);
  }
  function reportBox(c) {
    var r = D.reportLinks(c);
    var link = function (href, text) { return '<a href="' + esc(href) + '" target="_blank" rel="noopener" style="font-weight:600">' + text + '</a>'; };
    return '<div class="notice report" id="report"><strong>See something wrong or out of date?</strong> ' +
      (r.form ? link(r.form, 'Report a mistake') + ' (no account needed), or ' + link(r.github, 'report it on GitHub') + '.'
        : link(r.github, 'Report a mistake') + ' on GitHub (free account needed). An official link helps us fix it faster.') + '</div>';
  }
  function renderCompare() {
    var cm = s.cmp.map(function (id) { return D.countries().find(function (x) { return x.id === id; }); }).filter(Boolean);
    D.$('#cmp-empty').hidden = cm.length > 0;
    D.$('#cmp-wrap').hidden = cm.length === 0;
    if (!cm.length) return;
    var rows = [['Tuition', 'tuition'], ['Money to show', 'funds'], ['Work while studying', 'work'], ['After graduating', 'post'], ['PR', 'pr'], ['Citizenship', 'cit'], ['Keep BD passport', null], ['Scholarships', 'schol'], ['Last checked', 'checked']];
    D.$('#cmp').innerHTML = '<thead><tr><th style="width:22%">Fact</th>' + cm.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + cm.map(function (c) { return '<td>' + esc(r[1] === 'checked' ? dateLine(c) : r[1] ? c[r[1]] : D.keepPassport(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }
  function select(id) {
    s.sel = id; D.store.set('country', id);
    history.replaceState(null, '', '?c=' + id);
    renderList(); renderDetail();
  }

  D.on(document, 'click', '[data-region]', function (b) { s.region = b.getAttribute('data-region'); renderRegions(); renderList(); });
  D.on(document, 'click', '[data-c]', function (b) { select(b.getAttribute('data-c')); });
  D.on(document, 'click', '[data-cmp]', function (b) {
    var id = b.getAttribute('data-cmp'), i = s.cmp.indexOf(id);
    if (i >= 0) s.cmp.splice(i, 1); else { s.cmp.push(id); if (s.cmp.length > 3) s.cmp.shift(); }
    D.store.set('compare', s.cmp); renderDetail(); renderCompare();
  });
  D.$('#only-dual').addEventListener('change', function (e) { s.onlyDual = e.target.checked; renderList(); });
  D.$('#q').addEventListener('input', function (e) { s.q = e.target.value; renderList(); });
  renderRegions(); renderList(); renderDetail(); renderCompare();
})();
