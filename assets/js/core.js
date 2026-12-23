/*
 * Disha core: shared header, footer, step bar, language toggle, saved progress and helpers.
 * Every page loads this file after data/countries.js and data/i18n-bn.js.
 * Pages in a sub-folder set <html data-base="../"> so links still work.
 */
(function () {
  'use strict';

  var BASE = document.documentElement.getAttribute('data-base') || '';
  var LANG_KEY = 'disha.lang';

  // Contact address: used in the footer and for "Report a mistake". Change it here only.
  var EMAIL = 'abu.siddique@slu.se';
  // Reports can also go to GitHub issues (readers need a free account). repo: your GitHub repository.
  // form: optional Google Form link, used instead of email. {country} in the link becomes the country name.
  var REPORT = { repo: 'abu85/disha', form: '' };
  var STALE_DAYS = 180; // a country checked longer ago than this shows a warning

  var NAV = [
    ['should-i-go.html', 'nav.start', 'Start my plan'],
    ['countries.html', 'nav.countries', 'Countries'],
    ['scams.html', 'nav.scams', 'Scam checker'],
    ['cost-visa.html', 'nav.scholarships', 'Scholarships'],
    ['career.html', 'nav.career', 'PR and passport']
  ];

  var STEPS = [
    ['should-i-go.html', 'step.1', 'Should I go?', 'Honest check and return on investment'],
    ['where.html', 'step.2', 'Where and what?', 'Match countries and fields to you'],
    ['cost-visa.html', 'step.3', 'Cost and visa', 'Money to show and your visa risk'],
    ['apply.html', 'step.4', 'Apply', 'Timeline, documents, SOP coach'],
    ['scams.html', 'step.5', 'Avoid scams', 'Red flags and agency checks'],
    ['arrive.html', 'step.6', 'Prepare and arrive', 'Before you fly, first 90 days'],
    ['career.html', 'step.7', 'Career after', 'Jobs, PR and passport']
  ];

  /* ---------- small helpers ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  /* Event delegation: on(container, 'click', '[data-pick]', fn(el, event)) */
  function on(root, type, selector, fn) {
    root.addEventListener(type, function (e) {
      var el = e.target.closest(selector);
      if (el && root.contains(el)) fn(el, e);
    });
  }
  /* Taka in lakh/crore, the way families talk about money */
  function tk(v) {
    var a = Math.abs(v), t;
    if (a >= 1e7) t = (a / 1e7).toFixed(2) + ' crore';
    else if (a >= 1e5) t = (a / 1e5).toFixed(1) + ' lakh';
    else t = Math.round(a).toLocaleString('en-IN');
    return (v < 0 ? '−Tk ' : 'Tk ') + t;
  }
  function num(v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }

  /* ---------- data ---------- */
  var DATA = window.DISHA_DATA || { countries: [], rates: {} };
  // The newest per-country date, for the footer
  var LATEST = DATA.countries.reduce(function (m, c) { return c.checked > m ? c.checked : m; }, '');
  function countries() { return DATA.countries; }
  function country(id) { return DATA.countries.find(function (c) { return c.id === id; }) || DATA.countries[0]; }
  function keepPassport(c) { return c.renounce ? 'No' : c.bdDual === true ? 'Yes' : 'Check'; }
  function countryOptions(selected) {
    return DATA.countries.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
  }
  /* When a country was last checked, and whether that is too long ago */
  function fmtDate(iso) {
    var bn = lang() === 'bn';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    if (bn) return bnDigits(Number(m[3])) + ' ' + ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'][m[2] - 1] + ' ' + bnDigits(m[1]);
    return Number(m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m[2] - 1] + ' ' + m[1];
  }
  function freshness(c) {
    var days = Math.floor((Date.now() - Date.parse(c.checked)) / 864e5);
    return { date: fmtDate(c.checked), verified: /verified/i.test(c.conf), stale: !(days <= STALE_DAYS) };
  }
  function mailto(subject, body) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n')) : '');
  }
  /* Links for "Report a mistake", filled in with the country and what the site says now */
  function reportLinks(c) {
    var url = location.href.split(/[?#]/)[0] + '?c=' + c.id;
    var body = 'Country: ' + c.name + '\nPage: ' + url + '\nLast checked on Disha: ' + c.checked +
      '\n\nWhat is wrong?\n\n\nWhat is correct?\n\n\nOfficial link that shows it:\n';
    return {
      github: 'https://github.com/' + REPORT.repo + '/issues/new?title=' + encodeURIComponent('Mistake: ' + c.name) + '&body=' + encodeURIComponent(body),
      email: mailto('Disha: mistake on ' + c.name, body),
      form: REPORT.form ? REPORT.form.split('{country}').join(encodeURIComponent(c.name)) : ''
    };
  }
  /* Country chosen on any page is remembered for the next page */
  function preferredCountry(fallback) {
    var q = new URLSearchParams(location.search).get('c');
    if (q && DATA.countries.some(function (c) { return c.id === q; })) return q;
    return store.get('country', fallback || 'sweden');
  }

  /* ---------- saved progress (stays on this device only) ---------- */
  var store = {
    get: function (key, fallback) {
      try { var v = localStorage.getItem('disha.' + key); return v == null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('disha.' + key, JSON.stringify(value)); } catch (e) { /* private mode: ignore */ }
    }
  };

  /* ---------- language ---------- */
  var BN = window.DISHA_I18N_BN || {};
  function lang() { try { return localStorage.getItem(LANG_KEY) || 'en'; } catch (e) { return 'en'; } }
  function t(key, english) { return lang() === 'bn' && BN[key] ? BN[key] : english; }
  /* A country fact in Bangla (data/countries-bn.js). Untranslated or changed facts stay in English. */
  var FACTS_BN = window.DISHA_COUNTRIES_BN || {};
  function tr(text) { return lang() === 'bn' && FACTS_BN[text] ? FACTS_BN[text] : text; }
  function digits(v) { return lang() === 'bn' ? bnDigits(v) : String(v); }
  // "{n}" in any translated text becomes the number of countries in data/countries.js.
  function bnDigits(s) { return String(s).replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); }
  function fillCount(text, l) {
    var n = (DATA.countries || []).length;
    return text.indexOf('{n}') < 0 ? text : text.split('{n}').join(l === 'bn' ? bnDigits(n) : String(n));
  }
  function applyLang() {
    var l = lang();
    document.documentElement.lang = l;
    $all('[data-i18n]').forEach(function (el) {
      if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.textContent);
      var key = el.getAttribute('data-i18n');
      el.textContent = fillCount(l === 'bn' && BN[key] ? BN[key] : el.getAttribute('data-en'), l);
    });
    var fd = $('#footer-date'); if (fd) fd.textContent = fmtDate(LATEST);
    $all('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
  }
  function setLang(l) {
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ }
    applyLang();
    document.dispatchEvent(new CustomEvent('disha:lang'));
  }

  /* ---------- layout ---------- */
  function page() { return location.pathname.split('/').pop() || 'index.html'; }
  function header() {
    var here = page();
    var nav = NAV.map(function (n) {
      return '<a href="' + BASE + n[0] + '"' + (n[0] === here ? ' aria-current="page"' : '') + ' data-i18n="' + n[1] + '">' + n[2] + '</a>';
    }).join('');
    return '<div class="container">' +
      '<a class="brand" href="' + BASE + 'index.html"><span class="brand-en">Disha</span><span class="brand-bn">দিশা</span></a>' +
      '<nav class="nav" aria-label="Main">' + nav + '</nav>' +
      '<div class="lang" role="group" aria-label="Language">' +
      '<button type="button" data-lang="bn" aria-pressed="false">বাংলা</button>' +
      '<button type="button" data-lang="en" aria-pressed="true">English</button></div></div>';
  }
  function footer() {
    return '<div class="container"><div style="flex:1 1 320px;min-width:0">' +
      '<div class="brand-en" style="color:#fff;font-size:20px">Disha</div>' +
      '<p style="margin-top:8px" data-i18n="footer.disclaimer">Information only, not legal or immigration advice. Every fact links to its official source and shows the date we checked it.</p>' +
      '<p class="tiny" style="margin-top:8px"><span data-i18n="footer.updated">Country data last updated:</span> <span id="footer-date"></span></p></div>' +
      '<nav class="row" style="--gap:20px" aria-label="Footer">' +
      '<a href="' + BASE + 'index.html#money" data-i18n="footer.about">About and funding</a>' +
      '<a href="' + BASE + 'scams.html" data-i18n="footer.report">Report a scam</a>' +
      '<a href="' + BASE + 'countries.html" data-i18n="footer.sources">Sources</a>' +
      '<a href="' + mailto('Disha') + '" data-i18n="footer.contact">Contact</a></nav></div>';
  }
  function stepBar(current) {
    return '<nav class="container steps" aria-label="Steps">' + STEPS.map(function (s, i) {
      return '<a href="' + BASE + s[0] + '"' + (i + 1 === current ? ' aria-current="step"' : '') + '>' + (i + 1) + ' · <span data-i18n="' + s[1] + '">' + s[2] + '</span></a>';
    }).join('') + '</nav>';
  }

  function init() {
    var h = $('#site-header'), f = $('#site-footer'), s = $('#site-steps');
    if (h) { h.className = 'site-header'; h.innerHTML = header(); }
    if (f) { f.className = 'site-footer'; f.innerHTML = footer(); }
    if (s) { s.outerHTML = stepBar(Number(s.getAttribute('data-step'))); }
    // <a data-mail="Subject"> anywhere in a page becomes a link to the contact address
    $all('a[data-mail]').forEach(function (a) { a.href = mailto(a.getAttribute('data-mail')); });
    on(document, 'click', '.lang button', function (b) { setLang(b.getAttribute('data-lang')); });
    applyLang();
  }

  window.Disha = {
    BASE: BASE, STEPS: STEPS, esc: esc, $: $, $all: $all, on: on, tk: tk, num: num,
    data: DATA, countries: countries, country: country, countryOptions: countryOptions,
    freshness: freshness, reportLinks: reportLinks, keepPassport: keepPassport, preferredCountry: preferredCountry, store: store,
    t: t, tr: tr, digits: digits, lang: lang, applyLang: applyLang
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
