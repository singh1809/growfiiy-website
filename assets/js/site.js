/* Growfiiy — site.js: header, menus, lead forms. No dependencies. */
(function () {
  'use strict';

  /* Header border once the page scrolls */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Services mega menu (click and keyboard; hover on fine pointers) */
  var megaBtn = document.querySelector('[data-mega-btn]');
  var mega = document.getElementById('mega');
  if (megaBtn && mega) {
    var setMega = function (open) {
      megaBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      mega.classList.toggle('open', open);
    };
    var hoverAt = 0;
    megaBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (Date.now() - hoverAt < 500) { setMega(true); return; }
      setMega(megaBtn.getAttribute('aria-expanded') !== 'true');
    });
    var li = megaBtn.parentElement, t;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      li.addEventListener('mouseenter', function () { clearTimeout(t); if (megaBtn.getAttribute('aria-expanded') !== 'true') hoverAt = Date.now(); setMega(true); });
      li.addEventListener('mouseleave', function () { t = setTimeout(function () { setMega(false); }, 160); });
    }
    document.addEventListener('click', function (e) { if (!li.contains(e.target)) setMega(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && megaBtn.getAttribute('aria-expanded') === 'true') { setMega(false); megaBtn.focus(); }
    });
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) setMega(false); });
  }

  /* Mobile menu */
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* ---------------------------------------------------------------
     Tracking: events pushed to the dataLayer for Google Tag Manager.
     GTM sends them on to GA4 (and Google Ads, if added later).
     --------------------------------------------------------------- */
  window.dataLayer = window.dataLayer || [];
  function track(event, params) {
    var o = { event: event };
    for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) o[k] = params[k];
    window.dataLayer.push(o);
  }
  function where(el) {
    if (el.closest('.wa-float')) return 'floating_button';
    if (el.closest('.mobile-menu')) return 'mobile_menu';
    if (el.closest('.site-header')) return 'header';
    if (el.closest('.site-footer')) return 'footer';
    if (el.closest('.hero, .page-hero')) return 'hero';
    if (el.closest('.close')) return 'closing_band';
    if (el.closest('.contact-list')) return 'contact_block';
    if (el.closest('.faq')) return 'faq';
    return 'content';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var loc = where(a);
    if (href.indexOf('https://wa.me/') === 0) track('whatsapp_click', { click_location: loc, link_url: href });
    else if (href.indexOf('tel:') === 0) track('phone_call_click', { click_location: loc, link_url: href });
    else if (href.indexOf('mailto:') === 0) track('email_click', { click_location: loc, link_url: href });
    else if (a.classList.contains('btn') && /free audit/i.test(a.textContent)) track('cta_click', { click_location: loc, cta_text: a.textContent.trim() });
    else if (a.closest('.mega, .svc-link, .groups') && href.indexOf('/services/') === 0) track('service_click', { click_location: loc, service_url: href });
  }, true);

  /* Lead forms -> Web3Forms */
  Array.prototype.forEach.call(document.querySelectorAll('form[data-lead]'), function (form) {
    var fields = form.querySelectorAll('[required]');
    var status = form.querySelector('.status');
    var btn = form.querySelector('button[type="submit"]');
    var sending = false, started = false;
    var formId = form.id || 'lead_form';
    form.addEventListener('focusin', function () {
      if (started) return; started = true;
      track('form_start', { form_id: formId });
    });

    function setError(field, msg) {
      var wrap = field.closest('.field');
      var err = wrap ? wrap.querySelector('.err') : null;
      if (wrap) wrap.classList.toggle('invalid', !!msg);
      if (err) err.textContent = msg;
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    function check(field) {
      var v = (field.value || '').trim(), msg = '';
      if (!v) msg = 'Please fill this in.';
      else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter a valid email address.';
      else if (field.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Enter a number with at least 10 digits.';
      setError(field, msg);
      return !msg;
    }
    Array.prototype.forEach.call(fields, function (f) {
      f.addEventListener('blur', function () { if (f.value) check(f); });
      f.addEventListener('input', function () { if (f.closest('.field.invalid')) check(f); });
      f.addEventListener('change', function () { if (f.tagName === 'SELECT') check(f); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      var first = null;
      Array.prototype.forEach.call(fields, function (f) { if (!check(f) && !first) first = f; });
      if (first) {
        var bad = [];
        Array.prototype.forEach.call(fields, function (f) { if (f.getAttribute('aria-invalid') === 'true') bad.push(f.name); });
        track('form_validation_error', { form_id: formId, error_fields: bad.join(',') });
        first.focus(); return;
      }
      sending = true;
      var subj = form.querySelector('[name="subject"]');
      var svc = form.querySelector('[name="service"]');
      var nm = form.querySelector('[name="name"]');
      if (subj) subj.value = 'New enquiry: ' + (svc && svc.value ? svc.value : 'General') + ' from ' + (nm ? nm.value.trim() : 'website visitor');
      var label = btn.innerHTML;
      btn.disabled = true; btn.textContent = 'Sending...';
      status.className = 'status'; status.textContent = '';
      fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) {
          if (d && d.success) {
            track('generate_lead', { form_id: formId, service: svc && svc.value ? svc.value : 'General', lead_source: 'website_form' });
            form.reset();
            status.className = 'status ok';
            status.textContent = 'Thank you. Your message reached us and we will get back to you soon.';
          } else {
            track('form_submit_error', { form_id: formId, error_type: 'service_rejected' });
            status.className = 'status err';
            status.textContent = 'Sorry, that did not go through. Please try again or message us on WhatsApp.';
          }
        })
        .catch(function () {
          track('form_submit_error', { form_id: formId, error_type: 'network' });
          status.className = 'status err';
          status.textContent = 'We could not send this. Check your connection or message us on WhatsApp.';
        })
        .then(function () { sending = false; btn.disabled = false; btn.innerHTML = label; });
    });
  });

  /* Hero animation: pause button, and pause while off screen */
  Array.prototype.forEach.call(document.querySelectorAll('.stage-wrap'), function (wrap) {
    var hero = wrap.closest('section') || wrap;
    var btn = wrap.querySelector('.stage-pause');
    if (btn) btn.addEventListener('click', function () {
      var paused = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btn.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
      hero.classList.toggle('motion-paused', paused);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { hero.classList.toggle('motion-off', !en.isIntersecting); });
      }).observe(wrap);
    }
  });

  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
