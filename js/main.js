/* Legal Brain Academy — v2 page script (Cohort 2.0 homepage + Cohort 01 archive).
   Same behaviours as script.js, generalised for both pages, plus the
   testimonial carousel and the internal review-notes toggle. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Sticky nav shadow ---- */
  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('is-stuck', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- Mobile menu ---- */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');
  function closeMenu() { links.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); }
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('is-open')) { closeMenu(); burger.focus(); }
  });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 860) closeMenu(); });

  /* ---- Accordions ---- */
  function accordion(root, itemSel, headSel, bodySel, openClass, single) {
    var items = Array.prototype.slice.call(root.querySelectorAll(itemSel));
    function setHeight(item, open) {
      var body = item.querySelector(bodySel);
      body.style.maxHeight = open ? body.scrollHeight + 'px' : '0px';
    }
    items.forEach(function (item) {
      var head = item.querySelector(headSel);
      setHeight(item, item.classList.contains(openClass));
      head.addEventListener('click', function () {
        var willOpen = !item.classList.contains(openClass);
        if (single && willOpen) {
          items.forEach(function (other) {
            if (other !== item) {
              other.classList.remove(openClass);
              other.querySelector(headSel).setAttribute('aria-expanded', 'false');
              setHeight(other, false);
            }
          });
        }
        item.classList.toggle(openClass, willOpen);
        head.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        setHeight(item, willOpen);
      });
    });
    window.addEventListener('resize', function () {
      items.forEach(function (item) { if (item.classList.contains(openClass)) setHeight(item, true); });
    });
    return function refresh() {
      items.forEach(function (item) { if (item.classList.contains(openClass)) setHeight(item, true); });
    };
  }
  var refreshers = [];
  var modules = document.getElementById('modules');
  if (modules) refreshers.push(accordion(modules, '.module', '.module__head', '.module__body', 'is-open', true));
  var faq = document.getElementById('faqList');
  if (faq) refreshers.push(accordion(faq, '.qa', '.qa__head', '.qa__body', 'is-open', false));

  /* ---- Scroll reveal ---- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentNode.children).filter(function (n) {
          return n.classList && n.classList.contains('reveal');
        });
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 6) * 60 + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Stat count-up ---- */
  var nums = document.querySelectorAll('.stat__num[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        so.unobserve(el);
        var raw = el.getAttribute('data-count');
        var target = parseFloat(raw);
        var prefix = el.getAttribute('data-prefix') || '';
        var suffix = el.getAttribute('data-suffix') || '';
        var decimals = (raw.split('.')[1] || '').length;
        var start = performance.now();
        (function step(now) {
          var t = Math.min((now - start) / 900, 1);
          el.textContent = prefix + (target * (1 - Math.pow(1 - t, 3))).toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(step);
        })(start);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { so.observe(el); });
  }

  /* ---- Active nav link (in-page anchors only) ---- */
  var navAnchors = Array.prototype.slice.call(links.querySelectorAll('a[href^="#"]:not(.nav__cta)'));
  var sections = navAnchors.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var ao = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navAnchors.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { ao.observe(s); });
  }

  /* ---- Workflow diagram: respect reduced motion ---- */
  if (reduce) {
    document.querySelectorAll('svg.flow__svg, svg.flow3__svg').forEach(function (svg) {
      if (svg.pauseAnimations) svg.pauseAnimations();
    });
  }

  /* ---- Testimonial carousel ---- */
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var track = root.querySelector('.fb__track');
    var cards = Array.prototype.slice.call(track.children);
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
    var count = root.querySelector('.fb__count');
    function step() { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth; }
    function update() {
      var i = Math.round(track.scrollLeft / step());
      var visible = Math.max(1, Math.round(track.clientWidth / step()));
      var last = Math.min(cards.length, i + visible);
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      count.textContent = (visible > 1 ? pad(i + 1) + '–' + pad(last) : pad(i + 1)) + ' / ' + pad(cards.length);
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    var t;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 60); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---- Internal review notes toggle (design preview only) ---- */
  var toggle = document.getElementById('reviewToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var hidden = document.body.classList.toggle('hide-tbc');
      toggle.setAttribute('aria-pressed', hidden ? 'true' : 'false');
      toggle.textContent = hidden ? 'Show internal notes' : 'Hide internal notes';
      refreshers.forEach(function (r) { r(); });
    });
  }
  /* ---- Output tabs (tracker / brief) ---- */
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.classList.toggle('is-active', on);
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
  });

  /* ---- Mobile sticky enrolment bar ---- */
  var bar = document.getElementById('mbar');
  var heroCta = document.getElementById('heroCta');
  if (bar && heroCta && 'IntersectionObserver' in window) {
    var past = false, blocked = {};
    var blockers = ['enrolCta', 'enrol', 'finalCta', 'apply', 'siteFooter'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    function sync() {
      var any = Object.keys(blocked).some(function (k) { return blocked[k]; });
      // stay out of the way while a cookie-consent banner is asking for a choice
      var consent = document.querySelector('[data-consent-banner], .cookie-banner, #cookie-banner, .cookie-consent');
      var consentOpen = !!(consent && !consent.hidden && getComputedStyle(consent).display !== 'none' && consent.getBoundingClientRect().height > 0);
      var show = past && !any && !consentOpen && !document.body.classList.contains('menu-open');
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      bar.querySelector('a').tabIndex = show ? 0 : -1;
      document.body.classList.toggle('has-mbar', show);
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { past = !e.isIntersecting && e.boundingClientRect.top < 0; });
      sync();
    }).observe(heroCta);
    var bo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { blocked[e.target.id] = e.isIntersecting; });
      sync();
    });
    blockers.forEach(function (b) { bo.observe(b); });
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    var raf = 0;
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }, { passive: true });
    sync();
  }
  /* ---- Screenshot enlargement ---- */
  var lb = document.getElementById('lightbox');
  if (lb && typeof lb.showModal === 'function') {
    var lbImg = lb.querySelector('img');
    var opener = null;
    document.querySelectorAll('[data-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        opener = btn;
        lbImg.src = btn.getAttribute('data-zoom');
        lbImg.alt = btn.getAttribute('data-zoom-alt') || '';
        lb.showModal();
        document.body.classList.add('menu-open');
      });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', function () {
      document.body.classList.remove('menu-open');
      if (opener) opener.focus();
    });
  } else {
    document.querySelectorAll('[data-zoom]').forEach(function (btn) {
      btn.addEventListener('click', function () { window.open(btn.getAttribute('data-zoom'), '_blank', 'noopener'); });
    });
  }
  /* ---- Application links: pass campaign attribution + track clicks ---- */
  (function () {
    var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'li_fat_id'];
    var params = new URLSearchParams(window.location.search);
    document.querySelectorAll('a[data-apply]').forEach(function (a) {
      try {
        var url = new URL(a.getAttribute('href'));
        keys.forEach(function (k) { var v = params.get(k); if (v && !url.searchParams.has(k)) url.searchParams.set(k, v); });
        a.setAttribute('href', url.toString());
      } catch (e) { /* leave the original URL untouched */ }
      a.addEventListener('click', function () {
        var where = a.id || (a.closest('#mbar') ? 'mbar' : a.closest('.nav') ? 'nav' : 'page');
        // one GA4 event per click, sent only with analytics consent (see js/consent.js)
        if (typeof window.lbaTrack === 'function') window.lbaTrack('apply_click', { cta_location: where, link_url: a.href });
      });
    });
  })();
})();
