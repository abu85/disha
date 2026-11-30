/* Step 5: red-flag checker and university verification links. */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;

  // [what the agent said or did, points]. 3 = high risk, 2 = medium, negative = good sign.
  var FLAGS = [
    ['"Visa guaranteed" or "100% visa success"', 3],
    ['"We will arrange your bank solvency or sponsor"', 3],
    ['"Pay full tuition to our account, not the university"', 3],
    ['"Job guaranteed after you arrive" or "work visa through a student visa"', 3],
    ['Pressure to pay today; the discount ends tonight', 3],
    ['No written contract or receipt', 3],
    ['Will not show the offer letter in your name', 3],
    ['Asks you to lie about your gap, income or purpose', 3],
    ['Offers a college you cannot find on the official list', 2],
    ['Charges for something the university does free (applying, offer letter)', 2],
    ['No physical office, only Facebook or WhatsApp', 2],
    ['The agency is named on the university’s own website as its agent', -2]
  ];
  var on = {};
  var sel = D.preferredCountry('uk');

  function renderFlags() {
    D.$('#flags').innerHTML = FLAGS.map(function (f, i) {
      var tag = f[1] >= 3 ? 'High risk' : f[1] > 0 ? 'Medium' : 'Good sign';
      return '<label class="check warn q" style="padding:10px 16px;margin:0" id="flag-row-' + i + '"><input type="checkbox" data-flag="' + i + '"><span style="flex:1 1 auto">' + esc(f[0]) + '</span>' +
        '<span class="tag' + (f[1] > 0 ? ' warn' : '') + '" style="flex:0 0 auto">' + tag + '</span></label>';
    }).join('');
  }
  function renderVerdict() {
    var pts = 0, high = false, any = false;
    FLAGS.forEach(function (f, i) { if (on[i]) { pts += f[1]; any = true; if (f[1] >= 3) high = true; } });
    var v = 'Nothing ticked', warn = false, advice = ['Tick anything your agent said or asked for.'];
    if (high || pts >= 4) { v = 'Likely scam'; warn = true; advice = ['Do not pay anything more.', 'Contact the university directly to check your offer.', 'Ask for your documents and money back in writing.']; }
    else if (pts >= 2) { v = 'Be careful'; warn = true; advice = ['Ask for a written contract and receipts.', 'Check the agency on the university’s own agent list.']; }
    else if (any) { v = 'Looks safer'; advice = ['Still pay tuition only to the university.', 'Keep copies of every document you hand over.']; }
    var box = D.$('#verdict');
    box.className = 'side result stack' + (warn ? ' warn' : '');
    box.innerHTML = '<span class="kicker">Our verdict</span><span class="verdict">' + v + '</span><ul style="margin:0;padding-left:20px;line-height:1.6">' +
      advice.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul><a href="#cheated" style="font-weight:600">Already paid? See what to do</a>';
    FLAGS.forEach(function (f, i) { D.$('#flag-row-' + i).style.background = on[i] ? (f[1] > 0 ? 'var(--amber-bg)' : 'var(--green-soft)') : ''; });
  }
  function renderVerify() {
    var c = D.country(sel), a = D.$('#verify-link');
    a.href = c.verify; a.textContent = 'Official list of recognised institutions: ' + c.name;
  }

  D.on(document, 'change', '[data-flag]', function (el) { on[el.getAttribute('data-flag')] = el.checked; renderVerdict(); });
  D.$('#country').innerHTML = D.countryOptions(sel);
  D.$('#country').addEventListener('change', function (e) { sel = e.target.value; renderVerify(); });
  renderFlags(); renderVerdict(); renderVerify();
})();
