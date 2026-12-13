/* Growfiiy admin panel: a small single-page app on top of /api/admin. */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var me = null;
  var cache = {};

  /* ---------------------------------------------------------------- utils */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function num(n) { return (n || 0).toLocaleString('en-IN'); }
  function when(iso) {
    if (!iso) return '';
    var d = new Date(iso), diff = (Date.now() - d) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' h ago';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  }
  function fullDate(iso) { return iso ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''; }
  function toast(t) {
    var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 2600);
  }
  var ICON = {
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z"/>',
    radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12 18 6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M15 6l-6 6 6 6"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }

  function api(method, path, data) {
    var opt = { method: method, headers: { Accept: 'application/json' }, credentials: 'same-origin' };
    if (data !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(data); }
    return fetch(path, opt).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: 'The server sent an unexpected reply (' + r.status + ').' }; }).then(function (d) {
        if (r.status === 401 && path.indexOf('/api/auth/') !== 0) { me = null; boot(); throw new Error('Please sign in.'); }
        if (!d.ok) { var e = new Error(d.error || 'Something went wrong.'); e.data = d; throw e; }
        return d;
      });
    });
  }
  function can(role) { var R = { viewer: 1, editor: 2, owner: 3 }; return me && R[me.role] >= R[role]; }
  function formData(form) { var o = {}; $$('[name]', form).forEach(function (f) { o[f.name] = f.type === 'checkbox' ? f.checked : f.value; }); return o; }
  function busy(btn, on, label) { if (!btn) return; if (on) { btn.dataset.l = btn.innerHTML; btn.disabled = true; btn.textContent = label || 'Saving…'; } else { btn.disabled = false; btn.innerHTML = btn.dataset.l || btn.innerHTML; } }

  /* ---------------------------------------------------------------- auth screens */
  function authCard(inner) { return '<div class="auth"><div class="auth-card"><img class="logo" src="/assets/img/logo.png" alt="Growfiiy">' + inner + '</div></div>'; }
  function showLogin(note) {
    app.innerHTML = authCard('<h1>Sign in</h1><p class="sub">Growfiiy admin panel</p><div class="msg ' + (note ? 'info' : '') + '">' + esc(note || '') + '</div>' +
      '<form id="f" novalidate><div class="field"><label for="e">Email</label><input type="email" id="e" name="email" autocomplete="username" required></div>' +
      '<div class="field"><label for="p">Password</label><input type="password" id="p" name="password" autocomplete="current-password" required></div>' +
      '<div class="msg err" id="m" role="alert"></div><button class="btn btn-dark" type="submit">Sign in</button></form>');
    $('#e').focus();
    $('#f').addEventListener('submit', function (e) {
      e.preventDefault(); var b = $('button', this); busy(b, true, 'Signing in…'); $('#m').textContent = '';
      api('POST', '/api/auth/login', formData(this)).then(function () { boot(); }).catch(function (er) { $('#m').textContent = er.message; busy(b, false); });
    });
  }
  function showSetup() {
    app.innerHTML = authCard('<h1>Create the owner account</h1><p class="sub">First-time setup. Enter the setup code you were given, then choose your own password. The code works only once.</p>' +
      '<form id="f" novalidate><div class="field"><label for="c">Setup code</label><input type="text" id="c" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="GF-XXXXXX-XXXXXX-…" required></div>' +
      '<div class="field"><label for="n">Your name</label><input type="text" id="n" name="name" autocomplete="name" required></div>' +
      '<div class="field"><label for="e">Email</label><input type="email" id="e" name="email" autocomplete="username" required></div>' +
      '<div class="field"><label for="p">Password</label><input type="password" id="p" name="password" autocomplete="new-password" required><small>At least 10 characters, with letters and a number.</small></div>' +
      '<div class="msg err" id="m" role="alert"></div><button class="btn btn-dark" type="submit">Create account and sign in</button></form>');
    $('#f').addEventListener('submit', function (e) {
      e.preventDefault(); var b = $('button', this); busy(b, true, 'Creating…'); $('#m').textContent = '';
      api('POST', '/api/auth/setup', formData(this)).then(function () { boot(); }).catch(function (er) { $('#m').textContent = er.message; busy(b, false); });
    });
  }
  function passwordForm(forced) {
    return '<form id="pw" novalidate>' + (forced ? '<div class="msg info">You signed in with a temporary password. Choose your own password to continue.</div>' : '') +
      '<div class="field"><label for="pc">Current password</label><input type="password" id="pc" name="current" autocomplete="current-password" required></div>' +
      '<div class="field"><label for="pn">New password</label><input type="password" id="pn" name="password" autocomplete="new-password" required><small>At least 10 characters, with letters and a number.</small></div>' +
      '<div class="msg" id="pm" role="alert"></div><button class="btn btn-dark" type="submit">Change password</button></form>';
  }
  function bindPassword(after) {
    $('#pw').addEventListener('submit', function (e) {
      e.preventDefault(); var b = $('button', this), m = $('#pm'); busy(b, true); m.className = 'msg'; m.textContent = '';
      api('POST', '/api/auth/password', formData(this)).then(function () { m.className = 'msg ok'; m.textContent = 'Password changed.'; busy(b, false); $('#pw').reset(); if (after) after(); })
        .catch(function (er) { m.className = 'msg err'; m.textContent = er.message; busy(b, false); });
    });
  }
  function showForcedChange() {
    app.innerHTML = authCard('<h1>Set your password</h1><p class="sub">Signed in as ' + esc(me.email) + '</p>' + passwordForm(true));
    bindPassword(function () { me.must_change = false; setTimeout(function () { boot(); }, 600); });
  }

  /* ---------------------------------------------------------------- shell */
  var NAV = [
    ['#/', 'Dashboard', 'home'], ['#/leads', 'Enquiries', 'inbox'], ['#/audits', 'Audit requests', 'radar'], ['#/visits', 'Visits', 'chart'],
    ['#/pages', 'Pages', 'file'], ['#/blog', 'Blog', 'pen'], ['#/users', 'Users', 'users'], ['#/account', 'My account', 'user']
  ];
  function shell() {
    var links = NAV.map(function (n) { return '<a href="' + n[0] + '" data-nav="' + n[0] + '">' + icon(n[2]) + '<span>' + n[1] + '</span>' + (n[0] === '#/leads' || n[0] === '#/audits' ? '<span class="badge" data-badge="' + n[0] + '" hidden></span>' : '') + '</a>'; }).join('');
    app.innerHTML = '<div class="shell"><nav class="side" aria-label="Admin"><div class="brand"><img src="/assets/img/logo-white.png" alt="Growfiiy"><span>admin</span></div>' + links +
      '<a href="/" target="_blank" rel="noopener">' + icon('ext') + '<span>View website</span></a>' +
      '<div class="who"><b>' + esc(me.name) + '</b>' + esc(me.email) + '<br><span class="pill ' + esc(me.role) + '">' + esc(me.role) + '</span></div></nav>' +
      '<div><div class="topbar"><button type="button" id="menu" aria-label="Open menu" aria-expanded="false">' + icon('menu') + '</button><img src="/assets/img/logo-white.png" alt="Growfiiy"></div>' +
      '<main class="main" id="view" tabindex="-1"></main></div></div>';
    $('#menu').addEventListener('click', function () { var o = !document.body.classList.contains('menu-open'); document.body.classList.toggle('menu-open', o); this.setAttribute('aria-expanded', o); });
    $('.side').addEventListener('click', function (e) { if (e.target.closest('a')) document.body.classList.remove('menu-open'); });
    document.addEventListener('click', function (e) { if (document.body.classList.contains('menu-open') && !e.target.closest('.side,#menu')) document.body.classList.remove('menu-open'); });
  }
  function setNav(hash) {
    var base = '#/' + (hash.split('/')[1] || '');
    if (base === '#/lead') base = cache.lastList || '#/leads';
    $$('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === base) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function badges(counts) {
    var n = { enquiry: 0, audit: 0 };
    (counts || []).forEach(function (c) { if (c.status === 'new') n[c.kind] = (n[c.kind] || 0) + c.n; });
    [['#/leads', n.enquiry], ['#/audits', n.audit]].forEach(function (x) { var b = $('[data-badge="' + x[0] + '"]'); if (b) { b.hidden = !x[1]; b.textContent = x[1]; } });
  }
  function view(html) { var v = $('#view'); v.innerHTML = html; return v; }
  function loading() { view('<div class="empty">Loading…</div>'); }
  function errorView(e) { view('<div class="msg err">' + esc(e.message) + '</div>'); }

  /* ---------------------------------------------------------------- chart */
  function chart(series) {
    var W = 720, H = 200, pad = 26, n = series.length;
    var max = Math.max(1, Math.max.apply(null, series.map(function (s) { return s.views; })));
    var step = (W - pad) / n, bw = Math.max(2, step * 0.62);
    var nice = Math.pow(10, Math.floor(Math.log10(max))); var top = Math.ceil(max / nice) * nice;
    var g = '';
    [0, .5, 1].forEach(function (f) { var y = H - 20 - f * (H - 34); g += '<line x1="' + pad + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#E4E7EB"/><text x="0" y="' + (y + 4) + '" font-size="10" fill="#5A626E">' + Math.round(top * f) + '</text>'; });
    var bars = '', pts = [];
    series.forEach(function (s, i) {
      var x = pad + i * step + (step - bw) / 2, h = (s.views / top) * (H - 34), y = H - 20 - h;
      bars += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, s.views ? 1 : 0).toFixed(1) + '" rx="2" fill="#101418"><title>' + s.day + ': ' + s.views + ' views, ' + s.visitors + ' visitors</title></rect>';
      pts.push((x + bw / 2).toFixed(1) + ',' + (H - 20 - (s.visitors / top) * (H - 34)).toFixed(1));
      if (n <= 31 ? i % Math.ceil(n / 8) === 0 : i % Math.ceil(n / 8) === 0) bars += '<text x="' + (x + bw / 2) + '" y="' + (H - 4) + '" font-size="10" text-anchor="middle" fill="#5A626E">' + s.day.slice(5).replace('-', '/') + '</text>';
    });
    var line = '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#FFC800" stroke-width="2.5" stroke-linejoin="round"/>';
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Page views and visitors per day">' + g + bars + line + '</svg>' +
      '<div class="legend"><span><i class="l1"></i>Page views</span><span><i class="l2"></i>Visitors</span></div></div>';
  }
  function topTable(rows, label, fmt) {
    if (!rows || !rows.length) return '<div class="empty">No data yet</div>';
    var max = rows[0].n || 1;
    return '<table class="tbl"><thead><tr><th>' + label + '</th><th class="num">Views</th></tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td>' + (fmt ? fmt(r.key) : esc(r.key)) + '<progress class="bar" max="' + max + '" value="' + r.n + '"></progress></td><td class="num">' + num(r.n) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function delta(cur, prev) {
    if (!prev) return '<span class="delta">' + (cur ? 'new' : '–') + '</span>';
    var p = Math.round((cur - prev) / prev * 100);
    return '<span class="delta ' + (p > 0 ? 'up' : p < 0 ? 'down' : '') + '">' + (p > 0 ? '+' : '') + p + '% vs previous</span>';
  }
  var COUNTRY = { IN: 'India', US: 'United States', GB: 'United Kingdom', AE: 'UAE', AU: 'Australia', CA: 'Canada', SG: 'Singapore', DE: 'Germany', SA: 'Saudi Arabia', NP: 'Nepal', BD: 'Bangladesh' };

  /* ---------------------------------------------------------------- dashboard */
  function dashboard() {
    loading();
    Promise.all([api('GET', '/api/admin/stats?days=30'), api('GET', '/api/admin/leads?page=1')]).then(function (r) {
      var s = r[0]; badges(r[1].counts);
      var recent = s.recent.length ? '<table class="tbl"><tbody>' + s.recent.map(function (l) {
        return '<tr class="click" data-href="#/lead/' + l.id + '"><td><b>' + esc(l.name || l.website || l.phone) + '</b><span class="sub">' + esc(l.service || '') + ' · ' + when(l.created_at) + '</span></td><td class="num">' + (l.kind === 'audit' ? '<span class="pill audit">Audit</span> ' : '') + '<span class="pill ' + esc(l.status) + '">' + esc(l.status) + '</span></td></tr>';
      }).join('') + '</tbody></table>' : '<div class="empty">No leads yet. New enquiries and audit requests appear here.</div>';
      view('<div class="head"><div><h1>Dashboard</h1><p>Last 30 days · India time</p></div><a class="btn btn-sm" href="#/visits">Full visit report</a></div>' +
        '<div class="kpis">' +
        '<a class="kpi hot" href="#/leads"><small>New leads waiting</small><b>' + num(s.newLeads) + '</b><span class="delta">not contacted yet</span></a>' +
        '<a class="kpi" href="#/visits"><small>Visitors</small><b>' + num(s.totals.visitors) + '</b>' + delta(s.totals.visitors, s.previous.visitors) + '</a>' +
        '<a class="kpi" href="#/visits"><small>Page views</small><b>' + num(s.totals.views) + '</b>' + delta(s.totals.views, s.previous.views) + '</a>' +
        '<a class="kpi" href="#/leads"><small>Enquiries</small><b>' + num(s.totals.leads) + '</b>' + delta(s.totals.leads, s.previous.leads) + '</a>' +
        '<a class="kpi" href="#/audits"><small>Audit requests</small><b>' + num(s.totals.audits) + '</b>' + delta(s.totals.audits, s.previous.audits) + '</a></div>' +
        '<div class="cols"><div class="card"><h2>Visits per day</h2>' + chart(s.series) + '<p class="legend">Today: ' + num(s.today.visitors) + ' visitors, ' + num(s.today.views) + ' page views</p></div>' +
        '<div class="card"><div class="row"><h2>Latest leads</h2><span class="spacer"></span><a class="btn btn-sm" href="#/leads">All</a></div>' + recent + '</div></div>' +
        '<div class="cols3 mt"></div>');
      var c3 = $('.cols3');
      c3.innerHTML = '<div class="card"><h2>Top pages</h2>' + topTable(s.pages.slice(0, 6), 'Page') + '</div><div class="card"><h2>Where visitors came from</h2>' + topTable(s.referrers.slice(0, 6), 'Source') + '</div><div class="card"><h2>Devices</h2>' + topTable(s.devices, 'Device') + '</div>';
    }).catch(errorView);
  }

  /* ---------------------------------------------------------------- leads */
  var STAT = ['new', 'contacted', 'proposal', 'won', 'lost', 'spam'];
  function leadsView(kind) {
    var key = kind === 'audit' ? '#/audits' : '#/leads';
    cache.lastList = key;
    var st = cache['f' + kind] || { status: '', q: '', page: 1 };
    cache['f' + kind] = st;
    var title = kind === 'audit' ? 'Audit requests' : 'Enquiries';
    var sub = kind === 'audit' ? 'Free audit requests from the banner card on the home and service pages.' : 'Messages from the enquiry forms on the contact and service pages.';
    view('<div class="head"><div><h1>' + title + '</h1><p>' + sub + '</p></div><a class="btn btn-sm" id="csv" href="#">' + icon('down') + 'Download CSV</a></div>' +
      '<div class="card"><div class="chips" id="chips"></div><div class="toolbar"><input type="search" id="q" placeholder="Search name, phone, email, website" value="' + esc(st.q) + '" aria-label="Search leads"></div><div id="list"><div class="empty">Loading…</div></div><div class="row" id="pager"></div></div>');
    function qs() { return 'kind=' + kind + (st.status ? '&status=' + st.status : '') + (st.q ? '&q=' + encodeURIComponent(st.q) : ''); }
    function load() {
      $('#csv').href = '/api/admin/leads.csv?' + qs();
      api('GET', '/api/admin/leads?' + qs() + '&page=' + st.page).then(function (d) {
        badges(d.counts);
        var c = {}; d.counts.forEach(function (x) { if (x.kind === kind) c[x.status] = (c[x.status] || 0) + x.n; });
        var all = Object.keys(c).reduce(function (a, k) { return a + c[k]; }, 0);
        $('#chips').innerHTML = '<button class="chip" data-s="" aria-pressed="' + (!st.status) + '">All<b>' + all + '</b></button>' + STAT.map(function (s) { return '<button class="chip" data-s="' + s + '" aria-pressed="' + (st.status === s) + '">' + s[0].toUpperCase() + s.slice(1) + '<b>' + (c[s] || 0) + '</b></button>'; }).join('');
        if (!d.rows.length) { $('#list').innerHTML = '<div class="empty">' + (all ? 'No leads match this filter.' : 'No ' + title.toLowerCase() + ' yet. They will appear here as soon as someone sends the form.') + '</div>'; $('#pager').innerHTML = ''; return; }
        var tbl = '<div class="tbl-wrap"><table class="tbl leads"><thead><tr><th>Received</th><th>Contact</th><th>Website</th><th>Service</th><th>Status</th></tr></thead><tbody>' + d.rows.map(function (l) {
          return '<tr class="click" data-href="#/lead/' + l.id + '"><td>' + when(l.created_at) + '<span class="sub">' + esc(l.country) + '</span></td><td><b>' + esc(l.name || '–') + '</b><span class="sub">' + esc(l.phone) + (l.email ? ' · ' + esc(l.email) : '') + '</span></td><td>' + esc(l.website || '–') + '</td><td>' + esc(l.service) + '<span class="sub">' + esc(l.page) + '</span></td><td><span class="pill ' + esc(l.status) + '">' + esc(l.status) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>';
        var cards = '<div class="leadlist">' + d.rows.map(function (l) {
          return '<a class="lead-item" href="#/lead/' + l.id + '"><span class="t"><b>' + esc(l.name || l.website || l.phone) + '</b><span class="pill ' + esc(l.status) + '">' + esc(l.status) + '</span></span><p>' + esc([l.phone, l.website, l.service].filter(Boolean).join(' · ')) + '</p><p>' + when(l.created_at) + '</p></a>';
        }).join('') + '</div>';
        $('#list').innerHTML = tbl + cards;
        var pages = Math.ceil(d.total / d.per);
        $('#pager').innerHTML = pages > 1 ? '<button class="btn btn-sm" id="prev" ' + (st.page <= 1 ? 'disabled' : '') + '>Previous</button><span>Page ' + st.page + ' of ' + pages + ' · ' + d.total + ' leads</span><button class="btn btn-sm" id="next" ' + (st.page >= pages ? 'disabled' : '') + '>Next</button>' : '<span class="legend">' + d.total + ' lead' + (d.total === 1 ? '' : 's') + '</span>';
        if ($('#prev')) $('#prev').onclick = function () { st.page--; load(); };
        if ($('#next')) $('#next').onclick = function () { st.page++; load(); };
      }).catch(function (e) { $('#list').innerHTML = '<div class="msg err">' + esc(e.message) + '</div>'; });
    }
    $('#chips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; st.status = b.getAttribute('data-s'); st.page = 1; load(); });
    var t; $('#q').addEventListener('input', function () { clearTimeout(t); var v = this.value; t = setTimeout(function () { st.q = v.trim(); st.page = 1; load(); }, 300); });
    load();
  }
  function waLink(phone) { var d = String(phone || '').replace(/\D/g, ''); if (d.length === 10) d = '91' + d; return d.length >= 11 ? 'https://wa.me/' + d : ''; }
  function leadView(id) {
    loading();
    api('GET', '/api/admin/leads/' + id).then(function (d) {
      var l = d.lead, wa = waLink(l.phone);
      var site = l.website ? (/^https?:\/\//i.test(l.website) ? l.website : 'https://' + l.website) : '';
      var rows = [['Received', fullDate(l.created_at)], ['Type', l.kind === 'audit' ? 'Free audit request' : 'Enquiry'], ['Name', l.name], ['Phone / WhatsApp', l.phone], ['Email', l.email], ['Website', l.website], ['Service', l.service], ['Message', l.message], ['Sent from page', l.page], ['Country', COUNTRY[l.country] || l.country], ['Last updated', l.updated_by ? fullDate(l.updated_at) + ' by ' + l.updated_by : '']]
        .filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
      view('<a class="back" href="' + (cache.lastList || '#/leads') + '">' + icon('back') + ' Back to list</a>' +
        '<div class="head"><div><h1>' + esc(l.name || l.website || 'Lead #' + l.id) + '</h1><p>' + (l.kind === 'audit' ? '<span class="pill audit">Audit request</span> ' : '') + '<span class="pill ' + esc(l.status) + '">' + esc(l.status) + '</span> · #' + l.id + '</p></div></div>' +
        '<div class="cols"><div class="card detail"><dl>' + rows + '</dl><div class="contact-btns">' +
        (wa ? '<a class="btn btn-yellow" href="' + wa + '" target="_blank" rel="noopener">WhatsApp</a>' : '') +
        (l.phone ? '<a class="btn" href="tel:' + esc(l.phone.replace(/[^\d+]/g, '')) + '">Call</a>' : '') +
        (l.email ? '<a class="btn" href="mailto:' + esc(l.email) + '">Email</a>' : '') +
        (site ? '<a class="btn" href="' + esc(site) + '" target="_blank" rel="noopener noreferrer">Open website</a>' : '') + '</div></div>' +
        '<div class="card"><h2>Follow-up</h2><form id="lf"><div class="field"><label for="ls">Status</label><select id="ls" name="status"' + (can('editor') ? '' : ' disabled') + '>' + STAT.map(function (s) { return '<option value="' + s + '"' + (s === l.status ? ' selected' : '') + '>' + s[0].toUpperCase() + s.slice(1) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="ln">Notes</label><textarea id="ln" name="notes" rows="6" placeholder="What was discussed, next step, follow-up date"' + (can('editor') ? '' : ' disabled') + '>' + esc(l.notes) + '</textarea></div>' +
        '<div class="msg" id="lm"></div>' + (can('editor') ? '<button class="btn btn-dark" type="submit">Save</button>' : '<p class="legend">Viewers can read leads but not change them.</p>') + '</form>' +
        (me.role === 'owner' ? '<hr class="sep"><button class="btn btn-danger btn-sm" id="ld">Delete this lead</button>' : '') + '</div></div>');
      if ($('#lf') && can('editor')) $('#lf').addEventListener('submit', function (e) {
        e.preventDefault(); var b = $('button', this); busy(b, true);
        api('PATCH', '/api/admin/leads/' + id, formData(this)).then(function () { busy(b, false); toast('Lead saved'); leadView(id); }).catch(function (er) { busy(b, false); $('#lm').className = 'msg err'; $('#lm').textContent = er.message; });
      });
      if ($('#ld')) $('#ld').onclick = function () {
        if (!window.confirm('Delete this lead permanently? This cannot be undone.')) return;
        api('DELETE', '/api/admin/leads/' + id).then(function () { toast('Lead deleted'); location.hash = cache.lastList || '#/leads'; }).catch(function (er) { toast(er.message); });
      };
    }).catch(errorView);
  }

  /* ---------------------------------------------------------------- visits */
  function visits() {
    var days = cache.days || 30;
    view('<div class="head"><div><h1>Visits</h1><p>Counted on growfiiy.com itself, without cookies. Bots and crawlers are left out. Google Analytics will show similar but not identical numbers.</p></div>' +
      '<div class="chips" id="range">' + [7, 30, 90, 365].map(function (d) { return '<button class="chip" data-d="' + d + '" aria-pressed="' + (d === days) + '">' + (d === 365 ? '12 months' : d + ' days') + '</button>'; }).join('') + '</div></div><div id="vb"><div class="empty">Loading…</div></div>');
    $('#range').onclick = function (e) { var b = e.target.closest('.chip'); if (b) { cache.days = +b.getAttribute('data-d'); visits(); } };
    api('GET', '/api/admin/stats?days=' + days).then(function (s) {
      var vpv = s.totals.visitors ? (s.totals.views / s.totals.visitors).toFixed(1) : '0';
      var conv = s.totals.visitors ? ((s.totals.leads + s.totals.audits) / s.totals.visitors * 100).toFixed(1) : '0';
      $('#vb').innerHTML = '<div class="kpis"><div class="kpi"><small>Visitors</small><b>' + num(s.totals.visitors) + '</b>' + delta(s.totals.visitors, s.previous.visitors) + '</div>' +
        '<div class="kpi"><small>Page views</small><b>' + num(s.totals.views) + '</b>' + delta(s.totals.views, s.previous.views) + '</div>' +
        '<div class="kpi"><small>Pages per visitor</small><b>' + vpv + '</b></div>' +
        '<div class="kpi"><small>Leads</small><b>' + num(s.totals.leads + s.totals.audits) + '</b><span class="delta">' + s.totals.leads + ' enquiries, ' + s.totals.audits + ' audits</span></div>' +
        '<div class="kpi"><small>Visitors who sent a form</small><b>' + conv + '%</b></div></div>' +
        '<div class="card"><h2>Per day</h2>' + chart(s.series) + '</div>' +
        '<div class="cols mt"><div class="card"><h2>Pages</h2>' + topTable(s.pages, 'Page', function (k) { return '<a href="' + esc(k) + '" target="_blank" rel="noopener">' + esc(k) + '</a>'; }) + '</div>' +
        '<div class="stack"><div class="card"><h2>Sources</h2>' + topTable(s.referrers, 'Website') + '</div><div class="card"><h2>Countries</h2>' + topTable(s.countries, 'Country', function (k) { return esc(COUNTRY[k] || k); }) + '</div><div class="card"><h2>Devices</h2>' + topTable(s.devices, 'Device') + '</div></div></div>';
    }).catch(function (e) { $('#vb').innerHTML = '<div class="msg err">' + esc(e.message) + '</div>'; });
  }

  /* ---------------------------------------------------------------- pages */
  function pages() {
    loading();
    api('GET', '/api/admin/pages').then(function (d) {
      var groups = {}; d.pages.forEach(function (p) { (groups[p.kind] = groups[p.kind] || []).push(p); });
      var html = '<div class="head"><div><h1>Pages</h1><p>' + d.pages.length + ' pages in the sitemap. Views are from the last 30 days. Title and description checks follow Google\'s usual display lengths.</p></div></div>';
      ['Home', 'Page', 'Service', 'Blog post'].forEach(function (k) {
        if (!groups[k]) return;
        html += '<div class="card"><h2>' + (k === 'Page' ? 'Main pages' : k === 'Service' ? 'Service pages' : k === 'Blog post' ? 'Blog posts' : 'Home page') + '</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Page</th><th>SEO checks</th><th class="num">Views</th></tr></thead><tbody>' +
          groups[k].map(function (p) {
            var tl = p.title.length, dl = p.desc.length;
            var tc = tl <= 60 ? '<span class="pill ok">Title ' + tl + '</span>' : '<span class="pill warn">Title ' + tl + ' (long)</span>';
            var dc = dl >= 120 && dl <= 160 ? '<span class="pill ok">Description ' + dl + '</span>' : '<span class="pill warn">Description ' + dl + '</span>';
            return '<tr><td><a href="' + esc(p.path) + '" target="_blank" rel="noopener"><b>' + esc(p.h1 || p.title) + '</b></a><span class="sub">' + esc(p.path) + '</span><span class="sub">' + esc(p.title) + '</span></td><td>' + tc + ' ' + dc + '<span class="sub">Updated ' + esc(p.lastmod) + '</span></td><td class="num">' + num(p.views30) + '</td></tr>';
          }).join('') + '</tbody></table></div></div>';
      });
      html += '<div class="card"><h2>Changing page text</h2><p class="legend">Service and main page text is part of the site\'s design code. Ask for wording changes and they will be made and published for you. Blog posts can be written and edited here, under Blog.</p></div>';
      view(html);
    }).catch(errorView);
  }

  /* ---------------------------------------------------------------- blog */
  var TAGS = ['SEO', 'Analytics', 'Websites', 'Google Ads', 'Apps', 'Shopify', 'Search Console'];
  var SVCS = [['website-development', 'Website development'], ['landing-page-development', 'Landing pages'], ['seo', 'SEO'], ['web-application-development', 'Web apps'], ['app-development', 'Mobile apps'], ['shopify-development', 'Shopify'], ['ga4-setup', 'GA4 setup'], ['google-tag-manager', 'Tag Manager'], ['google-search-console', 'Search Console'], ['google-ads', 'Google Ads']];
  function setupCard() {
    return '<div class="card"><h2>Publishing setup (one time)</h2><p>To publish from this panel, the panel needs permission to save files to your website\'s GitHub repository. Until then you can read posts here but not change them.</p><ol class="steps">' +
      '<li>On GitHub, open <b>Settings → Developer settings → Fine-grained personal access tokens → Generate new token</b>. Name it <code>growfiiy-admin</code>, choose <b>Only select repositories → growfiiy-website</b>, and under <b>Repository permissions</b> set <b>Contents</b> to <b>Read and write</b>. Generate it and copy it.</li>' +
      '<li>In Cloudflare, open <b>Workers &amp; Pages → growfiiy-website → Settings → Variables and secrets → Add</b>. Type <b>Secret</b>, name <code>GITHUB_TOKEN</code>, paste the token as the value, and deploy.</li>' +
      '<li>Come back here and reload. This card disappears when it works.</li></ol></div>';
  }
  function blog() {
    loading();
    Promise.all([api('GET', '/api/admin/posts'), api('GET', '/api/admin/deploys')]).then(function (r) {
      var d = r[0], c = r[1];
      var rows = d.posts.map(function (p) {
        return '<tr><td><b>' + esc(p.title) + '</b><span class="sub">/blog/' + esc(p.slug) + '</span></td><td>' + esc(p.date) + (p.time ? ' ' + esc(p.time) : '') + '<span class="sub">' + esc(p.read) + '</span></td><td><span class="pill">' + esc(p.tag) + '</span></td><td class="num"><div class="row"><a class="btn btn-sm" href="/blog/' + esc(p.slug) + '" target="_blank" rel="noopener">View</a>' + (can('editor') ? '<a class="btn btn-sm btn-dark" href="#/blog/edit/' + esc(p.slug) + '">Edit</a>' : '') + '</div></td></tr>';
      }).join('');
      view('<div class="head"><div><h1>Blog</h1><p>' + d.posts.length + ' published posts. New posts go live about 2 minutes after you publish.</p></div>' + (can('editor') && d.connected ? '<a class="btn btn-dark" href="#/blog/new">' + icon('plus') + 'New post</a>' : '') + '</div>' +
        (d.connected ? '' : setupCard()) +
        '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Post</th><th>Published</th><th>Tag</th><th class="num"></th></tr></thead><tbody>' + (rows || '<tr><td colspan="4" class="empty">No posts yet</td></tr>') + '</tbody></table></div></div>' +
        (c.connected ? '<div class="card"><h2>Latest website updates</h2><p class="legend">Each update rebuilds and publishes the site. Scheduled posts and changes made for you appear here too.</p><table class="tbl"><tbody>' + (c.commits || []).map(function (x) { return '<tr><td>' + esc(x.message) + '<span class="sub">' + esc(x.author) + ' · ' + when(x.date) + '</span></td><td class="num"><code>' + esc(x.sha) + '</code></td></tr>'; }).join('') + '</tbody></table></div>' : ''));
    }).catch(errorView);
  }
  function slugify(t) { return t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').slice(0, 8).join('-'); }
  function todayIST() { return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10); }
  function editor(slug) {
    loading();
    var load = slug ? api('GET', '/api/admin/posts/' + slug) : Promise.resolve({ post: null, connected: true });
    load.then(function (d) {
      var p = d.post || { slug: '', title: '', seo_title: '', desc: '', date: todayIST(), time: new Date(Date.now() + 330 * 60000).toISOString().slice(11, 16), tag: 'SEO', answer: '', howto: null, sections: [{ h: '', p: [''] }], sources: [], services: [] };
      var isNew = !d.post;
      view('<a class="back" href="#/blog">' + icon('back') + ' Back to blog</a><div class="head"><div><h1>' + (isNew ? 'New blog post' : 'Edit post') + '</h1><p>Follow the blog guide: plain language, real sources, no invented numbers. Links inside text: <code>[anchor text](/services/seo)</code>, bold: <code>**text**</code>.</p></div></div>' +
        '<form id="pf" novalidate><div class="cols"><div class="stack">' +
        '<div class="card"><h2>Headline and search</h2>' +
        '<div class="field"><label for="t">Title (shown on the page)</label><input type="text" id="t" name="title" value="' + esc(p.title) + '" maxlength="90"><small class="counter" data-for="t" data-max="70"></small></div>' +
        '<div class="field"><label for="st">SEO title (what people search, shown in Google)</label><input type="text" id="st" name="seo_title" value="' + esc(p.seo_title) + '" maxlength="70"><small class="counter" data-for="st" data-max="60"></small></div>' +
        '<div class="field"><label for="ds">Meta description</label><textarea id="ds" name="desc" rows="3" maxlength="170">' + esc(p.desc) + '</textarea><small class="counter" data-for="ds" data-min="140" data-max="158"></small></div>' +
        '<div class="field"><label for="an">Short answer (40 to 60 words, shown at the top and quoted by Google and AI)</label><textarea id="an" name="answer" rows="4">' + esc(p.answer) + '</textarea><small class="counter" data-for="an" data-words="40-60"></small></div></div>' +
        '<div class="card"><div class="row"><h2>Sections</h2><span class="spacer"></span><button type="button" class="btn btn-sm" id="addsec">' + icon('plus') + 'Add section</button></div><p class="legend">Separate paragraphs with an empty line. List items: one per line.</p><div id="secs"></div></div>' +
        '<div class="card"><h2>Steps (optional)</h2><div class="field"><label for="hw">For how-to posts. One step per line: <code>Step name | what to do</code></label><textarea id="hw" rows="5">' + esc((p.howto || []).map(function (s) { return s.name + ' | ' + s.text; }).join('\n')) + '</textarea></div></div>' +
        '<div class="card"><h2>Sources</h2><div class="field"><label for="so">Pages the facts came from. One per line: <code>Title | https://…</code></label><textarea id="so" rows="4">' + esc((p.sources || []).map(function (s) { return s.title + ' | ' + s.url; }).join('\n')) + '</textarea></div></div>' +
        '</div><div class="stack"><div class="card"><h2>Publish</h2>' +
        '<div class="field"><label for="sl">URL slug</label><input type="text" id="sl" name="slug" value="' + esc(p.slug) + '" spellcheck="false"><small>growfiiy.com/blog/<b id="slp">' + esc(p.slug) + '</b></small></div>' +
        '<div class="grid2"><div class="field"><label for="dt">Date</label><input type="date" id="dt" name="date" value="' + esc(p.date) + '"></div><div class="field"><label for="tm">Time (IST)</label><input type="time" id="tm" name="time" value="' + esc(p.time || '10:00') + '"></div></div>' +
        '<div class="field"><label for="tg">Tag</label><select id="tg" name="tag">' + TAGS.map(function (t) { return '<option' + (t === p.tag ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><span class="field-l">Related services (up to 3)</span><div class="svc-checks">' + SVCS.map(function (s) { return '<label class="check"><input type="checkbox" value="' + s[0] + '" data-svc' + ((p.services || []).indexOf(s[0]) >= 0 ? ' checked' : '') + '>' + s[1] + '</label>'; }).join('') + '</div></div>' +
        '<p class="legend" id="wc"></p><div class="msg" id="pm" role="alert"></div>' +
        '<div class="row"><button class="btn btn-dark" type="submit">' + (isNew ? 'Publish post' : 'Save and republish') + '</button>' + (!isNew && me.role !== 'viewer' ? '<button type="button" class="btn btn-danger btn-sm" id="del">Remove post</button>' : '') + '</div>' +
        (d.source === 'live' ? '<p class="legend">Loaded from the live site.</p>' : '') + '</div></div></div></form>');
      var secs = $('#secs');
      function secHTML(s, i) {
        var lt = s.ol ? 'ol' : s.ul ? 'ul' : '';
        return '<div class="sec" data-sec><div class="row"><h3>Section ' + (i + 1) + '</h3><span class="spacer"></span><button type="button" class="btn btn-sm" data-up>↑</button><button type="button" class="btn btn-sm btn-danger" data-rm>Remove</button></div>' +
          '<div class="field"><label>Heading (a statement, not a question)</label><input type="text" data-h value="' + esc(s.h) + '"></div>' +
          '<div class="field"><label>Paragraphs</label><textarea data-p rows="6">' + esc((s.p || []).join('\n\n')) + '</textarea></div>' +
          '<div class="grid2"><div class="field"><label>List after the text</label><select data-lt><option value="">No list</option><option value="ul"' + (lt === 'ul' ? ' selected' : '') + '>Bullet list</option><option value="ol"' + (lt === 'ol' ? ' selected' : '') + '>Numbered list</option></select></div></div>' +
          '<div class="field"><label>List items</label><textarea data-li rows="3">' + esc((s.ol || s.ul || []).join('\n')) + '</textarea></div></div>';
      }
      function readSecs() {
        return $$('[data-sec]', secs).map(function (el) {
          return { h: $('[data-h]', el).value, p: $('[data-p]', el).value.split(/\n\s*\n/).map(function (x) { return x.replace(/\s*\n\s*/g, ' ').trim(); }).filter(Boolean), listType: $('[data-lt]', el).value, list: $('[data-lt]', el).value ? $('[data-li]', el).value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) : [] };
        });
      }
      function drawSecs(list) { secs.innerHTML = list.map(secHTML).join(''); }
      drawSecs(p.sections && p.sections.length ? p.sections : [{ h: '', p: [''] }]);
      $('#addsec').onclick = function () { var l = readSecs(); l.push({ h: '', p: [''] }); drawSecs(l.map(function (s) { var o = { h: s.h, p: s.p }; if (s.listType) o[s.listType] = s.list; return o; })); counters(); };
      secs.addEventListener('click', function (e) {
        var el = e.target.closest('[data-sec]'); if (!el) return;
        var all = $$('[data-sec]', secs), i = all.indexOf(el), l = readSecs().map(function (s) { var o = { h: s.h, p: s.p }; if (s.listType) o[s.listType] = s.list; return o; });
        if (e.target.closest('[data-rm]')) { if (l.length > 1 && window.confirm('Remove this section?')) { l.splice(i, 1); drawSecs(l); } }
        else if (e.target.closest('[data-up]') && i > 0) { var t = l[i - 1]; l[i - 1] = l[i]; l[i] = t; drawSecs(l); }
        counters();
      });
      var slugTouched = !isNew;
      $('#sl').addEventListener('input', function () { slugTouched = true; $('#slp').textContent = this.value; });
      $('#t').addEventListener('input', function () { if (!slugTouched) { $('#sl').value = slugify(this.value); $('#slp').textContent = $('#sl').value; } });
      function words(s) { return s.split(/\s+/).filter(Boolean).length; }
      function counters() {
        $$('.counter').forEach(function (c) {
          var f = $('#' + c.getAttribute('data-for')), v = f.value.trim();
          if (c.hasAttribute('data-words')) { var r = c.getAttribute('data-words').split('-'), w = words(v); c.textContent = w + ' words (aim for ' + r[0] + ' to ' + r[1] + ')'; c.className = 'counter ' + (w >= +r[0] && w <= +r[1] ? '' : 'warn'); return; }
          var mx = +c.getAttribute('data-max'), mn = +(c.getAttribute('data-min') || 0);
          c.textContent = v.length + ' characters (' + (mn ? mn + ' to ' : 'up to ') + mx + ')'; c.className = 'counter ' + (v.length > mx || v.length < mn ? 'warn' : '');
        });
        var total = words($('#an').value) + readSecs().reduce(function (a, s) { return a + words(s.h) + words(s.p.join(' ')) + words(s.list.join(' ')); }, 0);
        $('#wc').textContent = total + ' words · about ' + Math.max(1, Math.round(total / 220)) + ' min read · aim for 700 to 1,300 words';
      }
      $('#pf').addEventListener('input', counters); counters();
      $('#pf').addEventListener('submit', function (e) {
        e.preventDefault();
        var svc = $$('[data-svc]:checked').map(function (x) { return x.value; });
        if (svc.length > 3) { $('#pm').className = 'msg err'; $('#pm').textContent = 'Choose up to 3 related services.'; return; }
        var post = formData(this);
        delete post.undefined;
        post.sections = readSecs(); post.services = svc; post.updated = todayIST();
        post.howto = $('#hw').value.split('\n').map(function (l) { var i = l.indexOf('|'); return i > 0 ? { name: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } : null; }).filter(Boolean);
        post.sources = $('#so').value.split('\n').map(function (l) { var i = l.lastIndexOf('|'); return i > 0 ? { title: l.slice(0, i).trim(), url: l.slice(i + 1).trim() } : null; }).filter(Boolean);
        var b = $('button[type=submit]', this), m = $('#pm'); busy(b, true, 'Publishing…'); m.className = 'msg'; m.textContent = '';
        api('PUT', '/api/admin/posts/' + (slug || post.slug || 'new-post') + (isNew ? '?new=1' : ''), post).then(function (r) {
          busy(b, false); m.className = 'msg ok';
          m.innerHTML = 'Saved. The website is rebuilding and the post will be live in about 2 minutes at <a href="/blog/' + esc(r.post.slug) + '" target="_blank" rel="noopener">/blog/' + esc(r.post.slug) + '</a>.';
          if (isNew || r.post.slug !== slug) history.replaceState(null, '', '#/blog/edit/' + r.post.slug);
          slug = r.post.slug; isNew = false;
        }).catch(function (er) {
          busy(b, false); m.className = 'msg err';
          m.innerHTML = er.data && er.data.errors ? '<b>Please fix:</b><ul>' + er.data.errors.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : esc(er.message);
        });
      });
      if ($('#del')) $('#del').onclick = function () {
        if (!window.confirm('Remove this post from the website? It will be deleted from the site within about 2 minutes.')) return;
        api('DELETE', '/api/admin/posts/' + slug).then(function () { toast('Post removed. The site is rebuilding.'); location.hash = '#/blog'; }).catch(function (er) { $('#pm').className = 'msg err'; $('#pm').textContent = er.message; });
      };
    }).catch(errorView);
  }

  /* ---------------------------------------------------------------- users */
  function users() {
    loading();
    Promise.all([api('GET', '/api/admin/users'), me.role === 'owner' ? api('GET', '/api/admin/activity') : Promise.resolve({ activity: null })]).then(function (r) {
      var list = r[0].users, act = r[1].activity, owner = me.role === 'owner';
      var rows = list.map(function (u) {
        return '<tr><td><b>' + esc(u.name) + '</b>' + (u.id === me.id ? ' <span class="pill">you</span>' : '') + '<span class="sub">' + esc(u.email) + '</span></td><td><span class="pill ' + esc(u.role) + '">' + esc(u.role) + '</span>' + (u.active ? '' : ' <span class="pill lost">switched off</span>') + (u.must_change ? ' <span class="pill warn">temporary password</span>' : '') + '</td><td>' + (u.last_login ? when(u.last_login) : 'never') + '<span class="sub">added ' + esc((u.created_at || '').slice(0, 10)) + (u.created_by && u.created_by !== 'setup' ? ' by ' + esc(u.created_by) : '') + '</span></td>' +
          '<td class="num">' + (owner && u.id !== me.id ? '<button class="btn btn-sm" data-edit="' + u.id + '">Edit</button>' : '') + '</td></tr>';
      }).join('');
      view('<div class="head"><div><h1>Users</h1><p>Who can sign in to this panel. <b>Owner</b>: everything, including users. <b>Editor</b>: leads and blog. <b>Viewer</b>: read only.</p></div></div>' +
        '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>User</th><th>Role</th><th>Last sign-in</th><th class="num"></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
        (owner ? '<div class="card" id="uform"></div>' : '<div class="card"><p class="legend">Only owners can add or change users.</p></div>') +
        (act ? '<div class="card"><h2>Activity log</h2><p class="legend">The last 100 sign-ins and changes made in this panel.</p><div class="tbl-wrap"><table class="tbl"><tbody>' + (act.length ? act.map(function (a) { return '<tr><td>' + esc(a.action) + (a.detail ? '<span class="sub">' + esc(a.detail) + '</span>' : '') + '</td><td>' + esc(a.user) + '<span class="sub">' + when(a.ts) + '</span></td></tr>'; }).join('') : '<tr><td class="empty">Nothing yet</td></tr>') + '</tbody></table></div></div>' : ''));
      if (!owner) return;
      function form(u) {
        var f = $('#uform');
        f.innerHTML = '<h2>' + (u ? 'Edit ' + esc(u.name) : 'Add a user') + '</h2><form id="uf" novalidate><div class="grid2">' +
          '<div class="field"><label for="un">Name</label><input type="text" id="un" name="name" value="' + esc(u ? u.name : '') + '" required></div>' +
          '<div class="field"><label for="ue">Email (used to sign in)</label><input type="email" id="ue" name="email" value="' + esc(u ? u.email : '') + '"' + (u ? ' disabled' : '') + ' required></div>' +
          '<div class="field"><label for="ur">Role</label><select id="ur" name="role">' + ['viewer', 'editor', 'owner'].map(function (r) { return '<option value="' + r + '"' + ((u ? u.role : 'editor') === r ? ' selected' : '') + '>' + r[0].toUpperCase() + r.slice(1) + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="up">' + (u ? 'New temporary password (leave empty to keep)' : 'Temporary password') + '</label><input type="text" id="up" name="password" autocomplete="off" spellcheck="false"><small>Share it with them privately. They must change it at first sign-in.</small></div></div>' +
          (u ? '<label class="check"><input type="checkbox" name="active"' + (u.active ? ' checked' : '') + '> Can sign in</label>' : '') +
          '<div class="msg" id="um" role="alert"></div><div class="row"><button class="btn btn-dark" type="submit">' + (u ? 'Save changes' : 'Add user') + '</button>' + (u ? '<button type="button" class="btn btn-sm" id="ucancel">Cancel</button><span class="spacer"></span><button type="button" class="btn btn-sm btn-danger" id="udel">Delete user</button>' : '') + '</div></form>';
        $('#uf').addEventListener('submit', function (e) {
          e.preventDefault(); var d = formData(this), b = $('button[type=submit]', this), m = $('#um'); busy(b, true); m.className = 'msg'; m.textContent = '';
          if (u && !d.password) delete d.password;
          (u ? api('PATCH', '/api/admin/users/' + u.id, d) : api('POST', '/api/admin/users', d)).then(function () { toast(u ? 'User updated' : 'User added'); users(); })
            .catch(function (er) { busy(b, false); m.className = 'msg err'; m.textContent = er.message; });
        });
        if (u) {
          $('#ucancel').onclick = function () { form(null); };
          $('#udel').onclick = function () { if (window.confirm('Delete ' + u.email + '? They will no longer be able to sign in.')) api('DELETE', '/api/admin/users/' + u.id).then(function () { toast('User deleted'); users(); }).catch(function (er) { $('#um').className = 'msg err'; $('#um').textContent = er.message; }); };
          f.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      form(null);
      $('#view .tbl').addEventListener('click', function (e) { var b = e.target.closest('[data-edit]'); if (b) form(list.filter(function (x) { return x.id === +b.getAttribute('data-edit'); })[0]); });
    }).catch(errorView);
  }

  /* ---------------------------------------------------------------- account */
  function account() {
    view('<div class="head"><div><h1>My account</h1><p>' + esc(me.name) + ' · ' + esc(me.email) + ' · <span class="pill ' + esc(me.role) + '">' + esc(me.role) + '</span></p></div><button class="btn" id="out">Sign out</button></div>' +
      '<div class="cols"><div class="card"><h2>Change password</h2>' + passwordForm(false) + '</div><div class="card"><h2>Good to know</h2><ul class="legend-list"><li>Sessions last 7 days on each device.</li><li>Changing your password signs you out on your other devices.</li><li>Ten wrong passwords in 15 minutes lock sign-in from that connection for 15 minutes.</li></ul></div></div>');
    bindPassword();
    $('#out').onclick = function () { api('POST', '/api/auth/logout', {}).then(function () { me = null; showLogin('You are signed out.'); }); };
  }

  /* ---------------------------------------------------------------- router */
  function route() {
    if (!me) return;
    var h = location.hash || '#/';
    setNav(h);
    var p = h.slice(2).split('/');
    window.scrollTo(0, 0);
    if (p[0] === '' ) dashboard();
    else if (p[0] === 'leads') leadsView('enquiry');
    else if (p[0] === 'audits') leadsView('audit');
    else if (p[0] === 'lead' && p[1]) leadView(p[1]);
    else if (p[0] === 'visits') visits();
    else if (p[0] === 'pages') pages();
    else if (p[0] === 'blog' && p[1] === 'new') editor(null);
    else if (p[0] === 'blog' && p[1] === 'edit' && p[2]) editor(p[2]);
    else if (p[0] === 'blog') blog();
    else if (p[0] === 'users') users();
    else if (p[0] === 'account') account();
    else dashboard();
    var v = $('#view'); if (v) v.focus({ preventScroll: true });
  }
  app.addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-href]');
    if (tr && !e.target.closest('a,button')) location.hash = tr.getAttribute('data-href');
  });
  window.addEventListener('hashchange', route);

  function boot() {
    api('GET', '/api/auth/state').then(function (s) {
      if (s.setup) return showSetup();
      if (!s.user) return showLogin();
      me = s.user;
      if (me.must_change) return showForcedChange();
      shell(); route();
    }).catch(function (e) { app.innerHTML = authCard('<h1>Can\'t reach the server</h1><p class="sub">' + esc(e.message) + '</p><button class="btn btn-dark" type="button">Try again</button>'); $('.auth .btn').onclick = function () { location.reload(); }; });
  }
  boot();
})();
