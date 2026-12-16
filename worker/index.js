/**
 * Growfiiy backend: serves the static site and runs the admin API.
 *
 *   POST /api/lead            public: saves an enquiry or free-audit request, then emails the person an auto-reply (Resend)
 *   POST /api/hit             public: counts a page view (no cookies)
 *   /api/auth/*               login, logout, first-owner setup, password change
 *   /api/admin/*              admin panel data (needs a login session)
 *
 * Everything else is a static file from the repo (env.ASSETS).
 * Data lives in the D1 database bound as env.DB. Tables are created on first use.
 */

const ROLES = { viewer: 1, editor: 2, owner: 3 };
const SESSION_DAYS = 7;
const PBKDF2_ITER = 100000;
const enc = new TextEncoder();

/* ------------------------------------------------------------------ helpers */
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
const fail = (msg, status = 400) => json({ ok: false, error: msg }, status);
const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const now = () => new Date().toISOString();
const dayIST = (d = new Date()) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const randomToken = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
async function sha256(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join(''); }
async function pbkdf2(password, saltB64, iterations = PBKDF2_ITER) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = Uint8Array.from(atob(saltB64.replace(/-/g, '+').replace(/_/g, '/') + '=='.slice(0, (4 - saltB64.length % 4) % 4)), (c) => c.charCodeAt(0));
  return b64url(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function body(req) { try { return await req.json(); } catch { return null; } }
function cookie(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
function passwordProblem(p) {
  if (typeof p !== 'string' || p.length < 10) return 'Use at least 10 characters.';
  if (p.length > 200) return 'That password is too long.';
  if (!/[a-zA-Z]/.test(p) || !/[0-9]/.test(p)) return 'Use letters and at least one number.';
  return '';
}

/* ------------------------------------------------------------------ database */
let ready = false;
async function init(env) {
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
      role TEXT NOT NULL, pass_hash TEXT NOT NULL, salt TEXT NOT NULL, iterations INTEGER NOT NULL, must_change INTEGER DEFAULT 0,
      active INTEGER DEFAULT 1, created_at TEXT, created_by TEXT, last_login TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL, created_at TEXT, expires_at TEXT, ua TEXT)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS attempts (ip TEXT, ts INTEGER)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT, day TEXT, kind TEXT,
      name TEXT, email TEXT, phone TEXT, website TEXT, service TEXT, message TEXT, page TEXT, country TEXT, ip TEXT,
      status TEXT DEFAULT 'new', notes TEXT DEFAULT '', updated_at TEXT, updated_by TEXT)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS leads_day ON leads(day)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS stats (day TEXT, dim TEXT, key TEXT, n INTEGER, PRIMARY KEY (day, dim, key))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS visitors (day TEXT, hash TEXT, PRIMARY KEY (day, hash))`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS activity (id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, user TEXT, action TEXT, detail TEXT)`),
  ]);
  ready = true;
}
async function metaValue(env, k, make) {
  const row = await env.DB.prepare('SELECT v FROM meta WHERE k=?').bind(k).first();
  if (row) return row.v;
  const v = make();
  await env.DB.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)').bind(k, v).run();
  return (await env.DB.prepare('SELECT v FROM meta WHERE k=?').bind(k).first()).v;
}
async function ipHash(env, req) {
  const salt = await metaValue(env, 'ip_salt', () => randomToken(24));
  return (await sha256(salt + (req.headers.get('cf-connecting-ip') || 'local'))).slice(0, 32);
}
async function log(env, user, action, detail = '') {
  await env.DB.prepare('INSERT INTO activity (ts, user, action, detail) VALUES (?, ?, ?, ?)').bind(now(), user, action, String(detail).slice(0, 300)).run();
}

/* ------------------------------------------------------------------ public: leads and visits */
/* ---------- Auto-reply to the person who filled the form (Resend) ----------
 * Needs the Worker secret RESEND_API_KEY and growfiiy.com verified in Resend.
 * Without the secret nothing is sent and the lead is still saved as before. */
