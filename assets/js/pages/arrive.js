/* Step 6: three checklists. "First 2 weeks" adds each country's own steps from data/countries.js (arrive). */
(function () {
  'use strict';
  var D = window.Disha, esc = D.esc;
  var sel = D.preferredCountry('sweden');
  var done = D.store.get('step6', {}) || {};

  function groups(c) {
    return [
      ['Before you fly', '8 to 0 weeks before', ['Confirm housing; never send a deposit to an unverified landlord', 'Book your flight; check baggage rules for food and medicine', 'Open a student file and send tuition through your bank', 'Buy health insurance if the country requires it', 'Pack original certificates, prescriptions and plug adapters', 'Keep digital copies of every document offline', 'Join your university’s Bangladeshi student group']],
      ['First 2 weeks in ' + c.name, 'Country steps first', c.arrive.concat(['Get a local SIM card', 'Register with your university and student union'])],
      ['First 90 days', 'Settle in and stay legal', [c.hrs ? 'Find part-time work within ' + c.hrs + ' hours a week' : 'Check your work rights before taking any job', 'Write your CV in the local format', 'Save emergency numbers and your embassy’s contact', 'Learn basic phrases of the local language', 'Plan for winter, homesickness and exam stress', 'Avoid the common first-semester mistakes: missed deadlines, unpaid fines']]
    ];
  }
  function render() {
    var c = D.country(sel), total = 0, count = 0;
    D.$('#groups').innerHTML = groups(c).map(function (g, gi) {
      return '<section class="card stack" style="--gap:4px"><h2 style="font-size:22px">' + esc(g[0]) + '</h2><span class="small muted" style="margin-bottom:6px">' + esc(g[1]) + '</span>' +
        g[2].map(function (label, ii) {
          var k = sel + ':' + gi + ':' + ii, on = !!done[k]; total++; if (on) count++;
          return '<label class="check" style="border-bottom:1px solid var(--line-soft)"><input type="checkbox" data-k="' + k + '"' + (on ? ' checked' : '') + '><span' + (on ? ' class="muted"' : '') + '>' + esc(label) + '</span></label>';
        }).join('') + '</section>';
    }).join('');
    D.$('#progress-text').textContent = count + ' of ' + total + ' done';
    D.$('#progress-bar').style.width = (total ? Math.round(100 * count / total) : 0) + '%';
  }

  D.$('#country').innerHTML = D.countryOptions(sel);
  D.$('#country').addEventListener('change', function (e) { sel = e.target.value; D.store.set('country', sel); render(); });
  D.on(document, 'change', '[data-k]', function (el) { done[el.getAttribute('data-k')] = el.checked; D.store.set('step6', done); render(); });
  render();
})();
