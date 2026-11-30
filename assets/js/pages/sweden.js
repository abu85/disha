/* Sweden guide: roadmap path switcher and a saved arrival checklist. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;
  var PATHS = {
    study: [['Years 0 to 2', 'Study for your master’s. These years do not count toward citizenship.'], ['Years 2 to 3', 'Job-seeking permit while you look for work.'], ['Years 3 to 7', 'Work permit, then permanent residence after 4 years on work permits.'], ['Years 11 to 13+', 'Earliest citizenship.']],
    phd: [['Year 0', 'Doctoral studies permit; a paid position.'], ['Year 3', 'Eligible for permanent residence.'], ['Years 4 to 5', 'Job search and moving into work.'], ['Years 8 to 10+', 'Earliest citizenship.']],
    work: [['Year 0', 'Work permit from a Swedish employer.'], ['Year 4', 'Permanent residence.'], ['Years 8 to 10+', 'Earliest citizenship.']]
  };
  var ITEMS = ['Join the housing queue early', 'Get your personal identity number', 'Open a bank account and BankID', 'Report your address within 30 days', 'Sort health insurance if needed', 'Join the student union', 'Find part-time work within 15 hours'];
  var done = D.store.get('sweden.checklist', {}) || {};

  function roadmap(p) {
    D.$('#roadmap-steps').innerHTML = PATHS[p].map(function (s) { return '<li><span class="when">' + s[0] + '</span><span class="what">' + esc(s[1]) + '</span></li>'; }).join('');
    D.$all('[data-path]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-path') === p)); });
  }
  function checklist() {
    D.$('#sweden-checklist').innerHTML = ITEMS.map(function (label, i) {
      return '<label class="check" style="border-bottom:1px solid var(--line-soft)"><input type="checkbox" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '><span>' + esc(label) + '</span></label>';
    }).join('');
    var n = ITEMS.filter(function (_, i) { return done[i]; }).length;
    D.$('#sweden-progress').textContent = n + ' of ' + ITEMS.length + ' done';
  }

  D.on(document, 'click', '[data-path]', function (b) { roadmap(b.getAttribute('data-path')); });
  D.on(document, 'change', '[data-i]', function (el) { done[el.getAttribute('data-i')] = el.checked; D.store.set('sweden.checklist', done); checklist(); });
  roadmap('study'); checklist();
})();