const AUTO_FROM = 'Growfiiy <info@growfiiy.com>';
const AUTO_REPLY_TO = 'info@growfiiy.com';
const esc = (t) => String(t || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function autoReplyContent(lead, kind) {
  const first = (lead.name || '').trim().split(/\s+/)[0] || '';
  const greet = first ? `Dear ${first},` : 'Hello,';
  const audit = kind === 'audit' || /audit/i.test(lead.service);
  const svc = lead.service && !/audit/i.test(lead.service) ? lead.service : '';
  const subject = audit ? 'Your free website audit request | Growfiiy'
    : `Thank you for your enquiry${svc ? ' about ' + svc : ''} | Growfiiy`;
  const paras = audit
    ? ['Thank you for requesting a free website audit from Growfiiy. We have received your details.',
       'Our team will review your website for speed, mobile experience, SEO and tracking, and share a written summary of the improvements we recommend. There is no cost and no obligation.']
    : [`Thank you for contacting Growfiiy${svc ? ' about ' + svc : ''}. We have received your enquiry, and a member of our team will be in touch with you.`,
       'If your project is a good fit, we will send you a written proposal covering the scope, timeline and investment. No work begins until you have reviewed and approved it.'];
  const outro = 'If you would like to add anything to your enquiry, simply reply to this email.';
  const contact = { phone: '+91 6200954509', tel: '+916200954509', wa: 'https://wa.me/916200954509', mail: 'info@growfiiy.com', web: 'https://growfiiy.com' };
  const text = [greet, '', ...paras.flatMap((p) => [p, '']), outro, '', 'Kind regards,', '', 'Team Growfiiy',
    `Phone / WhatsApp: ${contact.phone}`, `Email: ${contact.mail}`, contact.web, '', '---',
    'You received this email because your address was submitted through a form on growfiiy.com.'].join('\n');
  const P = 'margin:0 0 16px;font-size:15px;line-height:1.65;color:#2B3138';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#F4F4F2;font-family:Helvetica,Arial,sans-serif;color:#101418">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F4F2"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E6E6E2;border-radius:12px;overflow:hidden">
<tr><td style="padding:28px 40px 22px;border-bottom:1px solid #EEEEEA"><a href="${contact.web}" style="text-decoration:none"><img src="https://growfiiy.com/assets/img/logo.png" width="140" height="55" alt="Growfiiy" style="display:block;border:0;width:140px;height:55px;font-size:22px;font-weight:bold;color:#101418"></a></td></tr>
<tr><td style="padding:32px 40px 8px">
<p style="${P}">${esc(greet)}</p>
${paras.map((p) => `<p style="${P}">${esc(p)}</p>`).join('\n')}
<p style="${P}">${esc(outro)}</p>
<p style="margin:28px 0 4px;font-size:15px;line-height:1.6;color:#2B3138">Kind regards,</p>
<p style="margin:0 0 10px;font-size:15px;line-height:1.5;color:#101418"><strong>Team Growfiiy</strong></p>
<p style="margin:0 0 24px"><img src="https://growfiiy.com/assets/img/logo.png" width="92" height="36" alt="Growfiiy" style="display:block;border:0;width:92px;height:36px"></p>
</td></tr>
<tr><td style="padding:20px 40px 26px;background:#FAFAF8;border-top:1px solid #EEEEEA;font-size:13px;line-height:1.7;color:#5B6168">
<a href="tel:${contact.tel}" style="color:#101418;text-decoration:none">${contact.phone}</a> &nbsp;&middot;&nbsp;
<a href="${contact.wa}" style="color:#101418;text-decoration:none">WhatsApp</a> &nbsp;&middot;&nbsp;
<a href="mailto:${contact.mail}" style="color:#101418;text-decoration:none">${contact.mail}</a> &nbsp;&middot;&nbsp;
<a href="${contact.web}" style="color:#101418;text-decoration:none">growfiiy.com</a><br>
Website development &middot; SEO &middot; App development</td></tr>
</table>
<p style="max-width:600px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#8A8F95;text-align:center">You received this email because your address was submitted through a form on growfiiy.com. If this wasn't you, please ignore this message.</p>
</td></tr></table></body></html>`;
  return { subject, text, html };
}
async function sendAutoReply(env, lead, kind) {
  if (!env.RESEND_API_KEY || !lead.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return;
  const { subject, text, html } = autoReplyContent(lead, kind);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: AUTO_FROM, to: [lead.email], reply_to: AUTO_REPLY_TO, subject, text, html }),
    });
    if (!r.ok) console.error('auto-reply failed', r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.error('auto-reply error', e && e.message); }
}

async function saveLead(req, env, ctx) {
  const d = await body(req);
  if (!d) return fail('Bad request');
  if (d.botcheck) return json({ ok: true });
  const ip = await ipHash(env, req);
  const recent = await env.DB.prepare("SELECT COUNT(*) AS c FROM leads WHERE ip=? AND created_at > ?").bind(ip, new Date(Date.now() - 3600e3).toISOString()).first();
  if (recent.c >= 6) return fail('Too many requests', 429);
  const kind = d.kind === 'audit' ? 'audit' : 'enquiry';
  const lead = {
    name: str(d.name, 120), email: str(d.email, 200), phone: str(d.phone, 40), website: str(d.website, 300),
    service: str(d.service, 120), message: str(d.message, 4000), page: str(d.page, 200),
  };
  if (!lead.phone && !lead.email) return fail('Phone or email is required');
  await env.DB.prepare(`INSERT INTO leads (created_at, day, kind, name, email, phone, website, service, message, page, country, ip, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(now(), dayIST(), kind, lead.name, lead.email, lead.phone, lead.website, lead.service, lead.message, lead.page,
      (req.cf && req.cf.country) || '', ip, now()).run();
  if (ctx && ctx.waitUntil) ctx.waitUntil(sendAutoReply(env, lead, kind));
  return json({ ok: true });
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|monitor|curl|wget|python|axios|node-fetch/i;
async function countHit(req, env) {
  const ua = req.headers.get('user-agent') || '';
  if (BOT.test(ua)) return new Response(null, { status: 204 });
  const d = await body(req);
  if (!d) return new Response(null, { status: 204 });
  let path = str(d.p, 120).split('?')[0].split('#')[0].replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  if (!/^\/[a-z0-9\-\/]*$/i.test(path) || path.startsWith('/admin') || path.startsWith('/api')) return new Response(null, { status: 204 });
  path = path.toLowerCase();
  const day = dayIST();
  const salt = await metaValue(env, 'visit_salt_' + day, () => randomToken(24));
  const vh = (await sha256(salt + (req.headers.get('cf-connecting-ip') || '') + ua)).slice(0, 24);
  const ins = await env.DB.prepare('INSERT OR IGNORE INTO visitors (day, hash) VALUES (?, ?)').bind(day, vh).run();
  let ref = '';
  try { const r = new URL(str(d.r, 500)); if (!/(^|\.)growfiiy\.com$/.test(r.hostname) && r.hostname !== new URL(req.url).hostname) ref = r.hostname.replace(/^www\./, ''); } catch {}
  const device = /iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : 'Desktop';
  const country = (req.cf && req.cf.country) || 'Unknown';
  const up = (dim, key) => env.DB.prepare('INSERT INTO stats (day, dim, key, n) VALUES (?, ?, ?, 1) ON CONFLICT(day, dim, key) DO UPDATE SET n = n + 1').bind(day, dim, key);
  const q = [up('views', 'all'), up('page', path), up('device', device), up('country', country), up('ref', ref || '(direct)')];
  if (ins.meta && ins.meta.changes) q.push(up('visitors', 'all'));
  await env.DB.batch(q);
  if (Math.random() < 0.02) { // tidy old rows now and then
    const cut = dayIST(new Date(Date.now() - 400 * 864e5)), vcut = dayIST(new Date(Date.now() - 3 * 864e5));
    await env.DB.batch([env.DB.prepare('DELETE FROM stats WHERE day < ?').bind(cut), env.DB.prepare('DELETE FROM visitors WHERE day < ?').bind(vcut),
      env.DB.prepare("DELETE FROM meta WHERE k LIKE 'visit_salt_%' AND k < ?").bind('visit_salt_' + vcut),
      env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()), env.DB.prepare('DELETE FROM attempts WHERE ts < ?').bind(Date.now() - 864e5)]);
  }
  return new Response(null, { status: 204 });
}

/* ------------------------------------------------------------------ auth */
async function currentUser(req, env) {
  const token = cookie(req, 'gf_admin');
  if (!token) return null;
  const sid = await sha256(token);
  const u = await env.DB.prepare(`SELECT u.id, u.email, u.name, u.role, u.must_change, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.id = ? AND u.active = 1`).bind(sid).first();
  if (!u || u.expires_at < now()) return null;
  u.sid = sid;
  return u;
}
async function startSession(env, req, userId) {
  const token = randomToken(32);
  const exp = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await env.DB.prepare('INSERT INTO sessions (id, user_id, created_at, expires_at, ua) VALUES (?, ?, ?, ?, ?)')
    .bind(await sha256(token), userId, now(), exp, str(req.headers.get('user-agent') || '', 200)).run();
  await env.DB.prepare('UPDATE users SET last_login = ? WHERE id = ?').bind(now(), userId).run();
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `gf_admin=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}${secure}`;
}
async function makeHash(password) {
  const salt = randomToken(16);
  return { salt, iterations: PBKDF2_ITER, pass_hash: await pbkdf2(password, salt) };
}
const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, must_change: !!u.must_change });

