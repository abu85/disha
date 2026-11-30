/* Home page: step cards, featured countries with a region filter, saved-plan summary. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;

  // Countries shown on the home page. Change the list to feature others.
  var FEATURED = ['sweden', 'germany', 'uk', 'canada', 'usa', 'australia', 'japan', 'malaysia'];
  var region = 'All';

  function stepCards() {
    D.$('#step-cards').innerHTML = D.STEPS.map(function (s, i) {
      var last = i === 6;
      return '<a class="card stack" style="--gap:8px;text-decoration:none;color:inherit;min-height:120px;' + (last ? 'background:var(--green-soft);border-color:var(--green)' : '') + '" href="' + s[0] + '">' +
        '<span class="big" style="font-size:22px">' + (i + 1) + '</span><b data-i18n="' + s[1] + '">' + esc(s[2]) + '</b><span class="small muted">' + esc(s[3]) + '</span></a>';
    }).join('');
  }

  function regions() {
    D.$('#region-filter').innerHTML = ['All', 'Europe', 'Americas', 'Asia', 'Oceania'].map(function (r) {
      return '<button type="button" class="opt pill-btn" data-region="' + r + '" aria-pressed="' + (r === region) + '">' + r + '</button>';
    }).join('');
  }

  function cards() {
    var list = FEATURED.map(D.country).filter(function (c) { return region === 'All' || c.region === region; });
    D.$('#country-cards').innerHTML = list.map(function (c) {
      var keep = D.keepPassport(c);
      var link = c.id === 'sweden' ? 'countries/sweden.html' : 'countries.html?c=' + c.id;
      return '<article class="card stack" style="--gap:12px">' +
        '<div class="row" style="justify-content:space-between;--align:baseline"><h3 style="font-size:22px">' + esc(c.name) + '</h3><span class="tiny muted">' + esc(c.region) + '</span></div>' +
        '<dl class="stack small" style="--gap:8px;margin:0">' +
        row('Work while studying', c.hrs ? c.hrs + ' h/week' : 'Limited') +
        row('Stay after graduating', c.psm ? c.psm + ' months' : 'None') +
        row('Earliest passport', c.citY ? 'Year ' + c.citY : 'Not realistic') + '</dl>' +
        '<span class="tag' + (keep === 'No' ? ' warn' : '') + '" style="align-self:flex-start">Keep BD passport: ' + keep + '</span>' +
        '<a href="' + link + '" style="margin-top:auto;font-weight:600">Open the ' + esc(c.name) + ' guide</a></article>';
    }).join('');
  }
  function row(label, value) {
    return '<div class="row" style="justify-content:space-between;--gap:12px"><dt class="muted">' + label + '</dt><dd style="margin:0;font-weight:600;text-align:right">' + esc(value) + '</dd></div>';
  }

  function plan() {
    var s1 = D.store.get('step1', null), risk = D.store.get('visaRisk', null), shortlist = D.store.get('shortlist', null);
    var items = [
      ['Step 1 result', s1 && s1.title ? s1.title : 'Not started'],
      ['Shortlist', shortlist && shortlist.length ? shortlist.join(', ') : 'Not yet'],
      ['Total cost', s1 && s1.total ? s1.total : 'Not worked out'],
      ['Visa risk', risk || 'Not checked']
    ];
    D.$('#plan-summary').innerHTML = items.map(function (it) {
      return '<div class="row" style="justify-content:space-between;--gap:12px;border-bottom:1px solid var(--line-soft);padding-bottom:10px"><span class="muted">' + it[0] + '</span><b style="text-align:right">' + esc(it[1]) + '</b></div>';
    }).join('');
  }

  D.on(document, 'click', '[data-region]', function (b) { region = b.getAttribute('data-region'); regions(); cards(); });
  stepCards(); regions(); cards(); plan();
})();
