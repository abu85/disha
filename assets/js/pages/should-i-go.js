/* Step 1: eight statements, a cost calculator in taka and a result with reasons. Answers are saved locally. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc, num = D.num, tk = D.tk;
  var CALC = window.DISHA_CALC, RATES = D.data.rates;

  var STATEMENTS = [
    'I want a degree that is recognised worldwide.',
    'There is no good programme for my field in Bangladesh.',
    'I want to work abroad after my degree.',
    'I want to settle abroad permanently.',
    'My family expects me to go, or my friends are going.',
    'I mainly want to escape unemployment at home.',
    'I can live alone, cook, and handle a new culture and climate.',
    'I would accept a hard start: part-time jobs, shared rooms, no family nearby.'
  ];
  var CHOICES = ['Agree', 'Not sure', 'Disagree'];

  var saved = D.store.get('step1', {}) || {};
  var state = {
    answers: saved.answers || {},
    paidAgent: !!saved.paidAgent,
    form: saved.form || null
  };
  var form = D.$('#calc');

  /* ---------- statements ---------- */
  function renderStatements() {
    D.$('#statements').innerHTML = STATEMENTS.map(function (text, i) {
      return '<div class="q"><span id="st-' + i + '">' + esc(text) + '</span><div class="opts" role="group" aria-labelledby="st-' + i + '">' +
        CHOICES.map(function (c) {
          return '<button type="button" class="opt" style="min-width:88px" data-q="' + i + '" data-v="' + c + '" aria-pressed="' + (state.answers[i] === c) + '">' + c + '</button>';
        }).join('') + '</div></div>';
    }).join('');
  }

  /* ---------- calculator ---------- */
  function calcCountries() {
    D.$('#calc-country').innerHTML = D.countryOptions();
    // A country without calculator numbers yet (data/calculator.js) is left out
    D.$all('#calc-country option').forEach(function (o) { if (!CALC[o.value]) o.remove(); });
  }
  function loadCountryDefaults(id) {
    var c = CALC[id];
    form.tuition.value = c.tuition;
    form.living.value = c.living;
  }
  /* Part-time income and savings are typed in the old currency: convert them when the country changes */
  var lastCur = null;
  function convertTyped(cur) {
    if (lastCur && lastCur !== cur) ['partTime', 'savings'].forEach(function (k) {
      if (num(form[k].value)) form[k].value = Math.round(num(form[k].value) * RATES[lastCur] / RATES[cur]);
    });
    lastCur = cur;
  }
  function rateNote(cur) { return (RATES.market || []).indexOf(cur) >= 0 ? RATES.marketNote : RATES.note; }
  function values() {
    var v = {};
    Array.prototype.forEach.call(form.elements, function (el) { if (el.name) v[el.name] = el.value; });
    return v;
  }

  function compute() {
    var v = values(), id = v.country, c = CALC[id], rate = RATES[c.cur];
    var years = Math.max(1, num(v.years) || 1);
    var tuitionTk = num(v.tuition) * years * rate;
    var livingTk = num(v.living) * 12 * years * rate;
    var partTk = num(v.partTime) * 12 * years * rate;
    var interestTk = num(v.borrowed) * num(v.interest) / 100 * years;
    var oneTk = num(v.oneTime);
    var total = tuitionTk + livingTk + oneTk + interestTk - partTk;
    var budget = num(v.budget);
    var lost = num(v.homeIncome) * 12 * years;
    var save = num(v.savings) * 12 * rate;
    return { id: id, c: c, name: D.country(id).name, rate: rate, total: total, budget: budget, payback: save > 0 ? (total + lost) / save : 0,
      lines: [['Tuition', tuitionTk], ['Living costs', livingTk], ['One-time costs', oneTk], ['Loan interest', interestTk], ['Part-time income', -partTk]] };
  }

  /* ---------- result rules (edit here to change the advice) ---------- */
  function decide(r) {
    var a = state.answers;
    var agree = function (i) { return a[i] === 'Agree'; }, disagree = function (i) { return a[i] === 'Disagree'; };
    var motivated = [0, 1, 2, 3].some(agree), pressure = agree(4) || agree(5), unready = disagree(6) || disagree(7);
    var answered = Object.keys(a).length;
    if (state.paidAgent) return out(true, 'Stop and check', 'Possible scam: check before you pay more', ['An agent cannot guarantee a visa or a job.', 'Check your offer letter directly with the university.'], 'Run the red-flag checker', 'scams.html');
    if (answered < 8) return out(false, 'Almost there', 'Answer all 8 statements to see your result', [answered + ' of 8 answered.'], 'Back to the statements', '#why');
    if (pressure && !motivated) return out(true, 'Rethink', 'Your reasons sound like pressure, not a plan', ['You agreed with family pressure or escaping unemployment, but with none of the study or career reasons.', 'Compare strong programmes and jobs at home first.'], 'Read stories from students', 'index.html#stories');
    if (r.budget > 0 && r.budget < r.total * 0.6) return out(true, 'Go, with conditions', 'Go only with a full scholarship', ['Your budget covers less than 60% of the cost in ' + r.name + '.', 'Look at scholarship-led and tuition-free countries.'], 'Find scholarships', 'cost-visa.html#fund');
    if (r.budget > 0 && r.budget < r.total) return out(true, 'Go, with conditions', 'Go, but to a cheaper country', ['You are ' + tk(r.total - r.budget) + ' short for ' + r.name + '.'].concat(r.id === 'germany' ? [] : ['Germany has free tuition at most public universities.']), 'Compare cheaper countries', 'where.html');
    if (unready) return out(false, 'Not yet', 'Go later: prepare for 6 to 12 months first', ['You were unsure about living alone or a hard start.', 'Use the time for IELTS, savings and work experience.'], 'Get my preparation plan', 'apply.html');
    if (agree(3)) {
      var ct = D.country(r.id), why = '';
      if (!ct.prY && r.id !== 'usa') why = r.name + ' rarely gives permanent residence to people who come as students.';
      else if (ct.prY >= 10 && ct.renounce) why = r.name + ' needs about 10 years for PR and you must give up your Bangladeshi passport to naturalise.';
      if (why) return out(false, 'Go, but choose carefully', 'Choose a country with a clearer path to settle', ['You want to settle, but ' + why], 'Compare PR routes', 'career.html');
    }
    var reasons = ['Your reasons are about study and career.'];
    reasons.push(r.budget > 0 ? 'Your budget covers the estimate for ' + r.name + '.' : 'Add your family budget above to check it covers the cost.');
    if (r.c.funded) reasons.push('The estimate for ' + r.name + ' only works if you win the full scholarship.');
    return out(false, 'Your result', 'Go: start choosing where and what', reasons, 'Go to step 2: Where and what?', 'where.html');
  }
  function out(warn, kicker, title, reasons, nextLabel, nextHref) {
    return { warn: warn, kicker: kicker, title: title, reasons: reasons, nextLabel: nextLabel, nextHref: nextHref };
  }

  /* ---------- render ---------- */
  function update() {
    var r = compute();
    D.$all('.cur').forEach(function (el) { el.textContent = r.c.cur; });
    D.$('#rate-note').textContent = '1 ' + r.c.cur + ' = Tk ' + r.rate + ' (' + rateNote(r.c.cur) + ')';
    D.$('#tuition-note').textContent = r.c.tuitionNote;
    D.$('#living-note').textContent = r.c.livingNote;
    D.$('#sum-funded').hidden = !r.c.funded;
    D.$('#sum-country').textContent = r.name;
    D.$('#sum-total').textContent = tk(r.total);
    D.$('#sum-lines').innerHTML = r.lines.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + tk(l[1]) + '</dd></div>'; }).join('');
    var gap = D.$('#sum-gap');
    gap.textContent = r.budget > 0 ? (r.budget >= r.total ? 'Covered' : tk(r.budget - r.total)) : 'Add your budget';
    gap.style.color = r.budget > 0 && r.budget < r.total ? '#F6C27A' : '#9FE0BF';
    D.$('#sum-payback').textContent = r.payback ? r.payback.toFixed(1) + ' years' : 'Add your savings';

    var o = decide(r), box = D.$('#result');
    box.className = 'result stack' + (o.warn ? ' warn' : '');
    box.innerHTML = '<span class="kicker">' + esc(o.kicker) + '</span><h3 style="font-size:32px">' + esc(o.title) + '</h3>' +
      '<ul style="margin:0;padding-left:20px;line-height:1.7">' + o.reasons.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="row" style="--gap:12px"><a class="btn' + (o.warn ? ' warn' : '') + '" href="' + o.nextHref + '">' + esc(o.nextLabel) + '</a>' +
      '<button type="button" class="btn secondary" id="reset">Start again</button></div>';

    D.store.set('step1', { answers: state.answers, paidAgent: state.paidAgent, form: values(), title: Object.keys(state.answers).length === 8 || state.paidAgent ? o.title : null, total: tk(r.total) });
    D.store.set('country', r.id);
  }

  /* ---------- events ---------- */
  D.on(document, 'click', '[data-q]', function (b) {
    state.answers[b.getAttribute('data-q')] = b.getAttribute('data-v');
    D.$all('[data-q="' + b.getAttribute('data-q') + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    update();
  });
  D.$('#paid-agent').addEventListener('change', function (e) { state.paidAgent = e.target.checked; update(); });
  form.addEventListener('input', update);
  D.$('#calc-country').addEventListener('change', function (e) { convertTyped(CALC[e.target.value].cur); loadCountryDefaults(e.target.value); update(); });
  D.on(document, 'click', '#reset', function () {
    D.store.set('step1', {}); state = { answers: {}, paidAgent: false, form: null };
    form.reset(); D.$('#paid-agent').checked = false; loadCountryDefaults(form.country.value); renderStatements(); update();
  });

  /* ---------- start ---------- */
  calcCountries();
  renderStatements();
  D.$('#paid-agent').checked = state.paidAgent;
  if (state.form) {
    Object.keys(state.form).forEach(function (k) { if (form[k]) form[k].value = state.form[k]; });
  } else {
    var pref = D.preferredCountry('sweden');
    form.country.value = CALC[pref] ? pref : 'sweden';
    loadCountryDefaults(form.country.value);
  }
  if (!CALC[form.country.value]) { form.country.value = 'sweden'; loadCountryDefaults('sweden'); }
  lastCur = CALC[form.country.value].cur;
  update();
})();