async function authRoutes(req, env, path) {
  if (path === '/api/auth/state' && req.method === 'GET') {
    const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM users').first();
    const u = await currentUser(req, env);
    return json({ ok: true, setup: c.c === 0, user: u ? publicUser(u) : null });
  }
  if (req.method !== 'POST') return fail('Not found', 404);
  const ip = await ipHash(env, req);

  if (path === '/api/auth/setup') {
    const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM users').first();
    if (c.c > 0) return fail('Setup is already done. Please sign in.', 403);
    const d = await body(req) || {};
    const tries = await env.DB.prepare('SELECT COUNT(*) AS c FROM attempts WHERE ip = ? AND ts > ?').bind(ip, Date.now() - 900e3).first();
    if (tries.c >= 8) return fail('Too many attempts. Wait 15 minutes and try again.', 429);
    if (!env.SETUP_CODE_HASH || !safeEqual(await sha256(str(d.code, 100).toUpperCase()), env.SETUP_CODE_HASH)) {
      await env.DB.prepare('INSERT INTO attempts (ip, ts) VALUES (?, ?)').bind(ip, Date.now()).run();
      return fail('That setup code is not right.', 403);
    }
    const name = str(d.name, 80), email = str(d.email, 200).toLowerCase();
    if (!name) return fail('Enter your name.');
    if (!validEmail(email)) return fail('Enter a valid email address.');
    const pp = passwordProblem(d.password); if (pp) return fail(pp);
    const h = await makeHash(d.password);
    const r = await env.DB.prepare(`INSERT INTO users (email, name, role, pass_hash, salt, iterations, created_at, created_by) VALUES (?, ?, 'owner', ?, ?, ?, ?, 'setup')`)
      .bind(email, name, h.pass_hash, h.salt, h.iterations, now()).run();
    await log(env, email, 'Created the owner account');
    return json({ ok: true }, 200, { 'set-cookie': await startSession(env, req, r.meta.last_row_id) });
  }

  if (path === '/api/auth/login') {
    const tries = await env.DB.prepare('SELECT COUNT(*) AS c FROM attempts WHERE ip = ? AND ts > ?').bind(ip, Date.now() - 900e3).first();
    if (tries.c >= 10) return fail('Too many failed sign-ins. Wait 15 minutes and try again.', 429);
    const d = await body(req) || {};
    const email = str(d.email, 200).toLowerCase();
    const u = await env.DB.prepare('SELECT * FROM users WHERE email = ? AND active = 1').bind(email).first();
    const hash = u ? await pbkdf2(String(d.password || ''), u.salt, u.iterations) : await pbkdf2('x', 'AAAAAAAAAAAAAAAAAAAAAA');
    if (!u || !safeEqual(hash, u.pass_hash)) {
      await env.DB.prepare('INSERT INTO attempts (ip, ts) VALUES (?, ?)').bind(ip, Date.now()).run();
      return fail('Email or password is not right.', 401);
    }
    await log(env, u.email, 'Signed in');
    return json({ ok: true, user: publicUser(u) }, 200, { 'set-cookie': await startSession(env, req, u.id) });
  }

  const u = await currentUser(req, env);
  if (!u) return fail('Please sign in.', 401);
  if (path === '/api/auth/logout') {
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(u.sid).run();
    return json({ ok: true }, 200, { 'set-cookie': 'gf_admin=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0' });
  }
  if (path === '/api/auth/password') {
    const d = await body(req) || {};
    const row = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(u.id).first();
    if (!safeEqual(await pbkdf2(String(d.current || ''), row.salt, row.iterations), row.pass_hash)) return fail('Your current password is not right.', 403);
    const pp = passwordProblem(d.password); if (pp) return fail(pp);
    const h = await makeHash(d.password);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET pass_hash = ?, salt = ?, iterations = ?, must_change = 0 WHERE id = ?').bind(h.pass_hash, h.salt, h.iterations, u.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?').bind(u.id, u.sid),
    ]);
    await log(env, u.email, 'Changed own password');
    return json({ ok: true });
  }
  return fail('Not found', 404);
}

