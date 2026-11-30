/* Step 3: proof of funds per country, a 10-question visa-risk check and funding options. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;

  // [question, [[answer, risk points], ...]]. 6 points on "agent arranges it" forces a High result.
  var QUESTIONS = [
    ['Gap since your last study', [['0 years', 0], ['1–2 years', 1], ['3–5 years', 2], ['More than 5', 3]]],
    ['Does the course follow your previous field?', [['Yes', 0], ['Partly', 1], ['No', 2]]],
    ['Level compared with your last degree', [['Higher', 0], ['Same', 1], ['Lower', 2]]],
    ['Where does the money come from?', [['My family, documented', 0], ['A sponsor', 1], ['A loan', 1], ['The agent arranges it', 6]]],
    ['Previous visa refusals', [['None', 0], ['One', 2], ['Two or more', 3]]],
    ['English score against the requirement', [['Above', 0], ['Equal', 1], ['Below, or MOI only', 2]]],
    ['Type of university', [['Public or well ranked', 0], ['Private', 1], ['College with recruitment pauses', 2]]],
    ['Ties to Bangladesh (job offer, family business, property)', [['Strong', 0], ['Some', 1], ['None', 2]]],
    ['Can you explain your study plan in your own words?', [['Yes', 0], ['Not sure', 1]]],
    ['Have you travelled abroad before?', [['Yes', 0], ['Never', 1]]]
  ];

  var sel = D.preferredCountry('sweden');
  var ans = D.store.get('step3', {}) || {};

  function renderCountry() {
    var c = D.country(sel);
    D.$all('.cname').forEach(function (el) { el.textContent = c.name; });
    D.$('#fund-facts').innerHTML = [['Proof of funds', c.funds], ['Tuition per year', c.tuition], ['How sure we are', c.conf]].map(function (f) {
      return '<div class="fact"><div class="label">' + f[0] + '</div><div class="value" style="font-size:17px;margin-top:4px">' + esc(f[1]) + '</div></div>';
    }).join('');
    D.$('#schol').textContent = c.schol;
    D.$('#guide-link').href = c.id === 'sweden' ? 'countries/sweden.html' : 'countries.html?c=' + c.id;
    D.$('#guide-link').textContent = 'Open the ' + c.name + ' guide';
    renderResult();
  }

  function renderQuestions() {
    D.$('#risk-questions').innerHTML = QUESTIONS.map(function (q, i) {
      return '<div class="q vertical"><span id="rq-' + i + '" style="font-weight:600;font-size:15px">' + esc(q[0]) + '</span><div class="opts" role="group" aria-labelledby="rq-' + i + '">' +
        q[1].map(function (o, j) { return '<button type="button" class="opt" data-i="' + i + '" data-j="' + j + '" aria-pressed="' + (ans[i] === j) + '">' + esc(o[0]) + '</button>'; }).join('') + '</div></div>';
    }).join('');
  }

  function renderResult() {
    var c = D.country(sel);
    var keys = Object.keys(ans), answered = keys.length;
    var pts = keys.reduce(function (a, i) { return a + QUESTIONS[i][1][ans[i]][1]; }, 0);
    var p = function (i) { return ans[i] == null ? -1 : QUESTIONS[i][1][ans[i]][1]; };
    var agent = p(3) === 6;
    var label = 'Not checked', warn = false;
    if (agent || pts >= 10) { label = 'High'; warn = true; }
    else if (answered && pts >= 5) { label = 'Medium'; warn = true; }
    else if (answered) label = 'Low';

    var tips = [];
    if (agent) tips.push('Money "arranged" by an agent is the most common reason for refusals and bans. Use only real family or loan funds.');
    if (p(0) >= 2) tips.push('Explain your gap with work letters or courses.');
    if (p(1) === 2) tips.push('Show in your SOP why the change of field makes sense for your career.');
    if (p(4) >= 2) tips.push('Read your refusal letter and fix each point before you apply again.');
    if (p(5) === 2) tips.push('Retake IELTS to meet or beat the requirement.');
    if (p(7) === 2) tips.push('Gather proof of ties: a job offer, family business or property papers.');
    if (p(8) === 1) tips.push('Practise explaining your plan: why this course, why this country, what after.');
    if (!tips.length) tips.push(answered ? 'Keep documents consistent and genuine; that is what officers check.' : 'Answer the questions to see your risk and what to fix.');

    var box = D.$('#risk-result');
    box.className = 'side result stack' + (warn ? ' warn' : '');
    box.innerHTML = '<span class="kicker">Your visa risk</span><span class="verdict">' + label + '</span>' +
      '<span class="small muted">' + answered + ' of 10 answered · ' + pts + ' risk points</span>' +
      '<div class="small" style="background:#fff;border-radius:10px;padding:10px 12px"><b>' + esc(c.name) + ':</b> ' + esc(c.visa) + '</div>' +
      '<ul style="margin:0;padding-left:20px;line-height:1.6">' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    D.store.set('step3', ans);
    if (answered) D.store.set('visaRisk', label + ' (' + c.name + ')');
  }

  D.$('#country').innerHTML = D.countryOptions(sel);
  D.$('#country').addEventListener('change', function (e) { sel = e.target.value; D.store.set('country', sel); renderCountry(); });
  D.on(document, 'click', '[data-i]', function (b) {
    var i = b.getAttribute('data-i'); ans[i] = Number(b.getAttribute('data-j'));
    D.$all('[data-i="' + i + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    renderResult();
  });
  renderQuestions(); renderCountry();
})();
