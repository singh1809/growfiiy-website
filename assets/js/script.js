/* Growfiiy — site scripts
   Mobile navigation, sticky header shadow, contact form validation
   and submission. Matches the markup used by all six pages:
   <ul class="nav-menu" id="menu">, .menu-toggle, #contact-form. */
(function () {
  'use strict';

  /* ---------- Mobile navigation ---------- */
  var menu = document.getElementById('menu');
  var toggle = document.querySelector('.menu-toggle');

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
    }
  }

  window.toggleMenu = function (btn) {
    if (!menu) return;
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (open) {
      var first = menu.querySelector('a');
      if (first) first.focus();
    }
  };

  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        if (toggle) toggle.focus();
      }
    });
    /* Reset the menu if the window grows past the hamburger breakpoint */
    if (window.matchMedia) {
      var desktopQuery = window.matchMedia('(min-width: 961px)');
      var onBreakpoint = function (e) { if (e.matches) closeMenu(); };
      if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onBreakpoint);
      else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpoint);
    }
    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      if (menu.contains(e.target)) return;
      if (toggle && toggle.contains(e.target)) return;
      closeMenu();
    });
  }

  /* ---------- Header shadow on scroll ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.style.boxShadow = window.scrollY > 8 ? '0 6px 24px rgba(11,11,12,.08)' : 'none';
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;

  /* ---------- Number captcha ---------- */
  var capCanvas = document.getElementById('captcha-canvas');
  var capInput = document.getElementById('gf-captcha');
  var capRefresh = document.getElementById('captcha-refresh');
  var capCode = '';

  function rand(n) {
    if (window.crypto && window.crypto.getRandomValues) {
      var a = new Uint32Array(1);
      window.crypto.getRandomValues(a);
      return a[0] % n;
    }
    return Math.floor(Math.random() * n);
  }

  function drawCaptcha() {
    if (!capCanvas || !capCanvas.getContext) return;
    var ctx = capCanvas.getContext('2d');
    var w = 150, h = 46;
    var dpr = window.devicePixelRatio || 1;
    capCanvas.width = w * dpr;
    capCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var i;
    /* soft yellow / grey noise lines behind the digits */
    for (i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(255,200,0,.75)' : 'rgba(110,116,126,.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rand(w), rand(h));
      ctx.bezierCurveTo(rand(w), rand(h), rand(w), rand(h), rand(w), rand(h));
      ctx.stroke();
    }
    /* speckles */
    for (i = 0; i < 26; i++) {
      ctx.fillStyle = 'rgba(16,17,20,.22)';
      ctx.beginPath();
      ctx.arc(rand(w), rand(h), 1 + rand(2) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    /* digits */
    ctx.font = '800 27px "Plus Jakarta Sans","Segoe UI",system-ui,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var step = w / (capCode.length + 1);
    for (i = 0; i < capCode.length; i++) {
      ctx.save();
      ctx.translate(step * (i + 1) + (rand(5) - 2), h / 2 + (rand(7) - 3));
      ctx.rotate((rand(41) - 20) / 100);
      ctx.fillStyle = '#101114';
      ctx.fillText(capCode.charAt(i), 0, 0);
      ctx.restore();
    }
  }

  function newCaptcha() {
    capCode = '';
    for (var i = 0; i < 5; i++) capCode += rand(10);
    if (capInput) capInput.value = '';
    drawCaptcha();
  }

  if (capRefresh) capRefresh.addEventListener('click', function () {
    newCaptcha();
    if (capInput) {
      setError(capInput, '');
      capInput.focus();
    }
  });
  if (capInput) capInput.addEventListener('input', function () {
    capInput.value = capInput.value.replace(/\D/g, '');
  });

  function setError(field, msg) {
    var el = form.querySelector('.error[data-for="' + field.id + '"]');
    if (el) el.textContent = msg || '';
    if (field.type !== 'checkbox') field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validateField(field) {
    var value = (field.value || '').trim();

    if (field.type === 'checkbox') {
      if (field.required && !field.checked) {
        setError(field, 'Please confirm before sending.');
        return false;
      }
      setError(field, '');
      return true;
    }
    if (field.id === 'gf-captcha') {
      if (!value) {
        setError(field, 'Please enter the number shown.');
        return false;
      }
      if (value !== capCode) {
        setError(field, 'That number does not match. Please try again.');
        return false;
      }
    }
    if (field.required && !value) {
      setError(field, 'This field is required.');
      return false;
    }
    if (field.id === 'gf-email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(field, 'Please enter a valid email address.');
      return false;
    }
    if (field.id === 'gf-phone' && value && value.replace(/[^\d]/g, '').length < 7) {
      setError(field, 'Please enter a valid phone number.');
      return false;
    }
    if (field.id === 'gf-message' && value && value.length < 10) {
      setError(field, 'Please add a little more detail.');
      return false;
    }
    setError(field, '');
    return true;
  }

  newCaptcha();

  var required = form.querySelectorAll('[required]');
  Array.prototype.forEach.call(required, function (field) {
    field.addEventListener('blur', function () { validateField(field); });
    field.addEventListener('input', function () {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
    if (field.type === 'checkbox') {
      field.addEventListener('change', function () { validateField(field); });
    }
  });

  var status = document.getElementById('form-status');
  var submitBtn = document.getElementById('submit-btn');
  var sending = false;

  function showStatus(msg, ok) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'status ' + (ok ? 'ok' : 'err');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;

    var firstInvalid = null;
    Array.prototype.forEach.call(required, function (field) {
      var ok = validateField(field);
      if (!ok && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      if (capInput && capInput.value && capInput.value !== capCode) newCaptcha();
      showStatus('Please check the highlighted fields and try again.', false);
      firstInvalid.focus();
      return;
    }

    var endpoint = form.getAttribute('action') || '';
    if (!endpoint || endpoint.indexOf('REPLACE_WITH') !== -1) {
      showStatus('This form is not connected yet. Please reach us on WhatsApp or email.', false);
      return;
    }

    sending = true;
    var label = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    showStatus('Sending your enquiry...', true);

    fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form)
    })
      .then(function (res) { return res.json().catch(function () { return {}; }); })
      .then(function (data) {
        if (data && data.success) {
          form.reset();
          Array.prototype.forEach.call(required, function (f) { setError(f, ''); });
          newCaptcha();
          showStatus('Thank you! Your inquiry has been submitted successfully. Our team will contact you soon.', true);
        } else {
          if (window.console && data && data.message) console.warn('Form service:', data.message);
          showStatus('Sorry, something went wrong. Please try again, or reach us on WhatsApp.', false);
        }
      })
      .catch(function () {
        showStatus('We could not send your enquiry. Please check your connection or contact us on WhatsApp.', false);
      })
      .then(function () {
        sending = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = label || 'Send Enquiry';
        }
      });
  });
})();