/* ------------------------------------------------------------------ admin: stats */
async function stats(env, url) {
  const days = Math.min(Math.max(parseInt(url.searchParams.get('days') || '30', 10) || 30, 1), 365);
  const end = dayIST(), start = dayIST(new Date(Date.now() - (days - 1) * 864e5));
  const prevStart = dayIST(new Date(Date.now() - (2 * days - 1) * 864e5));
  const rows = (await env.DB.prepare('SELECT day, dim, key, n FROM stats WHERE day >= ? AND day <= ?').bind(prevStart, end).all()).results;
  const leadRows = (await env.DB.prepare('SELECT day, kind, COUNT(*) AS n FROM leads WHERE day >= ? GROUP BY day, kind').bind(prevStart).all()).results;
  const series = [];
  for (let i = days - 1; i >= 0; i--) series.push({ day: dayIST(new Date(Date.now() - i * 864e5)), views: 0, visitors: 0, leads: 0, audits: 0 });
  const byDay = Object.fromEntries(series.map((s) => [s.day, s]));
  const tot = { views: 0, visitors: 0, leads: 0, audits: 0 }, prev = { views: 0, visitors: 0, leads: 0, audits: 0 };
  const top = { page: {}, ref: {}, country: {}, device: {} };
  for (const r of rows) {
    const cur = r.day >= start;
    if (r.dim === 'views' || r.dim === 'visitors') {
      (cur ? tot : prev)[r.dim] += r.n;
      if (cur && byDay[r.day]) byDay[r.day][r.dim] += r.n;
    } else if (cur && top[r.dim]) top[r.dim][r.key] = (top[r.dim][r.key] || 0) + r.n;
  }
  for (const r of leadRows) {
    const cur = r.day >= start, k = r.kind === 'audit' ? 'audits' : 'leads';
    (cur ? tot : prev)[k] += r.n;
    if (cur && byDay[r.day]) byDay[r.day][k] += r.n;
  }
  const sortTop = (o, n = 10) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([key, n]) => ({ key, n }));
  const today = byDay[end] || { views: 0, visitors: 0, leads: 0, audits: 0 };
  const newLeads = await env.DB.prepare("SELECT COUNT(*) AS c FROM leads WHERE status = 'new'").first();
  const recent = (await env.DB.prepare('SELECT id, created_at, kind, name, phone, website, service, status FROM leads ORDER BY id DESC LIMIT 6').all()).results;
  return json({ ok: true, days, totals: tot, previous: prev, today, series, newLeads: newLeads.c, recent,
    pages: sortTop(top.page, 25), referrers: sortTop(top.ref), countries: sortTop(top.country), devices: sortTop(top.device) });
}

