/* MENORAH CONTEST GUEST VOTE 2026 - hidden page at https://chanukahfestival.org/?vote
   (chanukahfestival.org/vote is sent here, like /support goes to ?donate). The QR code at table #15 opens it.
   Guests pick a favorite and a runner-up in each age group (12 and under, 13 and up) by menorah number,
   enter name, email and cell, and the vote is sent to the festival Google Sheet's Apps Script (action 'vote',
   Vote.gs). The Apps Script owns the rules: voting window, one counted vote per phone and per email,
   numbers must exist on the "Vote Entries" tab. This page only helps. Opens 5:45 PM, closes 7:50 PM PT, Dec 7 2026.
   Staff test link (private): /?vote&test=KEY skips the time window; the vote is marked Test and never counts.
   Arrivals (Dec 6): staff tick "Arrived" on the "Menorah Arrivals 2026" sheet. The page asks the Apps Script
   (action 'arrivals') every 30 seconds; once any menorah is ticked, only ticked ones show (walk-ins included).
   Nothing ticked, or no answer from the Apps Script: every entry below shows, as before.
   noindex. Preview hook (local preview only): window.VF26_PREVIEW = { demo: true, now: ms, picks: {...} }.
   Public file: no secrets here. */
(function () {
  'use strict';
  if (window.VF26 && window.VF26.version) return;

  var VERSION = 'vf26-2026-12-07a';
  var PV = window.VF26_PREVIEW || null;
  var DEMO = !!(PV && PV.demo);
  var SELF_SRC = (document.currentScript && document.currentScript.src) || '';
  if (!SELF_SRC) {
    var ss = document.getElementsByTagName('script');
    for (var si = ss.length - 1; si >= 0; si--) if (/\/vote-2026\.js(\?|$)/.test(ss[si].src)) { SELF_SRC = ss[si].src; break; }
  }
  var BASE = SELF_SRC ? SELF_SRC.split('?')[0].replace(/[^\/]+$/, '') : 'https://virtualshliach.github.io/riverside-footer/';

  var CFG = {
    HOSTS: ['chanukahfestival.org', '12899.centers.clhosting.org'],
    ENDPOINT: 'https://script.google.com/macros/s/AKfycbxJDFJg_llgI5vqnwbIlStreWtDEL_4q4SG3joSWfXL9lbsn7ogu1XqjVEh4kTPkrHcGg/exec',
    festivalUrl: 'https://chanukahfestival.org/',
    supportUrl: 'https://chanukahfestival.org/support',
    host: 'Chabad Jewish Community Center of Riverside',
    logo: 'chabad-jcc-logo-white-gold.png',
    festLogo: 'festival-email-header-v2.png',
    festAlt: '22nd Annual Chanukah Festival',
    OPEN: Date.UTC(2026, 11, 8, 1, 45),    /* Dec 7, 5:45 PM PT */
    CLOSE: Date.UTC(2026, 11, 8, 3, 50),   /* Dec 7, 7:50 PM PT */
    ARRIVALS_POLL: 30000,                  /* ms between arrivals checks */
    GROUPS: [
      { key: 'kids', name: '12 and under', fav: 'kidsFav', run: 'kidsRun' },
      { key: 'adult', name: '13 and up', fav: 'adultFav', run: 'adultRun' }
    ],
    /* Menorahs on display (numbers are on the cards at table #15). A number typed in "Another menorah"
       is checked by the Apps Script against the "Vote Entries" tab, so walk-ups added there work with no page change. */
    /* #16 removed Dec 7 (Shmuel: entry does not meet the contest rules). Other numbers unchanged. */
    REMOVED: [16],
    ENTRIES: [
      { n: 1, g: 0, name: 'Emunah', title: '' },
      { n: 2, g: 0, name: 'Margo' },
      { n: 3, g: 0, name: 'Abigail' },
      { n: 4, g: 0, name: 'Leah' },
      { n: 5, g: 0, name: 'Abbey' },
      { n: 6, g: 0, name: 'Faiga' },
      { n: 11, g: 1, name: 'Jeovanny' },
      { n: 12, g: 1, name: 'Monica' },
      { n: 13, g: 1, name: 'Carlos' },
      { n: 14, g: 1, name: 'Tzari' },
      { n: 15, g: 1, name: 'Sarah' },
      { n: 17, g: 1, name: 'Melissa' },
      { n: 18, g: 1, name: 'Yossi' },
      { n: 19, g: 1, name: 'Yisroel' }
    ]
  };

  /* ---------- guard: festival site, /?vote only ---------- */
  var L = window.location;
  var hostOk = CFG.HOSTS.indexOf((L.hostname || '').toLowerCase().replace(/^www\./, '')) > -1;
  var pathOk = (L.pathname === '/' || L.pathname === '') && /[?&]vote(?:[=&]|$)/i.test(L.search);
  if (!DEMO && !(hostOk && pathOk)) return;
  var sp = new URLSearchParams(L.search);
  var TEST_KEY = DEMO ? '' : String(sp.get('test') || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 40);

  var NIGHT = '#0f2730', NAVY = '#0f2730', DEEP = '#0b1f27', TEAL = '#1f8f95', GOLD = '#e9b949', LIGHT = '#f2f5f6', MUTED = '#cfe3e8';
  var FONT = 'Arial,Helvetica,sans-serif';

  var state = { fav: [null, null], run: [null, null], other: ['', ''], sending: false, done: false };
  var ARR = null;   /* arrivals list from the Apps Script while any menorah is ticked; null = show CFG.ENTRIES */

  function log(m) { if (window.console) console.log('[Vote ' + VERSION + '] ' + m); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function link(cls, href, text) { var a = el('a', cls, text); a.href = href; return a; }
  function now() { return PV && typeof PV.now === 'number' ? PV.now : Date.now(); }
  function window_() {
    if (TEST_KEY) return 'open';
    var t = now();
    return t < CFG.OPEN ? 'early' : t > CFG.CLOSE ? 'closed' : 'open';
  }
  function shown(g) {
    if (!ARR) return CFG.ENTRIES.filter(function (e) { return e.g === g; });
    return ARR.filter(function (e) { return e.g === g; }).sort(function (a, b) { return a.n - b.n; });
  }
  function entryFor(n) {
    var lists = [shown(0).concat(shown(1)), CFG.ENTRIES];
    for (var j = 0; j < lists.length; j++) for (var i = 0; i < lists[j].length; i++) if (lists[j][i].n === n) return lists[j][i];
    return null;
  }
  function label(g, n) {
    var e = entryFor(n);
    return '#' + n + (e && e.g === g ? ' ' + e.name : '');
  }

  function head() {
    var h = document.head || document.documentElement;
    var rb = document.querySelector('meta[name="robots"]');
    if (!rb) { rb = document.createElement('meta'); rb.setAttribute('name', 'robots'); h.appendChild(rb); }
    rb.setAttribute('content', 'noindex, nofollow');
    var cn = document.querySelector('link[rel="canonical"]');
    if (cn && cn.parentNode) cn.parentNode.removeChild(cn);
    var vp = document.querySelector('meta[name="viewport"]');
    if (!vp) { vp = document.createElement('meta'); vp.setAttribute('name', 'viewport'); h.appendChild(vp); }
    vp.setAttribute('content', 'width=device-width, initial-scale=1');
    document.title = 'Vote for your favorite menorah | Riverside Chanukah Festival';
  }

  function css() {
    if (document.getElementById('vf26-css')) return;
    var R = '#vf26 ';
    var rules = [
      'html,body{background:' + LIGHT + ' !important;margin:0 !important;padding:0 !important}',
      'body > *:not(#vf26){display:none !important}',
      '#vf26{display:block !important;min-height:100vh;background:' + LIGHT + ';font-family:' + FONT + ';color:#fff;-webkit-font-smoothing:antialiased;padding:0 14px 48px;box-sizing:border-box}',
      R + '*{box-sizing:border-box;margin:0;padding:0}',
      R + '.vf-head{background:' + NAVY + ';margin:0 -14px 16px;padding:0 14px 24px}',
      R + '.vf-top{max-width:560px;margin:0 auto;text-align:right;padding:10px 0 0}',
      R + '.vf-bh{font-size:15px;font-weight:700;color:#fff;letter-spacing:.04em}',
      R + '.vf-logo{display:block;max-width:300px;margin:0 auto}',
      R + '.vf-logo img{display:block;width:100%;height:auto}',
      R + '.vf-hero{max-width:560px;margin:8px auto 18px;text-align:center}',
      R + '.vf-kick{color:#f3dcb4;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;line-height:1.3}',
      R + 'h1{font-weight:800;color:#fff;font-size:28px;line-height:1.15;margin-top:4px}',
      R + '.vf-intro{color:' + MUTED + ';font-size:15px;line-height:1.5;margin:10px auto 0;max-width:34ch}',
      R + '.vf-card{max-width:560px;margin:0 auto 14px;background:#fff;color:' + DEEP + ';border-radius:18px;box-shadow:0 14px 40px rgba(15,39,48,.18);border-top:5px solid ' + GOLD + ';padding:18px 16px 18px}',
      R + '.vf-banner{max-width:560px;margin:0 auto 14px;border-radius:14px;padding:14px 16px;font-size:15px;line-height:1.45;font-weight:700;text-align:center;background:#fff6dd;color:#5a4300;border:2px solid ' + GOLD + '}',
      R + '.vf-gh{margin-bottom:12px}',
      R + '.vf-gt{font-size:19px;font-weight:800;color:' + NAVY + '}',
      R + '.vf-gs{display:block;font-size:13px;font-weight:700;color:#4a5d64;margin-top:2px}',
      R + '.vf-ent{display:block;border:1.5px solid #d5e2e6;border-radius:14px;padding:10px 10px 10px;margin-bottom:9px;background:#fff}',
      R + '.vf-ent.vf-f{border-color:' + GOLD + ';background:#fff9e8}',
      R + '.vf-ent.vf-r{border-color:' + TEAL + ';background:#eef8f8}',
      R + '.vf-who{display:flex;align-items:center;gap:10px;margin-bottom:8px}',
      R + '.vf-num{flex:0 0 auto;min-width:44px;height:44px;border-radius:12px;background:' + NAVY + ';color:' + GOLD + ';font-weight:800;font-size:22px;display:flex;align-items:center;justify-content:center;padding:0 6px}',
      R + '.vf-nm{font-size:18px;font-weight:700;color:' + NAVY + ';line-height:1.2}',
      R + '.vf-tt{font-size:14px;color:#4a5d64;font-style:italic;margin-top:1px}',
      R + '.vf-pick{display:flex;gap:8px}',
      R + '.vf-btn{flex:1 1 0;min-height:44px;border-radius:999px;border:2px solid ' + NAVY + ';background:#fff;color:' + NAVY + ';font-family:' + FONT + ';font-size:15px;font-weight:700;cursor:pointer}',
      R + '.vf-btn.vf-on-f{background:' + GOLD + ';border-color:' + GOLD + ';color:' + DEEP + '}',
      R + '.vf-btn.vf-on-r{background:' + TEAL + ';border-color:' + TEAL + ';color:#fff}',
      R + '.vf-btn:disabled{opacity:.45;cursor:default}',
      R + '.vf-other{display:flex;align-items:center;gap:10px}',
      R + '.vf-other label{font-size:14px;font-weight:700;color:#4a5d64;flex:1 1 auto;line-height:1.25}',
      R + '.vf-other input{width:78px;height:44px;border:1.5px solid #c7d6db;border-radius:12px;font-size:20px;font-weight:700;text-align:center;color:' + NAVY + ';background:' + LIGHT + ';font-family:' + FONT + '}',
      R + '.vf-sum{font-size:14px;line-height:1.4;color:#33474f;margin-top:4px;min-height:1.4em}',
      R + '.vf-sum b{color:' + NAVY + '}',
      R + '.vf-h2{font-size:19px;font-weight:800;color:' + NAVY + ';margin-bottom:10px}',
      R + '.vf-row{display:flex;gap:10px}',
      R + '.vf-row > div{flex:1 1 0;min-width:0}',
      R + '.vf-lab{display:block;font-size:13px;font-weight:700;color:#4a5d64;margin:10px 0 5px}',
      R + 'input.vf-in{width:100%;height:48px;padding:0 12px;border:1.5px solid #c7d6db;border-radius:12px;font-size:16px;color:' + NAVY + ';background:' + LIGHT + ';font-family:' + FONT + ';outline:none}',
      R + 'input.vf-in:focus,' + R + '.vf-other input:focus{border-color:' + TEAL + ';box-shadow:0 0 0 3px rgba(31,143,149,.18)}',
      R + '.vf-chk{display:flex;align-items:flex-start;gap:10px;margin-top:14px;font-size:15px;color:' + NAVY + ';line-height:1.35}',
      R + '.vf-chk input{width:22px;height:22px;flex:0 0 auto;margin-top:1px}',
      R + '.vf-note{font-size:13px;line-height:1.45;color:#5b6e75;margin-top:12px}',
      R + '.vf-submit{display:flex;width:100%;align-items:center;justify-content:center;margin-top:16px;min-height:56px;padding:0 26px;border-radius:999px;border:0;font-family:' + FONT + ';font-weight:800;font-size:18px;letter-spacing:.02em;background:' + GOLD + ';color:' + DEEP + ';box-shadow:0 8px 22px rgba(233,185,73,.32);cursor:pointer}',
      R + '.vf-submit:disabled{opacity:.5;box-shadow:none;cursor:default}',
      R + '.vf-err{display:none;margin-top:12px;border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.4;font-weight:700;background:#fdecec;color:#8a1c1c;border:1.5px solid #e9b4b4}',
      R + '.vf-err.vf-show{display:block}',
      R + '.vf-thanks{text-align:center;padding:22px 16px 20px}',
      R + '.vf-thanks h2{font-size:26px;font-weight:800;color:' + NAVY + ';margin-bottom:8px}',
      R + '.vf-thanks p{font-size:16px;line-height:1.5;color:#33474f;margin-top:8px}',
      R + '.vf-link{display:flex;align-items:center;justify-content:center;margin-top:16px;min-height:50px;border-radius:999px;border:2px solid ' + NAVY + ';color:' + NAVY + ';font-weight:700;font-size:16px;text-decoration:none}',
      R + '.vf-foot{max-width:560px;margin:18px auto 0;text-align:center;font-size:15px;color:#33474f}',
      R + '.vf-foot a{color:' + NAVY + ';font-weight:700;text-decoration:none}',
      R + '.vf-proj{max-width:560px;margin:26px auto 0;text-align:center;font-size:13px;color:#5b6e75}',
      R + '.vf-proj a{display:inline-block;margin-top:10px;background:' + NIGHT + ';border-radius:12px;padding:12px 18px}',
      R + '.vf-proj img{display:block;height:36px;width:auto}',
      R + '.vf-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}',
      '@media (max-width:360px){' + R + 'h1{font-size:25px}' + R + '.vf-nm{font-size:17px}' + R + '.vf-card{padding:16px 12px}}'
    ];
    var st = document.createElement('style');
    st.id = 'vf26-css';
    st.textContent = rules.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- picking ---------- */
  function setPick(g, kind, n) {
    var other = kind === 'fav' ? 'run' : 'fav';
    if (state[kind][g] === n) { state[kind][g] = null; }
    else {
      state[kind][g] = n;
      if (state[other][g] === n) state[other][g] = null;
    }
    refresh();
  }
  function otherNumber(g) {
    var v = String(state.other[g] || '').replace(/\D/g, '');
    return v && +v >= 1 && +v <= 300 && CFG.REMOVED.indexOf(+v) < 0 ? +v : null;
  }

  var ui = { cards: [], lists: [], sums: [], otherBtns: [], submit: null, err: null, banner: null, formBox: null, root: null };

  function refresh() {
    var open = window_() === 'open' && !state.sending;
    CFG.GROUPS.forEach(function (grp, g) {
      var pf = state.fav[g], pr = state.run[g];
      ui.cards[g].forEach(function (c) {
        var isF = pf === c.n, isR = pr === c.n;
        c.card.className = 'vf-ent' + (isF ? ' vf-f' : isR ? ' vf-r' : '');
        c.fav.className = 'vf-btn' + (isF ? ' vf-on-f' : '');
        c.run.className = 'vf-btn' + (isR ? ' vf-on-r' : '');
        c.fav.setAttribute('aria-pressed', isF ? 'true' : 'false');
        c.run.setAttribute('aria-pressed', isR ? 'true' : 'false');
        c.fav.textContent = isF ? 'Favorite \u2713' : 'Favorite';
        c.run.textContent = isR ? 'Runner-up \u2713' : 'Runner-up';
        c.fav.disabled = c.run.disabled = !open;
      });
      var on = otherNumber(g), ob = ui.otherBtns[g];
      ob.fav.disabled = ob.run.disabled = !open || on === null;
      var oF = on !== null && pf === on, oR = on !== null && pr === on;
      ob.fav.className = 'vf-btn' + (oF ? ' vf-on-f' : '');
      ob.run.className = 'vf-btn' + (oR ? ' vf-on-r' : '');
      ob.fav.textContent = oF ? 'Favorite \u2713' : 'Favorite';
      ob.run.textContent = oR ? 'Runner-up \u2713' : 'Runner-up';
      var s = ui.sums[g];
      s.textContent = '';
      var f = el('b', null, pf ? label(g, pf) : 'none yet');
      var r = el('b', null, pr ? label(g, pr) : 'none yet');
      add(s, document.createTextNode('Favorite: '), f, document.createTextNode('   Runner-up: '), r);
    });
    ui.submit.disabled = !open;
    ui.submit.textContent = state.sending ? 'Sending your vote...' : 'Cast my vote';
  }

  function showErr(msg) {
    ui.err.textContent = msg || '';
    ui.err.className = 'vf-err' + (msg ? ' vf-show' : '');
    if (msg && ui.err.scrollIntoView) { try { ui.err.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
  }

  function deviceId() {
    try {
      var d = localStorage.getItem('vf26-dev');
      if (!d) { d = 'd' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('vf26-dev', d); }
      return d;
    } catch (e) { return ''; }
  }
  function fingerprint() {
    var s = [navigator.userAgent, screen.width + 'x' + screen.height, navigator.language, (new Date()).getTimezoneOffset()].join('|'), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  function submit(form) {
    showErr('');
    function fv(n) { var i = form.querySelector('[name="' + n + '"]'); return i ? i.value : ''; }
    var first = fv('first').trim(), last = fv('last').trim(), email = fv('email').trim(), phone = fv('phone').trim();
    if (state.fav[0] === null && state.fav[1] === null) return showErr('Please pick at least one favorite menorah.');
    for (var g = 0; g < 2; g++) {
      if (state.run[g] !== null && state.fav[g] === null) return showErr('Please pick a favorite in ' + CFG.GROUPS[g].name + ' before a runner-up.');
    }
    if (!first || !last) return showErr('Please enter your first and last name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return showErr('Please enter a valid email address.');
    if (phone.replace(/\D/g, '').length < 10) return showErr('Please check your cell phone number.');
    var same = false;
    try { same = !!localStorage.getItem('vf26-voted'); } catch (e) {}
    var body = {
      action: 'vote', website: fv('website'),
      first: first, last: last, email: email, phone: phone,
      kidsFav: state.fav[0] === null ? '' : String(state.fav[0]), kidsRun: state.run[0] === null ? '' : String(state.run[0]),
      adultFav: state.fav[1] === null ? '' : String(state.fav[1]), adultRun: state.run[1] === null ? '' : String(state.run[1]),
      updates: !!(form.querySelector('[name="updates"]') || {}).checked, dev: deviceId(), fp: fingerprint(), same: same,
      ua: (navigator.userAgent || '').slice(0, 300), page: (L.href || '').split('#')[0].replace(/([?&]test=)[^&]*/i, '$1x').slice(0, 300)
    };
    if (TEST_KEY) body.test = TEST_KEY;
    state.sending = true; refresh();
    var done = function (res) {
      state.sending = false;
      if (res && res.ok) {
        try { localStorage.setItem('vf26-voted', '1'); } catch (e) {}
        state.done = true;
        window.VF26.lastBody = body;
        showThanks(res.test);
      } else {
        refresh();
        showErr((res && res.error) || 'Something went wrong. Please try again, or ask at the Menorah Contest table.');
      }
    };
    if (DEMO) { window.VF26.lastBody = body; setTimeout(function () { done({ ok: true }); }, 0); return; }
    fetch(CFG.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(done)
      .catch(function () { done({ ok: false, error: 'We could not reach the voting system. Please check your signal and try again, or ask at the Menorah Contest table.' }); });
  }

  function showThanks(isTest) {
    var box = ui.formBox;
    while (box.firstChild) box.removeChild(box.firstChild);
    var t = el('section', 'vf-card vf-thanks');
    add(t, el('h2', null, isTest ? 'Test vote received' : 'Thank you! Your vote is in.'));
    var lines = [];
    CFG.GROUPS.forEach(function (grp, g) {
      if (state.fav[g] !== null) lines.push(grp.name + ': favorite ' + label(g, state.fav[g]) + (state.run[g] !== null ? ', runner-up ' + label(g, state.run[g]) : ''));
    });
    lines.forEach(function (ln) { add(t, el('p', null, ln)); });
    add(t, el('p', null, 'Winners are announced on the festival stage at 8:00 PM. Happy Chanukah!'));
    add(t, link('vf-link', CFG.supportUrl, 'Support the festival'));
    box.appendChild(t);
    ui.banner.style.display = 'none';
    if (ui.root && ui.root.scrollIntoView) { try { ui.root.scrollIntoView(); } catch (e) {} }
  }

  function fillGroup(g) {
    var list = ui.lists[g];
    while (list.firstChild) list.removeChild(list.firstChild);
    ui.cards[g] = [];
    shown(g).forEach(function (e) {
      var c = el('div', 'vf-ent');
      var who = el('div', 'vf-who');
      var nm = el('div');
      add(nm, el('div', 'vf-nm', e.name));
      if (e.title) add(nm, el('div', 'vf-tt', '\u201C' + e.title + '\u201D'));
      add(who, el('div', 'vf-num', '#' + e.n), nm);
      var pick = el('div', 'vf-pick');
      var fav = el('button', 'vf-btn', 'Favorite'), run = el('button', 'vf-btn', 'Runner-up');
      fav.type = run.type = 'button';
      fav.setAttribute('aria-label', 'Favorite, number ' + e.n + ' ' + e.name);
      run.setAttribute('aria-label', 'Runner-up, number ' + e.n + ' ' + e.name);
      fav.addEventListener('click', function () { setPick(g, 'fav', e.n); });
      run.addEventListener('click', function () { setPick(g, 'run', e.n); });
      add(pick, fav, run);
      add(c, who, pick);
      list.appendChild(c);
      ui.cards[g].push({ n: e.n, card: c, fav: fav, run: run });
    });
  }

  function groupCard(g) {
    var grp = CFG.GROUPS[g];
    var card = el('section', 'vf-card');
    var gh = el('div', 'vf-gh');
    add(gh, el('h2', 'vf-gt', 'Ages ' + (g === 0 ? '12 and under' : '13 and up')), el('span', 'vf-gs', 'Pick one favorite and one runner-up'));
    card.appendChild(gh);
    var list = el('div', 'vf-list');
    card.appendChild(list);
    ui.lists[g] = list;
    fillGroup(g);
    /* walk-ups and anything not listed: type the number from the card */
    var oc = el('div', 'vf-ent');
    var orow = el('div', 'vf-other');
    var olab = el('label', null, 'Another menorah? Type the number on its card');
    var oin = document.createElement('input');
    oin.type = 'tel'; oin.inputMode = 'numeric'; oin.maxLength = 3; oin.placeholder = '#';
    oin.id = 'vf26-other-' + g; olab.setAttribute('for', oin.id);
    oin.addEventListener('input', function () { state.other[g] = oin.value.replace(/\D/g, '').slice(0, 3); refresh(); });
    add(orow, olab, oin);
    var opick = el('div', 'vf-pick'); opick.style.marginTop = '8px';
    var ofav = el('button', 'vf-btn', 'Favorite'), orun = el('button', 'vf-btn', 'Runner-up');
    ofav.type = orun.type = 'button';
    ofav.addEventListener('click', function () { var n = otherNumber(g); if (n !== null) setPick(g, 'fav', n); });
    orun.addEventListener('click', function () { var n = otherNumber(g); if (n !== null) setPick(g, 'run', n); });
    add(opick, ofav, orun);
    add(oc, orow, opick);
    card.appendChild(oc);
    ui.otherBtns[g] = { fav: ofav, run: orun };
    var sum = el('div', 'vf-sum'); sum.setAttribute('aria-live', 'polite');
    ui.sums[g] = sum;
    card.appendChild(sum);
    return card;
  }

  function field(form, name, labelText, type, auto, extra) {
    var wrap = el('div');
    var lab = el('label', 'vf-lab', labelText); lab.setAttribute('for', 'vf26-' + name);
    var inp = document.createElement('input');
    inp.className = 'vf-in'; inp.id = 'vf26-' + name; inp.name = name; inp.type = type;
    if (auto) inp.setAttribute('autocomplete', auto);
    if (extra) for (var k in extra) inp.setAttribute(k, extra[k]);
    add(wrap, lab, inp);
    return wrap;
  }

  function build() {
    var root = el('div'); root.id = 'vf26';
    root.setAttribute('role', 'main');
    ui.root = root;

    var top = el('div', 'vf-top');
    add(top, el('span', 'vf-bh', 'B"H'));
    var logoA = link('vf-logo', CFG.festivalUrl);
    var logo = document.createElement('img'); logo.src = BASE + CFG.festLogo; logo.alt = CFG.festAlt; logo.width = 300; logo.height = 95;
    logoA.appendChild(logo);

    var hero = el('div', 'vf-hero');
    add(hero, el('div', 'vf-kick', 'Menorah Contest at table #15'), el('h1', null, 'Vote for your favorite menorah'),
      el('p', 'vf-intro', 'Find the number on each menorah\u2019s card. Pick a favorite and a runner-up in each age group, or skip a group.'));

    var banner = el('div', 'vf-banner');
    banner.setAttribute('role', 'status');
    ui.banner = banner;
    var w = window_();
    if (w === 'early') banner.textContent = 'Voting opens at 5:45 PM on Monday, Dec 7.';
    else if (w === 'closed') banner.textContent = 'Voting has closed. Winners will be announced at 8:00 PM.';
    else banner.style.display = 'none';

    var formBox = el('div');
    ui.formBox = formBox;
    var form = document.createElement('form');
    form.noValidate = true;
    form.addEventListener('submit', function (ev) { ev.preventDefault(); if (!state.sending && window_() === 'open') submit(form); });

    var details = el('section', 'vf-card');
    add(details, el('h2', 'vf-h2', 'Your details'));
    var row = el('div', 'vf-row');
    add(row, field(form, 'first', 'First name', 'text', 'given-name', { required: 'required' }), field(form, 'last', 'Last name', 'text', 'family-name', { required: 'required' }));
    add(details, row,
      field(form, 'email', 'Email', 'email', 'email', { required: 'required', inputmode: 'email' }),
      field(form, 'phone', 'Cell phone', 'tel', 'tel', { required: 'required', inputmode: 'tel' }));
    var chk = el('label', 'vf-chk');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.name = 'updates';
    add(chk, cb, el('span', null, 'Send me Chanukah Festival updates'));
    var hp = el('div', 'vf-hp'); hp.setAttribute('aria-hidden', 'true');
    var hpi = document.createElement('input'); hpi.type = 'text'; hpi.name = 'website'; hpi.tabIndex = -1; hpi.setAttribute('autocomplete', 'off');
    hp.appendChild(hpi);
    var note = el('p', 'vf-note', 'One vote per person. We use your phone and email only to count each vote once. In case of a tie or irregular voting, the judges\u2019 decision is final.');
    var err = el('div', 'vf-err'); err.setAttribute('role', 'alert'); ui.err = err;
    var sub = el('button', 'vf-submit', 'Cast my vote'); sub.type = 'submit'; ui.submit = sub;
    add(details, chk, hp, note, err, sub);

    add(form, groupCard(0), groupCard(1), details);
    formBox.appendChild(form);

    var foot = el('p', 'vf-foot');
    add(foot, link(null, CFG.festivalUrl, 'Back to ChanukahFestival.org'));

    var proj = el('div', 'vf-proj');
    var orgA = link(null, 'https://www.jewishriverside.com/');
    orgA.target = '_blank'; orgA.rel = 'noopener';
    var org = document.createElement('img'); org.src = BASE + CFG.logo; org.alt = CFG.host; org.width = 99; org.height = 36;
    orgA.appendChild(org);
    add(proj, el('div', null, 'A project of ' + CFG.host), orgA);

    var headBox = el('div', 'vf-head');
    add(headBox, top, logoA, hero);
    add(root, headBox, banner, formBox, foot, proj);
    return root;
  }

  /* ---------- arrivals: show only menorahs on the table (Menorah Arrivals 2026 sheet) ---------- */
  var arrSig = '';
  function setArrivals(res) {
    var next = null;
    if (res && res.ok && res.any && Object.prototype.toString.call(res.entries) === '[object Array]') {
      next = [];
      res.entries.forEach(function (e) {
        var n = Math.floor(Number(e && e.n)), g = Number(e && e.g), nm = String((e && e.name) || '').trim().slice(0, 40);
        if (e && e.arrived === true && CFG.REMOVED.indexOf(n) < 0 && n >= 1 && n <= 300 && (g === 0 || g === 1) && nm) next.push({ n: n, g: g, name: nm });
      });
    }
    var sig = JSON.stringify(next);
    if (sig === arrSig) return;
    arrSig = sig;
    ARR = next;
    if (!ui.lists.length || state.done) return;
    fillGroup(0); fillGroup(1);
    refresh();
    log(ARR ? 'arrivals: ' + ARR.length + ' on display' : 'arrivals: showing every entry');
  }
  function pollArrivals() {
    if (state.done) return;
    if (PV && PV.arrivals !== undefined) { setArrivals(typeof PV.arrivals === 'function' ? PV.arrivals() : PV.arrivals); return; }
    if (DEMO || document.hidden) return;
    fetch(CFG.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'arrivals' }), redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        /* No arrivals answer (older Apps Script, or the sheet can't be read): show every entry. */
        setArrivals(res && res.ok ? res : null);
      })
      .catch(function () { /* no signal: keep what is showing */ });
  }

  function uncover() {
    ['vf26-cover', 'ts26-cover', 'cf26-cover'].forEach(function (id) {
      var c = document.getElementById(id);
      while (c && c.parentNode) { c.parentNode.removeChild(c); c = document.getElementById(id); }
    });
  }

  function boot() {
    if (document.getElementById('vf26')) return;
    head();
    css();
    document.body.appendChild(build());
    refresh();
    uncover();
    if (PV && PV.picks) {
      if (PV.picks.fav) state.fav = PV.picks.fav.slice();
      if (PV.picks.run) state.run = PV.picks.run.slice();
      refresh();
    }
    pollArrivals();
    setInterval(pollArrivals, (PV && PV.arrivalsPoll) || CFG.ARRIVALS_POLL);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) pollArrivals(); });
    log(DEMO ? 'preview ready' : 'vote page ready (' + window_() + ')');
  }

  window.VF26 = { version: VERSION, config: CFG, state: state, lastBody: null };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