/* ==========================================================================
   Motion: scroll reveal + pointer spotlight / tilt on cards
   Skipped entirely for visitors who prefer reduced motion.
   ========================================================================== */
(function () {
  'use strict';
  if (!window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CARDS = '.card, .gf-plan, .portfolio-card, .step';
  var REVEAL = CARDS + ', .addons, .gf-note, .faq details, .shift-box, .cta-band, .gf-lp-visual, .section .center';

  /* Scroll reveal (staggered among siblings). Classes are removed afterwards so
     the normal hover transitions take over again. */
  if ('IntersectionObserver' in window) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(REVEAL));
    document.documentElement.classList.add('gf-js');
    nodes.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.matches(REVEAL);
      }) : [];
      var i = Math.min(Math.max(sibs.indexOf(el), 0), 5);
      el.style.setProperty('--gf-i', i);
      el.classList.add('gf-reveal');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('is-in');
        setTimeout(function () {
          el.classList.remove('gf-reveal', 'is-in');
          el.style.removeProperty('--gf-i');
        }, 1100);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    nodes.forEach(function (el) { io.observe(el); });
  }

  /* Pointer spotlight + gentle 3D tilt (mouse only) */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest(CARDS);
      if (!el || el._gfRaf) return;
      el._gfRaf = requestAnimationFrame(function () {
        el._gfRaf = 0;
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', x + 'px');
        el.style.setProperty('--my', y + 'px');
        el.style.setProperty('--ry', ((x / r.width - 0.5) * 6).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y / r.height) * 6).toFixed(2) + 'deg');
      });
    }, { passive: true });
    document.addEventListener('pointerout', function (e) {
      var el = e.target.closest && e.target.closest(CARDS);
      if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    }, true);
  }
})();

/* ==========================================================================
   Quick lead forms (homepage free-audit form): short validation + Web3Forms
   ========================================================================== */
(function () {
  'use strict';
  var forms = document.querySelectorAll('form[data-quick-form]');
  Array.prototype.forEach.call(forms, function (form) {
    var fields = form.querySelectorAll('[required]');
    var status = form.querySelector('.status');
    var btn = form.querySelector('button[type="submit"]');
    var sending = false;

    function setError(field, msg) {
      var wrap = field.closest('.field');
      var err = form.querySelector('.error[data-for="' + field.id + '"]');
      if (wrap) wrap.classList.toggle('invalid', !!msg);
      if (err) err.textContent = msg;
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) { err.id = field.id + '-err'; field.setAttribute('aria-describedby', err.id); }
    }
    function check(field) {
      var v = (field.value || '').trim();
      var msg = '';
      if (!v) msg = 'This field is required.';
      else if (field.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Enter a valid 10-digit number.';
      setError(field, msg);
      return !msg;
    }
    Array.prototype.forEach.call(fields, function (f) {
      f.addEventListener('blur', function () { if (f.value) check(f); });
      f.addEventListener('input', function () { if (f.closest('.field.invalid')) check(f); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      var first = null;
      Array.prototype.forEach.call(fields, function (f) { if (!check(f) && !first) first = f; });
      if (first) { first.focus(); return; }
      sending = true;
      var label = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      if (status) { status.className = 'status'; status.textContent = 'Sending your request...'; }
      fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) {
          if (d && d.success) {
            form.reset();
            if (status) { status.className = 'status ok'; status.textContent = 'Thank you! We have your request and will send your audit on WhatsApp.'; }
          } else if (status) {
            status.className = 'status err'; status.textContent = 'Sorry, that did not go through. Please try again or message us on WhatsApp.';
          }
        })
        .catch(function () {
          if (status) { status.className = 'status err'; status.textContent = 'We could not send your request. Please check your connection or message us on WhatsApp.'; }
        })
        .then(function () { sending = false; if (btn) { btn.disabled = false; btn.innerHTML = label; } });
    });
  });
})();