/* ------------------------------------------------------------------ admin: leads */
const STATUSES = ['new', 'contacted', 'proposal', 'won', 'lost', 'spam'];
function leadFilter(url) {
  const w = [], a = [];
  const kind = url.searchParams.get('kind'); if (kind === 'audit' || kind === 'enquiry') { w.push('kind = ?'); a.push(kind); }
  const st = url.searchParams.get('status'); if (STATUSES.includes(st)) { w.push('status = ?'); a.push(st); }
  const q = str(url.searchParams.get('q') || '', 100);
  if (q) { w.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR website LIKE ? OR service LIKE ? OR message LIKE ?)'); for (let i = 0; i < 6; i++) a.push('%' + q + '%'); }
  const from = url.searchParams.get('from'); if (/^\d{4}-\d{2}-\d{2}$/.test(from || '')) { w.push('day >= ?'); a.push(from); }
  const to = url.searchParams.get('to'); if (/^\d{4}-\d{2}-\d{2}$/.test(to || '')) { w.push('day <= ?'); a.push(to); }
  return { where: w.length ? 'WHERE ' + w.join(' AND ') : '', args: a };
}
const LEAD_COLS = 'id, created_at, day, kind, name, email, phone, website, service, message, page, country, status, notes, updated_at, updated_by';
async function leads(req, env, url, user, sub) {
  if (sub === '' && req.method === 'GET') {
    const f = leadFilter(url);
    const page = Math.max(parseInt(url.searchParams.get('page') || '1', 10) || 1, 1), per = 25;
    const total = await env.DB.prepare(`SELECT COUNT(*) AS c FROM leads ${f.where}`).bind(...f.args).first();
    const rows = (await env.DB.prepare(`SELECT ${LEAD_COLS} FROM leads ${f.where} ORDER BY id DESC LIMIT ? OFFSET ?`).bind(...f.args, per, (page - 1) * per).all()).results;
    const counts = (await env.DB.prepare('SELECT kind, status, COUNT(*) AS n FROM leads GROUP BY kind, status').all()).results;
    return json({ ok: true, total: total.c, page, per, rows, counts });
  }
  if (sub === '.csv' && req.method === 'GET') {
    const f = leadFilter(url);
    const rows = (await env.DB.prepare(`SELECT ${LEAD_COLS} FROM leads ${f.where} ORDER BY id DESC LIMIT 20000`).bind(...f.args).all()).results;
    const cols = LEAD_COLS.split(', ');
    const cell = (v) => { let s = v == null ? '' : String(v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const csv = '﻿' + cols.join(',') + '\r\n' + rows.map((r) => cols.map((c) => cell(r[c])).join(',')).join('\r\n');
    await log(env, user.email, 'Exported leads CSV', rows.length + ' rows');
    return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="growfiiy-leads-${dayIST()}.csv"`, 'cache-control': 'no-store' } });
  }
  const m = sub.match(/^\/(\d+)$/);
  if (!m) return fail('Not found', 404);
  const id = +m[1];
  if (req.method === 'GET') {
    const row = await env.DB.prepare(`SELECT ${LEAD_COLS} FROM leads WHERE id = ?`).bind(id).first();
    return row ? json({ ok: true, lead: row }) : fail('Lead not found', 404);
  }
  if (req.method === 'PATCH') {
    if (ROLES[user.role] < ROLES.editor) return fail('Viewers cannot change leads.', 403);
    const d = await body(req) || {};
    const row = await env.DB.prepare('SELECT status, notes FROM leads WHERE id = ?').bind(id).first();
    if (!row) return fail('Lead not found', 404);
    const status = STATUSES.includes(d.status) ? d.status : row.status;
    const notes = typeof d.notes === 'string' ? d.notes.slice(0, 4000) : row.notes;
    await env.DB.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ?, updated_by = ? WHERE id = ?').bind(status, notes, now(), user.email, id).run();
    if (status !== row.status) await log(env, user.email, 'Changed lead status', `#${id}: ${row.status} → ${status}`);
    return json({ ok: true });
  }
  if (req.method === 'DELETE') {
    if (user.role !== 'owner') return fail('Only owners can delete leads.', 403);
    await env.DB.prepare('DELETE FROM leads WHERE id = ?').bind(id).run();
    await log(env, user.email, 'Deleted lead', '#' + id);
    return json({ ok: true });
  }
  return fail('Not found', 404);
}

/* ------------------------------------------------------------------ admin: users */
async function users(req, env, user, sub) {
  if (req.method === 'GET' && sub === '') {
    const rows = (await env.DB.prepare('SELECT id, email, name, role, active, must_change, created_at, created_by, last_login FROM users ORDER BY id').all()).results;
    return json({ ok: true, users: rows });
  }
  if (user.role !== 'owner') return fail('Only owners can manage users.', 403);
  if (req.method === 'POST' && sub === '') {
    const d = await body(req) || {};
    const name = str(d.name, 80), email = str(d.email, 200).toLowerCase(), role = ROLES[d.role] ? d.role : '';
    if (!name) return fail('Enter a name.');
    if (!validEmail(email)) return fail('Enter a valid email address.');
    if (!role) return fail('Choose a role.');
    const pp = passwordProblem(d.password); if (pp) return fail('Temporary password: ' + pp);
    if (await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()) return fail('A user with this email already exists.');
    const h = await makeHash(d.password);
    await env.DB.prepare(`INSERT INTO users (email, name, role, pass_hash, salt, iterations, must_change, created_at, created_by) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`)
      .bind(email, name, role, h.pass_hash, h.salt, h.iterations, now(), user.email).run();
    await log(env, user.email, 'Created user', `${email} (${role})`);
    return json({ ok: true });
  }
  const m = sub.match(/^\/(\d+)$/);
  if (!m) return fail('Not found', 404);
  const id = +m[1];
  const target = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  if (!target) return fail('User not found', 404);
  const owners = (await env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'owner' AND active = 1").first()).c;
  const losesOwner = target.role === 'owner' && target.active && owners <= 1;
  if (req.method === 'PATCH') {
    const d = await body(req) || {};
    const role = ROLES[d.role] ? d.role : target.role;
    const active = typeof d.active === 'boolean' ? (d.active ? 1 : 0) : target.active;
    if (losesOwner && (role !== 'owner' || !active)) return fail('Keep at least one active owner.');
    if (id === user.id && !active) return fail('You cannot switch off your own account.');
    const q = [env.DB.prepare('UPDATE users SET role = ?, active = ?, name = ? WHERE id = ?').bind(role, active, str(d.name, 80) || target.name, id)];
    if (!active) q.push(env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id));
    if (d.password) {
      const pp = passwordProblem(d.password); if (pp) return fail('Temporary password: ' + pp);
      const h = await makeHash(d.password);
      q.push(env.DB.prepare('UPDATE users SET pass_hash = ?, salt = ?, iterations = ?, must_change = 1 WHERE id = ?').bind(h.pass_hash, h.salt, h.iterations, id));
      q.push(env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id));
    }
    await env.DB.batch(q);
    await log(env, user.email, 'Updated user', `${target.email}: role ${role}, ${active ? 'active' : 'switched off'}${d.password ? ', password reset' : ''}`);
    return json({ ok: true });
  }
  if (req.method === 'DELETE') {
    if (id === user.id) return fail('You cannot delete your own account.');
    if (losesOwner) return fail('Keep at least one active owner.');
    await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id), env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id)]);
    await log(env, user.email, 'Deleted user', target.email);
    return json({ ok: true });
  }
  return fail('Not found', 404);
}

