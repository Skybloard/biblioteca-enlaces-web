(function () {
  'use strict';

  var root = document.documentElement;
  var toggle = document.getElementById('themeToggle');
  var toast = document.getElementById('toast');
  var toastText = document.getElementById('toastText');
  var toastTimer = null;
  var langSwitch = document.getElementById('langSwitch');
  var langBtns = document.querySelectorAll('[data-lang]');
  var i18n = window.BIB_I18N || { en: {}, es: {} };
  var currentLang = 'es';

  var srcText = new Map();
  var srcHtml = new Map();
  var srcAria = new Map();
  var srcTitle = document.title;
  var descMeta = document.querySelector('meta[name="description"]');
  var srcDesc = descMeta ? descMeta.getAttribute('content') || '' : '';
  var srcToast = toastText ? toastText.textContent : '';

  function captureSource() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      srcText.set(el, el.textContent);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      srcHtml.set(el, el.innerHTML);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      srcAria.set(el, el.getAttribute('aria-label') || '');
    });
  }

  function t(key) {
    var dict = i18n[currentLang] || {};
    if (dict[key] != null) return dict[key];
    var en = i18n.en || {};
    return en[key] != null ? en[key] : '';
  }

  function themeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#0D1113' : '#F7F5EF');
  }

  function updateThemeLabel() {
    if (!toggle) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    toggle.setAttribute('aria-label', t(dark ? 'theme.toLight' : 'theme.toDark'));
    toggle.setAttribute('title', t('theme.title'));
  }

  function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'es';
    var dict = i18n[currentLang] || {};
    root.setAttribute('lang', currentLang);

    if (currentLang === 'en') {
      document.title = dict['meta.title'] || srcTitle;
      if (descMeta) descMeta.setAttribute('content', dict['meta.description'] || srcDesc);
    } else {
      document.title = srcTitle;
      if (descMeta) descMeta.setAttribute('content', srcDesc);
    }

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var val = currentLang === 'en' ? dict[key] : srcText.get(el);
      if (val != null) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      var val = currentLang === 'en' ? dict[key] : srcHtml.get(el);
      if (val != null) el.innerHTML = val;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      var val = currentLang === 'en' ? dict[key] : srcAria.get(el);
      if (val != null) el.setAttribute('aria-label', val);
    });

    if (langSwitch) langSwitch.setAttribute('data-active', currentLang);
    langBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === currentLang ? 'true' : 'false');
    });

    if (toastText && !(toast && toast.classList.contains('show'))) {
      toastText.textContent = currentLang === 'en' ? (dict['toast.default'] || srcToast) : srcToast;
    }

    updateThemeLabel();
  }

  function initialLang() {
    try {
      var saved = localStorage.getItem('bib-lang');
      if (saved === 'es' || saved === 'en') return saved;
    } catch (e) {}
    var nav = (navigator.language || 'es').toLowerCase();
    return nav.indexOf('es') === 0 ? 'es' : 'en';
  }

  captureSource();
  applyLang(initialLang());
  themeColor();

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-switching');
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('bib-theme', next); } catch (e) {}
      void document.body.offsetWidth;
      var safety = setTimeout(release, 280);
      function release() {
        clearTimeout(safety);
        root.classList.remove('theme-switching');
      }
      requestAnimationFrame(function () {
        requestAnimationFrame(release);
      });
      themeColor();
      updateThemeLabel();
    });
  }

  langBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var lang = btn.getAttribute('data-lang');
      if (lang === currentLang) return;
      try { localStorage.setItem('bib-lang', lang); } catch (e) {}
      applyLang(lang);
    });
  });

  var nav = document.getElementById('nav');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      if (nav) nav.classList.toggle('scrolled', window.scrollY > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var spySections = navLinks.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  }).filter(Boolean);
  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    spySections.forEach(function (section) { spy.observe(section); });
  }

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.setAttribute('aria-hidden', 'false');
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
      toast.setAttribute('aria-hidden', 'true');
    }, 3400);
  }

  document.querySelectorAll('[data-download]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showToast(t('toast.download'));
    });
  });

  document.querySelectorAll('[data-waitlist]').forEach(function (button) {
    button.addEventListener('click', function () {
      showToast(t('toast.waitlist'));
    });
  });

  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
