/* ANNUAL MATCHING CAMPAIGN 2026 - office admin page (hidden, password protected)
   Loaded by footer.js (PAGES[ADMIN_AID]) on a hidden ChabadOne page on jewishriverside.com.

   Everything goes through the campaign's Apps Script (the "Annual Matching Campaign 2026" Sheet's script, admin-assist):
   POST { action: 'campaignAdmin', pw, op, data }. The password is checked THERE (Script property
   CAMP_ADMIN_PASSWORD, 10 wrong tries lock it for 15 minutes). This file is public and holds no password:
   what someone types is kept only in this browser tab (sessionStorage) until they sign out or close it.
   Dec 20, 2026 (needs Apps Script 2026-12-20a): "Keep me signed in on this computer" (on by default). After a good password the
   Apps Script answers with a signed pass that lasts 30 days (never the password); it is kept in localStorage, so new tabs and a
   restarted browser stay signed in. Sign out, 30 days, or a new password ends it.

   - Add a gift by hand: check, cash, Venmo, PayPal, Zelle, pledge, stock, DAF, other. One time, monthly or
     split, anonymous, donor wall name, dedication, matched or not. These go to the Sheet only.
   - A credit card gift: "Charge a card" opens the campaign's own gift form, so it goes to Stripe,
     the ChabadOne form and the Sheet like any online gift.
   - Matchers by level, campaign settings (goal, dates, extra), and reports (by day, method, type,
     donor) with a CSV download.
   - Fix mistakes (Dec 14, 2026; needs campaign Apps Script 2026-12-14b): Edit on every gift (by hand: everything;
     online: donor wall name, anonymous, dedication, note, since the charge itself can't change here) and on every matcher.
   - Remove an online gift (needs Apps Script 2026-12-14e): it leaves the wall and the total (Campaign Settings > Exclude payments)
     but stays in the Sheet and in Stripe; "Removed gifts" under All gifts puts it back. A refund is still made in Stripe.
   - Teams (needs Apps Script 2026-12-14f): add, edit, hide or delete teams (name, captain, email, goal, photo link); each team's
     link; a gift's team on Add / Edit; a Team column and a By team report.
   - Team emails (Dec 15, 2026; needs Apps Script 2026-12-15a): "Email the captain" on add (on by default), an "Email captain"
     button that resends the team link, private edit link and share message, and the captain's private edit link. */