/* ------------------------------------------------------------------ admin: pages and blog (GitHub) */
async function siteData(env, req, file) {
  const r = await env.ASSETS.fetch(new URL('/admin/data/' + file, req.url));
  return r.ok ? r.json() : null;
}
function gh(env, path, opts = {}) {
  return fetch(`${env.GITHUB_API || 'https://api.github.com'}/repos/${env.GITHUB_REPO}${path}`, {
    ...opts,
    headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, 'user-agent': 'growfiiy-admin', accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', ...(opts.headers || {}) },
  });
}
async function ghJson(env, path, opts) {
  const r = await gh(env, path, opts);
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.message || ('GitHub error ' + r.status)); e.status = r.status; throw e; }
  return d;
}
async function postFiles(env) {
  const list = await ghJson(env, `/contents/content/posts?ref=${env.GITHUB_BRANCH}`);
  return list.filter((f) => f.name.endsWith('.json'));
}
async function commit(env, message, changes) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await ghJson(env, `/git/ref/heads/${env.GITHUB_BRANCH}`);
    const base = await ghJson(env, `/git/commits/${ref.object.sha}`);
    const tree = await ghJson(env, '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree: changes }) });
    const c = await ghJson(env, '/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] }) });
    const r = await gh(env, `/git/refs/heads/${env.GITHUB_BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) });
    if (r.ok) return c.sha;
    if (r.status !== 422) throw new Error('GitHub refused the update (' + r.status + ')');
  }
  throw new Error('The repository changed while saving. Try again.');
}
const TAGS = ['SEO', 'Analytics', 'Websites', 'Google Ads', 'Apps', 'Shopify', 'Search Console'];
const SERVICES = ['website-development', 'landing-page-development', 'seo', 'web-application-development', 'app-development', 'shopify-development', 'ga4-setup', 'google-tag-manager', 'google-search-console', 'google-ads'];
function cleanPost(d) {
  const errs = [];
  const p = {
    slug: str(d.slug, 80).toLowerCase(), title: str(d.title, 120), seo_title: str(d.seo_title, 90), desc: str(d.desc, 200),
    date: str(d.date, 10), updated: str(d.updated, 10), time: str(d.time, 5) || '10:00', read: '', tag: str(d.tag, 30), answer: str(d.answer, 800),
    howto: null, sections: [], sources: [], services: [],
  };
  if (!/^[a-z0-9]+(-[a-z0-9]+){1,9}$/.test(p.slug)) errs.push('Slug: lowercase words joined by hyphens, like google-ads-tips.');
  if (!p.title || p.title.length > 90) errs.push('Title: write one, up to 90 characters.');
  if (!p.seo_title || p.seo_title.length > 70) errs.push('SEO title: write one, up to 70 characters.');
  if (p.desc.length < 70 || p.desc.length > 170) errs.push('Description: 70 to 170 characters (140 to 158 is best).');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) errs.push('Date: use YYYY-MM-DD.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.updated)) p.updated = p.date;
  if (!/^\d{2}:\d{2}$/.test(p.time)) p.time = '10:00';
  if (!TAGS.includes(p.tag)) errs.push('Tag: choose one from the list.');
  if (p.answer.split(/\s+/).filter(Boolean).length < 15) errs.push('Short answer: write at least 15 words.');
  for (const s of Array.isArray(d.sections) ? d.sections.slice(0, 12) : []) {
    const h = str(s.h, 140), paras = (Array.isArray(s.p) ? s.p : []).map((x) => str(x, 3000)).filter(Boolean).slice(0, 20);
    const items = (Array.isArray(s.list) ? s.list : []).map((x) => str(x, 600)).filter(Boolean).slice(0, 30);
    if (!h && !paras.length) continue;
    const sec = { h, p: paras };
    if (items.length) sec[s.listType === 'ol' ? 'ol' : 'ul'] = items;
    p.sections.push(sec);
  }
  if (!p.sections.length) errs.push('Sections: add at least one section with a heading and text.');
  if (p.sections.some((s) => !s.h)) errs.push('Sections: every section needs a heading.');
  const steps = (Array.isArray(d.howto) ? d.howto : []).map((s) => ({ name: str(s.name, 140), text: str(s.text, 800) })).filter((s) => s.name && s.text).slice(0, 15);
  p.howto = steps.length ? steps : null;
  for (const s of Array.isArray(d.sources) ? d.sources.slice(0, 10) : []) {
    const title = str(s.title, 200), url = str(s.url, 500);
    if (title && /^https:\/\//.test(url)) p.sources.push({ title, url });
  }
  p.services = (Array.isArray(d.services) ? d.services : []).filter((s) => SERVICES.includes(s)).slice(0, 3);
  const words = [p.answer, ...p.sections.flatMap((s) => [s.h, ...s.p, ...(s.ul || s.ol || [])])].join(' ').split(/\s+/).filter(Boolean).length;
  p.read = Math.max(1, Math.round(words / 220)) + ' min read';
  return { post: p, errs, words };
}
async function posts(req, env, user, sub, url) {
  const connected = !!env.GITHUB_TOKEN;
  const isNew = url.searchParams.get('new') === '1';
  if (req.method === 'GET' && sub === '') {
    const live = (await siteData(env, req, 'posts.json')) || [];
    return json({ ok: true, connected, posts: live });
  }
  const m = sub.match(/^\/([a-z0-9-]+)$/);
  if (!m) return fail('Not found', 404);
  const slug = m[1];
  if (req.method === 'GET') {
    if (connected) {
      try {
        const f = (await postFiles(env)).find((x) => x.name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.json$/, '') === slug);
        if (f) {
          const raw = await gh(env, `/contents/${f.path}?ref=${env.GITHUB_BRANCH}`, { headers: { accept: 'application/vnd.github.raw+json' } });
          if (raw.ok) return json({ ok: true, connected, source: 'github', post: await raw.json() });
        }
      } catch (e) { /* fall back to the live copy */ }
    }
    const live = ((await siteData(env, req, 'posts.json')) || []).find((p) => p.slug === slug);
    return live ? json({ ok: true, connected, source: 'live', post: live }) : fail('Post not found', 404);
  }
  if (ROLES[user.role] < ROLES.editor) return fail('Viewers cannot change posts.', 403);
  if (!connected) return fail('Connect GitHub first (see Blog > Publishing setup).', 409);
  try {
    const files = await postFiles(env);
    const old = files.find((x) => x.name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.json$/, '') === slug);
    if (req.method === 'PUT') {
      const { post, errs, words } = cleanPost(await body(req) || {});
      if (errs.length) return json({ ok: false, error: errs.join(' '), errors: errs }, 400);
      const name = `content/posts/${post.date}-${post.slug}.json`;
      const clash = files.find((x) => x.name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.json$/, '') === post.slug);
      if ((post.slug !== slug || isNew) && clash) return fail('Another post already uses this slug. Change the URL slug.');
      const changes = [{ path: name, mode: '100644', type: 'blob', content: JSON.stringify(post, null, 2) + '\n' }];
      if (old && old.path !== name) changes.push({ path: old.path, mode: '100644', type: 'blob', sha: null });
      if (old && post.slug !== slug) changes.push(...(await htmlRemoval(env, slug)));
      const sha = await commit(env, `${old ? 'Update' : 'Publish'} blog post: ${post.title} (from admin panel by ${user.email})`, changes);
      await log(env, user.email, old ? 'Updated blog post' : 'Published blog post', post.slug);
      return json({ ok: true, commit: sha, words, post });
    }
    if (req.method === 'DELETE') {
      if (!old) return fail('Post not found', 404);
      const changes = [{ path: old.path, mode: '100644', type: 'blob', sha: null }, ...(await htmlRemoval(env, slug))];
      const sha = await commit(env, `Remove blog post: ${slug} (from admin panel by ${user.email})`, changes);
      await log(env, user.email, 'Removed blog post', slug);
      return json({ ok: true, commit: sha });
    }
  } catch (e) {
    return fail(e.status === 401 || e.status === 403 ? 'GitHub refused the token. Check that it is valid and can write to the repository.' : e.message, 502);
  }
  return fail('Not found', 404);
}
async function htmlRemoval(env, slug) {
  const r = await gh(env, `/contents/blog/${slug}.html?ref=${env.GITHUB_BRANCH}`);
  return r.ok ? [{ path: `blog/${slug}.html`, mode: '100644', type: 'blob', sha: null }] : [];
}
async function deploys(env) {
  if (!env.GITHUB_TOKEN) return json({ ok: true, connected: false, commits: [] });
  try {
    const c = await ghJson(env, `/commits?sha=${env.GITHUB_BRANCH}&per_page=8`);
    return json({ ok: true, connected: true, commits: c.map((x) => ({ sha: x.sha.slice(0, 7), message: x.commit.message.split('\n')[0], date: x.commit.author.date, author: x.commit.author.name })) });
  } catch (e) { return json({ ok: true, connected: true, error: e.message, commits: [] }); }
}

/* ------------------------------------------------------------------ router */
async function admin(req, env, url, path) {
  const user = await currentUser(req, env);
  if (!user) return fail('Please sign in.', 401);
  const sub = path.replace(/^\/api\/admin/, '');
  if (user.must_change && sub !== '/me') return fail('Change your temporary password first.', 403);
  if (sub === '/me') return json({ ok: true, user: publicUser(user) });
  if (sub === '/stats' && req.method === 'GET') return stats(env, url);
  if (sub.startsWith('/leads')) return leads(req, env, url, user, sub.slice(6));
  if (sub.startsWith('/users')) return users(req, env, user, sub.slice(6));
  if (sub.startsWith('/posts')) return posts(req, env, user, sub.slice(6), url);
  if (sub === '/pages' && req.method === 'GET') {
    const pages = (await siteData(env, req, 'pages.json')) || [];
    const since = dayIST(new Date(Date.now() - 29 * 864e5));
    const v = (await env.DB.prepare("SELECT key, SUM(n) AS n FROM stats WHERE dim = 'page' AND day >= ? GROUP BY key").bind(since).all()).results;
    const views = Object.fromEntries(v.map((r) => [r.key, r.n]));
    return json({ ok: true, pages: pages.map((p) => ({ ...p, views30: views[p.path] || 0 })) });
  }
  if (sub === '/deploys' && req.method === 'GET') return deploys(env);
  if (sub === '/activity' && req.method === 'GET') {
    if (user.role !== 'owner') return fail('Only owners can see the activity log.', 403);
    return json({ ok: true, activity: (await env.DB.prepare('SELECT ts, user, action, detail FROM activity ORDER BY id DESC LIMIT 100').all()).results });
  }
  return fail('Not found', 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const path = url.pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      const origin = req.headers.get('origin');
      if (origin && origin !== url.origin) return fail('Forbidden', 403);
      if (!origin && !path.startsWith('/api/hit')) return fail('Forbidden', 403);
    }
    try {
      await init(env);
      if (path === '/api/lead' && req.method === 'POST') return await saveLead(req, env, ctx);
      if (path === '/api/hit' && req.method === 'POST') return await countHit(req, env);
      if (path.startsWith('/api/auth/')) return await authRoutes(req, env, path);
      if (path.startsWith('/api/admin/')) return await admin(req, env, url, path);
      return fail('Not found', 404);
    } catch (e) {
      console.error(e && e.stack || e);
      return fail('Something went wrong on the server.', 500);
    }
  },
};
