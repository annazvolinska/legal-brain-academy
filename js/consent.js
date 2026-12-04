/* Legal Brain Academy cookie consent + Google Analytics 4 (Consent Mode v2, basic implementation).
 * - Consent defaults to denied (set inline in each page <head>).
 * - gtag.js is only loaded, and GA4 only configured, after analytics consent is granted.
 * - The choice is stored in a first-party cookie (lba_consent) for 180 days, path=/,
 *   so it applies to every page and to later visits.
 * - Any element with [data-cookie-settings] reopens the preferences dialog.
 */
(function () {
  'use strict';
  var GA_ID = 'G-JZJDSF6X5H';
  var COOKIE = 'lba_consent';
  var VERSION = 1;
  var MAX_AGE = 60 * 60 * 24 * 180;
  var POLICY_URL = 'https://docs.google.com/document/d/1BG7DlZ6rhWTRhgc9XmDE7hjI4tJIjRm7/edit?usp=sharing&ouid=109102999769938446001&rtpof=true&sd=true';

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') { window.gtag = function () { window.dataLayer.push(arguments); }; }
  var gtag = window.gtag;

  function read() {
    var m = document.cookie.match(/(?:^|;\s*)lba_consent=([^;]*)/);
    if (!m) return null;
    try {
      var o = JSON.parse(decodeURIComponent(m[1]));
      return o && o.v === VERSION && typeof o.analytics === 'boolean' ? o : null;
    } catch (e) { return null; }
  }
  function write(analytics) {
    var o = { v: VERSION, analytics: !!analytics, ts: Date.now() };
    document.cookie = COOKIE + '=' + encodeURIComponent(JSON.stringify(o)) + ';path=/;max-age=' + MAX_AGE +
      ';SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : '');
    return o;
  }

  /* ---- Google Analytics ---- */
  var gaLoaded = false;
  function enableAnalytics() {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (gaLoaded) return;
    gaLoaded = true;
    gtag('js', new Date());
    gtag('config', GA_ID);               // sends the page_view
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function disableAnalytics() {
    gtag('consent', 'update', { analytics_storage: 'denied' });
    // remove any Google Analytics cookies set under an earlier "accept"
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^(_ga(_.+)?|_gid|_gat.*)$/.test(name)) return;
      var parts = location.hostname.split('.');
      for (var i = 0; i < parts.length; i++) {
        var d = parts.slice(i).join('.');
        document.cookie = name + '=;path=/;max-age=0;domain=' + d;
        document.cookie = name + '=;path=/;max-age=0;domain=.' + d;
      }
      document.cookie = name + '=;path=/;max-age=0';
    });
  }
  /* Event helper used by main.js: sends nothing unless analytics consent is granted. */
  window.lbaTrack = function (name, params) {
    if (gaLoaded && (read() || {}).analytics) gtag('event', name, params || {});
  };

  /* ---- UI ---- */
  var banner, dialog, sw;
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }

  function buildBanner() {
    banner = el(
      '<div class="cc" id="cookie-banner" data-consent-banner role="region" aria-label="Cookie consent" hidden>' +
        '<p class="cc__text">We use analytics cookies to understand how this site is used. ' +
        '<a href="' + POLICY_URL + '" target="_blank" rel="noopener">Cookie Policy</a></p>' +
        '<div class="cc__actions">' +
          '<button type="button" class="cc__btn cc__btn--text" data-cc="manage">Manage preferences</button>' +
          '<button type="button" class="cc__btn" data-cc="reject">Reject non-essential</button>' +
          '<button type="button" class="cc__btn cc__btn--accept" data-cc="accept">Accept all</button>' +
        '</div>' +
      '</div>');
    document.body.appendChild(banner);
  }
  function buildDialog() {
    dialog = el(
      '<dialog class="ccp" id="cookie-preferences" aria-labelledby="ccpTitle">' +
        '<form method="dialog" class="ccp__in">' +
          '<div class="ccp__head"><h2 id="ccpTitle">Cookie preferences</h2>' +
          '<button type="submit" class="ccp__x" value="close" aria-label="Close">×</button></div>' +
          '<div class="ccp__row"><div><b>Strictly necessary</b><span>Remembers your cookie choice.</span></div>' +
          '<span class="ccp__on">Always on</span></div>' +
          '<label class="ccp__row" for="ccAnalytics"><div><b>Analytics</b><span>Google Analytics</span></div>' +
          '<input type="checkbox" class="ccp__sw" id="ccAnalytics" role="switch"></label>' +
          '<div class="ccp__actions">' +
            '<button type="button" class="cc__btn" data-cc="reject">Reject non-essential</button>' +
            '<button type="button" class="cc__btn" data-cc="save">Save preferences</button>' +
            '<button type="button" class="cc__btn cc__btn--accept" data-cc="accept">Accept all</button>' +
          '</div>' +
          '<p class="ccp__policy"><a href="' + POLICY_URL + '" target="_blank" rel="noopener">Cookie Policy</a></p>' +
        '</form>' +
      '</dialog>');
    document.body.appendChild(dialog);
    sw = dialog.querySelector('#ccAnalytics');
  }

  function showBanner(on) {
    banner.hidden = !on;
    document.body.classList.toggle('cc-open', on);   // main.js re-checks the sticky CTA on body class changes
    document.body.style.paddingBottom = on ? (banner.offsetHeight + 24) + 'px' : '';
  }
  function openPrefs() {
    var c = read();
    sw.checked = !!(c && c.analytics);
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute('open', '');
  }
  function closePrefs() { if (dialog.open) { if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open'); } }

  function choose(analytics) {
    var prev = read();
    write(analytics);
    if (analytics) enableAnalytics();
    else if (gaLoaded || (prev && prev.analytics)) disableAnalytics();
    else gtag('consent', 'update', { analytics_storage: 'denied' });
    showBanner(false);
    closePrefs();
  }

  function onAction(e) {
    var b = e.target.closest('[data-cc]');
    if (!b) return;
    var a = b.getAttribute('data-cc');
    if (a === 'accept') choose(true);
    else if (a === 'reject') choose(false);
    else if (a === 'save') choose(sw.checked);
    else if (a === 'manage') openPrefs();
  }

  function init() {
    buildBanner();
    buildDialog();
    banner.addEventListener('click', onAction);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { closePrefs(); return; }   // backdrop click
      onAction(e);
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-cookie-settings]');
      if (!t) return;
      e.preventDefault();
      openPrefs();
    });
    window.addEventListener('resize', function () { if (!banner.hidden) showBanner(true); });

    var c = read();
    if (c) { if (c.analytics) enableAnalytics(); showBanner(false); }
    else showBanner(true);
  }

  window.lbaConsent = { get: read, open: function () { openPrefs(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
