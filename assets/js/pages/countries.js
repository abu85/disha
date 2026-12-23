/* Countries hub: filter, search, one guide per country (countries.html?c=id) and a compare table. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc, t = D.t, tr = D.tr;
  var REGIONS = ['All', 'Europe', 'Americas', 'Asia', 'Middle East', 'Oceania'];
  var s = { region: 'All', onlyDual: false, q: '', sel: D.preferredCountry('sweden'), cmp: D.store.get('compare', []) || [] };

  function sure(conf) { return /verified/i.test(conf) && !/approximate|pending/i.test(conf); }
  function yrs(v) { return v ? t('c.year', 'Year {y}').replace('{y}', D.digits(v)) : t('c.notRealistic', 'Not realistic'); }
  function region(r) { return t('region.' + r, r); }
  function keepText(c) { var k = D.keepPassport(c); return t('c.keep' + k, k); }

  function renderRegions() {
    D.$('#regions').innerHTML = REGIONS.map(function (r) { return '<button type="button" class="opt pill-btn" data-region="' + r + '" aria-pressed="' + (r === s.region) + '">' + region(r) + '</button>'; }).join('');
  }
  function renderList() {
    var q = s.q.toLowerCase();
    var list = D.countries().filter(function (c) {
      return (s.region === 'All' || c.region === s.region) && (!s.onlyDual || D.keepPassport(c) === 'Yes') && (!q || (c.name + ' ' + ((window.DISHA_COUNTRIES_BN || {})[c.name] || '')).toLowerCase().indexOf(q) >= 0);
    });
    D.$('#list').innerHTML = list.length ? list.map(function (c) {
      return '<button type="button" class="country-btn" data-c="' + c.id + '" aria-pressed="' + (c.id === s.sel) + '"><b>' + esc(tr(c.name)) + '</b><span>' + esc(region(c.region)) + '</span></button>';
    }).join('') : '<p class="muted">' + t('c.noMatch', 'No country matches.') + '</p>';
  }
  function dateLine(c) {
    var f = D.freshness(c);
    return (f.verified ? t('c.checked', 'Last checked {d}') : t('c.added', 'Added {d}, not yet verified')).replace('{d}', f.date);
  }
  function renderDetail() {
    var c = D.country(s.sel), keep = D.keepPassport(c), inCmp = s.cmp.indexOf(c.id) >= 0;
    var facts = [[t('c.tuition', 'Tuition per year'), c.tuition], [t('c.funds', 'Money to show'), c.funds], [t('c.work', 'Work while studying'), c.work], [t('c.post', 'After graduating'), c.post], [t('c.pr', 'Permanent residence'), c.pr], [t('c.cit', 'Citizenship'), c.cit], [t('c.dual', 'Dual citizenship (country)'), c.dual], [t('c.visa', 'Visa signal for Bangladesh'), c.visa]];
    document.title = t('c.title', '{c} guide · Disha').replace('{c}', tr(c.name));
    D.$('#detail').innerHTML =
      '<div class="row" style="justify-content:space-between;--align:baseline"><h2 style="font-size:34px">' + esc(tr(c.name)) + '</h2><span class="tag' + (sure(c.conf) ? '' : ' warn') + '">' + esc(tr(c.conf)) + '</span></div>' +
      '<p class="small muted" id="checked">' + esc(dateLine(c)) + '</p>' +
      (D.freshness(c).stale ? '<div class="notice stale"><strong>' + t('c.stale1', 'This may be out of date.') + '</strong> ' + t('c.stale2', 'We last checked it more than 6 months ago. Use the official source below before you decide anything.') + '</div>' : '') +
      '<div class="notice warn"><strong>' + t('c.changes', 'Recent changes:') + '</strong> ' + esc(tr(c.changes)) + '</div>' +
      '<div class="grid" style="--min:220px;--gap:12px">' + facts.map(function (f) { return '<div class="fact"><div class="label">' + f[0] + '</div><div class="value">' + esc(tr(f[1])) + '</div></div>'; }).join('') + '</div>' +
      '<div class="grid" style="--min:200px;--gap:12px">' +
      '<div class="card"><span class="tiny muted">' + t('c.earlyPr', 'Earliest PR, master\'s path') + '</span><div class="big">' + yrs(c.prY) + '</div></div>' +
      '<div class="card"><span class="tiny muted">' + t('c.earlyCit', 'Earliest passport, master\'s path') + '</span><div class="big">' + yrs(c.citY) + '</div></div>' +
      '<div class="card"><span class="tiny muted">' + t('c.keep', 'Keep Bangladeshi passport') + '</span><div class="big" style="' + (keep === 'No' ? 'color:var(--amber)' : '') + '">' + keepText(c) + '</div></div></div>' +
      '<p class="tiny muted">' + t('c.yearsNote', 'Years count from the day you arrive, earliest case, before processing time. Estimates; check the official rules.') + '</p>' +
      '<div class="row" style="--gap:24px"><div class="side stack" style="--gap:8px;flex:1 1 260px"><h3>' + t('c.schol', 'Scholarships') + '</h3><p>' + esc(tr(c.schol)) + '</p></div>' +
      '<div class="side stack" style="--gap:8px;flex:1 1 260px"><h3>' + t('c.arrive', 'First steps after you land') + '</h3><ul style="margin:0;padding-left:20px;line-height:1.6">' + c.arrive.map(function (a) { return '<li>' + esc(tr(a)) + '</li>'; }).join('') + '</ul></div></div>' +
      '<div class="row" style="--gap:16px;--align:center"><a href="' + esc(c.src) + '" style="font-weight:600" rel="noopener">' + t('c.src', 'Official source') + '</a>' +
      '<a href="' + esc(c.verify) + '" style="font-weight:600" rel="noopener">' + t('c.verify', 'Check a university is real') + '</a>' +
      (c.id === 'sweden' ? '<a href="countries/sweden.html" style="font-weight:600">' + t('c.sweden', 'Read the full Sweden guide') + '</a>' : '') +
      '<a href="career.html?c=' + c.id + '" style="font-weight:600">' + t('c.timeline', 'PR timeline') + '</a>' +
      '<button type="button" class="opt" style="margin-left:auto" data-cmp="' + c.id + '" aria-pressed="' + inCmp + '">' + (inCmp ? t('c.cmpRemove', 'Remove from compare') : t('c.cmpAdd', 'Add to compare')) + '</button></div>' + reportBox(c);
  }
  function reportBox(c) {
    var r = D.reportLinks(c);
    var link = function (href, text) { return '<a href="' + esc(href) + '" target="_blank" rel="noopener" style="font-weight:600">' + text + '</a>'; };
    return '<div class="notice report" id="report"><strong>' + t('c.report1', 'See something wrong or out of date?') + '</strong> ' +
      '<a href="' + esc(r.form || r.email) + '" style="font-weight:600">' + t('c.report', 'Report a mistake') + '</a> ' +
      t(r.form ? 'c.report3' : 'c.report2', r.form ? 'An official link helps us fix it faster.' : 'by email. An official link helps us fix it faster.') + ' ' + link(r.github, t('c.reportGithub', 'Or report on GitHub')) + '</div>';
  }
  function renderCompare() {
    var cm = s.cmp.map(function (id) { return D.countries().find(function (x) { return x.id === id; }); }).filter(Boolean);
    D.$('#cmp-empty').hidden = cm.length > 0;
    D.$('#cmp-wrap').hidden = cm.length === 0;
    if (!cm.length) return;
    var rows = [[t('c.tuition', 'Tuition per year'), 'tuition'], [t('c.funds', 'Money to show'), 'funds'], [t('c.work', 'Work while studying'), 'work'], [t('c.post', 'After graduating'), 'post'], [t('c.pr', 'Permanent residence'), 'pr'], [t('c.cit', 'Citizenship'), 'cit'], [t('c.keep', 'Keep Bangladeshi passport'), null], [t('c.schol', 'Scholarships'), 'schol'], [t('c.checkedRow', 'Last checked'), 'checked']];
    D.$('#cmp').innerHTML = '<thead><tr><th style="width:22%">' + t('c.fact', 'Fact') + '</th>' + cm.map(function (c) { return '<th>' + esc(tr(c.name)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th>' + cm.map(function (c) { return '<td>' + esc(r[1] === 'checked' ? dateLine(c) : r[1] ? tr(c[r[1]]) : keepText(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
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
  function renderAll() {
    D.$('#q').placeholder = t('c.placeholder', 'Country');
    renderRegions(); renderList(); renderDetail(); renderCompare();
  }
  document.addEventListener('disha:lang', renderAll);
  renderAll();
})();