(function () {
  'use strict';

  var VERSION = 'campaign-admin-2026 2026-12-20a';
  var ADMIN_AID = '7739373';   /* hidden ChabadOne page "Campaign Office" (not in menus or search), made Dec 11, 2026 */
  var API = 'https://script.google.com/macros/s/AKfycbx3Z5vbbWZe9Up8Mqhmb6VO43123zp5NSJ612cavhiTP1mqftf-0gAnmUvhUx-4njA/exec';
  var CAMPAIGN_URL = 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7739262/jewish/2026-Annual-Matching-Campaign.htm#amc26-give';
  var COVER_ID = 'amca-cover';
  var PW_KEY = 'amca-pw', TOK_KEY = 'amca-tok';

  var am = /\/aid\/(\d+)(?:[\/.]|$)/i.exec(window.location.pathname) || /[?&]aid=(\d+)(?:&|$)/i.exec(window.location.search);
  var aidNow = am ? am[1] : (window.Co && window.Co.ArticleId ? String(window.Co.ArticleId) : '');
  function uncover() { var c; while ((c = document.getElementById(COVER_ID))) { if (c.parentNode) c.parentNode.removeChild(c); else break; } }
  if (aidNow !== ADMIN_AID || window.top !== window || window.AMCA) { uncover(); return; }
  window.AMCA = { version: VERSION };

  /* ---------- helpers ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function money(n) { var v = Number(n) || 0; return '$' + v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function num(v) { var n = Number(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) ? n : 0; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function sset(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) {} }
  /* the 30-day signed pass (not the password) for "Keep me signed in" */
  function tget() { try { var t = JSON.parse(localStorage.getItem(TOK_KEY) || 'null'); if (t && t.tok && t.exp > Date.now()) return t.tok; } catch (e) {} return ''; }
  function tset(tok) { try { if (tok) { var exp = Number(String(tok).split('.')[0]) || 0; localStorage.setItem(TOK_KEY, JSON.stringify({ tok: tok, exp: exp })); } else localStorage.removeItem(TOK_KEY); } catch (e) {} }
  function field(label, input, hint) {
    var w = add(el('label', 'a-fld'), el('span', null, label), input);
    if (hint) w.appendChild(el('small', null, hint));
    return w;
  }
  function inp(type, ph, max) { var i = document.createElement('input'); i.type = type || 'text'; if (i.type !== 'checkbox') i.className = 'a-in'; if (ph) i.placeholder = ph; if (max) i.maxLength = max; return i; }
  function sel(opts) {
    var s = document.createElement('select'); s.className = 'a-in';
    opts.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); });
    return s;
  }
  function btn(text, cls) { var b = el('button', 'a-btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; return b; }

  var PV = window.AMCA_PREVIEW || null;   /* Claude preview only: { data: {...} } */
  function api(op, data) {
    if (PV) return new Promise(function (res) { setTimeout(function () { res(PV.answer ? PV.answer(op, data) : { ok: true, data: PV.data }); }, 150); });
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
      body: JSON.stringify({ action: 'campaignAdmin', pw: S.pw, tok: S.pw ? '' : S.tok, op: op, data: data || {} }) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (r && r.ok && r.tok && S.keep) { S.tok = r.tok; tset(r.tok); } return r; });
  }

  /* ---------- styles ---------- */
  var NAVY = '#082739', GOLD = '#e8b863', INK = '#14303d', MUTE = '#5c7480', LINE = '#dfe7ea';
  function css() {
    if (document.getElementById('amca-css')) return;
    if (!document.getElementById('amc26-fonts')) {
      var l = document.createElement('link'); l.id = 'amc26-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;700;800' + String.fromCharCode(38) + 'display=swap';
      (document.head || document.documentElement).appendChild(l);
    }
    var R = '#amca ';
    var rules = [
      'body.amca-on .article-header,body.amca-on .page-tools-sidebar{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}',
      '#amca{font-family:"Montserrat","Helvetica Neue",Arial,sans-serif;color:' + INK + ';line-height:1.45;max-width:1180px;margin:24px auto 60px;padding:0 18px;text-align:left}',
      R + '*{box-sizing:border-box}' + R + 'h1,' + R + 'h2,' + R + 'h3,' + R + 'p{margin:0}',
      R + '.a-top{display:flex;align-items:center;justify-content:space-between;gap:12px;background:' + NAVY + ';color:#fff;border-radius:14px;padding:16px 20px;margin-bottom:18px}',
      R + '.a-top h1{font-size:20px;font-weight:800;color:#fff}' + R + '.a-top h1 span{color:' + GOLD + '}',
      R + '.a-top small{display:block;color:#b9cbd3;font-size:12.5px}',
      R + '.a-card{background:#fff;border:1px solid ' + LINE + ';border-radius:14px;padding:20px;margin-bottom:18px}',
      R + '.a-card h2{font-size:18px;font-weight:800;color:' + NAVY + ';margin-bottom:12px}',
      R + '.a-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:18px}',
      R + '.a-kpi{background:#fff;border:1px solid ' + LINE + ';border-radius:12px;padding:14px 16px}',
      R + '.a-kpi b{display:block;font-size:24px;font-weight:800;color:' + NAVY + '}' + R + '.a-kpi span{font-size:13px;color:' + MUTE + '}',
      R + '.a-bar{height:10px;border-radius:999px;background:#eef3f5;overflow:hidden;margin-top:8px}' + R + '.a-bar i{display:block;height:100%;background:' + GOLD + '}',
      R + '.a-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}',
      R + '.a-tab{border:1px solid ' + LINE + ';background:#fff;border-radius:999px;padding:9px 16px;font:600 14px/1 inherit;cursor:pointer;color:' + INK + '}',
      R + '.a-tab.on{background:' + NAVY + ';border-color:' + NAVY + ';color:#fff}',
      R + '.a-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 14px}',
      R + '.a-wide{grid-column:1/-1}',
      R + '.a-fld{display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:600;color:' + INK + '}',
      R + '.a-fld small{font-weight:400;color:' + MUTE + '}',
      R + '.a-in{font:15px/1.3 inherit;padding:10px 12px;border:1px solid #c9d6db;border-radius:9px;background:#fff;color:' + INK + ';width:100%}',
      R + '.a-in:focus{outline:2px solid ' + GOLD + ';outline-offset:1px}',
      R + '.a-chk{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:600;margin-right:18px}' + R + '.a-chk input{width:18px;height:18px;margin:0;flex:none}',
      R + '.a-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}',
      R + '.a-btn{border:0;border-radius:999px;padding:11px 20px;font:700 14px/1 inherit;cursor:pointer;background:' + GOLD + ';color:' + NAVY + '}',
      R + '.a-btn.a-ghost{background:#fff;border:1px solid #c9d6db;color:' + INK + '}',
      R + '.a-btn.a-navy{background:' + NAVY + ';color:#fff}',
      R + '.a-btn.a-del{background:#fff;color:#b23b3b;border:1px solid #e8c4c4;padding:6px 10px;font-size:12.5px}',
      R + '.a-btn.a-edit{background:#fff;color:' + NAVY + ';border:1px solid #c9d6db;padding:6px 12px;font-size:12.5px}',
      R + 'td.a-act{white-space:nowrap;width:1%}' + R + 'td.a-act .a-btn{display:block;width:100%;text-align:center}' + R + 'td.a-act .a-btn+.a-btn{margin-top:6px}',
      R + '.a-head{justify-content:space-between;margin-top:0;margin-bottom:6px}' + R + '.a-head h2{margin-bottom:0}',
      R + '.a-mrow{margin-bottom:12px}' + R + '.a-head + .a-msg{margin:0 0 12px}' + R + '.a-head + .a-sum{margin:0 0 14px}',
      R + '.a-card.a-editing{border-color:' + GOLD + ';box-shadow:0 0 0 2px #f3e6c6}',
      R + '.a-btn:disabled{opacity:.5;cursor:default}',
      R + '.a-msg{font-size:14px;margin-top:10px;min-height:1em}' + R + '.a-msg.err{color:#b23b3b}' + R + '.a-msg.ok{color:#1d7a5f}',
      R + '.a-sum{background:#faf5ea;border:1px solid #eadfc6;border-radius:10px;padding:10px 14px;font-size:14px;margin-top:12px}',
      R + 'table{width:100%;border-collapse:collapse;font-size:13.5px}',
      R + 'th{text-align:left;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:' + MUTE + ';border-bottom:2px solid ' + LINE + ';padding:8px 8px;white-space:nowrap;cursor:pointer}',
      R + 'td{border-bottom:1px solid #edf2f4;padding:8px;vertical-align:top}',
      R + 'td.n,' + R + 'th.n{text-align:right;white-space:nowrap}',
      R + '.a-scroll{overflow-x:auto}',
      R + '.a-pill{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:2px 8px;background:#eef3f5;color:' + INK + '}',
      R + '.a-pill.on{background:#e3f4ee;color:#1d7a5f}' + R + '.a-pill.man{background:#faf0dc;color:#8a5a12}',
      R + '.a-login{max-width:420px;margin:40px auto}',
      R + '.a-hide{display:none!important}',
      '@media (max-width:820px){' + R + '.a-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}' + R + '.a-grid{grid-template-columns:1fr 1fr}}',
      '@media (max-width:520px){' + R + '.a-grid{grid-template-columns:1fr}' + R + '.a-top{flex-direction:column;align-items:flex-start}}'
    ];
    var st = document.createElement('style'); st.id = 'amca-css'; st.textContent = rules.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- state ---------- */
  var S = { pw: sget(PW_KEY), tok: tget(), keep: true, data: null, tab: 'add', filter: '', src: '', sort: { k: 'date', d: -1 }, edit: null, mEdit: null, tEdit: null };
  var root, body, msg;

  function setMsg(t, kind) { if (!msg) return; msg.textContent = t || ''; msg.className = 'a-msg' + (kind ? ' ' + kind : ''); }
  function load(after) {
    setMsg('Loading…');
    return api('load').then(function (r) {
      if (!r || !r.ok) {
        if (r && r.auth === false) { signOut(r.expired ? 'Please sign in again.' : 'Wrong password.'); return; }
        setMsg((r && r.error) || 'Could not load the campaign.', 'err'); return;
      }
      S.data = r.data; setMsg(after || '', after ? 'ok' : ''); paint();
    }, function () { setMsg('Could not reach the campaign. Check your internet and try again.', 'err'); });
  }
  function run(op, data, done) {
    setMsg('Saving…');
    return api(op, data).then(function (r) {
      if (!r || !r.ok) {
        if (r && r.auth === false) { signOut(r.expired ? 'Please sign in again. Nothing was saved.' : 'Wrong password.'); return false; }
        setMsg((r && r.error) || 'That didn’t save. Please try again.', 'err'); return false;
      }
      S.data = r.data; paint(); setMsg(done || 'Saved.', 'ok'); return true;
    }, function () { setMsg('Could not reach the campaign. Nothing was saved.', 'err'); return false; });
  }

  /* ---------- sign in ---------- */
  var signOutB;
  function signOut(why) { S.pw = ''; S.tok = ''; sset(PW_KEY, ''); tset(''); S.data = null; login(why); }
  function login(why) {
    body.textContent = '';
    if (signOutB) signOutB.style.display = 'none';
    var pw = inp('password', 'Password'); pw.autocomplete = 'current-password'; pw.id = 'amca-pw';
    var go = btn('Sign in', 'a-navy');
    var keep = inp('checkbox'); keep.checked = true; keep.id = 'amca-keep';
    var m = el('p', 'a-msg err', why || '');
    var card = add(el('div', 'a-card a-login'), el('h2', null, 'Office sign-in'),
      el('p', 'a-msg', 'Annual Matching Campaign admin. Enter the campaign password.'),
      field('Password', pw),
      add(el('div', 'a-row'), add(el('label', 'a-chk'), keep, el('span', null, 'Keep me signed in on this computer (30 days)'))),
      add(el('div', 'a-row'), go), m);
    function submit() {
      if (!pw.value) { m.textContent = 'Please enter the password.'; return; }
      S.pw = pw.value; S.keep = keep.checked; go.disabled = true; m.className = 'a-msg'; m.textContent = 'Checking…';
      api('load').then(function (r) {
        go.disabled = false;
        if (r && r.ok) { sset(PW_KEY, S.pw); S.data = r.data; shell(); return; }
        S.pw = ''; m.className = 'a-msg err'; m.textContent = (r && r.error) || 'Could not sign in.';
      }, function () { go.disabled = false; S.pw = ''; m.className = 'a-msg err'; m.textContent = 'Could not reach the campaign. Check your internet and try again.'; });
    }
    go.addEventListener('click', submit);
    pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    body.appendChild(card);
    setTimeout(function () { try { pw.focus(); } catch (e) {} }, 50);
  }

  /* ---------- main ---------- */
  var kpiBox, tabBox, pane;
  function shell() {
    body.textContent = '';
    if (signOutB) signOutB.style.display = '';
    kpiBox = el('div', 'a-kpis');
    tabBox = el('div', 'a-tabs');
    [['add', 'Add a gift'], ['gifts', 'All gifts'], ['reports', 'Reports'], ['teams', 'Teams'], ['matchers', 'Matchers'], ['settings', 'Settings']].forEach(function (t) {
      var b = el('button', 'a-tab', t[1]); b.type = 'button'; b.setAttribute('data-t', t[0]);
      b.addEventListener('click', function () { S.tab = t[0]; S.edit = null; S.mEdit = null; S.tEdit = null; setMsg(''); paint(); });
      tabBox.appendChild(b);
    });
    msg = el('p', 'a-msg');
    pane = el('div');
    add(body, kpiBox, tabBox, msg, pane);
    paint();
  }
  function paint() {
    if (!S.data || !pane) return;
    var d = S.data, t = d.totals, goal = d.settings.goal || 0, pct = goal ? Math.min(100, t.raised / goal * 100) : 0;
    kpiBox.textContent = '';
    var k1 = add(el('div', 'a-kpi'), el('b', null, money(Math.round(t.raised))), el('span', null, 'raised (with match) of ' + money(goal) + ' · ' + pct.toFixed(1) + '%'));
    k1.appendChild(add(el('div', 'a-bar'), (function () { var i = el('i'); i.style.width = pct + '%'; return i; })()));
    add(kpiBox, k1,
      add(el('div', 'a-kpi'), el('b', null, money(Math.round(t.online))), el('span', null, 'online (Stripe), counted')),
      add(el('div', 'a-kpi'), el('b', null, money(Math.round(t.manual))), el('span', null, 'entered by hand, counted')),
      add(el('div', 'a-kpi'), el('b', null, String(t.count)), el('span', null, 'gifts · ' + t.monthly + ' monthly · ' + t.split + ' split')));
    [].forEach.call(tabBox.children, function (b) { b.className = 'a-tab' + (b.getAttribute('data-t') === S.tab ? ' on' : ''); });
    pane.textContent = '';
    ({ add: paneAdd, edit: paneEdit, gifts: paneGifts, reports: paneReports, teams: paneTeams, matchers: paneMatchers, settings: paneSettings })[S.tab]();
  }

  /* ---------- add a gift ---------- */
  var draft = null;
  function paneEdit() {
    var g = S.edit;
    if (!g) { S.tab = 'gifts'; paneGifts(); return; }
    if (g.src === 'Online') paneEditOnline(g); else paneAdd(g);
  }
  function splitDed(t) { var m = /^(In honor of|In memory of)\s+(.*)$/i.exec(String(t || '').trim()); return m ? [m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase(), m[2]] : ['', String(t || '').trim()]; }
  function teamSel(cur) {
    var x = sel([['', 'No team']].concat((S.data.teams || []).map(function (t) { return [t.id, t.name + (t.show === false ? ' (hidden)' : '')]; })));
    x.value = cur || ''; if (x.value !== (cur || '')) x.value = '';
    return x;
  }
  function teamName(id) { var t = (S.data.teams || []).filter(function (x) { return x.id === id; })[0]; return t ? t.name : ''; }
  function backToGifts() { S.edit = null; S.tab = 'gifts'; setMsg(''); paint(); }
  /* online (Stripe) gift: the charge can't change here, only how it shows */
  function paneEditOnline(g) {
    var wall = inp('text', 'e.g. The Cohen Family', 80), anon = inp('checkbox'), dedKind = sel([['', 'No dedication'], ['In honor of', 'In honor of'], ['In memory of', 'In memory of']]),
      dedName = inp('text', 'Name', 100), note = inp('text', '', 300), team = teamSel(g.team);
    var dd = splitDed(g.ded);
    wall.value = g.wall || ''; anon.checked = !!g.anon; dedKind.value = dd[0]; dedName.value = dd[1]; note.value = g.note || '';
    if (!dd[0] && dd[1]) dedKind.value = 'In honor of';
    var dedNameW = field('Dedicated to', dedName);
    function upd() { dedNameW.style.display = dedKind.value ? '' : 'none'; wall.disabled = anon.checked; }
    [anon, dedKind].forEach(function (x) { x.addEventListener('change', upd); });
    var save = btn('Save changes', 'a-navy'), cancel = btn('Cancel', 'a-ghost');
    cancel.addEventListener('click', backToGifts);
    save.addEventListener('click', function () {
      if (dedKind.value && !dedName.value.trim()) { setMsg('Please enter who the gift is dedicated to.', 'err'); return; }
      save.disabled = true;
      run('updateGift', { src: 'Online', key: g.key, wall: anon.checked ? '' : wall.value, anon: anon.checked ? 'yes' : 'no',
        ded: dedKind.value ? dedKind.value + ' ' + dedName.value.trim() : '', note: note.value, team: team.value }, 'Gift updated. The page shows the change within a minute.')
        .then(function (ok) { save.disabled = false; if (ok) { S.edit = null; S.tab = 'gifts'; paint(); setMsg('Gift updated. The page shows the change within a minute.', 'ok'); } });
    });
    var info = el('div', 'a-sum');
    add(info, el('b', null, (g.name || g.shown || 'Online gift') + ': ' + money(g.amount) + (g.type === 'One time' ? '' : ' · ' + g.type + (g.payments > 1 ? ' × ' + g.payments : '')) + ', ' + g.date + '. '),
      document.createTextNode('This is a card gift through Stripe, so the amount and the charge can’t be changed here (refunds and changes are made in Stripe). You can fix how it shows on the donor wall, the dedication and the office note.'));
    add(pane, add(el('div', 'a-card'), add(el('div', 'a-row a-head'), el('h2', null, 'Edit online gift'), cancel.cloneNode(true)),
      info,
      add(el('div', 'a-grid'), field('Name on the donor wall', wall, 'Empty: uses first and last name'), field('Dedication', dedKind), dedNameW, field('Team', team),
        add(el('div', 'a-wide'), field('Note (office only)', note)),
        add(el('div', 'a-wide a-row'), add(el('label', 'a-chk'), anon, el('span', null, 'Anonymous (shows “Anonymous” on the wall)')))),
      add(el('div', 'a-row'), save, cancel)));
    pane.querySelector('.a-head .a-ghost').addEventListener('click', backToGifts);
    upd();
  }
  function paneAdd(eg) {
    var d = S.data, editing = !!eg;
    var f = {
      date: inp('date'), first: inp('text', '', 60), last: inp('text', '', 60), email: inp('email', '', 120), phone: inp('tel', '', 40),
      method: sel((editing ? [] : [['Card', 'Credit card (Stripe)']]).concat(d.methods.map(function (m) { return [m, m === 'DAF' ? 'Donor-advised fund (DAF)' : m]; }))),
      schedule: sel(d.schedules.map(function (s) { return [s, s === 'Split' ? 'Split payments' : s]; })),
      payments: inp('number'), amount: inp('text', '0.00'), wall: inp('text', 'e.g. The Cohen Family', 80),
      anon: inp('checkbox'), showWall: inp('checkbox'), matched: inp('checkbox'),
      dedKind: sel([['', 'No dedication'], ['In honor of', 'In honor of'], ['In memory of', 'In memory of']]), dedName: inp('text', 'Name', 100),
      note: inp('text', '', 300), by: inp('text', 'Your name', 60), team: teamSel(eg ? eg.team : '')
    };
    f.date.value = today(); f.payments.min = 2; f.payments.max = 36; f.payments.value = 12;
    f.amount.inputMode = 'decimal'; f.showWall.checked = true; f.matched.checked = true; f.method.value = 'Check';
    if (editing) {
      var dd = splitDed(eg.ded);
      f.date.value = eg.day || today(); f.first.value = eg.first || ''; f.last.value = eg.last || ''; f.email.value = eg.email || ''; f.phone.value = eg.phone || '';
      f.method.value = d.methods.indexOf(eg.method) > -1 ? eg.method : 'Other'; f.schedule.value = d.schedules.indexOf(eg.type) > -1 ? eg.type : 'One time';
      if (eg.type === 'Split') f.payments.value = eg.payments; f.amount.value = eg.amount; f.wall.value = eg.wall || '';
      f.anon.checked = !!eg.anon; f.showWall.checked = eg.showWall !== false; f.matched.checked = eg.matched !== false;
      f.dedKind.value = dd[0] || (dd[1] ? 'In honor of' : ''); f.dedName.value = dd[1]; f.note.value = eg.note || ''; f.by.value = (draft && draft.by) || '';
    } else if (draft) Object.keys(draft).forEach(function (k) { if (f[k]) { if (f[k].type === 'checkbox') f[k].checked = draft[k]; else f[k].value = draft[k]; } });
    var payW = field('Number of payments', f.payments, '2 to 36');
    var dedNameW = field('Dedicated to', f.dedName);
    var sum = el('div', 'a-sum');
    var cardNote = el('div', 'a-sum');
    add(cardNote, el('b', null, 'Credit card gifts go through the campaign’s own gift form. '),
      document.createTextNode('That way the card goes to Stripe (never to us), the gift goes to the ChabadOne form and the Sheet, and the donor gets a receipt. Use the donor’s details, dedication, donor wall name and split payments right in that form.'));
    var openCard = btn('Open the gift form to charge a card', 'a-navy');
    openCard.addEventListener('click', function () { window.open(CAMPAIGN_URL, '_blank', 'noopener'); });
    var backB = btn('← Back to check, cash and other ways to pay', 'a-ghost');
    backB.addEventListener('click', function () { f.method.value = (draft && draft.lastOffline) || 'Check'; upd(); try { f.method.focus(); } catch (e) {} });
    var grid = add(el('div', 'a-grid'),
      field('Date received', f.date), field('Schedule', f.schedule), el('div'),
      field('First name', f.first), field('Last name', f.last), field('Email', f.email),
      field('Phone', f.phone), field('Amount (each payment)', f.amount), payW,
      field('Name on the donor wall', f.wall, 'Empty: uses first and last name'),
      field('Dedication', f.dedKind), dedNameW, field('Team', f.team),
      add(el('div', 'a-wide'), field('Note (office only)', f.note)),
      field('Entered by', f.by),
      add(el('div', 'a-wide a-row'),
        add(el('label', 'a-chk'), f.anon, el('span', null, 'Anonymous (shows “Anonymous” on the wall)')),
        add(el('label', 'a-chk'), f.showWall, el('span', null, 'Show on the donor wall')),
        add(el('label', 'a-chk'), f.matched, el('span', null, 'Matched (counts double)'))));
    var save = btn(editing ? 'Save changes' : 'Add this gift', 'a-navy'), cancel = btn('Cancel', 'a-ghost');
    cancel.addEventListener('click', backToGifts);
    var offline = add(el('div'), grid, sum, add(el('div', 'a-row'), save, editing ? cancel : null));
    var cardBox = add(el('div', 'a-hide'), cardNote, add(el('div', 'a-row'), openCard, backB));
    var methodRow = add(el('div', 'a-grid a-mrow'), field('Payment method', f.method));
    var lastOffline = f.method.value === 'Card' ? 'Check' : f.method.value;
    function snap() {
      if (editing) return;
      draft = { lastOffline: lastOffline }; Object.keys(f).forEach(function (k) { draft[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].value; });
    }
    function upd() {
      var card = f.method.value === 'Card';
      if (!card) lastOffline = f.method.value;
      offline.className = card ? 'a-hide' : ''; cardBox.className = card ? '' : 'a-hide';
      var sc = f.schedule.value;
      payW.style.display = sc === 'Split' ? '' : 'none';
      dedNameW.style.display = f.dedKind.value ? '' : 'none';
      f.wall.disabled = f.anon.checked;
      var amt = num(f.amount.value), n = sc === 'Monthly' ? (d.settings.months || 12) : sc === 'Split' ? Math.floor(num(f.payments.value)) : 1;
      var pledge = Math.round(amt * n * 100) / 100, counts = pledge * (f.matched.checked ? (d.settings.match || 2) : 1);
      sum.textContent = amt > 0 ? (sc === 'One time' ? money(amt) : money(amt) + (sc === 'Monthly' ? ' a month (counts ' + n + ' months)' : ' × ' + n + ' payments') + ' = ' + money(pledge)) +
        ' → counts as ' + money(counts) + ' toward the goal' + (f.matched.checked ? ' (matched)' : ' (not matched)') : 'Enter an amount to see how it counts.';
      snap();
    }
    Object.keys(f).forEach(function (k) { f[k].addEventListener('input', upd); f[k].addEventListener('change', upd); });
    save.addEventListener('click', function () {
      var amt = num(f.amount.value);
      if (!(amt > 0)) { setMsg('Please enter an amount.', 'err'); return; }
      if (!f.first.value.trim() && !f.last.value.trim() && !f.wall.value.trim()) { setMsg('Please enter a name.', 'err'); return; }
      if (f.dedKind.value && !f.dedName.value.trim()) { setMsg('Please enter who the gift is dedicated to.', 'err'); return; }
      save.disabled = true;
      var data = {
        date: f.date.value, first: f.first.value, last: f.last.value, email: f.email.value, phone: f.phone.value,
        method: f.method.value, schedule: f.schedule.value, payments: f.payments.value, amount: amt,
        wall: f.anon.checked ? '' : f.wall.value, anon: f.anon.checked ? 'yes' : 'no', showWall: f.showWall.checked ? 'yes' : 'no',
        matched: f.matched.checked ? 'yes' : 'no', ded: f.dedKind.value ? f.dedKind.value + ' ' + f.dedName.value.trim() : '',
        note: f.note.value, by: f.by.value || (editing ? '' : 'Admin page'), team: f.team.value
      };
      if (editing) {
        data.src = 'Manual'; data.row = eg.row; data.id = eg.key;
        run('updateGift', data, 'Gift updated.').then(function (ok) {
          save.disabled = false;
          if (ok) { S.edit = null; S.tab = 'gifts'; paint(); setMsg('Gift updated. The page shows the change within a minute.', 'ok'); }
        });
        return;
      }
      run('addGift', data, 'Gift added. It’s in the Sheet and on the page within a minute.').then(function (ok) {
        save.disabled = false;
        if (ok) { var by = f.by.value; draft = { by: by, method: f.method.value, lastOffline: f.method.value }; S.tab = 'add'; paint(); }
      });
    });
    var head = add(el('div', 'a-row a-head'), el('h2', null, editing ? 'Edit gift' : 'Add a gift'));
    if (editing) { var c2 = btn('Cancel', 'a-ghost'); c2.addEventListener('click', backToGifts); head.appendChild(c2); }
    add(pane, add(el('div', 'a-card'), head, editing ? el('p', 'a-msg', 'Entered by hand' + (eg.date ? ' · ' + eg.date : '') + '. Change anything and save.') : null, methodRow, offline, cardBox));
    upd();
  }

  /* ---------- all gifts ---------- */
  function rowsFiltered() {
    var q = S.filter.toLowerCase();
    S.data.gifts.forEach(function (g) { g.teamN = teamName(g.team); });
    return S.data.gifts.filter(function (g) {
      if (S.src && g.src !== S.src) return false;
      if (!q) return true;
      return [g.name, g.shown, g.email, g.phone, g.ded, g.method, g.type, g.note, g.teamN].join(' ').toLowerCase().indexOf(q) > -1;
    }).sort(function (a, b) {
      var k = S.sort.k, x = a[k], y = b[k];
      if (typeof x === 'number' || typeof y === 'number') return ((Number(x) || 0) - (Number(y) || 0)) * S.sort.d;
      return String(x || '').localeCompare(String(y || '')) * S.sort.d;
    });
  }
  function paneGifts() {
    var q = inp('search', 'Search name, email, dedication…'); q.value = S.filter;
    var src = sel([['', 'Online and by hand'], ['Online', 'Online only'], ['Manual', 'By hand only']]); src.value = S.src;
    var csvB = btn('Download CSV', 'a-ghost'), refresh = btn('Refresh', 'a-ghost');
    var tableBox = el('div', 'a-scroll');
    function draw() {
      var rows = rowsFiltered();
      var cols = [['date', 'Date'], ['shown', 'Donor wall'], ['name', 'Name'], ['email', 'Email'], ['type', 'Type'], ['method', 'Method'],
        ['amount', 'Amount', 1], ['pledge', 'Gift total', 1], ['counts', 'Counts as', 1], ['ded', 'Dedication'], ['teamN', 'Team'], ['src', 'Source']];
      var t = el('table'), hr = el('tr');
      cols.forEach(function (c) {
        var th = el('th', c[2] ? 'n' : null, c[1] + (S.sort.k === c[0] ? (S.sort.d > 0 ? ' ▲' : ' ▼') : ''));
        th.addEventListener('click', function () { S.sort = { k: c[0], d: S.sort.k === c[0] ? -S.sort.d : (c[2] ? -1 : 1) }; draw(); });
        hr.appendChild(th);
      });
      hr.appendChild(el('th'));
      t.appendChild(add(el('thead'), hr));
      var tb = el('tbody'), tot = 0, cnt = 0;
      rows.forEach(function (g) {
        var tr = el('tr');
        cols.forEach(function (c) {
          var v = g[c[0]];
          if (c[0] === 'src') { var p = el('span', 'a-pill ' + (v === 'Online' ? 'on' : 'man'), v === 'Online' ? 'Online' : 'By hand'); tr.appendChild(add(el('td'), p)); return; }
          if (c[0] === 'type' && g.payments > 1 && v === 'Split') v = 'Split × ' + g.payments;
          tr.appendChild(el('td', c[2] ? 'n' : null, c[2] ? money(v) : String(v == null ? '' : v)));
        });
        var act = el('td', 'a-act');
        var ed = btn('Edit', 'a-edit');
        ed.addEventListener('click', function () { S.edit = g; S.tab = 'edit'; setMsg(''); paint(); try { window.scrollTo(0, root.offsetTop); } catch (e) {} });
        act.appendChild(ed);
        if (g.src === 'Manual') {
          var del = btn('Delete', 'a-del');
          del.addEventListener('click', function () {
            if (del.getAttribute('data-sure') !== '1') { del.setAttribute('data-sure', '1'); del.textContent = 'Sure? Delete'; return; }
            run('deleteGift', { row: g.row, id: g.key }, 'Gift deleted.');
          });
          act.appendChild(del);
        } else {
          var rm = btn('Remove', 'a-del');
          rm.title = 'Takes this gift off the donor wall and out of the total. It stays in the Sheet and in Stripe (no refund).';
          rm.addEventListener('click', function () {
            if (rm.getAttribute('data-sure') !== '1') { rm.setAttribute('data-sure', '1'); rm.textContent = 'Sure? Remove'; return; }
            run('removeOnline', { key: g.key }, 'Gift removed from the wall and the total. It’s under “Removed gifts” if you need it back.');
          });
          act.appendChild(rm);
        }
        tr.appendChild(act);
        tb.appendChild(tr); tot += Number(g.counts) || 0; cnt++;
      });
      t.appendChild(tb);
      tableBox.textContent = '';
      add(tableBox, el('p', 'a-msg', cnt + ' gifts · counts as ' + money(Math.round(tot))), t);
    }
    q.addEventListener('input', function () { S.filter = q.value; draw(); });
    src.addEventListener('change', function () { S.src = src.value; draw(); });
    csvB.addEventListener('click', function () { csv(rowsFiltered(), 'campaign-gifts'); });
    refresh.addEventListener('click', function () { load('Up to date.'); });
    add(pane, add(el('div', 'a-card'), el('h2', null, 'All gifts'),
      add(el('div', 'a-row'), q, src, csvB, refresh), tableBox));
    /* online gifts taken off the wall and the total (Remove), with Put back */
    var rem = S.data.removed || [];
    if (rem.length) {
      var rt = el('table'), rh = el('tr');
      ['Date', 'Name', 'Email', 'Type', 'Amount', 'Counted as', ''].forEach(function (h, i) { rh.appendChild(el('th', i === 4 || i === 5 ? 'n' : null, h)); });
      rt.appendChild(add(el('thead'), rh));
      var rb = el('tbody');
      rem.forEach(function (g) {
        var act = el('td', 'a-act');
        if (g.fixed) act.appendChild(el('span', 'a-pill', 'Matcher’s own gift'));
        else {
          var pb = btn('Put back', 'a-edit');
          pb.addEventListener('click', function () { run('restoreOnline', { key: g.key }, 'Gift put back on the wall and in the total.'); });
          act.appendChild(pb);
        }
        rb.appendChild(add(el('tr'), el('td', null, g.date), el('td', null, g.name), el('td', null, g.email), el('td', null, g.type),
          el('td', 'n', money(g.amount)), el('td', 'n', money(g.counts)), act));
      });
      rt.appendChild(rb);
      add(pane, add(el('div', 'a-card'), el('h2', null, 'Removed gifts (' + rem.length + ')'),
        el('p', 'a-msg', 'Online gifts taken off the donor wall and out of the total. They’re still in the Sheet and in Stripe; removing a gift doesn’t refund it (refunds are made in Stripe).'),
        add(el('div', 'a-scroll'), rt)));
    }
    q.style.maxWidth = '320px'; src.style.maxWidth = '220px';
    draw();
  }

  /* ---------- reports ---------- */
  function group(list, keyFn) {
    var m = {};
    list.forEach(function (g) {
      var k = keyFn(g) || '(none)';
      var x = m[k] || (m[k] = { k: k, n: 0, given: 0, counts: 0 });
      x.n++; x.given += Number(g.pledge) || 0; x.counts += Number(g.counts) || 0;
    });
    return Object.keys(m).map(function (k) { return m[k]; });
  }
  function table(title, rows, keyLabel, sortByKey) {
    rows.sort(sortByKey ? function (a, b) { return a.k < b.k ? -1 : 1; } : function (a, b) { return b.counts - a.counts; });
    var t = el('table'), hr = el('tr');
    [keyLabel, 'Gifts', 'Given (pledged)', 'Counts as'].forEach(function (h, i) { hr.appendChild(el('th', i ? 'n' : null, h)); });
    t.appendChild(add(el('thead'), hr));
    var tb = el('tbody');
    rows.forEach(function (r) {
      tb.appendChild(add(el('tr'), el('td', null, r.k), el('td', 'n', String(r.n)), el('td', 'n', money(Math.round(r.given))), el('td', 'n', money(Math.round(r.counts)))));
    });
    t.appendChild(tb);
    var dl = btn('CSV', 'a-ghost');
    dl.addEventListener('click', function () {
      csv(rows.map(function (r) { var o = {}; o[keyLabel] = r.k; o.Gifts = r.n; o['Given (pledged)'] = r.given; o['Counts as'] = r.counts; return o; }), 'campaign-' + title.toLowerCase().replace(/\W+/g, '-'), true);
    });
    return add(el('div', 'a-card'), add(el('div', 'a-row'), el('h2', null, title), dl), add(el('div', 'a-scroll'), t));
  }
  function paneReports() {
    var g = S.data.gifts;
    add(pane,
      table('By day', group(g, function (x) { return x.day; }), 'Day', true),
      table('By payment method', group(g, function (x) { return x.method || (x.src === 'Online' ? 'Stripe' : 'Other'); }), 'Method'),
      table('By type', group(g, function (x) { return x.type; }), 'Type'),
      table('By team', group(g, function (x) { return teamName(x.team) || 'No team'; }), 'Team'),
      table('By donor', group(g, function (x) { return (x.email || x.name || x.shown || '').trim(); }).map(function (r) {
        var any = g.filter(function (x) { return (x.email || x.name || x.shown || '').trim() === r.k; })[0];
        if (any && any.email && any.name) r.k = any.name + ' (' + any.email + ')';
        return r;
      }), 'Donor'));
  }

  /* ---------- matchers ---------- */
  function paneMatchers() {
    var d = S.data, me = S.mEdit;
    var name = inp('text', 'As it should be shown', 100), level = sel(d.levels.map(function (l) { return [l[0], l[0] + ' · ' + money(l[1]) + (l[0] === 'Visionary' ? '+' : '')]; }));
    var amount = inp('text', 'Optional'), anon = inp('checkbox'), show = inp('checkbox'), plan = inp('checkbox'), note = inp('text', 'Office only', 200);
    show.checked = true; level.value = 'Partner';
    if (me) { name.value = me.name; level.value = me.level; amount.value = me.amount || ''; anon.checked = !!me.anon; show.checked = me.show !== false; plan.checked = !!me.plan; note.value = me.note || ''; }
    level.addEventListener('change', function () { var l = d.levels.filter(function (x) { return x[0] === level.value; })[0]; if (l && !amount.value) amount.placeholder = money(l[1]); });
    var save = btn(me ? 'Save changes' : 'Add matcher', 'a-navy'), cancel = btn('Cancel', 'a-ghost');
    cancel.addEventListener('click', function () { S.mEdit = null; setMsg(''); paint(); });
    save.addEventListener('click', function () {
      if (!name.value.trim()) { setMsg('Please enter the name as it should be shown.', 'err'); return; }
      save.disabled = true;
      var data = { name: name.value, level: level.value, amount: num(amount.value) || '', anon: anon.checked ? 'yes' : 'no', show: show.checked ? 'yes' : 'no', plan: plan.checked ? 'yes' : '', note: note.value };
      if (me) { data.row = me.row; data.oldName = me.name; }
      run(me ? 'updateMatcher' : 'addMatcher', data, me ? 'Matcher updated. The page shows the change within a minute.' : 'Matcher added. It shows on the page within a minute.')
        .then(function (ok) { save.disabled = false; if (ok && me) { S.mEdit = null; paint(); setMsg('Matcher updated. The page shows the change within a minute.', 'ok'); } });
    });
    var form = add(el('div', 'a-card' + (me ? ' a-editing' : '')), el('h2', null, me ? 'Edit matcher: ' + me.name : 'Add a matcher'),
      add(el('div', 'a-grid'), field('Name on the page', name), field('Level', level), field('Amount', amount),
        add(el('div', 'a-wide'), field('Note (office only)', note)),
        add(el('div', 'a-wide a-row'),
          add(el('label', 'a-chk'), anon, el('span', null, 'Anonymous')),
          add(el('label', 'a-chk'), show, el('span', null, 'Show on the page')),
          add(el('label', 'a-chk'), plan, el('span', null, 'On an installment plan')))),
      add(el('div', 'a-row'), save, me ? cancel : null));
    var t = el('table'), hr = el('tr');
    ['Name', 'Level', 'Amount', 'Anonymous', 'On page', 'Installments', 'Note', ''].forEach(function (h, i) { hr.appendChild(el('th', i === 2 ? 'n' : null, h)); });
    t.appendChild(add(el('thead'), hr));
    var tb = el('tbody');
    var order = d.levels.map(function (l) { return l[0]; });
    d.matchers.slice().sort(function (a, b) { return order.indexOf(a.level) - order.indexOf(b.level); }).forEach(function (m) {
      var del = btn('Delete', 'a-del'), ed = btn('Edit', 'a-edit');
      del.addEventListener('click', function () {
        if (del.getAttribute('data-sure') !== '1') { del.setAttribute('data-sure', '1'); del.textContent = 'Sure? Delete'; return; }
        run('deleteMatcher', { row: m.row, name: m.name }, 'Matcher deleted.');
      });
      ed.addEventListener('click', function () { S.mEdit = m; setMsg(''); paint(); try { window.scrollTo(0, root.offsetTop); } catch (e) {} });
      tb.appendChild(add(el('tr'), el('td', null, m.name), el('td', null, m.level), el('td', 'n', m.amount ? money(m.amount) : ''),
        el('td', null, m.anon ? 'Yes' : ''), el('td', null, m.show ? 'Yes' : 'No'), el('td', null, m.plan ? 'Yes' : ''), el('td', null, m.note || ''), add(el('td', 'a-act'), ed, del)));
    });
    t.appendChild(tb);
    add(pane, form, add(el('div', 'a-card'), el('h2', null, 'Matchers (' + d.matchers.length + ')'),
      d.matchers.length ? add(el('div', 'a-scroll'), t) : el('p', null, 'No matchers yet. The page shows each level with “Coming soon”.')));
  }

  /* ---------- teams ---------- */
  var SITE_URL = CAMPAIGN_URL.split('#')[0];
  function paneTeams() {
    var d = S.data, te = S.tEdit;
    var name = inp('text', 'e.g. The Cohen Family Team', 60), captain = inp('text', 'Optional', 60), email = inp('email', 'Optional (office only)', 120),
      goal = inp('text', 'Optional, e.g. 5000'), photo = inp('url', 'https://... (a link to a photo)', 400), show = inp('checkbox'), note = inp('text', 'Office only', 200),
      sendMail = inp('checkbox');
    show.checked = true; sendMail.checked = true;
    if (te) { name.value = te.name; captain.value = te.captain || ''; email.value = te.email || ''; goal.value = te.goal || ''; photo.value = te.photo || ''; show.checked = te.show !== false; note.value = te.note || ''; }
    var save = btn(te ? 'Save changes' : 'Add team', 'a-navy'), cancel = btn('Cancel', 'a-ghost');
    cancel.addEventListener('click', function () { S.tEdit = null; setMsg(''); paint(); });
    save.addEventListener('click', function () {
      if (name.value.trim().length < 2) { setMsg('Please enter a team name.', 'err'); return; }
      if (photo.value.trim() && !/^https:\/\//i.test(photo.value.trim())) { setMsg('The photo must be a link that starts with https://', 'err'); return; }
      save.disabled = true;
      var data = { name: name.value, captain: captain.value, email: email.value, goal: num(goal.value) || '', photo: photo.value.trim(), show: show.checked ? 'yes' : 'no', note: note.value,
        sendEmail: sendMail.checked ? 'yes' : 'no' };
      if (te) { data.row = te.row; data.id = te.id; }
      run(te ? 'updateTeam' : 'addTeam', data, te ? 'Team updated. The page shows the change within a minute.' : 'Team added. It shows on the page within a minute.')
        .then(function (ok) { save.disabled = false; if (ok && te) { S.tEdit = null; paint(); setMsg('Team updated. The page shows the change within a minute.', 'ok'); } });
    });
    var form = add(el('div', 'a-card' + (te ? ' a-editing' : '')), el('h2', null, te ? 'Edit team: ' + te.name : 'Add a team'),
      add(el('div', 'a-grid'), field('Team name', name), field('Captain', captain), field('Captain email', email, 'Never shown on the page'),
        field('Goal', goal, 'Counts like the campaign (doubled)'), add(el('div', 'a-wide'), field('Photo link', photo, 'Optional. A Google Drive photo shared “Anyone with the link”, or any https link to an image')),
        add(el('div', 'a-wide'), field('Note (office only)', note)),
        add(el('div', 'a-wide a-row'), add(el('label', 'a-chk'), show, el('span', null, 'Show on the page')),
          te ? null : add(el('label', 'a-chk'), sendMail, el('span', null, 'Email the captain their team link, private edit link and share message')))),
      te ? el('p', 'a-sum', 'Team link (doesn’t change when you rename the team): ' + SITE_URL + '#team=' + te.id) : null,
      te && te.editLink ? el('p', 'a-sum', 'Captain’s private edit link (only for the captain): ' + te.editLink) : null,
      add(el('div', 'a-row'), save, te ? cancel : null));
    var teams = (d.teams || []).slice().sort(function (a, b) { return (b.raised || 0) - (a.raised || 0); });
    var t = el('table'), hr = el('tr');
    ['Team', 'Captain', 'Raised', 'Goal', 'Gifts', 'On page', 'Started by', 'Link', ''].forEach(function (h, i) { hr.appendChild(el('th', i === 2 || i === 3 || i === 4 ? 'n' : null, h)); });
    t.appendChild(add(el('thead'), hr));
    var tb = el('tbody');
    teams.forEach(function (m) {
      var ed = btn('Edit', 'a-edit'), del = btn('Delete', 'a-del'), cp = btn('Copy link', 'a-edit'), em = btn('Email captain', 'a-edit');
      em.title = 'Sends the captain their team link, private edit link and share message again';
      em.addEventListener('click', function () {
        if (!m.email) { setMsg('This team has no captain email. Click Edit to add one.', 'err'); return; }
        if (em.getAttribute('data-sure') !== '1') { em.setAttribute('data-sure', '1'); em.textContent = 'Send to ' + m.email + '?'; return; }
        run('emailCaptain', { row: m.row, id: m.id }, 'Email sent to ' + m.email + '.');
      });
      ed.addEventListener('click', function () { S.tEdit = m; setMsg(''); paint(); try { window.scrollTo(0, root.offsetTop); } catch (e) {} });
      del.addEventListener('click', function () {
        if (del.getAttribute('data-sure') !== '1') { del.setAttribute('data-sure', '1'); del.textContent = 'Sure? Delete'; return; }
        run('deleteTeam', { row: m.row, id: m.id }, 'Team deleted. Its gifts still count in the campaign total.');
      });
      cp.addEventListener('click', function () {
        var u = SITE_URL + '#team=' + m.id;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { setMsg('Link copied: ' + u, 'ok'); }, function () { window.prompt('Copy this link:', u); });
        else window.prompt('Copy this link:', u);
      });
      tb.appendChild(add(el('tr'), add(el('td'), el('b', null, m.name)), el('td', null, (m.captain || '') + (m.email ? ' · ' + m.email : '')),
        el('td', 'n', money(m.raised || 0)), el('td', 'n', m.goal ? money(m.goal) : ''), el('td', 'n', String(m.gifts || 0)),
        el('td', null, m.show === false ? 'Hidden' : 'Yes'), el('td', null, m.by || ''), add(el('td', 'a-act'), cp, em), add(el('td', 'a-act'), ed, del)));
    });
    t.appendChild(tb);
    add(pane, form, add(el('div', 'a-card'), el('h2', null, 'Teams (' + teams.length + ')'),
      teams.length ? add(el('div', 'a-scroll'), t) : el('p', null, 'No teams yet. Add one above, or anyone can start one on the campaign page.'),
      el('p', 'a-msg', 'Teams started on the page show right away. Edit or hide any team here; deleting a team keeps its gifts in the campaign total.')));
  }

  /* ---------- settings ---------- */
  function paneSettings() {
    var s = S.data.settings;
    function local(iso) { var m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(iso || ''); return m ? m[1] + ' ' + m[2] : ''; }
    var goal = inp('text'), start = inp('text', 'YYYY-MM-DD HH:MM'), end = inp('text', 'YYYY-MM-DD HH:MM'), extra = inp('text');
    goal.value = s.goal || ''; start.value = local(s.start); end.value = local(s.end); extra.value = s.extra || 0;
    var save = btn('Save settings', 'a-navy');
    save.addEventListener('click', function () {
      var bad = [start, end].filter(function (x) { return x.value && !/^\d{4}-\d{2}-\d{2} \d{1,2}:\d{2}$/.test(x.value.trim()); });
      if (bad.length) { setMsg('Please write dates as YYYY-MM-DD HH:MM, for example 2026-12-15 10:00.', 'err'); return; }
      if (!(num(goal.value) > 0)) { setMsg('Please enter the goal.', 'err'); return; }
      save.disabled = true;
      run('saveSettings', { goal: num(goal.value), start: start.value.trim(), end: end.value.trim(), extra: num(extra.value) }, 'Settings saved.').then(function () { save.disabled = false; });
    });
    add(pane, add(el('div', 'a-card'), el('h2', null, 'Campaign settings'),
      add(el('div', 'a-grid'), field('Goal', goal), field('Starts (Riverside time)', start, 'YYYY-MM-DD HH:MM'), field('Ends (Riverside time)', end, 'YYYY-MM-DD HH:MM'),
        field('Extra raised', extra, 'Added to the total by hand (already matched)')),
      el('p', 'a-sum', 'Match: every gift × ' + (s.match || 2) + '. A monthly gift counts ' + (s.months || 12) + ' months. (Change these in the Sheet’s “Campaign Settings” tab if ever needed.)'),
      add(el('div', 'a-row'), save)));
  }

  /* ---------- CSV ---------- */
  function csv(rows, name, plain) {
    var cols = plain ? Object.keys(rows[0] || {}) : ['date', 'src', 'type', 'method', 'payments', 'amount', 'pledge', 'counts', 'name', 'shown', 'email', 'phone', 'ded', 'teamN', 'status', 'note'];
    var head = plain ? cols : ['Date', 'Source', 'Type', 'Method', 'Payments', 'Amount', 'Gift total', 'Counts as', 'Name', 'Donor wall', 'Email', 'Phone', 'Dedication', 'Team', 'Status', 'Note'];
    function q(v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var out = [head.map(q).join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return q(r[c]); }).join(','); })).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + out], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '-' + today() + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- boot ---------- */
  function boot() {
    if (root) return;
    var host = document.getElementById('co_content_container');
    if (!host) { uncover(); return; }
    css();
    root = el('div'); root.id = 'amca';
    signOutB = btn('Sign out', 'a-ghost');
    signOutB.addEventListener('click', function () { signOut(''); });
    var top = add(el('div', 'a-top'), add(el('div'), add(el('h1'), document.createTextNode('Annual Matching Campaign '), el('span', null, 'Office')),
      el('small', null, 'Gifts entered here go to the campaign Sheet and the page. Card gifts go through the gift form.')), signOutB);
    body = el('div');
    add(root, top, body);
    host.insertBefore(root, host.firstChild);
    document.body.className += ' amca-on';
    document.title = 'Campaign office - Chabad Jewish Community Center of Riverside';
    var robots = document.createElement('meta'); robots.name = 'robots'; robots.content = 'noindex,nofollow';
    (document.head || document.documentElement).appendChild(robots);
    if (S.pw || S.tok) { msg = el('p', 'a-msg'); body.appendChild(msg); load().then(function () { if (S.data) shell(); }); }
    else login('');
    uncover();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
