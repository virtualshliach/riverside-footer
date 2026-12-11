/* ANNUAL MATCHING CAMPAIGN 2026 - Chabad Jewish Community Center of Riverside
   "Building Jewish Life, One Light at a Time". 60 hours: Tuesday Dec 15, 10 AM to Thursday Dec 17, 10 PM.

   Loaded by footer.js (PAGES '7739262'), the campaign's own ChabadOne Web Form page.
   This file draws the campaign page (banner, progress, countdown, impact, matchers, donor wall) and
   loads donate-2026.js, which draws the gift form (Stripe + this page's own ChabadOne form) and parks
   the ChabadOne form off-screen. The gift form is moved into the "Give" section here.

   Numbers come from the campaign's own Apps Script (Sheet "Annual Matching Campaign 2026", admin-assist
   account): POST { action: 'campaignStats' } -> goal, raised (already doubled), donors, matchers by level, donor wall.
   Dates and goal are set in that Sheet's "Campaign Settings" tab (or on the admin page); the values here
   are only used when the Sheet can't be reached.

   Tone (Rabbi Fuss, Dec 11): "Annual Matching Campaign" (never "year-end"), "our community",
   "Hours of Being There", "college students". No time-zone names. */
(function () {
  'use strict';

  var VERSION = 'matching-2026 2026-12-11a';
  var AID = '7739262';
  var COVER_ID = 'amc26-cover';

  var CFG = {
    /* the campaign's Apps Script web app ("Annual Matching Campaign 2026" project, deployed Dec 11, 2026) */
    API: 'https://script.google.com/macros/s/AKfycbx3Z5vbbWZe9Up8Mqhmb6VO43123zp5NSJ612cavhiTP1mqftf-0gAnmUvhUx-4njA/exec',
    GOAL: 772000,
    START: '2026-12-15T10:00:00-08:00',
    END: '2026-12-17T22:00:00-08:00',
    MATCH: 2,
    REFRESH_S: 30,
    ORG: 'Chabad Jewish Community Center of Riverside',
    PHONE: '951-222-2005',
    TAX_ID: '20-3027497',
    LEVELS: [['Partner', 3600, false], ['Guardian', 5000, false], ['Builder', 10000, false],
      ['Pillar', 18000, false], ['Founder', 25000, false], ['Visionary', 50000, true]],
    WALL_PAGE: 30
  };

  /* Claude preview only: window.AMC26_PREVIEW = { stats: {...}, now: 'ISO' } */
  var PV = window.AMC26_PREVIEW || null;

  /* ---------- which page ---------- */
  var href = window.location.href;
  var am = /\/aid\/(\d+)(?:[\/.]|$)/i.exec(window.location.pathname) || /[?&]aid=(\d+)(?:&|$)/i.exec(window.location.search);
  var aidNow = am ? am[1] : (window.Co && window.Co.ArticleId ? String(window.Co.ArticleId) : '');
  if (aidNow !== AID) return;
  function uncover() {
    var c;
    while ((c = document.getElementById(COVER_ID))) { if (c.parentNode) c.parentNode.removeChild(c); else break; }
  }
  if (href.indexOf('ArticleCcoResponse') > -1) { uncover(); return; }
  if (window.top !== window) { uncover(); return; }        /* the hidden ChabadOne copy donate-2026.js submits in a frame */
  if (window.AMC26) { uncover(); return; }
  window.AMC26 = { version: VERSION };

  var SELF = (document.currentScript && document.currentScript.src) || '';
  if (!SELF) {
    var ss = document.getElementsByTagName('script');
    for (var si = ss.length - 1; si >= 0; si--) if (/\/matching-2026\.js(\?|$)/.test(ss[si].src)) { SELF = ss[si].src; break; }
  }
  var BASE = SELF ? SELF.split('?')[0].replace(/[^\/]+$/, '') : 'https://virtualshliach.github.io/riverside-footer/';
  var QV = SELF && /\?v=([A-Za-z0-9-]+)/.exec(SELF) ? /\?v=([A-Za-z0-9-]+)/.exec(SELF)[1] : '';
  function asset(n) { return BASE + n + (QV ? '?v=' + QV : ''); }

  /* ---------- helpers ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function money(n) { return '$' + Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function log(m) { if (window.console) console.log('[' + VERSION + '] ' + m); }
  function now() { return PV && PV.now ? new Date(PV.now).getTime() + (Date.now() - T0) : Date.now(); }
  var T0 = Date.now();

  var S = { goal: CFG.GOAL, raised: null, donors: null, start: CFG.START, end: CFG.END, match: CFG.MATCH, matchers: null, wall: [] };

  /* ---------- styles ---------- */
  var NAVY = '#082739', DEEP = '#061d2b', TEAL = '#0a4356', GOLD = '#e8b863', GOLD2 = '#d4a64c', CREAM = '#faf5ea', INK = '#14303d', MUTE = '#5c7480';
  var FONT = '"Montserrat","Helvetica Neue",Arial,sans-serif';
  function css() {
    if (document.getElementById('amc26-css')) return;
    if (!document.getElementById('amc26-fonts')) {
      var l = document.createElement('link'); l.id = 'amc26-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800' + String.fromCharCode(38) + 'display=swap';
      (document.head || document.documentElement).appendChild(l);
    }
    var R = '#amc26 ';
    var rules = [
      /* the page's own title and side tools are replaced by the banner (the ChabadOne form itself is only parked, never hidden) */
      'body.amc26-on .article-header,body.amc26-on .page-tools-sidebar,body.amc26-on #co_content_container > .clearfix > h1{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}',
      '#amc26{font-family:' + FONT + ';color:' + INK + ';line-height:1.5;-webkit-font-smoothing:antialiased;margin:0 0 40px;text-align:left}',
      R + '*{box-sizing:border-box}',
      R + 'h1,' + R + 'h2,' + R + 'h3,' + R + 'p{margin:0}',
      R + '.am-sr{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}',
      R + '.am-wrap{max-width:1160px;margin:0 auto;padding:0 20px}',
      /* banner */
      R + '.am-hero{background:' + NAVY + ';background:linear-gradient(90deg,#0b2f44 0%,' + NAVY + ' 45%,#0a3a4f 100%)}',
      R + '.am-hero img{display:block;width:100%;max-width:1200px;height:auto;margin:0 auto}',
      /* progress band */
      R + '.am-band{background:' + DEEP + ';color:#fff;padding:26px 0 30px}',
      R + '.am-band .am-wrap{display:grid;grid-template-columns:1fr auto;gap:28px;align-items:center}',
      R + '.am-live{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:' + GOLD + ';margin-bottom:10px}',
      R + '.am-dot{width:9px;height:9px;border-radius:50%;background:' + GOLD + ';box-shadow:0 0 0 0 rgba(232,184,99,.7);animation:am-pulse 1.8s infinite}',
      '@keyframes am-pulse{0%{box-shadow:0 0 0 0 rgba(232,184,99,.6)}70%{box-shadow:0 0 0 10px rgba(232,184,99,0)}100%{box-shadow:0 0 0 0 rgba(232,184,99,0)}}',
      R + '.am-nums{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px}',
      R + '.am-raised{font-size:44px;font-weight:800;line-height:1.05;color:#fff;letter-spacing:-.01em}',
      R + '.am-of{font-size:17px;color:#c4d3da;font-weight:500}',
      R + '.am-bar{height:14px;border-radius:999px;background:rgba(255,255,255,.12);margin:14px 0 10px;overflow:hidden}',
      R + '.am-fill{height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,' + GOLD2 + ',' + GOLD + ' 60%,#f6d79a);transition:width 1.2s ease}',
      R + '.am-sub{display:flex;flex-wrap:wrap;gap:4px 22px;font-size:14.5px;color:#c4d3da}',
      R + '.am-sub b{color:#fff;font-weight:700}',
      R + '.am-side{text-align:center;min-width:300px}',
      R + '.am-clockL{font-size:12.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#c4d3da;margin-bottom:8px}',
      R + '.am-clock{display:flex;gap:8px;justify-content:center;margin-bottom:16px}',
      R + '.am-clock div{background:rgba(255,255,255,.07);border:1px solid rgba(232,184,99,.28);border-radius:10px;min-width:64px;padding:8px 6px 6px}',
      R + '.am-clock b{display:block;font-size:26px;font-weight:800;line-height:1.1;color:#fff;font-variant-numeric:tabular-nums}',
      R + '.am-clock span{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#a9bcc5}',
      R + '.am-btn{display:inline-block;border:0;cursor:pointer;font:700 16px/1 ' + FONT + ';padding:16px 34px;border-radius:999px;background:' + GOLD + ';color:' + NAVY + ';text-decoration:none;box-shadow:0 6px 18px rgba(232,184,99,.25);transition:transform .15s,background .15s}',
      R + '.am-btn:hover{background:#f0c878;transform:translateY(-1px)}',
      R + '.am-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}',
      /* doubled strip */
      R + '.am-strip{background:' + CREAM + ';border-bottom:1px solid #eadfc6}',
      R + '.am-strip .am-wrap{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 30px;padding-top:14px;padding-bottom:14px;font-size:15px;color:' + INK + ';text-align:center}',
      R + '.am-strip b{color:#9a6b2f}',
      /* sections */
      R + '.am-sec{padding:52px 0 8px}',
      R + '.am-eyebrow{font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#9a6b2f;margin-bottom:8px}',
      R + '.am-h2{font-size:32px;font-weight:800;line-height:1.15;color:' + NAVY + ';margin-bottom:12px;text-wrap:balance}',
      R + '.am-lead{font-size:17px;color:' + MUTE + ';max-width:680px}',
      R + '.am-center{text-align:center}' + R + '.am-center .am-lead{margin:0 auto}',
      /* give */
      R + '.am-give{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:36px;align-items:start}',
      R + '.am-formslot{min-width:0}',
      R + '.am-formslot #dn26{margin:0}',
      R + '.am-why{background:' + CREAM + ';border:1px solid #eadfc6;border-radius:16px;padding:24px 24px 20px;position:sticky;top:20px}',
      R + '.am-why h3{font-size:19px;font-weight:800;color:' + NAVY + ';margin-bottom:12px}',
      R + '.am-why ul{list-style:none;margin:0 0 14px;padding:0}',
      R + '.am-why li{position:relative;padding:0 0 12px 30px;font-size:15px;color:' + INK + '}',
      R + '.am-why li::before{content:"";position:absolute;left:0;top:3px;width:18px;height:18px;border-radius:50%;background:' + GOLD + ' url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3E%3Cpath d=%27M5 10.5l3 3 7-7%27 fill=%27none%27 stroke=%27%23082739%27 stroke-width=%272.4%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/14px no-repeat}',
      R + '.am-why li b{color:' + NAVY + '}',
      R + '.am-why p{font-size:13.5px;color:' + MUTE + ';border-top:1px solid #eadfc6;padding-top:12px}',
      R + '.am-why a{color:#9a6b2f;font-weight:600}',
      R + '.am-wait{border:1px dashed #cfdbe0;border-radius:16px;padding:40px 20px;text-align:center;color:' + MUTE + '}',
      /* impact */
      R + '.am-impact{display:grid;grid-template-columns:minmax(0,520px) minmax(0,1fr);gap:40px;align-items:center;margin-top:26px}',
      R + '.am-impact img{display:block;width:100%;height:auto;border-radius:18px;box-shadow:0 18px 40px rgba(6,29,43,.22)}',
      R + '.am-chips{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:22px}',
      R + '.am-chip{background:' + NAVY + ';color:#fff;border-radius:14px;padding:18px 18px 16px}',
      R + '.am-chip b{display:block;font-size:32px;font-weight:800;color:' + GOLD + ';line-height:1.1}',
      R + '.am-chip span{font-size:14.5px;color:#d6e2e7}',
      /* matchers */
      R + '.am-levels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:26px}',
      R + '.am-lv{border:1px solid #e2e9ec;border-radius:16px;padding:20px 20px 18px;background:#fff;box-shadow:0 4px 14px rgba(6,29,43,.05)}',
      R + '.am-lv h3{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:18px;font-weight:800;color:' + NAVY + ';border-bottom:2px solid ' + GOLD + ';padding-bottom:10px;margin-bottom:10px}',
      R + '.am-lv h3 span{font-size:15px;font-weight:700;color:#9a6b2f;white-space:nowrap}',
      R + '.am-lv ul{list-style:none;margin:0;padding:0;font-size:15px}',
      R + '.am-lv li{padding:4px 0;border-bottom:1px solid #f0f3f4}',
      R + '.am-lv li:last-child{border-bottom:0}',
      R + '.am-lv .am-none{color:#9aabb2;font-size:14px}',
      R + '.am-note{font-size:14px;color:' + MUTE + ';margin-top:14px}',
      /* donor wall */
      R + '.am-wall{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:24px}',
      R + '.am-d{background:#fff;border:1px solid #e2e9ec;border-radius:12px;padding:14px 16px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start}',
      R + '.am-d b{display:block;font-size:15.5px;color:' + NAVY + ';overflow-wrap:anywhere}',
      R + '.am-d i{display:block;font-style:normal;font-size:13px;color:' + MUTE + ';margin-top:2px;overflow-wrap:anywhere}',
      R + '.am-d em{font-style:normal;font-size:15px;font-weight:700;color:#9a6b2f;white-space:nowrap}',
      R + '.am-d small{display:block;font-size:11.5px;font-weight:600;color:' + MUTE + ';text-align:right;letter-spacing:.04em;text-transform:uppercase}',
      R + '.am-more{text-align:center;margin-top:18px}',
      R + '.am-ghost{background:transparent;border:2px solid ' + NAVY + ';color:' + NAVY + ';box-shadow:none;padding:12px 26px;font-size:15px}',
      R + '.am-ghost:hover{background:' + NAVY + ';color:#fff}',
      /* closing */
      R + '.am-close{margin-top:56px;background:' + NAVY + ';color:#fff;border-radius:20px;padding:40px 28px;text-align:center}',
      R + '.am-close h2{font-size:28px;font-weight:800;margin-bottom:10px;color:#fff}',
      R + '.am-close h2 span{color:' + GOLD + '}',
      R + '.am-close p{color:#c4d3da;font-size:16px;margin:0 auto 22px;max-width:620px}',
      R + '.am-legal{font-size:13px;color:' + MUTE + ';text-align:center;margin-top:22px}',
      R + '.am-legal a{color:inherit}',
      /* tablet */
      '@media (max-width:980px){' + R + '.am-give{grid-template-columns:1fr}' + R + '.am-why{position:static}' +
        R + '.am-impact{grid-template-columns:1fr}' + R + '.am-impact img{max-width:560px;margin:0 auto}' +
        R + '.am-levels,' + R + '.am-wall{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@media (max-width:820px){' + R + '.am-band .am-wrap{grid-template-columns:1fr;gap:22px}' + R + '.am-side{min-width:0}}',
      /* phone */
      '@media (max-width:620px){' + R + '.am-wrap{padding:0 16px}' + R + '.am-raised{font-size:36px}' + R + '.am-h2{font-size:26px}' +
        R + '.am-lead{font-size:16px}' + R + '.am-sec{padding-top:40px}' +
        R + '.am-levels,' + R + '.am-wall{grid-template-columns:1fr}' +
        R + '.am-clock div{min-width:0;flex:1 1 0}' + R + '.am-clock b{font-size:22px}' +
        R + '.am-btn{width:100%;padding:16px 20px}' + R + '.am-more .am-btn{width:auto}' +
        R + '.am-chip b{font-size:26px}' + R + '.am-close{padding:32px 20px}' + R + '.am-close h2{font-size:23px}}',
      '@media (prefers-reduced-motion:reduce){' + R + '.am-dot{animation:none}' + R + '.am-fill{transition:none}}'
    ];
    var st = document.createElement('style'); st.id = 'amc26-css'; st.textContent = rules.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- page ---------- */
  var UI = {};
  function build(host) {
    var root = el('div'); root.id = 'amc26';

    /* banner (Rabbi Fuss's "#1 Original Nov 27 Menorah Glow"; the words are in the picture, so also in a real h1) */
    var hero = el('div', 'am-hero');
    var img = el('img'); img.src = asset('campaign/hero.jpg'); img.width = 1200; img.height = 500;
    img.alt = 'Annual Matching Campaign: Building Jewish Life, One Light at a Time';
    add(hero, el('h1', 'am-sr', 'Annual Matching Campaign: Building Jewish Life, One Light at a Time'), img);

    /* progress band */
    var band = el('div', 'am-band'), bw = el('div', 'am-wrap');
    var left = el('div');
    UI.status = add(el('div', 'am-live'), el('span', 'am-dot'), (UI.statusT = el('span', null, '')));
    UI.raised = el('span', 'am-raised', '');
    UI.of = el('span', 'am-of', '');
    var nums = add(el('div', 'am-nums'), UI.raised, UI.of);
    UI.fill = el('div', 'am-fill');
    var bar = add(el('div', 'am-bar'), UI.fill);
    bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-label', 'Raised toward the goal');
    UI.bar = bar;
    UI.pct = el('span'); UI.donors = el('span');
    var sub = add(el('div', 'am-sub'), UI.pct, UI.donors, el('span', null, 'Every gift doubled'));
    add(left, UI.status, nums, bar, sub);

    var side = el('div', 'am-side');
    UI.clockL = el('div', 'am-clockL', '');
    UI.clock = el('div', 'am-clock');
    UI.cv = {};
    [['d', 'Days'], ['h', 'Hours'], ['m', 'Min'], ['s', 'Sec']].forEach(function (u) {
      UI.cv[u[0]] = el('b', null, '0');
      add(UI.clock, add(el('div'), UI.cv[u[0]], el('span', null, u[1])));
    });
    UI.clock.setAttribute('aria-hidden', 'true');
    var giveTop = el('a', 'am-btn', 'Double my gift'); giveTop.href = '#amc26-give';
    add(side, UI.clockL, UI.clock, giveTop);
    add(band, add(bw, left, side));

    /* doubled strip */
    var strip = add(el('div', 'am-strip'), add(el('div', 'am-wrap'),
      add(el('span'), el('b', null, 'One light becomes two: '), document.createTextNode('every gift is doubled by our matchers')),
      add(el('span'), el('b', null, 'Monthly gifts '), document.createTextNode('count for a full year'))));

    var wrap = el('div', 'am-wrap');

    /* give */
    var give = el('section', 'am-sec'); give.id = 'amc26-give';
    UI.slot = add(el('div', 'am-formslot'), el('div', 'am-wait', 'Loading the gift form…'));
    var why = add(el('aside', 'am-why'), el('h3', null, 'How your gift grows'),
      add(el('ul'),
        add(el('li'), el('b', null, 'One time: '), document.createTextNode('your gift is doubled.')),
        add(el('li'), el('b', null, 'Monthly: '), document.createTextNode('12 months of your gift count today, doubled.')),
        add(el('li'), el('b', null, 'Split payments: '), document.createTextNode('give a larger gift in 3 to 12 monthly payments. The whole gift is doubled.')),
        add(el('li'), el('b', null, 'Dedicate it: '), document.createTextNode('in honor or in memory of someone special.'))),
      (UI.whyP = el('p')));
    var tel = el('a', null, CFG.PHONE); tel.href = 'tel:' + CFG.PHONE.replace(/\D/g, '');
    add(UI.whyP, document.createTextNode('Prefer to give by check, stock or donor-advised fund, or to pledge? Call us at '), tel,
      document.createTextNode('. Tax ID ' + CFG.TAX_ID + '.'));
    add(give, add(el('div', 'am-give'), UI.slot, why));

    /* impact (Rabbi Fuss's "First Look at Our 2026 Impact"; all its words are in the alt text) */
    var imp = el('section', 'am-sec');
    var impImg = el('img'); impImg.src = asset('campaign/impact.jpg'); impImg.width = 1080; impImg.height = 1156; impImg.loading = 'lazy';
    impImg.alt = 'First look at our 2026 impact. 1,500+ Hours of Being There: wrapping our community in love through illness, grief, loneliness, and tough times, with personal check-ins, counseling, visits, and homemade meals. ' +
      '2,054+ UCR Student Engagements: 100+ Jewish students finding friendship, support, and a home away from home for Shabbat, holidays, and everyday life. ' +
      '2,500+ Joined Our 22nd Festival: Downtown Riverside lit up at the Historic Courthouse with music, latkes, kids’ crafts, and our community celebrating together. ' +
      '13,415 sq ft of Building Space: expanding into our next-door building across 2.7 acres to welcome more young families, kids, teens, and college students.';
    var impText = add(el('div'), el('div', 'am-eyebrow', 'A first look at our 2026 impact'),
      el('h2', 'am-h2', 'What your gift builds'),
      el('p', 'am-lead', 'This year our community grew in every direction: more Hours of Being There, more college students finding a home away from home, a festival that lit up Downtown Riverside, and room to welcome even more young families.'),
      add(el('div', 'am-chips'),
        add(el('div', 'am-chip'), el('b', null, '12'), el('span', null, 'new babies welcomed into our community')),
        add(el('div', 'am-chip'), el('b', null, '33'), el('span', null, 'families who give monthly'))));
    add(imp, add(el('div', 'am-impact'), impImg, impText));

    /* matchers by level (filled from the Sheet; empty for now) */
    var mat = el('section', 'am-sec am-center');
    add(mat, el('div', 'am-eyebrow', 'Our matchers'),
      el('h2', 'am-h2', 'The partners who double every gift'),
      el('p', 'am-lead', 'With deep gratitude to the families and friends whose generosity makes every gift count twice.'));
    UI.levels = el('div', 'am-levels');
    UI.lvl = {};
    CFG.LEVELS.forEach(function (l) {
      var ul = el('ul');
      UI.lvl[l[0].toLowerCase()] = ul;
      add(UI.levels, add(el('div', 'am-lv'), add(el('h3'), document.createTextNode(l[0]), el('span', null, money(l[1]) + (l[2] ? '+' : ''))), ul));
    });
    add(mat, UI.levels, el('p', 'am-note', 'Matching gifts are given up front. (Installment plans available.)'));
    mat.style.textAlign = 'center';
    UI.levels.style.textAlign = 'left';

    /* donor wall */
    UI.wallSec = el('section', 'am-sec am-center');
    UI.wallSec.hidden = true;
    UI.wall = el('div', 'am-wall'); UI.wall.style.textAlign = 'left';
    UI.more = el('button', 'am-btn am-ghost', 'Show more'); UI.more.type = 'button';
    UI.more.addEventListener('click', function () { UI.wallShown += CFG.WALL_PAGE; paintWall(); });
    UI.wallShown = CFG.WALL_PAGE;
    add(UI.wallSec, el('div', 'am-eyebrow', 'Our community'),
      el('h2', 'am-h2', 'Lighting the way together'), UI.wall, add(el('div', 'am-more'), UI.more));

    /* closing */
    var close = add(el('div', 'am-close'),
      add(el('h2'), document.createTextNode('Building Jewish Life, '), el('span', null, 'One Light at a Time')),
      el('p', null, 'Every gift is doubled. One light becomes two. Thank you for being part of our community.'));
    var giveEnd = el('a', 'am-btn', 'Double my gift'); giveEnd.href = '#amc26-give';
    close.appendChild(giveEnd);
    var legal = el('p', 'am-legal', CFG.ORG + ' is a 501(c)(3) nonprofit, Tax ID ' + CFG.TAX_ID + '. Gifts are tax-deductible as allowed by law.');

    add(wrap, give, imp, mat, UI.wallSec, close, legal);
    add(root, hero, band, strip, wrap);

    [giveTop, giveEnd].forEach(function (a) {
      a.addEventListener('click', function (e) {
        var t = document.getElementById('amc26-give'); if (!t) return;
        e.preventDefault();
        try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { t.scrollIntoView(); }
        if (window.gtag) try { window.gtag('event', 'cta_click', { cta: 'campaign_give' }); } catch (x) {}
      });
    });

    host.insertBefore(root, host.firstChild);
    return root;
  }

  /* ---------- numbers ---------- */
  function tsOf(v, fb) { var t = Date.parse(v || ''); return isFinite(t) ? t : Date.parse(fb); }
  function phase() {
    var t = now(), a = tsOf(S.start, CFG.START), b = tsOf(S.end, CFG.END);
    return t < a ? 'before' : t < b ? 'live' : 'after';
  }
  function paintNums() {
    var goal = Number(S.goal) || CFG.GOAL;
    if (S.raised == null) {
      UI.raised.textContent = money(goal);
      UI.of.textContent = 'goal';
      UI.pct.textContent = ''; UI.donors.textContent = '';
      UI.fill.style.width = '0%';
      return;
    }
    var r = Math.max(0, Number(S.raised) || 0), p = goal > 0 ? r / goal * 100 : 0;
    UI.raised.textContent = money(r);
    UI.of.textContent = 'raised of ' + money(goal) + ' goal';
    UI.fill.style.width = Math.min(100, p).toFixed(1) + '%';
    UI.bar.setAttribute('aria-valuemax', String(goal)); UI.bar.setAttribute('aria-valuenow', String(Math.round(r)));
    UI.pct.textContent = '';
    add(UI.pct, el('b', null, (p >= 10 ? Math.floor(p) : Math.round(p * 10) / 10) + '%'), document.createTextNode(' of our goal'));
    UI.donors.textContent = '';
    if (S.donors > 0) add(UI.donors, el('b', null, Number(S.donors).toLocaleString('en-US')), document.createTextNode(S.donors === 1 ? ' donor' : ' donors'));
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var ph = phase(), t = now();
    var target = ph === 'before' ? tsOf(S.start, CFG.START) : tsOf(S.end, CFG.END);
    var left = Math.max(0, Math.floor((target - t) / 1000));
    UI.cv.d.textContent = String(Math.floor(left / 86400));
    UI.cv.h.textContent = pad(Math.floor(left % 86400 / 3600));
    UI.cv.m.textContent = pad(Math.floor(left % 3600 / 60));
    UI.cv.s.textContent = pad(left % 60);
    if (ph !== UI.ph) {
      UI.ph = ph;
      UI.statusT.textContent = ph === 'before' ? 'Goes live Tuesday, December 15 at 10 AM' : ph === 'live' ? 'Live now · every gift doubled' : 'Thank you, our community!';
      UI.status.firstChild.style.display = ph === 'live' ? '' : 'none';
      UI.clockL.textContent = ph === 'before' ? 'The campaign starts in' : ph === 'live' ? 'Time left to double your gift' : 'The campaign has ended';
      UI.clock.style.display = ph === 'after' ? 'none' : '';
    }
  }

  function paintMatchers() {
    if (!S.matchers) return;
    Object.keys(UI.lvl).forEach(function (k) { UI.lvl[k].textContent = ''; });
    S.matchers.forEach(function (lv) {
      var ul = UI.lvl[String(lv.level || '').toLowerCase()];
      if (!ul) return;
      (lv.names || []).forEach(function (n) { ul.appendChild(el('li', null, n)); });
    });
    Object.keys(UI.lvl).forEach(function (k) { if (!UI.lvl[k].firstChild) UI.lvl[k].appendChild(el('li', 'am-none', 'Coming soon')); });
  }
  function paintWall() {
    var list = S.wall || [];
    UI.wallSec.hidden = !list.length;
    UI.wall.textContent = '';
    list.slice(0, UI.wallShown).forEach(function (d) {
      var info = add(el('div'), el('b', null, d.n || 'A friend'));
      if (d.d) info.appendChild(el('i', null, d.d));
      var amt = add(el('div'), el('em', null, money(d.a)));
      if (d.k) amt.appendChild(el('small', null, d.k === 'monthly' ? 'Monthly' : 'Split'));
      UI.wall.appendChild(add(el('div', 'am-d'), info, amt));
    });
    UI.more.parentNode.hidden = list.length <= UI.wallShown;
  }
  function apply(s) {
    if (!s || !s.ok) return;
    if (s.goal > 0) S.goal = s.goal;
    if (s.start) S.start = s.start;
    if (s.end) S.end = s.end;
    if (s.match) S.match = s.match;
    S.raised = Number(s.raised) || 0;
    S.donors = Number(s.donors) || 0;
    S.matchers = s.matchers || null;
    S.wall = s.wall || [];
    paintNums(); paintMatchers(); paintWall(); UI.ph = ''; tick();
  }
  function load() {
    if (PV && PV.stats) { apply(PV.stats); return; }
    if (!CFG.API) return;
    /* POST, not GET ?c=stats: Apps Script reserves the parameter name "c" and answers "Page not found" */
    fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', cache: 'no-store',
      body: JSON.stringify({ action: 'campaignStats' }) })
      .then(function (r) { return r.json(); })
      .then(apply, function (e) { log('stats not loaded: ' + e); });
  }

  /* donate-2026.js tells us right after a gift, so the numbers move at once (the Sheet catches up on the next load) */
  window.CFCampaign = {
    paid: function (g) {
      if (!g || S.raised == null) return;
      var base = g.split ? g.pledge : g.monthly ? g.amount * 12 : g.amount;
      S.raised += (Number(base) || 0) * (S.match || CFG.MATCH);
      S.donors = (S.donors || 0) + 1;
      paintNums();
      setTimeout(load, 8000);
    }
  };

  /* ---------- gift form (donate-2026.js) ---------- */
  function placeForm(tries) {
    var f = document.getElementById('dn26');
    if (f) {
      UI.slot.textContent = '';
      UI.slot.appendChild(f);
      return;
    }
    if ((tries || 0) > 120) {   /* 30 s: the form never came; offer the phone number */
      UI.slot.textContent = '';
      var t = el('a', null, CFG.PHONE); t.href = 'tel:' + CFG.PHONE.replace(/\D/g, '');
      add(UI.slot, add(el('div', 'am-wait'), document.createTextNode('The gift form didn’t load. Please refresh the page, or call us at '), t, document.createTextNode('.')));
      return;
    }
    setTimeout(function () { placeForm((tries || 0) + 1); }, 250);
  }
  function loadDonate() {
    if (window.CFDonate || document.getElementById('dn26')) return;
    var sc = document.createElement('script');
    sc.src = BASE + 'donate-2026.js' + (QV ? '?v=' + QV : '');
    (document.head || document.documentElement).appendChild(sc);
  }

  function boot() {
    if (UI.root) return;
    var host = document.getElementById('co_content_container');
    if (!host) { uncover(); log('no place for the campaign on this page'); return; }
    css();
    try { UI.root = build(host); } catch (e) { uncover(); throw e; }
    document.body.className += ' amc26-on';
    document.title = 'Annual Matching Campaign - ' + CFG.ORG;
    paintNums(); tick();
    setInterval(tick, 1000);
    load();
    setInterval(function () { if (!document.hidden && phase() !== 'after') load(); }, CFG.REFRESH_S * 1000);
    loadDonate();
    placeForm(0);
    uncover();
    log('ready');
    /* a link to #amc26-give (or a return from a bank page) lands on the form */
    if (/^#amc26-give$/.test(window.location.hash) || /[?&]payment_intent=/.test(window.location.search)) {
      setTimeout(function () { var t = document.getElementById('amc26-give'); if (t) t.scrollIntoView(); }, 300);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
