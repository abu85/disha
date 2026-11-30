/* Step 2: field explorer and country matcher. Scoring rules are in score() below. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc, FIELDS = window.DISHA_FIELDS;

  var QUESTIONS = [
    ['lang', 'Language of teaching you accept', [['en', 'English only'], ['local', 'Willing to learn the local language']]],
    ['climate', 'Climate', [['any', 'No preference'], ['warm', 'Warm only']]],
    ['dist', 'Distance from home', [['asia', 'Close (Asia)'], ['me', 'Middle East'], ['any', 'Anywhere']]],
    ['budget', 'Family budget for the whole degree', [['schol', 'Scholarship only'], ['low', 'Under Tk 20 lakh'], ['mid', 'Tk 20–50 lakh'], ['high', 'Over Tk 50 lakh']]],
    ['goal', 'Your main goal', [['return', 'Degree, then return'], ['work', 'Work abroad a few years'], ['settle', 'Settle with PR and passport'], ['research', 'Research / PhD']]],
    ['muslim', 'Muslim-majority country preferred', [['yes', 'Yes'], ['no', 'No preference']]],
    ['job', 'Part-time work needed to survive', [['yes', 'Yes'], ['some', 'Some'], ['no', 'No']]],
    ['pass', 'Keeping your Bangladeshi passport matters', [['yes', 'Yes'], ['no', 'Not important']]]
  ];
  var WEIGHTS = [['fit', 'Fit', 'Language, climate, distance, work rights'], ['cost', 'Cost', 'Tuition and living costs against your budget'], ['future', 'Future', 'Jobs, post-study visa, PR, passport']];

  var s = D.store.get('step2', null) || { field: 'cse', a: { lang: 'en', climate: 'any', dist: 'any', budget: 'mid', goal: 'work', muslim: 'no', job: 'some', pass: 'yes' }, w: { fit: 3, cost: 3, future: 3 } };

  function clip(x) { return Math.max(0, Math.min(1, x)); }

  /* Returns fit/cost/future between 0 and 1, plus short reasons. */
  function score(c, A) {
    var why = [], fit = 1, cost, future;
    if (A.lang === 'en' && c.en < 2) { fit -= 0.3; why.push('fewer English programmes'); }
    if (A.climate === 'warm' && c.cold) { fit -= 0.3; why.push('cold winters'); }
    if (A.dist === 'asia') fit -= c.dist === 'asia' ? 0 : c.dist === 'me' ? 0.15 : 0.35;
    if (A.dist === 'me') fit -= c.dist === 'me' ? 0 : 0.3;
    if (A.muslim === 'yes' && !c.muslim) fit -= 0.25;
    if (A.job === 'yes') fit -= c.hrs >= 20 ? 0 : c.hrs > 0 ? 0.2 : 0.45;
    if (A.job === 'some') fit -= c.hrs > 0 ? 0 : 0.2;
    if (c.hrs >= 20) why.push(c.hrs + ' h/week work allowed');
    if (A.pass === 'yes' && c.renounce) { fit -= 0.35; why.push('you would give up your Bangladeshi passport'); }

    var allow = { schol: 1, low: 1, mid: 3, high: 5 }[A.budget], level = c.tb + (c.lb - 1);
    if (A.budget === 'schol') { cost = c.scholStrong ? 1 : 0.3; if (c.scholStrong) why.push('strong scholarships'); }
    else { cost = clip(1 - Math.max(0, level - allow) / 3); if (c.tb === 0) why.push('free or very low tuition'); }

    if (A.goal === 'settle') { future = c.citY ? clip((15 - c.citY) / 11) : 0; why.push(c.citY ? 'passport possible around year ' + c.citY : 'no realistic route to citizenship'); }
    else if (A.goal === 'work') { future = clip(c.psm / 36); if (c.psm) why.push(c.psm + ' months to look for work after graduating'); }
    else if (A.goal === 'research') future = c.scholStrong ? 0.9 : 0.5;
    else future = c.scholStrong ? 0.8 : 0.6;
    return { fit: clip(fit), cost: cost, future: future, why: why.slice(0, 3).join(' · ') || 'Balanced on your answers' };
  }

  function renderField() {
    var f = FIELDS.find(function (x) { return x.id === s.field; }) || FIELDS[0];
    D.$('#field-card').innerHTML = '<div class="row" style="--gap:8px;--align:center"><b style="font-size:18px">' + esc(f.name) + '</b><span class="tag' + (f.licence ? ' warn' : '') + '">' + (f.licence ? 'Licence or registration needed' : 'No licence needed') + '</span></div>' +
      '<span><b>Typical jobs:</b> ' + esc(f.jobs) + '</span><span class="muted">' + esc(f.note) + '</span>';
  }
  function renderQuestions() {
    D.$('#questions').innerHTML = QUESTIONS.map(function (q) {
      return '<div class="q"><span id="q-' + q[0] + '" style="font-weight:500">' + esc(q[1]) + '</span><div class="opts" role="group" aria-labelledby="q-' + q[0] + '">' +
        q[2].map(function (o) { return '<button type="button" class="opt" data-k="' + q[0] + '" data-v="' + o[0] + '" aria-pressed="' + (s.a[q[0]] === o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>';
    }).join('');
  }
  function renderWeights() {
    D.$('#weights').innerHTML = WEIGHTS.map(function (w) {
      return '<label class="field" style="font-size:15px"><span>' + w[1] + ': <span id="wv-' + w[0] + '">' + s.w[w[0]] + '</span> of 5</span>' +
        '<input type="range" min="0" max="5" value="' + s.w[w[0]] + '" data-w="' + w[0] + '" style="accent-color:var(--green);min-height:32px;border:0;padding:0"><span class="hint">' + w[2] + '</span></label>';
    }).join('');
  }
  function renderMatches() {
    var W = s.w.fit + s.w.cost + s.w.future || 1;
    var ranked = D.countries().map(function (c) {
      var r = score(c, s.a);
      r.name = c.name; r.id = c.id;
      r.score = Math.round(100 * (r.fit * s.w.fit + r.cost * s.w.cost + r.future * s.w.future) / W);
      return r;
    }).sort(function (x, y) { return y.score - x.score; }).slice(0, 5);
    D.$('#matches').innerHTML = ranked.map(function (t, i) {
      return '<li class="card row" style="--gap:16px;--align:center;' + (i === 0 ? 'background:var(--green-soft);border-color:var(--green)' : '') + '">' +
        '<span class="big" style="flex:0 0 44px">' + (i + 1) + '</span>' +
        '<div class="stack" style="--gap:4px;flex:1 1 260px;min-width:0"><a href="countries.html?c=' + t.id + '" style="font-size:19px;font-weight:700;color:var(--ink)">' + esc(t.name) + '</a><span class="small muted">' + esc(t.why) + '</span></div>' +
        '<div class="opts"><span class="tag">Fit ' + Math.round(t.fit * 100) + '</span><span class="tag">Cost ' + Math.round(t.cost * 100) + '</span><span class="tag">Future ' + Math.round(t.future * 100) + '</span></div>' +
        '<span class="big" style="color:var(--ink);font-size:24px">' + t.score + '</span></li>';
    }).join('');
    D.store.set('shortlist', ranked.slice(0, 3).map(function (t) { return t.name; }));
    D.store.set('country', ranked[0].id);
    D.store.set('step2', s);
  }

  D.$('#field').innerHTML = FIELDS.map(function (f) { return '<option value="' + f.id + '"' + (f.id === s.field ? ' selected' : '') + '>' + esc(f.name) + '</option>'; }).join('');
  D.$('#field').addEventListener('change', function (e) { s.field = e.target.value; renderField(); D.store.set('step2', s); });
  D.on(document, 'click', '[data-k]', function (b) {
    var k = b.getAttribute('data-k'); s.a[k] = b.getAttribute('data-v');
    D.$all('[data-k="' + k + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    renderMatches();
  });
  D.on(document, 'input', '[data-w]', function (el) { var k = el.getAttribute('data-w'); s.w[k] = Number(el.value); D.$('#wv-' + k).textContent = el.value; renderMatches(); });

  renderField(); renderQuestions(); renderWeights(); renderMatches();
})();
