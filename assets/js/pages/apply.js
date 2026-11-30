/* Step 4: timeline from start date, document tracker, university tracker, SOP coach. Everything saves locally. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // [months before start, task]. The row at index 4 (apply) is highlighted.
  var STEPS = [
    [12, 'Shortlist 5–8 programmes; check entry rules and scholarship deadlines.'],
    [11, 'Book and take IELTS (leave time for a retake).'],
    [10, 'Collect transcripts; start attestation (Education Board, Ministry of Education, Foreign Affairs).'],
    [9, 'Write your SOP and CV; ask 2–3 referees for letters.'],
    [8, 'Apply to universities and scholarships.'],
    [5, 'Results arrive; accept one offer and pay any deposit.'],
    [4, 'Apply for your visa or residence permit as soon as you can.'],
    [1, 'Book flights and housing; open a student file to send money.']
  ];
  // Country-specific changes: override a step or add a tip.
  var COUNTRY = {
    sweden: { step4: [7, 'Apply at universityadmissions.se by 15 January (autumn intake); upload documents by early February.'], tip: 'The second admission round is usually too late for a non-EU residence permit.' },
    germany: { tip: 'Many universities use uni-assist, which adds weeks; open your blocked account before the visa appointment.' },
    uk: { tip: 'You need a CAS from the university before you apply; check the university is still recruiting from Bangladesh.' },
    usa: { tip: 'Book the visa interview as soon as you have your I-20; waiting times in Dhaka can be long.' },
    canada: { tip: 'Master’s and PhD students at public institutions no longer need a provincial attestation letter (since 1 Jan 2026).' },
    australia: { tip: 'Prepare a strong Genuine Student statement; most family members can no longer be included from 2 Oct 2026.' }
  };
  var DOCS = ['Passport valid 6+ months after your course ends', 'SSC and HSC certificates and transcripts', 'Bachelor’s certificate and transcript', 'Attestation (Board/university, Education, Foreign Affairs)', 'IELTS/TOEFL result or MOI letter', 'SOP / motivation letter', 'CV in the country’s format', '2–3 recommendation letters', 'Bank statements and sponsor documents', 'Birth certificate and NID', 'Police clearance (if required)', 'Medical or TB test (if required)'];
  var DOC_STATES = ['Not started', 'In progress', 'Done'];
  var FLOW = ['Planning', 'Submitted', 'Interview', 'Offer', 'Accepted', 'Rejected'];
  var SOP_Q = ['Why this field?', 'Why this country?', 'Why this university and programme?', 'What have you done so far (study, work, projects)?', 'What will you do after graduating?', 'How will you fund your studies?', 'What ties you to Bangladesh?', 'What is your long-term career goal?'];
  var TEMPLATE_PHRASES = ['since my childhood', 'in this competitive world', 'hereby', 'esteemed university', 'dream of'];

  var now = new Date(), y = now.getFullYear();
  var START_OPTIONS = [[y + 1, 1], [y + 1, 8], [y + 2, 1], [y + 2, 8]];
  var s = D.store.get('step4', null) || { start: (y + 1) + '-08', docs: {}, unis: [], sop: {} };
  var sel = D.preferredCountry('sweden');

  function at(back) {
    var p = s.start.split('-').map(Number), t = p[0] * 12 + (p[1] - 1) - back;
    return MONTHS[((t % 12) + 12) % 12] + ' ' + Math.floor(t / 12);
  }
  function save() { D.store.set('step4', s); }

  function renderPlan() {
    var c = D.country(sel), cfg = COUNTRY[sel] || {}, steps = STEPS.slice();
    if (cfg.step4) steps[4] = cfg.step4;
    D.$('#plan').innerHTML = steps.map(function (st, i) {
      return '<li class="' + (i === 4 ? 'hl' : '') + '"><span class="when">' + at(st[0]) + '</span><span class="what">' + esc(st[1]) + '</span></li>';
    }).join('') + '<li><span class="when">' + at(0) + '</span><span class="what">Arrive and start your course.</span></li>';
    D.$('#tip').innerHTML = '<strong>' + esc(c.name) + ' tip:</strong> ' + esc(cfg.tip || 'Apply for the visa as early as the rules allow; processing times vary.');
    D.$('#visa-link').href = c.src;
    D.$('#visa-link').textContent = 'Official visa page for ' + c.name;
  }

  function renderDocs() {
    D.$('#docs').innerHTML = DOCS.map(function (label, i) {
      var cur = s.docs[i] || 'Not started';
      return '<div class="q"><span id="doc-' + i + '" style="font-size:15px">' + esc(label) + '</span><div class="opts" role="group" aria-labelledby="doc-' + i + '">' +
        DOC_STATES.map(function (x) { return '<button type="button" class="opt" style="min-height:40px;font-size:13px" data-doc="' + i + '" data-v="' + x + '" aria-pressed="' + (cur === x) + '">' + x + '</button>'; }).join('') + '</div></div>';
    }).join('');
    docProgress();
  }
  function docProgress() {
    var done = DOCS.filter(function (_, i) { return s.docs[i] === 'Done'; }).length;
    D.$('#doc-progress').textContent = done + ' of ' + DOCS.length + ' done';
    D.$('#doc-bar').style.width = Math.round(100 * done / DOCS.length) + '%';
  }

  function renderUnis() {
    D.$('#no-unis').hidden = s.unis.length > 0;
    D.$('#unis').innerHTML = s.unis.map(function (u, i) {
      var accepted = u.st === 4;
      return '<div class="card stack" style="--gap:8px"><b>' + esc(u.name) + '</b><span class="small muted">Deadline: ' + esc(u.date || 'not set') + '</span>' +
        '<div class="opts"><button type="button" class="opt" data-next="' + i + '" aria-pressed="' + accepted + '" title="Press to move to the next status">' + FLOW[u.st] + '</button>' +
        '<button type="button" class="opt" style="color:var(--muted);border-color:var(--line)" data-remove="' + i + '" aria-label="Remove ' + esc(u.name) + '">Remove</button></div></div>';
    }).join('');
  }

  function renderSop() {
    D.$('#sop').innerHTML = SOP_Q.map(function (q, i) {
      return '<label class="field" style="font-size:15px">' + esc(q) + '<textarea rows="4" data-sop="' + i + '">' + esc(s.sop[i] || '') + '</textarea><span class="hint" id="sop-note-' + i + '"></span></label>';
    }).join('');
    SOP_Q.forEach(function (_, i) { sopNote(i); });
    sopTotal();
  }
  function words(t) { t = (t || '').trim(); return t ? t.split(/\s+/).length : 0; }
  function sopNote(i) {
    var v = s.sop[i] || '', n = words(v), el = D.$('#sop-note-' + i);
    var hit = TEMPLATE_PHRASES.find(function (p) { return v.toLowerCase().indexOf(p) >= 0; });
    el.textContent = hit ? 'Template phrase found: "' + hit + '". Say it in your own words.' : n ? n + ' words' : 'Aim for 80–150 words';
    el.style.color = hit ? 'var(--amber)' : '';
  }
  function sopTotal() {
    var total = SOP_Q.reduce(function (a, _, i) { return a + words(s.sop[i]); }, 0), el = D.$('#sop-total');
    el.textContent = total + ' words in total (aim for 800–1,000)';
    el.style.color = total >= 800 && total <= 1000 ? 'var(--green)' : 'var(--muted)';
  }

  /* events */
  D.$('#country').innerHTML = D.countryOptions(sel);
  D.$('#country').addEventListener('change', function (e) { sel = e.target.value; D.store.set('country', sel); renderPlan(); });
  D.$('#start').innerHTML = START_OPTIONS.map(function (o) {
    var id = o[0] + '-' + (o[1] < 10 ? '0' : '') + o[1];
    return '<option value="' + id + '"' + (id === s.start ? ' selected' : '') + '>' + (o[1] === 1 ? 'January ' : 'August/September ') + o[0] + '</option>';
  }).join('');
  if (!D.$('#start').value) { s.start = D.$('#start').options[1].value; D.$('#start').value = s.start; }
  D.$('#start').addEventListener('change', function (e) { s.start = e.target.value; save(); renderPlan(); });
  D.on(document, 'click', '[data-doc]', function (b) {
    var i = b.getAttribute('data-doc'); s.docs[i] = b.getAttribute('data-v'); save();
    D.$all('[data-doc="' + i + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    docProgress();
  });
  D.$('#uni-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, name = f.uni.value.trim();
    if (!name) return;
    s.unis.push({ name: name, date: f.date.value, st: 0 }); save(); f.reset(); renderUnis();
  });
  D.on(document, 'click', '[data-next]', function (b) { var u = s.unis[b.getAttribute('data-next')]; u.st = (u.st + 1) % FLOW.length; save(); renderUnis(); });
  D.on(document, 'click', '[data-remove]', function (b) { s.unis.splice(Number(b.getAttribute('data-remove')), 1); save(); renderUnis(); });
  D.on(document, 'input', '[data-sop]', function (el) { var i = el.getAttribute('data-sop'); s.sop[i] = el.value; save(); sopNote(i); sopTotal(); });
  D.$('#sop-download').addEventListener('click', function () {
    var text = SOP_Q.map(function (q, i) { return q + '\n' + (s.sop[i] || '') + '\n'; }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = 'my-sop-answers.txt'; a.click(); URL.revokeObjectURL(a.href);
  });

  renderPlan(); renderDocs(); renderUnis(); renderSop();
})();
