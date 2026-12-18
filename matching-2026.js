/* ANNUAL MATCHING CAMPAIGN 2026 - Chabad Jewish Community Center of Riverside
   "Building Jewish Life, One Light at a Time". 60 hours: Tuesday Dec 15, 10 AM to Thursday Dec 17, 10 PM.

   Loaded by footer.js (PAGES '7739262'), the campaign's own ChabadOne Web Form page.
   Layout and style follow Yudell's original campaign mockup (ignite/index.html): banner with the
   countdown, teal progress bar with Donate Now, matchers, donor wall, why it matters, giving levels,
   share, footer, a sticky bar, and the gift form in a branded pop-up. Teams are left out.
   Content is Rabbi Fuss's (Dec 11 email): theme, dates, $772,000, impact numbers and graphic,
   matcher levels. The banner is his "#1 Menorah Glow" photo with him and the menorah cut out over a
   designed backdrop (the pop-out style he pointed to).

   The site's own header, menus and footer are hidden on this page; the ChabadOne form is only parked
   off-screen by donate-2026.js (never display:none). donate-2026.js draws the gift form (Stripe + this
   page's ChabadOne form; split payments, donor wall name, anonymous), and this file moves it into the pop-up.

   Numbers come from the campaign's Apps Script (Sheet "Annual Matching Campaign 2026", admin-assist
   account): POST { action: 'campaignStats' } -> goal, raised (already doubled), donors, matchers by
   level, donor wall. Never GET ?c=...: Apps Script reserves the parameter name "c".

   Tone (Rabbi Fuss): "Annual Matching Campaign" (never "year-end"), "our community",
   "Hours of Being There", "college students". No time-zone names. */
(function () {
  'use strict';

  var VERSION = 'matching-2026 2026-12-17d';
  /* small solid heart for the Donate buttons (same shape as the site menu's DONATE heart in footer.js) */
  var HEART_MASK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21.2l-1.4-1.3C5.4 15.3 2 12.2 2 8.4 2 5.3 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.3 22 8.4c0 3.8-3.4 6.9-8.6 11.5L12 21.2z'/%3E%3C/svg%3E\") center/contain no-repeat";
  var AID = '7739262';
  var COVER_ID = 'amc26-cover';

  var CFG = {
    /* banner photos from Riverside events, shown in turn every 5 seconds (arrows, dots and swipe to move through them).
       Dec 14 2026 (Rabbi Fuss): 9 photos; he took out the blue-tent menorah photo and the family Purim photo (files kept in campaign/).
       pos = which part of the photo stays in view on desktop, mpos = on phones (left-right top-bottom) */
    PHOTOS: [
      { src: 'campaign/banner-barmitzvah.webp', pos: '50% 18%', mpos: '50% 22%', alt: 'A bar mitzvah boy reading from the Torah beside Rabbi Fuss' },
      { src: 'campaign/banner-challah.webp', pos: '50% 35%', mpos: '50% 35%', alt: 'A big group of women in aprons at our community challah bake' },
      { src: 'campaign/banner-ucr-kitchen.webp', pos: '50% 35%', mpos: '40% 40%', alt: 'Chabad at UCR students cooking together in the kitchen' },
      { src: 'campaign/banner-gatsby.webp', pos: '50% 25%', mpos: '50% 25%', alt: 'Two couples of our community in costume at a Gatsby party, with the band behind them' },
      { src: 'campaign/banner-mommy.webp', pos: '50% 35%', mpos: '45% 35%', alt: 'A mom and her smiling baby at Mommies & Munchkins' },
      { src: 'campaign/banner-womenclass.webp', pos: '50% 45%', mpos: '50% 45%', alt: 'Women learning together around the table at a Lift Your Life class' },
      { src: 'campaign/banner-camp.webp', pos: '50% 45%', mpos: '50% 45%', alt: 'Camp Gan Israel kids and counselors on a summer trip' },
      { src: 'campaign/banner-teens.webp', pos: '50% 90%', mpos: '35% 100%', mfit: true, alt: 'Two teens lighting the menorah together under the tent' },
      { src: 'campaign/banner-tashlich.webp', pos: '50% 22%', mpos: '40% 34%', alt: 'Women and girls covering their eyes for the blessing over the candles' }
    ],
    PHOTO_S: 5,
    /* the campaign's Apps Script web app (bound to the "Annual Matching Campaign 2026" Sheet) */
    API: 'https://script.google.com/macros/s/AKfycbx3Z5vbbWZe9Up8Mqhmb6VO43123zp5NSJ612cavhiTP1mqftf-0gAnmUvhUx-4njA/exec',
    GOAL: 150000,   /* fallback only, used if the Campaign Office sends no goal (Dec 15, 2026, 10:11 AM: Rabbi Fuss changed the goal to $150,000, set in the Campaign Office; a bonus round may follow) */
    START: '2026-12-15T10:00:00-08:00',
    END: '2026-12-17T22:00:00-08:00',
    MATCH: 2,
    /* Dec 14, 2026, 8:20 PM (Rabbi Fuss): the matchers aren't set up yet, so the "Our matchers" section is hidden for now.
       Set SHOW_MATCHERS to true to bring the section, its names and the tier match labels back. */
    SHOW_MATCHERS: true,
    /* Dec 14, 2026, 11:08 PM (Rabbi Fuss): last years' style for now: just the matchers' names, A to Z by last name,
       with no tiers, levels or amounts. Set MATCHER_TIERS to true to bring back the tiers grouped by level. */
    MATCHER_TIERS: false,
    /* A smaller second line under a matcher's name. The Campaign Office note is office only and is not sent to the page, so this line lives here. */
    MATCHER_NOTES: { 'Dr. Charles Hyman': 'In loving memory of Abby Hyman', 'Charles Hyman': 'In loving memory of Abby Hyman', 'Marla Blumenthal': 'In loving memory of Robert Blumenthal' },
    /* Dec 15, 2026 (Rabbi Fuss): Marla Blumenthal added as a matcher, with a memorial line; Dec 17, 2026 (Rabbi Fuss): Eva Luz Icabalceta added as a Builder matcher (no amount shown); shown once even if also added in the Campaign Office. */
    MATCHER_EXTRA: ['Marla Blumenthal', 'Eva Luz Icabalceta'],
    /* Dec 16, 2026 (Rabbi Fuss): "Matching 2026 - Wall & Tally Control" Google Sheet, for EXCEPTIONS only (every gift counts by default).
       CONTROL_CSV = that sheet's tab "Wall & Tally", published to the web as CSV (File > Share > Publish to web > that tab only > CSV).
       Empty = off (the page behaves exactly as before). Only the public columns A to E are read (name, amount, show on wall, count in tally, type);
       the sheet's private notes live on another tab that is never published. No donor names or amounts are kept in this file. */
    CONTROL_CSV: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ7hpUgST-ai4Q2upK9dBKc2i2QRw7ycS-meFogR4Effv542XTZzjVTgthwt0-HdiloOhr9Z_rzSXyp/pub?gid=881670654&single=true&output=csv',
    CONTROL_TIMEOUT_MS: 2500,
    /* Gifts that come in through a team whose name matches this stay on the wall and in that team's own numbers, but are left out of the
       raised total, the bar and the donor count (the team's own page still shows its own progress). Example: a "Chabad at UCR" team. */
    TEAM_NOT_COUNTED_NAME: /\bucr\b/i,
    TEAM_NOT_COUNTED_IDS: [],
    /* Dec 16, 2026 (Rabbi Fuss): the "Chabad at UCR" team (Rabbi Mendel & Chani Kleyman). Opened with #team=chabad-at-ucr the page shows the UCR view:
       the team card on top, a combined total (our community plus UCR, each gift counted once, against the same $150,000 goal), and Give buttons that open
       Chabad at UCR's OWN donate page (ChabadOne page 7762108 since Dec 16, 2026, Rabbi Fuss "Yes switch"; before that form 3726919; UCR's own Authorize.net account), so the money goes straight to Chabad at UCR.
       The main page (no team in the address) still leaves UCR gifts out of its total, bar and donor count (TEAM_NOT_COUNTED_NAME above). */
    UCR_TEAM_ID: 'chabad-at-ucr',
    /* Dec 16, 2026, 7:30 PM (Rabbi Fuss, Mendel Kleyman rejoined with his own team "Chabad on Campus at UCR", id chabad-on-campus-at-ucr):
       ANY team whose id has ucr as a word (this pattern) or whose name matches TEAM_NOT_COUNTED_NAME is a UCR team: its Give buttons open UCR_FORM_URL,
       it is never offered on our own Stripe form, and its gifts stay out of our total. When several UCR teams exist the Teams tab shows ONE card
       (UCR_PREFER_ID first, then UCR_TEAM_ID, then the first one), with all UCR gifts added together; #team=<any UCR id> opens the UCR view. */
    UCR_ID_RE: /(?:^|-)ucr(?:-|$)/i,
    UCR_PREFER_ID: 'chabad-on-campus-at-ucr',
    UCR_FORM_URL: 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7762108/jewish/Chabad-at-UCR-Annual-Matching-Campaign.htm',
    /* THE MATCHING SWITCH (one line, decided by Rabbi Fuss): true = UCR gifts are doubled by our matchers: the UCR view says "Every gift is doubled" and
       shows the matchers; false = no doubling claim anywhere in the UCR view, and UCR gifts show at face value (enter them in the Campaign Office as NOT matched). */
    UCR_MATCHED: false,
    /* Hero for the UCR view only. Empty = no special image: the UCR view opens the normal banner on its first photo, like the main page (not the kitchen photo: Rabbi Fuss, Dec 16).
       To use a text-free photo instead, put its path here, e.g. 'campaign/banner-ucr-hero.webp' (no words baked into the image, and Rabbi Fuss's OK on the photo first). */
    UCR_HERO: '',
    UCR_HERO_POS: '50% 40%',
    /* Dec 15, 2026 (Rabbi Fuss): no "Dr." title on the page; shown as 'Charles Hyman' with the memorial line beneath, as in the email (MATCHER_DISPLAY) */
    /* Dec 15, 2026 (Rabbi Fuss): show this matcher as 'Aryeh & Edis Fuss'. The name comes from the Campaign Office Sheet, so only the name shown on the page changes here. */
    /* Dec 15, 2026 (Rabbi Fuss, checked against the CRM household "Mr. Iddo and Mrs. Ivelin Benzeevi"): his wife's name is spelled Ivelin.
       The Campaign Office Sheet still sends 'Ivelyn', so the page shows the right spelling here. */
    MATCHER_DISPLAY: { 'Aryeh Leib & Edis Fuss': 'Aryeh & Edis Fuss', 'Dr. Charles Hyman': 'Charles Hyman', 'Iddo & Ivelyn Benzeevi': 'Iddo & Ivelin Benzeevi' },
    /* Dec 15, 2026 (Rabbi Fuss): A to Z goes by the couple's listed last name. For couples with two last names, sort by the first one
       ('Jim Berger & Patricia Barnes' goes under Berger, between Benzeevi and Fuss). Key: name as shown, value: sort name. */
    MATCHER_SORT: { 'Jim Berger & Patricia Barnes': 'berger' },
    /* Dec 16, 2026 (Rabbi Fuss): matchers grouped by the community recognition levels, highest first, in no more space than the single list.
       Tier keys only; tier assignment per Rabbi Fuss. Only levels with names show. A matcher not listed here shows as a Partner (the last level).
       Set MATCHER_TIERED to false to go back to the single A to Z list. */
    MATCHER_TIERED: true,
    /* alternate desktop layout: every level on its own centered row (no shared rows). Off for now. */
    MATCHER_TIER_STACK: false,
    MATCHER_TIER_NAMES: [['t1', 'Visionaries'], ['t2', 'Founders'], ['t3', 'Pillars'], ['t4', 'Builders'], ['t5', 'Guardians'], ['t6', 'Partners']],
    /* the label for the last level (t6): 'Partners', or 'Stewards' as the alternate */
    MATCHER_T6_LABEL: 'Partners',
    MATCHER_TIER_OF: { 'Iddo & Ivelin Benzeevi': 't2', 'Randall & Karen Swedlove': 't3', "Max & De'Anne Sadik": 't4', 'Jim Berger & Patricia Barnes': 't5',
      'Aryeh & Edis Fuss': 't2', 'The Marks Family': 't6', 'Charles Hyman': 't6', 'Marla Blumenthal': 't6', 'Eva Luz Icabalceta': 't4' },
    /* "Our story" timeline (Rabbi Fuss's donor deck, slide 11, Dec 14 2026): year, caption, photo in campaign/timeline/ */
    TIMELINE: [
      ['2005', 'Welcomed to Riverside by Mayor Loveridge', 't00.jpg'],
      ['2007', 'Our first center, on Arlington Avenue', 't01.jpg'],
      ['2010', 'We commissioned our very own Torah', 't02.jpg'],
      ['2011', 'Our first community wedding under the chuppah', 't03.jpg'],
      ['2013', '1,300 gather to hear Anne Frank\u2019s stepsister, Eva Schloss', 't04.jpg'],
      ['2013', 'Partners in Jewish Life: our donor tree takes root', 't05.jpg'],
      ['2015', 'Camp Gan Israel welcomes its first campers', 't06.jpg'],
      ['2016', 'The campus begins: 889 S. University Drive', 't07.jpg'],
      ['2016', 'Weekly Shabbat morning services begin', 't08.jpg'],
      ['2017', 'The pool becomes our event pavilion, plus new parking out back', 't09.jpg'],
      ['2020', 'The campus grows: 805 S. University Drive', 't10.jpg'],
      ['2021', 'The JUDA After-School Program opens', 't11.jpg'],
      ['2022', 'The Youth Lounge opens', 't12.jpg'],
      ['2022', 'Two historic Torahs restored', 't13.jpg'],
      ['2023', 'Groundbreaking for the Mikvah', 't14.jpg'],
      ['2023', 'Chabad at UCR goes full-time', 't15.jpg'],
      ['2025', 'Rabbi Mendel and Chani Kleyman join us to direct Chabad at UCR', 't16.jpg'],
      ['2025', 'Gates, fencing and walkways: a safe, secure campus', 't17.jpg'],
      ['2026', 'The Mikvah is dedicated', 't18.jpg'],
      ['2026', '855 completes our campus', 't19.jpg']
    ],
    TL_STEP_S: 2.6,
    /* "Why it matters" slider (Rabbi Fuss, Dec 14 2026): one story per area that is growing; numbers and words from his 2026 donor deck */
    STORIES: [
      { k: 'Always here. Being there.', t: 'Someone to talk to. Someone who shows up.', img: 'being-there.jpg', pos: 'center 30%', alt: 'Rabbi Fuss visiting a community member in the hospital',
        n: '1,500', nl: 'Hours of Being There in 2026',
        q: '\u201c\u2026your visit my first day in the [hospital] was like that of a beautiful angel.\u201d', qc: 'Jennifer M.*', qn: '*Names changed to protect privacy.' },
      { k: 'Young families', t: 'From babies to bar mitzvahs', img: 'families.jpg', pos: '85% 25%', alt: 'A mom and dad from our community, each holding their baby',
        n: '18', nl: 'babies born into our community in the last two years',
        p: 'Mommies & Munchkins for the little ones, and three bar mitzvahs in the past few months.' },
      { k: 'Kids & teens', t: 'Where Jewish kids grow up together', img: 'kids.jpg', pos: 'center 40%', alt: 'Camp Gan Israel campers and counselors on a summer trip',
        p: 'The JUDA After-School Program, our biggest Camp Gan Israel summer ever, and a Youth Lounge of their own.' },
      { k: 'Chabad at UCR', t: 'A home away from home', img: 'ucr.jpg', pos: 'center 40%', alt: 'A big group of students at Chabad at UCR',
        n: '2,054', nl: 'connections with UCR students in 2026',
        p: 'Full time on campus since August 2023, with Shabbat dinners, holidays and friendship for more than 100 Jewish students.' },
      { k: 'Shabbat & holidays', t: 'Every week, not just holidays', img: 'holidays.jpg', pos: 'center 35%', alt: 'Two women of our community lighting the menorah together',
        n: '32%', nl: 'more people at our holidays than last year',
        p: 'Warm Shabbat services every week, Torah classes, and holidays that keep growing.' },
      { k: 'Our Chanukah Festival', t: 'Downtown Riverside lights up', img: 'festival.jpg', pos: 'center 40%', alt: 'The 22nd Chanukah Festival at the Historic Courthouse in Downtown Riverside',
        n: 'Thousands', nl: 'joined our 22nd Festival',
        p: 'Music, latkes, kids\u2019 crafts and the whole city celebrating together at the Historic Courthouse.' },
      { k: 'Room to grow', t: 'One campus on University Drive', img: 'campus.jpg', pos: 'center 50%', alt: 'Aerial view of the three lots on University Drive that make up our campus',
        n: '13,415', nl: 'sq ft of building space across 2.7 acres',
        p: 'Room to welcome more young families, kids, teens, and college students.' }
    ],
    STORY_S: 7,
    REFRESH_S: 12,   /* Dec 14, 2026: new gifts show within about 10-20 seconds (the campaign script syncs every 10 s) */
    ORG: 'Chabad Jewish Community Center of Riverside',
    PHONE: '951-222-2005',
    TAX_ID: '20-3027497',
    LEVELS: [['Partner', 3600, false], ['Guardian', 5000, false], ['Builder', 10000, false],
      ['Pillar', 18000, false], ['Founder', 25000, false], ['Visionary', 50000, true]],
    /* giving levels: amount, and the split shown under it */
    TIERS: [[3600, 12], [1800, 12], [1000, 10], [500, 10], [360, 12], [180, 6]],
    WALL_PAGE: 12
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
  var T0 = Date.now();
  function now() { return PV && PV.now ? new Date(PV.now).getTime() + (Date.now() - T0) : Date.now(); }
  function initials(n) {
    var w = String(n || '').replace(/^(the|in memory of|in honor of)\s+/i, '').split(/\s+/).filter(function (x) { return /^[A-Za-z]/.test(x) && !/^(and|&|family|of|mr\.?|mrs\.?|dr\.?)$/i.test(x); });
    return ((w[0] || '?').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase();
  }
  function ago(t) {
    var m = Math.max(0, Math.round((now() - t) / 60000));
    if (m < 2) return 'just now';
    if (m < 60) return m + ' min ago';
    var h = Math.round(m / 60);
    if (h < 24) return h + (h === 1 ? ' hr ago' : ' hrs ago');
    var d = Math.round(h / 24);
    return d + (d === 1 ? ' day ago' : ' days ago');
  }

  var liftChatNow = function () {};
  var S = { goal: CFG.GOAL, raised: null, donors: null, start: CFG.START, end: CFG.END, match: CFG.MATCH, matchers: null, wall: [] };

  /* ---------- styles (the mockup's palette and type) ---------- */
  var C = { teal: '#0a5769', tealD: '#063b48', tealDD: '#042a34', tealL: '#e6f0f2', gold: '#b08141', goldL: '#e2b866', goldLL: '#f7e2b0',
    cream: '#fbf6ee', ink: '#1d2a2f', muted: '#5d6b70', line: '#e3e7e8' };
  /* one type scale for the page (and the gift pop-up, in donate-2026.js): ties go up below 24 px and down from 24 px */
  var TYPE_SCALE = [12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 40, 52];
  function typeScale(t) {
    return t.replace(/font-size:([\d.]+)px/g, function (m, v) {
      v = parseFloat(v);
      var best = TYPE_SCALE[0];
      for (var i = 1; i < TYPE_SCALE.length; i++) {
        var d = Math.abs(TYPE_SCALE[i] - v), bd = Math.abs(best - v);
        if (d < bd || (d === bd && v < 24)) best = TYPE_SCALE[i];
      }
      return 'font-size:' + best + 'px';
    }).replace(/font-family:"Frank Ruhl Libre",Georgia,serif/g, 'font-family:Mulish,Arial,sans-serif')
      .replace(/font-family:Georgia,serif/g, 'font-family:Mulish,Arial,sans-serif')
      .replace(/font-weight:900/g, 'font-weight:800').replace(/font:900 /g, 'font:800 ')
      .replace(/font-weight:600/g, 'font-weight:700').replace(/font-weight:500/g, 'font-weight:400');
  }
  function css() {
    if (document.getElementById('amc26-css')) return;
    if (!document.getElementById('amc26-fonts')) {
      var l = document.createElement('link'); l.id = 'amc26-fonts'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Mulish:wght@400;700;800' + String.fromCharCode(38) +
        'family=Frank+Ruhl+Libre:wght@500;700' + String.fromCharCode(38) + 'display=swap';
      (document.head || document.documentElement).appendChild(l);
    }
    var R = '#amc26 ';
    var rules = [
      /* the campaign stands on its own: no site header, menus or footer on this page. Only boxes with no
         form in them are hidden; the ChabadOne form (in #co_body_container) stays parked off-screen. */
      'body.amc26-on .article-header,body.amc26-on .page-tools-sidebar,body.amc26-on #co_content_container > .clearfix > h1{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}',
      'body.amc26-on #header,body.amc26-on #footer,body.amc26-on #co_ads_container,body.amc26-on .sidebar-local-navigation{display:none!important}',
      /* the site pushes the page down for its own (hidden) header on smaller screens */
      'html body.amc26-on{margin-top:0!important;padding-top:0!important}',
      'body.amc26-on .master-content-wrapper{height:0!important;min-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important}',
      'body.amc26-on #co_content_container,body.amc26-on #content,body.amc26-on .body_wrapper,body.amc26-on #co_body_container{margin-top:0!important;padding-top:0!important;padding-bottom:0!important;min-height:0!important}',
      'body.amc26-on{background:#fff!important}',
      'body.amc26-lock{overflow:hidden!important}',

      '#amc26{font-family:Mulish,Arial,sans-serif;color:' + C.ink + ';line-height:1.55;-webkit-font-smoothing:antialiased;text-align:left;margin:0}',
      R + '*{box-sizing:border-box}',
      R + 'h1,' + R + 'h2,' + R + 'h3,' + R + 'h4,' + R + 'p{margin:0}',
      R + 'img{max-width:100%;display:block}',
      R + 'button{font-family:inherit;cursor:pointer}',
      R + '.am-sr{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}',
      R + '.am-wrap{max-width:1140px;margin:0 auto;padding:0 22px}',

      /* top bar */
      R + '.am-top{background:' + C.tealDD + ';border-bottom:1px solid rgba(226,184,102,.22);position:relative;z-index:3}',
      R + '.am-top .am-wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:12px;padding-bottom:12px}',
      R + '.am-top img{height:50px;width:auto}',
      R + '.am-top a.am-home{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#cfe2e6;text-decoration:none;white-space:nowrap}',
      R + '.am-top a.am-home:hover{color:#fff}',

      /* banner: teal backdrop with a warm glow, community photos on the right */
      R + '.am-bn{position:relative;overflow:hidden;background:' + C.tealDD + '}',
      R + '.am-bg{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse 60% 95% at 70% 50%,#0d6a7e 0%,' + C.tealD + ' 40%,' + C.tealDD + ' 78%)}',
      /* a soft candlelight glow instead of the old starburst */
      R + '.am-glow{position:absolute;inset:0;background:radial-gradient(ellipse 34% 48% at 18% 28%,rgba(226,184,102,.16) 0%,rgba(226,184,102,0) 70%),radial-gradient(ellipse 30% 60% at 46% 85%,rgba(255,200,120,.10) 0%,rgba(255,200,120,0) 70%),radial-gradient(circle at 8% 80%,rgba(255,214,140,.10) 0 3px,transparent 4px),radial-gradient(circle at 30% 14%,rgba(255,214,140,.12) 0 2px,transparent 3px),radial-gradient(circle at 40% 62%,rgba(255,214,140,.09) 0 4px,transparent 6px)}',
      /* the photos sit on the right and melt into the teal on the text side; no fade at the bottom */
      R + '.am-photos{position:absolute;z-index:1;top:0;right:0;bottom:0;width:64%;pointer-events:none;' +
        '-webkit-mask:linear-gradient(90deg,transparent 0,rgba(0,0,0,.6) 14%,#000 30%);mask:linear-gradient(90deg,transparent 0,rgba(0,0,0,.6) 14%,#000 30%)}',
      R + '.am-photo{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;object-position:var(--p,50% 30%);opacity:0;transition:opacity 1.4s ease}',
      R + '.am-photo.on{opacity:1}',
      /* banner photo arrows and dots: small, bottom-right on desktop, bottom-center on phones, never over the text */
      R + '.am-pnav{position:absolute;z-index:4;right:18px;bottom:16px;display:flex;align-items:center;gap:4px;padding:4px 6px;border-radius:999px;background:rgba(4,42,52,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}',
      R + '.am-pa{width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:#fff;font-size:24px;line-height:28px;padding:0;cursor:pointer;opacity:.85;font-family:Georgia,serif}',
      R + '.am-pa:hover{opacity:1;background:rgba(255,255,255,.14)}',
      R + '.am-pdots{display:flex;align-items:center;gap:0}',
      R + '.am-pd{width:20px;height:24px;border:0;background:transparent;padding:0;cursor:pointer;position:relative}',
      R + '.am-pd::after{content:"";position:absolute;left:6px;top:8px;width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.5);transition:background .3s,transform .3s}',
      R + '.am-pd.on::after{background:' + C.goldL + ';transform:scale(1.25)}',
      R + '.am-pd:hover::after{background:#fff}',
      R + '.am-pa:focus-visible,' + R + '.am-pd:focus-visible{outline:2px solid ' + C.goldL + ';outline-offset:1px}',
      R + '.am-bn .am-wrap{position:relative;height:470px;display:flex;align-items:center}',
      R + '.am-tx{position:relative;z-index:3;max-width:640px;color:#fff}',
      R + '.am-tags{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:14px}',
      R + '.am-tag{display:inline-block;background:' + C.goldL + ';color:' + C.tealDD + ';font-weight:900;font-size:12px;letter-spacing:.16em;text-transform:uppercase;padding:7px 15px;border-radius:999px;margin:0;vertical-align:middle;white-space:nowrap}',
      R + '.am-pill{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.55);border-radius:30px;padding:5px 12px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;background:rgba(255,255,255,.08);margin:0;vertical-align:middle;white-space:nowrap}',
      R + '.am-pill i{width:8px;height:8px;border-radius:50%;background:#58e08a;box-shadow:0 0 0 0 rgba(88,224,138,.7);animation:am-pulse 1.8s infinite}',
      '@keyframes am-pulse{70%{box-shadow:0 0 0 9px rgba(88,224,138,0)}100%{box-shadow:0 0 0 0 rgba(88,224,138,0)}}',
      R + '.am-bn h1{font-weight:900;font-size:50px;line-height:1.05;letter-spacing:-.005em;color:#fff}',
      R + '.am-bn h1 span{display:block;color:' + C.goldL + '}',
      R + '.am-sub{margin-top:14px;font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-size:20px;color:#f1e9da}',
      R + '.am-cd{margin-top:22px;display:flex;flex-direction:column;align-items:flex-start;gap:6px}',
      R + '.am-cdl{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;opacity:.9}',
      R + '.am-count{display:flex;gap:8px}',
      R + '.am-count div{background:rgba(4,42,52,.45);border:1px solid rgba(255,255,255,.22);border-radius:9px;padding:6px 0;width:58px;text-align:center}',
      R + '.am-count b{display:block;font-size:21px;font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums}',
      R + '.am-count small{font-size:11px;letter-spacing:.15em;text-transform:uppercase;opacity:.8}',

      /* stats bar */
      R + '.am-stats{background:' + C.teal + ';color:#fff}',
      R + '.am-stats .am-wrap{display:grid;grid-template-columns:auto 1fr auto auto;gap:22px;align-items:center;padding-top:22px;padding-bottom:22px}',
      R + '.am-raised{font-size:40px;font-weight:900;line-height:1;white-space:nowrap}',
      R + '.am-raised small{display:block;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.75;margin-top:6px}',
      R + '.am-bar{height:16px;background:rgba(255,255,255,.18);border-radius:10px;position:relative}',
      R + '.am-fill{height:100%;border-radius:10px;background:linear-gradient(90deg,' + C.gold + ',' + C.goldL + ');width:0;transition:width 1.6s cubic-bezier(.2,.8,.2,1);position:relative}',
      R + '.am-fill:after{content:"";position:absolute;right:-6px;top:50%;width:22px;height:22px;margin-top:-11px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(226,184,102,.45)}',
      R + '.am-meta{display:flex;justify-content:space-between;font-size:12px;margin-top:9px;opacity:.85}',
      R + '.am-pct{text-align:right;justify-self:end;font-size:34px;font-weight:900;line-height:1}',
      R + '.am-pct small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;opacity:.8;margin-top:4px}',
      R + '.am-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:40px;padding:15px 30px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;font-size:14px;text-decoration:none;transition:transform .15s,box-shadow .15s}',
      R + '.am-btn:hover{transform:translateY(-1px)}',
      R + '.am-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}',
      R + '.am-gold{background:#9a6b2f;color:#fff;box-shadow:0 8px 20px rgba(154,107,47,.35)}',
      R + '.am-gold:hover{background:#835a27}',
      /* Dec 15, 2026 (Rabbi Fuss approved): the same small solid heart as the site menu's DONATE button, drawn in the
         button's own color (currentColor); colors, font and text unchanged; one line at all widths. */
      R + '.am-hbtn{white-space:nowrap}',
      R + '.am-hbtn::before{content:"";flex:0 0 auto;display:inline-block;width:1.05em;height:1.05em;margin-top:-.1em;background-color:currentColor;-webkit-mask:' + HEART_MASK + ';mask:' + HEART_MASK + '}',
      R + '.am-mcd{display:none}',
      R + '.am-nw{white-space:nowrap}',
      R + '.am-fade{display:none}',
      R + '.am-note{background:' + C.tealD + ';color:rgba(255,255,255,.9);font-size:15px;line-height:1.45;text-align:center;padding:9px 14px}',
      R + '.am-note b{color:' + C.goldLL + '}',
      /* Dec 14, 2026, 9:30 PM (Rabbi Fuss approved): 'Recent gifts' ticker under the campaign-dates band; switches on by itself at 15 donors */
      R + '.am-tick{display:none;background:#fffdf9;border-bottom:1px solid #ece3d3}',
      R + '.am-tick.on{display:block}',
      R + '.am-tickw{max-width:1140px;margin:0 auto;display:flex;align-items:center;gap:14px;padding:0 0 0 16px;height:46px}',
      R + '.am-tickl{flex:none;display:flex;align-items:center;gap:7px;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#8C6129;white-space:nowrap}',
      R + '.am-tickl i{width:7px;height:7px;border-radius:50%;background:' + C.gold + ';display:inline-block;box-shadow:0 0 0 3px rgba(176,129,65,.18)}',
      R + '.am-tickv{flex:1;min-width:0;overflow:hidden;position:relative;height:100%;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 6px,#000 calc(100% - 28px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 6px,#000 calc(100% - 28px),transparent 100%)}',
      R + '.am-tickt{display:flex;align-items:center;height:100%;width:max-content;animation:amtick var(--dur,60s) linear infinite}',
      R + '.am-tick:hover .am-tickt,' + R + '.am-tick:focus-within .am-tickt{animation-play-state:paused}',
      R + '.am-ticki{display:inline-flex;align-items:baseline;gap:6px;white-space:nowrap;font-size:14px;color:#1d2a2f;padding:0 14px}',
      R + '.am-ticki b{font-weight:600}',
      R + '.am-ticki .a{color:' + C.teal + ';font-weight:700}',
      R + '.am-ticki .s{color:#cdbfa6;padding-left:14px;font-weight:700}',
      R + '.am-tickall{flex:none;font-size:12.5px;font-weight:600;color:' + C.teal + ';text-decoration:underline;text-underline-offset:3px;padding:0 16px 0 4px;white-space:nowrap;background:none;border:0;cursor:pointer;font-family:inherit}',
      '@keyframes amtick{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
      '@media (max-width:600px){' + R + '.am-tickw{height:42px;gap:10px;padding-left:14px}' + R + '.am-tickl{font-size:10px;letter-spacing:.1em}' + R + '.am-ticki{font-size:13.5px}' + R + '.am-tickall{display:none}}',
      '@media (prefers-reduced-motion:reduce){' + R + '.am-tickt{animation:none}}',
      /* Dec 14, 2026 (Rabbi Fuss): context line under the progress bar, with a "Why this goal?" toggle */
      R + '.am-ctx{background:' + C.cream + ';color:' + C.muted + ';text-align:center;padding:22px 16px 22px;border-bottom:1px solid ' + C.line + '}',
      R + '.am-ctx p{margin:0 auto;max-width:560px}',
      R + '.am-ctxl{font-size:16px;font-weight:500;color:#33424A;line-height:1.45;letter-spacing:.01em}',
      R + '.am-whyb{display:inline-flex;align-items:center;gap:6px;margin-top:14px;padding:2px 4px;border:0;background:none;font:inherit;font-size:15px;font-weight:700;color:#8C6129;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
      R + '.am-whyb:hover{color:#7d5524}',
      R + '.am-whyb:focus-visible{outline:2px solid #9A6B2F;outline-offset:2px;border-radius:3px}',
      R + '.am-whyb .am-whyc{width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-2px);transition:transform .2s}',
      R + '.am-whyb[aria-expanded="true"] .am-whyc{transform:rotate(-135deg) translateY(-2px)}',
      R + '.am-whyp{margin-top:16px!important}',
      R + '.am-whyp{margin-top:8px!important;font-size:13.5px;line-height:1.6;color:' + C.muted + ';text-align:center}',
      R + '.am-whyp[hidden]{display:none}',

      /* sections */
      R + 'section{padding:72px 0}',
      R + '.am-eyebrow{color:#8C6129;font-weight:900;letter-spacing:.2em;text-transform:uppercase;font-size:12px;text-align:center}',
      R + 'h2{font-size:clamp(28px,3.6vw,40px);font-weight:900;color:' + C.teal + ';text-align:center;margin:8px 0 10px;letter-spacing:.01em;line-height:1.15;text-wrap:balance}',
      R + '.am-rule{width:60px;height:3px;background:' + C.gold + ';margin:12px auto 18px;border-radius:2px}',
      R + '.am-lead{text-align:center;color:' + C.muted + ';max-width:640px;margin:0 auto 34px}',

      /* matchers */
      R + '.am-matchers{background:' + C.cream + '}',
      R + '.am-mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}',
      R + '.am-mcard{background:#fff;border-radius:14px;padding:20px;border:1px solid #efe6d6;display:flex;gap:14px;align-items:center}',
      R + '.am-av{flex:0 0 52px;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#fff;background:' + C.teal + ';font-size:18px}',
      R + '.am-av.g{background:' + C.gold + '}',
      R + '.am-mcard b{display:block;color:' + C.teal + ';font-size:15px;line-height:1.25}',
      R + '.am-mcard span{font-size:13px;color:' + C.muted + '}',
      /* our story: a gold line of light that travels left to right through the years */
      R + '.am-tl{background:linear-gradient(180deg,' + C.tealDD + ',' + C.tealD + ' 60%,' + C.teal + ');color:#fff;overflow:hidden}',
      R + '.am-tl .am-eyebrow{color:' + C.goldL + '}',
      R + '.am-tl h2{color:#fff}',
      R + '.am-tl h2 em{font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-weight:500;color:' + C.goldL + '}',
      R + '.am-tlv{position:relative;margin:30px calc(50% - 50vw) 0;width:100vw;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch;cursor:grab;' +
        '-webkit-mask:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%)}',
      R + '.am-tlv::-webkit-scrollbar{display:none}',
      R + '.am-tlt{position:relative;display:flex;gap:26px;padding:34px max(22px,calc(50vw - 548px)) 30px;width:max-content}',
      R + '.am-tll,' + R + '.am-tlf{position:absolute;top:39px;height:3px;border-radius:3px}',
      R + '.am-tll{left:0;right:0;background:rgba(255,255,255,.14)}',
      R + '.am-tlf{left:0;width:0;background:linear-gradient(90deg,rgba(226,184,102,.2),' + C.goldL + ');box-shadow:0 0 14px rgba(226,184,102,.75);transition:width .9s ease}',
      R + '.am-tlc{position:relative;flex:0 0 210px;text-align:center;opacity:.42;transform:scale(.94);transform-origin:50% 0;transition:opacity .7s ease,transform .7s ease}',
      R + '.am-tlc.lit{opacity:.8;transform:scale(.97)}',
      R + '.am-tlc.on{opacity:1;transform:scale(1.04)}',
      R + '.am-tld{display:block;width:13px;height:13px;margin:0 auto 18px;border-radius:50%;background:' + C.tealD + ';border:2px solid rgba(255,255,255,.35);transition:all .6s ease}',
      R + '.am-tlc.lit .am-tld,' + R + '.am-tlc.on .am-tld{background:' + C.goldL + ';border-color:' + C.goldLL + ';box-shadow:0 0 0 5px rgba(226,184,102,.18),0 0 18px rgba(226,184,102,.9)}',
      R + '.am-tlc img{display:block;width:100%!important;height:168px!important;max-width:none;object-fit:cover;border-radius:12px;box-shadow:0 14px 30px rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.08);pointer-events:none}',
      R + '.am-tlc.on img{border-color:' + C.goldL + '}',
      R + '.am-tly{margin-top:14px;font-size:30px;font-weight:900;letter-spacing:.02em;color:#fff;transition:color .6s ease}',
      R + '.am-tlc.on .am-tly{color:' + C.goldL + '}',
      R + '.am-tlc p{margin:4px 0 0;font-size:14px;line-height:1.4;color:#d6e6ea}',
      R + '.am-tlend{margin-top:18px;text-align:center}',
      R + '.am-tlend p{font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-size:24px;line-height:1.4;color:#fff;margin:0 auto 22px;max-width:760px}',
      R + '.am-tlnav{display:flex;justify-content:center;gap:10px;margin-top:6px}',
      R + '.am-tlnav button{width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font-size:18px;cursor:pointer}',
      R + '.am-tlnav button:hover{background:rgba(255,255,255,.1)}',
      '@media (max-width:600px){' + R + '.am-tlc{flex-basis:170px}' + R + '.am-tlc img{height:136px!important}' + R + '.am-tly{font-size:24px}' + R + '.am-tlc p{font-size:13px}' + R + '.am-tlend p{font-size:19px}}',
      /* matchers grouped by level, centered: a centered heading per level; the big levels as large cards, the rest as name chips */
      R + '.am-mgrid.grp{display:block}',
      R + '.am-lvl{margin:0 0 30px}',
      R + '.am-lvh{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 0 14px;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:' + C.teal + '}',
      R + '.am-lvh i{flex:1;max-width:220px;height:1px;background:#e6d9c2}',
      R + '.am-lvh em{font-style:normal;color:#8C6129}',
      R + '.am-lvc{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}',
      R + '.am-lvc .am-mcard{flex:0 1 270px}',
      R + '.am-lvc.big .am-mcard{flex-basis:340px;padding:26px 24px}',
      R + '.am-lvc.big .am-av{flex-basis:64px;width:64px;height:64px;font-size:22px}',
      R + '.am-lvc.big .am-mcard b{font-size:18px}',
      R + '.am-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
      R + '.am-chip{background:#fff;border:1px solid #efe6d6;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:700;color:' + C.teal + '}',
      R + '.am-mnote{text-align:center;font-size:13px;color:' + C.muted + ';margin-top:20px}',
      R + '.am-matchers.am-mhide > .am-wrap > *{display:none}',
      R + '.am-matchers.am-mhide > .am-wrap > .am-mline{display:block}',
      /* names only, A to Z (Dec 14, 2026, 11:08 PM) */
      R + '.am-mnames{list-style:none;margin:22px auto 0;padding:0;max-width:560px;text-align:center}',
      R + '.am-mnames li{padding:13px 8px;font-family:"Frank Ruhl Libre",Georgia,serif;font-size:24px;line-height:1.3;color:' + C.teal + '}',
      R + '.am-mnames li + li{border-top:1px solid #eadfcb}',
      R + '.am-mnames .am-mnm{display:block;font-weight:500}',
      R + '.am-mnames .am-mmem{display:block;margin-top:3px;font-style:italic;font-size:16px;line-height:1.35;color:#8C6129}',
      R + '.am-matchers.am-mnames-on .am-mnote{display:none}',
      R + '.am-matchers.am-mnames-on .am-mgrid{display:block}',
      R + '.am-matchers.am-mnames-on .am-mline{margin-top:12px;font-weight:600}',
      '@media (max-width:600px){' + R + '.am-mnames li{font-size:21px;padding:11px 6px}' + R + '.am-mnames .am-mmem{font-size:15px}}',
      /* compact matchers (Dec 15, 2026, 12:19 AM): half the padding, smaller names, two columns from 640px with no divider lines */
      R + '.am-matchers.am-mnames-on{padding:36px 0}' +
      R + '.am-matchers.am-mnames-on .am-mnames{margin-top:14px;max-width:760px}' +
      R + '.am-matchers.am-mnames-on .am-mnames li{padding:6px 8px;font-size:21px}' +
      R + '.am-matchers.am-mnames-on .am-mnames li + li{border-top:0}' +
      R + '.am-matchers.am-mnames-on .am-mnames .am-mmem{font-size:14.5px;margin-top:2px}' +
/* Dec 15, 2026, 10:53 AM (Rabbi Fuss): six matchers in an even grid: 3 across on desktop (from 901px), 2 across on tablet (600-900px), 1 centered column on phones. Every cell centered, every cell the same height (a blank line the size of the Hyman dedication sits under names without one, on grid widths only), and a partial last row is centered. Long names wrap instead of being cut off. */R + '.am-matchers.am-mnames-on .am-mnames{display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;max-width:900px;width:100%}' +R + '.am-matchers.am-mnames-on .am-mnames li{box-sizing:border-box;flex:0 0 33.3333%;max-width:33.3333%;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;padding:10px 10px;overflow-wrap:break-word}' +R + '.am-matchers.am-mnames-on .am-mnames li > span{max-width:100%}' +R + '.am-matchers.am-mnames-on .am-mnames .am-mmem-sp{visibility:hidden}' + R + '.am-matchers.am-mnames-on .am-mnames .am-mof{padding-right:.24em}' +'@media (max-width:900px){' +R + '.am-matchers.am-mnames-on .am-mnames{max-width:600px}' +R + '.am-matchers.am-mnames-on .am-mnames li{flex-basis:50%;max-width:50%}}' +'@media (max-width:599px){' +R + '.am-matchers.am-mnames-on .am-mnames li{flex-basis:100%;max-width:100%}' +R + '.am-matchers.am-mnames-on .am-mnames{max-width:360px}}' + '@media (max-width:599px){' +R + '.am-matchers.am-mnames-on .am-mnames li{margin-bottom:22px;padding-top:0;padding-bottom:0}' +R + '.am-matchers.am-mnames-on .am-mnames li:last-child{margin-bottom:0}' +R + '.am-matchers.am-mnames-on .am-mnames .am-mmem-sp{display:none}}' +'@media (min-width:640px){' +R + '.am-matchers.am-mnames-on .am-mnames li{font-size:22px}}' +
      '@media (max-width:600px){' + R + '.am-matchers.am-mnames-on{padding:26px 0}' + R + '.am-matchers.am-mnames-on .am-mnames{margin-top:10px}' + R + '.am-matchers.am-mnames-on .am-mnames li{padding:4px 6px;font-size:19px}' + R + '.am-matchers.am-mnames-on .am-mnames .am-mmem{font-size:14px}}',
      R + '.am-mline{text-align:center;font-size:16px;font-weight:700;color:' + C.teal + ';margin:0 auto;max-width:640px;text-wrap:balance}',
      '@media (max-width:600px){' + R + '.am-mline{font-size:15px}}',

      /* donors */
      R + '.am-donors{background:#f6f8f8}',
      R + '.am-dnote{text-align:center;font-size:12px;color:' + C.muted + ';margin:-18px 0 22px}',
      R + '.am-dtools{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:22px}',
      R + '.am-dtools input,' + R + '.am-dtools select{border:1px solid ' + C.line + ';background:#fff;border-radius:30px;padding:11px 18px;font:inherit;font-size:14px;min-width:200px;color:' + C.ink + '}',
      R + '.am-dgrid{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}',
      R + '.am-dgrid > *{flex:0 0 calc((100% - 36px) / 4);min-width:0;box-sizing:border-box}',
      '@media (max-width:1000px){' + R + '.am-dgrid > *{flex-basis:calc((100% - 12px) / 2)}}',
      '@media (max-width:600px){' + R + '.am-dgrid > *{flex-basis:100%}}',
      R + '.am-donor{background:#fff;border-radius:12px;padding:14px 16px;display:flex;justify-content:space-between;gap:10px;border:1px solid #edf0f0}',
      R + '.am-donor b{display:block;font-size:14px;overflow-wrap:anywhere}',
      R + '.am-donor small{color:' + C.muted + ';font-size:12px}',
      R + '.am-donor .am-ded{font-size:12px;color:' + C.gold + ';font-style:italic;margin-top:3px;overflow-wrap:anywhere}',
      /* Dec 15, 2026, 11:00 AM (Rabbi Fuss approved): approved donor notes on the donor wall. Quiet italic, 2 lines when closed; "Read more" opens the
         whole note inside a box of fixed height that scrolls, so the wall grid keeps its shape. */
      R + '.am-donor .am-dnote-w{margin-top:3px}',
      R + '.am-donor .am-dnote-t{margin:0;font-size:12px;font-style:normal;color:' + C.gold + ';overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden}',
      R + '.am-donor .am-dnote-w.open .am-dnote-t{display:block;max-height:5.8em;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:4px}',
      R + '.am-donor .am-dnote-b{display:inline-block;margin:-7px 0 -10px;padding:10px 0;min-height:44px;box-sizing:border-box;border:0;background:none;font:inherit;font-size:12px;font-weight:700;color:' + C.teal + ';text-decoration:underline;text-underline-offset:2px;cursor:pointer}',
      R + '.am-donor .am-dnote-b:focus-visible{outline:2px solid ' + C.teal + ';outline-offset:2px;border-radius:3px}',
      R + '.am-amt{font-weight:900;color:' + C.teal + ';font-size:17px;white-space:nowrap;text-align:right}',
      R + '.am-mload{grid-column:1/-1;text-align:center;color:' + C.muted + ';font-size:14px;margin:6px 0}',
      R + '.am-loading{background-image:linear-gradient(90deg,rgba(127,140,150,.10),rgba(127,140,150,.30),rgba(127,140,150,.10))!important;background-size:200% 100%!important;animation:amSkel 1.2s ease-in-out infinite}',
      R + '.am-loading .am-fill{visibility:hidden}',
      R + '.am-skel{display:inline-block;height:.8em;border-radius:6px;vertical-align:middle;background:linear-gradient(90deg,rgba(127,140,150,.18),rgba(127,140,150,.36),rgba(127,140,150,.18));background-size:200% 100%;animation:amSkel 1.2s ease-in-out infinite}',
      '@keyframes amSkel{0%{background-position:100% 0}100%{background-position:-100% 0}}',
      '@media (prefers-reduced-motion:reduce){' + R + '.am-skel{animation:none}}',
      R + '.am-amt small{display:block;font-weight:700;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:' + C.muted + '}',
      R + '.am-more{display:block;margin:20px auto 0;background:none;border:0;color:' + C.teal + ';font-weight:900;letter-spacing:.12em;font-size:12px;text-transform:uppercase}',
      R + '.am-more[hidden]{display:none}',
      R + '.am-empty{text-align:center;color:' + C.muted + ';padding:10px 0 4px}',

      /* why it matters */
      R + '.am-intro{font-family:"Frank Ruhl Libre",Georgia,serif;font-size:22px;line-height:1.6;color:' + C.tealD + ';text-align:center;max-width:800px;margin:0 auto 46px}',
      R + '.am-why{max-width:1100px;margin:0 auto}',
      R + '.am-imps{display:grid;gap:22px}',
      R + '.am-imp{border-radius:14px;overflow:hidden;background:#fff;border:1px solid ' + C.line + '}',
      R + '.am-imp .am-ph{aspect-ratio:16/9;background-size:cover;background-position:center 30%}',
      /* desktop: the photo card grows to the height of the impact graphic beside it (no empty space under it) */
      /* story slider: as tall as the impact graphic beside it; one story at a time, cross-fading */
      R + '.am-slider{position:relative;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#fff;border:1px solid ' + C.line + ';box-shadow:0 18px 40px rgba(4,42,52,.12)}',
      R + '.am-slides{position:relative;height:500px}',
      R + '.am-slide{position:absolute;inset:0;display:grid;grid-template-columns:58% 42%;opacity:0;visibility:hidden;transition:opacity .8s ease,visibility .8s}',
      R + '.am-slide.on{opacity:1;visibility:visible}',
      R + '.am-sph{background-size:cover;background-repeat:no-repeat}',
      R + '.am-stx{display:flex;flex-direction:column;justify-content:center;padding:34px 40px}',
      R + '.am-sk{font-size:12.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#8C6129}',
      R + '.am-stx h4{margin:10px 0 14px;font-size:31px;line-height:1.2;color:' + C.tealD + '}',
      R + '.am-sn{font-size:17px;font-weight:700;color:' + C.teal + ';line-height:1.35}',
      R + '.am-sn b{display:block;font-size:52px;line-height:1.05;margin-bottom:2px;font-weight:900;color:#9a6b2f;margin-right:4px;vertical-align:-3px}',
      R + '.am-stx p{margin:14px 0 0;font-size:17px;line-height:1.5;color:' + C.muted + '}',
      R + '.am-stx blockquote{margin:16px 0 0;font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-size:22px;line-height:1.45;color:' + C.tealD + '}',
      R + '.am-stx cite{display:block;margin-top:8px;font-family:Mulish,Arial,sans-serif;font-style:normal;font-size:12.5px;color:' + C.muted + '}',
      R + '.am-snav{display:flex;align-items:center;justify-content:center;gap:14px;padding:10px 0 16px}',
      R + '.am-sarr{width:34px;height:34px;border-radius:50%;border:1px solid ' + C.line + ';background:#fff;color:' + C.teal + ';font-size:16px;cursor:pointer}',
      R + '.am-sarr:hover{background:' + C.tealL + '}',
      R + '.am-sdots{display:flex;gap:8px}',
      R + '.am-sdots button{width:9px;height:9px;padding:0;border:0;border-radius:50%;background:#d5dfe1;cursor:pointer;transition:all .3s}',
      R + '.am-sdots button.on{width:24px;border-radius:5px;background:' + C.gold + '}',
      R + '.am-imp .am-itx{padding:16px 20px 20px}',
      R + '.am-imp h4{margin:0 0 4px;color:' + C.teal + ';font-size:17px}',
      R + '.am-imp h4 b{font-size:30px;font-weight:900;color:' + C.gold + ';margin-right:8px;vertical-align:-2px}',
      R + '.am-imp p{font-size:14px;color:' + C.muted + '}',
      R + '.am-whycta{text-align:center;margin-top:36px}',
      /* the hospital quote (from Rabbi Fuss's 2026 donor deck) */
      R + '.am-quote{max-width:820px;margin:0 auto 44px;text-align:center}',
      R + '.am-quote .am-qk{font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:' + C.gold + '}',
      R + '.am-quote .am-qs{margin-top:8px;font-size:15px;color:' + C.muted + '}',
      R + '.am-quote blockquote{margin:18px 0 0;font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-size:25px;line-height:1.5;color:' + C.tealD + '}',
      R + '.am-quote cite{display:block;margin-top:12px;font-style:normal;font-size:12px;font-weight:800;letter-spacing:.14em;color:' + C.teal + '}',
      R + '.am-quote .am-qn{display:block;margin-top:4px;font-size:11.5px;color:' + C.muted + '}',
      R + '.am-quote .am-qt{margin-top:16px;font-weight:800;color:' + C.teal + '}',
      /* 2026 at a glance */
      R + '.am-yr{background:' + C.cream + '}',
      R + '.am-ygrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}',
      R + '.am-yc{background:#fff;border:1px solid ' + C.line + ';border-radius:14px;padding:22px 22px 24px}',
      R + '.am-yc .am-yk{font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:' + C.gold + '}',
      R + '.am-yc h4{margin:6px 0 0;color:' + C.tealD + ';font-size:19px;line-height:1.25}',
      R + '.am-yc .am-yn{display:block;margin:12px 0 2px;font-size:38px;font-weight:900;line-height:1;color:' + C.teal + '}',
      R + '.am-yc .am-yl{font-size:13px;font-weight:700;color:' + C.tealD + '}',
      R + '.am-yc p{margin-top:10px;font-size:14px;line-height:1.55;color:' + C.muted + '}',
      R + '.am-yc ul{margin:10px 0 0;padding:0;list-style:none}',
      R + '.am-yc li{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid ' + C.line + ';font-size:13.5px;color:' + C.tealD + '}',
      R + '.am-yc li b{color:' + C.teal + '}',
      R + '.am-ybars{display:flex;align-items:flex-end;gap:12px;height:96px;margin-top:14px}',
      R + '.am-ybars div{flex:1;text-align:center;font-size:11px;color:' + C.muted + '}',
      R + '.am-ybars i{display:block;margin:4px auto 6px;width:100%;border-radius:6px 6px 0 0;background:linear-gradient(180deg,' + C.goldL + ',' + C.gold + ')}',
      R + '.am-ybars b{display:block;font-size:12px;color:' + C.tealD + '}',

      /* giving levels */
      R + '.am-tiers{background:linear-gradient(160deg,' + C.tealD + ',' + C.teal + ');color:#fff}',
      R + '.am-tiers h2{color:#fff}',
      R + '.am-tiers .am-lead{color:#cfe2e6}',
      R + '.am-tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}',
      R + '.am-tier{display:flex;gap:14px;align-items:center;text-align:left;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:16px 18px;color:#fff;transition:background .2s;width:100%}',
      R + '.am-tier:hover{background:rgba(255,255,255,.14)}',
      R + '.am-tier .am-ic{flex:0 0 46px;height:46px;border-radius:50%;border:2px solid ' + C.goldL + ';display:grid;place-items:center;color:' + C.goldLL + '}',
      R + '.am-tier .am-ic svg{width:20px;height:20px}',
      R + '.am-tier b{display:block;font-size:20px;font-weight:900}',
      R + '.am-tier .am-p{color:' + C.goldLL + ';font-weight:800;font-size:14px}',
      R + '.am-tier small{display:block;opacity:.75;font-size:12px}',

      /* share */
      R + '.am-share{text-align:center;padding:56px 0}',
      R + '.am-share h3{font-size:26px;font-weight:900;color:' + C.teal + '}',
      R + '.am-share p{color:' + C.muted + ';margin-top:6px}',
      R + '.am-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}',
      R + '.am-row a,' + R + '.am-row button{border:1px solid ' + C.line + ';background:#fff;border-radius:30px;padding:10px 20px;font-weight:800;font-size:13px;text-decoration:none;color:' + C.teal + '}',
      R + '.am-row a:hover,' + R + '.am-row button:hover{border-color:' + C.teal + '}',
      /* Dec 15, 2026: Email opens a small menu (Gmail, Outlook, Yahoo, mail app, copy link) */
      R + '.am-eshare{position:relative;display:inline-block}',
      R + '.am-eshare > button{border:1px solid ' + C.line + ';background:#fff;border-radius:30px;padding:10px 20px;font-weight:800;font-size:13px;color:' + C.teal + ';cursor:pointer;font-family:inherit}',
      R + '.am-eshare > button:hover,' + R + '.am-eshare > button[aria-expanded="true"]{border-color:' + C.teal + '}',
      R + '.am-emenu{position:absolute;left:50%;top:calc(100% + 8px);transform:translateX(-50%);z-index:9995;min-width:230px;background:#fff;border:1px solid ' + C.line + ';border-radius:14px;box-shadow:0 14px 40px rgba(4,42,52,.22);padding:6px;text-align:left}',
      R + '.am-emenu[hidden]{display:none}',
      R + '.am-eback{display:none}',
      R + '.am-emenu .am-emt{font-size:12px;font-weight:800;color:' + C.muted + ';padding:8px 12px 4px;letter-spacing:.02em}',
      R + '.am-emenu a,' + R + '.am-emenu button{display:block;width:100%;box-sizing:border-box;border:0;border-radius:9px;background:none;padding:10px 12px;font:inherit;font-weight:700;font-size:14px;color:' + C.teal + ';text-align:left;text-decoration:none;cursor:pointer}',
      R + '.am-emenu a:hover,' + R + '.am-emenu button:hover,' + R + '.am-emenu a:focus,' + R + '.am-emenu button:focus{background:' + C.tealL + ';outline:none}',
      '@media (max-width:600px){' + R + '.am-emenu{position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));top:auto;transform:none;min-width:0;padding:8px;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.35)}' + R + '.am-emenu a,' + R + '.am-emenu button{padding:13px 14px;font-size:16px}' + R + '.am-eback:not([hidden]){display:block;z-index:9994}' + R + '.am-eback{position:fixed;inset:0;background:rgba(4,42,52,.45);z-index:59}' + R + '.am-eback[hidden]{display:none}}',

      /* footer */
      R + '.am-foot{background:' + C.tealDD + ';color:#bcd2d7;padding:44px 0 90px;font-size:14px}',
      R + '.am-foot .am-wrap{display:grid;grid-template-columns:auto auto;justify-content:center;gap:34px;align-items:center}',
      R + '.am-foot img{height:70px;width:auto}',
      R + '.am-foot b{color:#fff}',
      R + '.am-foot a{color:#fff;text-decoration:none}',
      R + '.am-foot small{display:block;opacity:.8;margin-top:4px}',

      /* sticky bar */
      R + '.am-sticky{position:fixed;left:0;right:0;bottom:0;z-index:9990;visibility:hidden;background:' + C.tealD + ';color:#fff;transform:translateY(110%);transition:transform .35s,visibility .35s;box-shadow:0 -6px 24px rgba(0,0,0,.2)}',
      R + '.am-sticky.on{transform:none;visibility:visible}',
      R + '.am-sticky .am-wrap{display:flex;align-items:center;gap:18px;padding-top:10px;padding-bottom:10px}',
      R + '.am-sraised{font-weight:900;font-size:20px;white-space:nowrap}',
      R + '.am-sraised small{display:block;font-size:10px;font-weight:700;letter-spacing:.08em;opacity:.75;text-transform:uppercase}',
      R + '.am-sticky .am-bar{flex:1;height:8px}',
      R + '.am-sticky .am-fill:after{display:none}',
      R + '.am-stime{font-size:12px;opacity:.85;white-space:nowrap}',
      R + '.am-sticky .am-btn{padding:12px 22px;font-size:13px}',

      /* teams (Dec 14, 2026): leaderboard, team links (#team=<id>), start a team */
      R + '.am-teams{background:#fff}',
      R + '.am-tintro{text-align:center;max-width:680px;margin:0 auto 26px;color:' + C.muted + ';font-size:16px;line-height:1.55;text-wrap:balance}',
      R + '.am-tgrid{display:flex;flex-wrap:wrap;justify-content:center;gap:16px}',
      R + '.am-team{flex:0 0 calc((100% - 32px) / 3);box-sizing:border-box;min-width:0;background:#fff;border:1px solid ' + C.line + ';border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px;box-shadow:0 6px 18px rgba(4,42,52,.06);scroll-margin-top:90px}',
      R + '.am-team.hl{border-color:' + C.gold + ';box-shadow:0 0 0 3px ' + C.goldLL + ',0 10px 26px rgba(4,42,52,.12)}',
      R + '.am-thd{display:flex;align-items:center;gap:12px;min-width:0}',
      R + '.am-tph{flex:0 0 56px;width:56px;height:56px;border-radius:50%;background:' + C.teal + ' center/cover no-repeat;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px}',
      R + '.am-tph.g{background-color:' + C.gold + '}',
      R + '.am-thd b{display:block;font-size:17px;font-weight:900;color:' + C.tealDD + ';line-height:1.25;overflow-wrap:anywhere}',
      R + '.am-thd small{display:block;color:' + C.muted + ';font-size:13px;margin-top:2px}',
      R + '.am-trank{margin-left:auto;align-self:flex-start;font-size:12px;font-weight:900;color:' + C.gold + '}',
      R + '.am-tnum{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:13px;color:' + C.muted + '}',
      R + '.am-tnum b{font-size:22px;font-weight:900;color:' + C.teal + '}',
      R + '>[hidden]{display:none!important}',
      R + '.am-ucr{background:#fff;padding:44px 0 6px}' + R + '.am-ucr[hidden]{display:none}',
      R + '.am-ucrc{max-width:540px;margin:0 auto;background:#fff;border:1px solid ' + C.gold + ';border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:14px;box-shadow:0 0 0 3px ' + C.goldLL + ',0 10px 26px rgba(4,42,52,.12)}',
      R + '.am-ucrc[hidden]{display:none}' + R + '.am-ucrc .am-btn{width:100%;justify-content:center;text-align:center;text-decoration:none;box-sizing:border-box}',
      R + '.am-ucrnote{text-align:center;color:' + C.muted + ';font-size:14px;line-height:1.5;max-width:540px;margin:16px auto 0}',
      R + '.am-ucrfam{text-align:center;color:#6b777c;font-family:Mulish,Montserrat,Arial,sans-serif;font-size:12.5px;line-height:1.5;max-width:540px;margin:12px auto 0}',
      '@media (max-width:600px){' + R + '.am-ucrnote{padding:0 74px 0 74px;margin-bottom:0}' + R + '.am-ucrfam{font-size:12px;padding:0 74px;margin:10px auto 34px}}',
      R + '.am-tbar{height:8px;border-radius:8px;background:' + C.tealL + ';overflow:hidden}',
      R + '.am-tbar i{display:block;height:100%;background:linear-gradient(90deg,' + C.gold + ',' + C.goldL + ');border-radius:8px}',
      R + '.am-tact{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}',
      R + '.am-tact .am-btn{padding:12px 16px;font-size:12px;flex:1 1 100%}',
      R + '.am-tact .am-tlink{flex:1 1 0}',
      R + '.am-tfoot [hidden]{display:none!important}',
      R + '.am-tlink{border:1px solid ' + C.line + ';background:#fff;color:' + C.teal + ';border-radius:40px;padding:10px 14px;font:800 12px/1 Mulish,Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}',
      R + '.am-tlink:hover{border-color:' + C.teal + '}',
      R + '.am-tdon{border-top:1px solid ' + C.line + ';padding-top:10px;font-size:14px;max-height:220px;overflow:auto}',
      R + '.am-tdon div{display:flex;justify-content:space-between;gap:10px;padding:4px 0}',
      R + '.am-tdon div b{color:' + C.teal + ';white-space:nowrap}',
      R + '.am-tdon p{margin:0;color:' + C.muted + '}',
      R + '.am-tfoot{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:24px}',
      R + '.am-tempty{text-align:center;color:' + C.muted + ';margin:0 0 6px}',
      /* Dec 14, 2026, 8:33 PM (Rabbi Fuss): Teams lives only as a tab next to Donors */
      R + '.am-tabs{display:flex;justify-content:center;gap:6px;margin:0 auto 22px;border-bottom:1px solid ' + C.line + ';max-width:420px}',
      R + '.am-tab{border:0;background:none;font:inherit;font-size:16px;font-weight:800;color:' + C.muted + ';padding:10px 22px;cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-1px}',
      R + '.am-tab[aria-selected="true"]{color:' + C.teal + ';border-bottom-color:#9a6b2f}',
      R + '.am-tab:focus-visible{outline:2px solid #9a6b2f;outline-offset:-2px}',
      R + '.am-tabpane[hidden]{display:none}',
      R + '.am-teams{background:transparent}',
      R + '.am-tstart{display:block;margin:18px auto 0;border:0;background:none;font:inherit;font-size:15px;font-weight:700;color:#8C6129;text-decoration:underline;text-underline-offset:3px;cursor:pointer}',
      R + '.am-tstart:hover{color:#6f4c1f}',
      R + '.am-tcopied{display:block;text-align:center;font-size:12px;color:' + C.teal + '}' + R + '.am-tcopied:empty{display:none}',
      '@media (max-width:980px){' + R + '.am-team{flex-basis:calc((100% - 16px) / 2)}}',
      '@media (max-width:600px){' + R + '.am-team{flex-basis:100%}}',
      /* start a team pop-up */
      '#amc26-tm{position:fixed;inset:0;z-index:9999;background:rgba(4,30,37,.62);display:none;align-items:flex-start;justify-content:center;padding:28px 12px;overflow:auto;font-family:Mulish,Arial,sans-serif}',
      '#amc26-tm.on{display:flex}',
      '#amc26-tm .am-modal{background:#fff;border-radius:18px;width:100%;max-width:520px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:am-pop .25s ease}',
      '#amc26-tm .am-mh{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px;background:' + C.tealDD + ';color:#fff;border-bottom:3px solid #9a6b2f}',
      '#amc26-tm .am-mbrand{display:flex;align-items:center;gap:14px;min-width:0}',
      '#amc26-tm .am-mbrand img{height:44px;width:auto;flex:none}',
      '#amc26-tm .am-mbrand small{display:block;font-size:10px;font-weight:900;letter-spacing:.2em;text-transform:uppercase;color:' + C.goldL + '}',
      '#amc26-tm .am-mbrand h3{margin:0;color:#fff;font-weight:900;letter-spacing:.04em;text-transform:uppercase;font-size:18px;line-height:1.15}',
      '#amc26-tm .am-x{flex:0 0 36px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:transparent;font-size:20px;line-height:1;color:#fff;cursor:pointer}',
      '#amc26-tm .am-tmb{padding:20px 22px 24px;color:' + C.ink + '}',
      '#amc26-tm .am-tmb p{margin:0 0 14px;color:' + C.muted + ';font-size:15px;line-height:1.5}',
      '#amc26-tm label{display:block;font-weight:800;font-size:14px;margin:0 0 12px;color:' + C.tealDD + '}',
      '#amc26-tm label span{display:block;margin-bottom:6px}',
      '#amc26-tm input{width:100%;box-sizing:border-box;font:16px Mulish,Arial,sans-serif;padding:12px 14px;border:1.5px solid #d5e2e6;border-radius:10px;color:' + C.ink + '}',
      '#amc26-tm input:focus{outline:3px solid ' + C.goldLL + ';border-color:' + C.gold + '}',
      '#amc26-tm .am-terr{color:#b3261e;font-weight:700;font-size:14px;min-height:1em;margin:4px 0 10px}',
      '#amc26-tm .am-btn{display:flex;width:100%;border:0;border-radius:40px;padding:15px 20px;font:900 14px Mulish,Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;background:' + C.gold + ';color:#fff;cursor:pointer}',
      '#amc26-tm .am-btn:disabled{opacity:.6}',
      '#amc26-tm .am-tok{text-align:center}',
      '#amc26-tm .am-tmail{font-size:13px!important;color:' + C.muted + ';margin:12px 0 0!important;text-align:center}',
      '#amc26-tm .am-ok-ico{width:56px;height:56px;border-radius:50%;background:#1d9a7c;color:#fff;font-size:28px;line-height:56px;margin:0 auto 6px;font-weight:900}',
      '#amc26-tm .am-tok h4{margin:4px 0 8px;font-size:22px;color:' + C.tealDD + '}',
      '#amc26-tm .am-tok input{text-align:center;font-size:14px;margin:8px 0 12px}',
      '#amc26-tm .am-trow{display:flex;gap:10px}',
      '#amc26-tm .am-tshare{display:block;width:100%;box-sizing:border-box;margin:8px 0 12px;padding:12px 14px;border:1px solid #d9e1e3;border-radius:12px;font:inherit;font-size:15px;line-height:1.45;color:#1f2d33;resize:vertical;text-align:left}',
      '#amc26-tm .am-tshare-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:10px}',
      '@media (max-width:480px){#amc26-tm .am-tshare-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}',
      '#amc26-tm .am-tshareb{display:flex;align-items:center;justify-content:center;min-height:44px;border:1px solid #0a5769;border-radius:30px;background:#fff;color:#0a5769;font:800 14px/1 Mulish,Arial,sans-serif;text-decoration:none;cursor:pointer;padding:0 6px}',
      '#amc26-tm .am-tshareb:hover{background:#e6f0f2}',
      '#amc26-tm .am-trow .am-btn{flex:1}',
      '#amc26-tm .am-btn.am-ghostb{background:#fff;color:' + C.teal + ';border:1.5px solid ' + C.teal + '}',
      '#amc26-tm .am-hp{position:absolute!important;left:-10000px!important;width:1px;height:1px;overflow:hidden}',

      /* gift pop-up */
      '#amc26-ov{position:fixed;inset:0;z-index:9999;background:rgba(4,30,37,.62);display:none;align-items:flex-start;justify-content:center;padding:28px 12px;overflow:auto;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);font-family:Mulish,Arial,sans-serif}',
      '#amc26-ov.on{display:flex}',
      '#amc26-ov .am-modal{background:#fff;border-radius:18px;width:100%;max-width:640px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:am-pop .25s ease}',
      '@keyframes am-pop{from{transform:translateY(14px);opacity:0}}',
      '#amc26-ov .am-mh{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 18px;background:' + C.tealDD + ';color:#fff;border-bottom:3px solid #9a6b2f}',
      '#amc26-ov .am-mbrand{display:flex;align-items:center;gap:14px;min-width:0}',
      '#amc26-ov .am-mbrand img{height:44px;width:auto;flex:none}',
      '#amc26-ov .am-mbrand small{display:block;font-size:10px;font-weight:900;letter-spacing:.2em;text-transform:uppercase;color:' + C.goldL + '}',
      '#amc26-ov .am-mbrand h3{margin:0;color:#fff;font-weight:900;letter-spacing:.04em;text-transform:uppercase;font-size:18px;line-height:1.15}',
      '#amc26-ov .am-x{flex:0 0 36px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:transparent;font-size:20px;line-height:1;color:#fff;cursor:pointer}',
      '#amc26-ov .am-mbanner{background:' + C.teal + ';color:#fff;text-align:center;padding:10px 18px;font-size:14px}',
      '#amc26-ov .am-mbanner b{color:' + C.goldLL + '}',
      '#amc26-ov .am-mbody{padding:4px 6px 10px}',
      '#amc26-ov #dn26{margin:0!important;box-shadow:none!important;border:0!important;max-width:none!important}',
      '#amc26-ov #dn26 .dn-hd{display:none!important}',
      '#amc26-ov .am-wait{padding:40px 20px;text-align:center;color:' + C.muted + '}',

      /* tablet */
      
      '@media (max-width:980px){' + R + '.am-ygrid{grid-template-columns:1fr 1fr}' + R + '.am-why{grid-template-columns:1fr}' + R + '.am-slider{width:100%;max-width:640px;margin:0 auto}' + R + '.am-slides{height:auto;min-height:680px}' + R + '.am-slide{grid-template-columns:1fr;grid-template-rows:330px auto;align-content:start}' + R + '.am-stx{padding:24px 28px 8px;justify-content:flex-start}' + R + '.am-stx h4{font-size:26px}' + R + '.am-sn b{font-size:42px}}',
      /* very wide screens: banner text goes to the left edge, the photo stops growing, the top bar spreads edge to edge; everything else stays centered */
      '@media (min-width:1440px){' + R + '.am-top .am-wrap{max-width:none;padding-left:48px;padding-right:48px}' + R + '.am-bn .am-wrap{max-width:none;padding-left:64px;padding-right:64px;height:calc(470px * var(--amz,1))}' +
        R + '.am-photos{width:56%}' + R + '.am-tx{zoom:var(--amz,1)}}',
      '@media (max-width:900px){' + R + '.am-stats .am-wrap{grid-template-columns:1fr 1fr}' + R + '.am-barw{grid-column:1/-1;order:-1}' +
        R + '.am-donw{grid-column:1/-1}' + R + '.am-donw .am-btn{width:100%}' + R + '.am-tgrid{grid-template-columns:1fr 1fr}' +
        R + '.am-bn h1{font-size:40px}' + R + '.am-photos{width:70%}}',
      /* phone: text first, the cut-out below it */
      /* phone: tags, headline, line, a smaller cut-out, then the total and Donate within the first screen;
         the countdown moves to one line under the Donate button */
      '@media (max-width:760px){' + R + '.am-top .am-wrap{padding-top:9px;padding-bottom:9px}' + R + '.am-top img{height:38px}' +
        R + '.am-bn .am-wrap{height:auto;flex-direction:column;align-items:flex-start;padding-top:18px;padding-bottom:0}' +
        R + '.am-tags{gap:8px;margin-bottom:10px}' + R + '.am-tag{font-size:10px;padding:6px 12px;letter-spacing:.14em}' + R + '.am-pill{padding:5px 10px}' +
        R + '.am-bn h1{font-size:29px}' + R + '.am-sub{font-size:16px;margin-top:8px}' + R + '.am-cd{display:none}' +
        R + '.am-photos{position:relative;top:auto;right:auto;bottom:auto;width:100vw;margin:12px 0 -14px calc(50% - 50vw);height:clamp(235px,60vw,400px);' +
          '-webkit-mask:linear-gradient(180deg,rgba(0,0,0,.3) 0,rgba(0,0,0,.75) 18%,#000 34%);mask:linear-gradient(180deg,rgba(0,0,0,.3) 0,rgba(0,0,0,.75) 18%,#000 34%)}' +
        R + '.am-photo{object-position:var(--mp,50% 30%)}' +
        /* Dec 14, 2026, 11:39 PM (Rabbi Fuss): on phones the teens' menorah photo shows the whole picture, so the menorah and flames at the bottom stay in view */
        /* Dec 15, 2026 (Rabbi Fuss): on phones the teens' menorah photo is full width again and moved up, so the strip starts just above the boy's head
           and the menorah and all its candles sit above the dots bar; the strip grows taller only while this photo is showing */
        R + '.am-photos:has(.am-photo.am-mfit.on){height:calc(58.5vw + 58px)}' +
        R + '.am-photo.am-mfit{top:-8.1vw;bottom:auto;height:66.7vw;object-fit:fill}' +
        R + '.am-pnav{right:auto;left:50%;transform:translateX(-50%);bottom:4px;padding:1px 4px;background:rgba(4,42,52,.45)}' + R + '.am-pa{width:26px;height:24px;font-size:20px;line-height:22px}' + R + '.am-pd{width:16px;height:20px}' + R + '.am-pd::after{left:5px;top:7px;width:6px;height:6px}' +
        R + '.am-fade{display:block;position:absolute;z-index:2;left:0;right:0;bottom:0;height:72px;background:linear-gradient(180deg,rgba(10,87,105,0) 0%,rgba(10,87,105,.2) 45%,rgba(10,87,105,.65) 80%,' + C.teal + ' 100%)}' +
        /* like desktop's dark side behind the text, but from the top down */
        R + '.am-bg{background:linear-gradient(180deg,' + C.tealDD + ' 0%,rgba(4,42,52,.94) 34%,rgba(4,42,52,.55) 52%,rgba(4,42,52,0) 72%),radial-gradient(ellipse 95% 55% at 50% 78%,#0d6a7e 0%,' + C.tealD + ' 50%,' + C.tealDD + ' 90%)}' +
        R + '.am-bg:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,' + C.tealDD + ' 0%,rgba(4,42,52,.92) 30%,rgba(4,42,52,.6) 46%,rgba(4,42,52,0) 64%)}' +
        R + '.am-stats .am-wrap{grid-template-columns:1fr auto;gap:10px 14px;padding-top:14px;padding-bottom:14px}' +
        R + '.am-barw{grid-column:1/-1;order:1}' + R + '.am-donw{order:2}' + R + '.am-mcd{order:3}' + R + '.am-raised{font-size:30px}' + R + '.am-raised small{font-size:10.5px;margin-top:4px}' + R + '.am-pct{font-size:26px}' +
        R + '.am-bar{height:12px}' + R + '.am-fill:after{width:18px;height:18px;margin-top:-9px}' + R + '.am-meta{margin-top:6px}' +
        R + '.am-donw .am-btn{padding:14px 20px}' +
        R + '.am-mcd{display:flex;grid-column:1/-1;justify-content:center;align-items:baseline;gap:8px;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.92}' +
        R + '.am-mcd b{font-size:15px;letter-spacing:.04em;font-variant-numeric:tabular-nums;text-transform:none}}',
      '@media (max-width:600px){' + R + '.am-ctx{padding:20px 16px 20px}' + R + '.am-ctxl{font-size:15px}' + R + '.am-note{font-size:14px}' + R + '.am-whyp{font-size:13px}' + R + '.am-slides{min-height:600px}' + R + '.am-slide{grid-template-rows:240px auto}' + R + '.am-stx{padding:18px 20px 6px}' + R + '.am-stx h4{font-size:22px;margin:6px 0 10px}' + R + '.am-sn{font-size:15px}' + R + '.am-sn b{font-size:36px}' + R + '.am-stx p{font-size:15px;margin-top:10px}' + R + '.am-stx blockquote{font-size:18px}' + R + 'section{padding:52px 0}' + R + '.am-tgrid,' + R + '.am-imps,' + R + '.am-ygrid{grid-template-columns:1fr}' + R + '.am-quote blockquote{font-size:20px}' +
        R + '.am-raised{font-size:34px}' + R + '.am-pct{font-size:28px}' + R + '.am-intro{font-size:19px}' +
        R + '.am-sticky .am-bar,' + R + '.am-stime{display:none}' + R + '.am-sticky .am-wrap{justify-content:space-between}' +
        R + '.am-foot .am-wrap{grid-template-columns:1fr;text-align:center}' + R + '.am-foot img{margin:0 auto}' +
        R + '.am-dtools input,' + R + '.am-dtools select{min-width:0;flex:1 1 140px}' + R + '.am-count div{width:54px}' +
        '#amc26-ov{padding:0}#amc26-ov .am-modal{border-radius:0;min-height:100%}#amc26-ov .am-mbrand img{height:36px}#amc26-ov .am-mbrand h3{font-size:15px}}',
      '@media (prefers-reduced-motion:reduce){' + R + '.am-pill i{animation:none}' + R + '.am-fill{transition:none}' + '#amc26-ov .am-modal{animation:none}}',
      /* Dec 14, 2026: "Choose your gift" as centered tiles. The teams leaderboard reuses the class am-tgrid and turned
         these into full-width bars; scoping to .am-tiers restores the grid. */
      R + '.am-tiers .am-lead{font-size:16px}',
      R + '.am-tiers .am-tgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;max-width:760px;margin:0 auto}',
      R + '.am-tiers .am-tier{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:8px;text-align:center;padding:22px 10px 20px;border:2px solid rgba(255,255,255,.18);border-radius:16px;cursor:pointer;transition:border-color .2s,box-shadow .2s,background .2s}',
      R + '.am-tiers .am-tier:hover,' + R + '.am-tiers .am-tier:focus-visible{border-color:' + C.goldL + '}',
      R + '.am-tiers .am-tier:focus-visible{outline:none}',
      R + '.am-tiers .am-tier.sel{border-color:' + C.goldL + ';box-shadow:0 0 0 3px rgba(226,184,102,.35),0 0 22px rgba(226,184,102,.45)}',
      R + '.am-tiers .am-tier > span:not(.am-ic):not(.am-mtag){display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}',
      R + '.am-tiers .am-tier .am-ic{flex:0 0 44px;width:44px;height:44px}',
      R + '.am-tiers .am-tier b{display:block;font-family:Mulish,Montserrat,Arial,sans-serif;font-size:30px;font-weight:900;line-height:1.1;color:#fff}',
      R + '.am-tiers .am-tier .am-p{display:block;font-size:15px;font-weight:800;line-height:1.3;color:' + C.goldLL + '}',
      R + '.am-tiers .am-tier small{display:block;font-size:13px;line-height:1.3;opacity:.85;color:#fff}',
      R + '.am-tiers .am-tier.feat{border-color:' + C.goldL + ';background:rgba(226,184,102,.14);box-shadow:0 0 0 1px ' + C.goldL + ',0 0 22px rgba(226,184,102,.28)}',
      R + '.am-tiers .am-mtag{position:absolute;top:-11px;left:50%;transform:translateX(-50%);white-space:nowrap;background:' + C.goldLL + ';color:#063b48;font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;border-radius:20px;padding:3px 10px}',
      R + '.am-tiers .am-other{display:block;width:100%;max-width:760px;margin:16px auto 0;padding:13px 18px;border-radius:14px;border:1px dashed rgba(247,226,176,.6);background:rgba(255,255,255,.05);color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;transition:border-color .2s,background .2s}',
      R + '.am-tiers .am-other:hover,' + R + '.am-tiers .am-other:focus-visible{border-color:' + C.goldL + ';background:rgba(255,255,255,.12)}',
      '@media (max-width:700px){' + R + '.am-tiers .am-tgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 12px}' + R + '.am-tiers .am-tier{padding:20px 6px 18px}' + R + '.am-tiers .am-tier b{font-size:28px}' + R + '.am-tiers .am-lead{font-size:16px}}'
    ];
    /* Dec 15, 2026 (Rabbi Fuss: "one clear font for everything"): the type system.
       One family, Mulish, for everything; the Frank Ruhl Libre italic only for the banner line, the quotes and the memorial line.
       Sizes snap to one scale (12 13 14 16 18 20 22 24 28 32 40 52 px; nothing under 12), weights to 400 / 700 / 800. */
    var typeRules = [
      R + '.am-sub,' + R + '.am-stx blockquote,' + R + '.am-quote blockquote,' + R + '.am-mnames .am-mmem{font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-weight:500}',
      R + '.am-tl h2 em{font-style:normal;font-weight:inherit}' + R + '.am-tlend p,' + R + '.am-donor .am-ded{font-style:normal}' + R + '.am-stx cite{font-weight:400}',
      R + '.am-mcd b,#amc26-ov #dn26 .dn-st b{font-weight:800}' + R + '.am-foot small{font-size:12px}',
      R + '.am-stx .am-qn{margin:2px 0 0;font-family:Mulish,Arial,sans-serif;font-style:normal;font-size:12px;font-weight:400;line-height:1.4;color:' + C.muted + '}',
      /* Dec 15, 2026 (Quality Reviewer): pop-up header on small phones: "DOUBLE YOUR GIFT" on one line at 360 px */
      '@media (max-width:380px){#amc26-ov .am-mh .am-mbrand{gap:10px}#amc26-ov .am-mbrand img{height:30px}#amc26-ov .am-mbrand small{font-size:12px;letter-spacing:.06em}#amc26-ov .am-mbrand h3{font-size:14px;letter-spacing:.02em}}',
      /* below 400 px every gift tile breaks "becomes" / "$X" onto two lines, so all six tiles match */
      '@media (max-width:399px){#amc26-ov #dn26 .dn-chips .dn-chipm:after{width:min-content;margin-left:auto;margin-right:auto;white-space:normal}}',
      R + '.am-pa,#amc26-ov .am-x,#amc26-tm .am-x{font-family:Mulish,Arial,sans-serif}',
      R + '.am-mnames li,' + R + '.am-matchers.am-mnames-on .am-mnames li{font-size:20px;letter-spacing:-.005em}' + R + '.am-mnames .am-mnm{font-weight:700}',
      R + '.am-mnames .am-mmem,' + R + '.am-matchers.am-mnames-on .am-mnames .am-mmem{font-size:14px}',
      R + '.am-intro{font-size:20px;font-weight:400}',
      '@media (max-width:600px){' + R + '.am-mnames li,' + R + '.am-matchers.am-mnames-on .am-mnames li{font-size:18px}' + R + '.am-intro{font-size:18px}}',
      /* Dec 16, 2026: matcher recognition levels */
      R + '.am-matchers.am-mnames-on .am-mtiers{max-width:1040px;margin:24px auto 0;text-align:center}',
      R + '.am-matchers.am-mnames-on .am-mtiers > * + *{margin-top:10px}',
      /* shared rows: a two-row grid; each level is a subgrid, so every label sits on one top line and every name on one baseline */
      R + '.am-matchers.am-mnames-on .am-mpair{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;justify-content:center;column-gap:56px}',
      R + '.am-matchers.am-mnames-on .am-mpair > .am-mtier{display:grid;grid-row:span 2;grid-template-rows:subgrid;align-items:start}',
      R + '.am-matchers.am-mnames-on .am-mpair > .am-mtier > .am-mtn{align-self:last baseline}',
      R + '.am-matchers.am-mnames-on .am-mpair > .am-mtier{flex:0 1 auto;min-width:0}',
      R + '.am-matchers.am-mnames-on .am-mtl{display:flex;align-items:center;justify-content:center;gap:12px;font-family:Mulish,Montserrat,Arial,sans-serif;font-size:12px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#8C6129;line-height:1.2;margin:0 0 2px}',
      R + '.am-matchers.am-mnames-on .am-mtl:before,' + R + '.am-matchers.am-mnames-on .am-mtl:after{content:"";flex:0 0 28px;height:1px;background:' + C.gold + ';opacity:.55}',
      R + '.am-matchers.am-mnames-on .am-mtier-top .am-mtl:before,' + R + '.am-matchers.am-mnames-on .am-mtier-top .am-mtl:after{flex-basis:48px;height:2px;opacity:1;background:linear-gradient(90deg,transparent,' + C.gold + ')}',
      R + '.am-matchers.am-mnames-on .am-mtier-top .am-mtl:after{background:linear-gradient(90deg,' + C.gold + ',transparent)}',
      R + '.am-matchers.am-mnames-on .am-mtn{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;column-gap:44px;row-gap:4px}',
      R + '.am-matchers.am-mnames-on .am-mtn li{display:flex;flex-direction:column;align-items:center;text-align:center;padding:0;margin:0;font-family:Mulish,Montserrat,Arial,sans-serif;color:' + C.teal + ';line-height:1.25;letter-spacing:-.005em;min-width:0;max-width:100%;font-size:20px}',
      R + '.am-matchers.am-mnames-on .am-mtn .am-mnm{display:block;font-weight:700}',
      R + '.am-matchers.am-mnames-on .am-mtn .am-mmem{display:block;margin-top:1px;font-family:"Frank Ruhl Libre",Georgia,serif;font-style:italic;font-weight:500;font-size:14px;line-height:1.3;color:#8C6129;text-wrap:balance}',
      R + '.am-matchers.am-mnames-on .am-mtn .am-mof{padding-right:.06em}',
      R + '.am-matchers.am-mnames-on .am-mtier-top .am-mtn{column-gap:56px}',
      R + '.am-matchers.am-mnames-on .am-mtier-top .am-mnm{border-bottom:1px solid rgba(176,129,65,.4);padding-bottom:1px}',
      R + '.am-matchers.am-mnames-on .am-mtier-t1 .am-mtn li{font-size:32px}' + R + '.am-matchers.am-mnames-on .am-mtier-t2 .am-mtn li{font-size:30px}' + R + '.am-matchers.am-mnames-on .am-mtier-t3 .am-mtn li{font-size:27px}' + R + '.am-matchers.am-mnames-on .am-mtier-t4 .am-mtn li{font-size:24px}' + R + '.am-matchers.am-mnames-on .am-mtier-t5 .am-mtn li{font-size:22px}' + R + '.am-matchers.am-mnames-on .am-mtier-t6 .am-mtn li{font-size:20px}',
      '@media (min-width:600px){' + R + '.am-matchers.am-mnames-on .am-mpair .am-mtl{height:15px}}',
      R + '.am-matchers.am-mnames-on .am-mstack .am-mpair{display:block}' + R + '.am-matchers.am-mnames-on .am-mstack .am-mpair > .am-mtier + .am-mtier{margin-top:12px}',
      '@media (max-width:599px){' + R + '.am-matchers.am-mnames-on .am-mtiers{margin-top:16px}' + R + '.am-matchers.am-mnames-on .am-mtiers > * + *{margin-top:10px}' + R + '.am-matchers.am-mnames-on .am-mpair{display:block}' + R + '.am-matchers.am-mnames-on .am-mpair > .am-mtier + .am-mtier{margin-top:10px}' + R + '.am-matchers.am-mnames-on .am-mtn{row-gap:6px}' + R + '.am-matchers.am-mnames-on .am-mtn li{flex:0 0 100%}' + R + '.am-matchers.am-mnames-on .am-mtier-t1 .am-mtn li{font-size:26px}' + R + '.am-matchers.am-mnames-on .am-mtier-t2 .am-mtn li{font-size:25px}' + R + '.am-matchers.am-mnames-on .am-mtier-t3 .am-mtn li{font-size:23px}' + R + '.am-matchers.am-mnames-on .am-mtier-t4 .am-mtn li{font-size:21px}' + R + '.am-matchers.am-mnames-on .am-mtier-t5 .am-mtn li{font-size:20px}' + R + '.am-matchers.am-mnames-on .am-mtier-t6 .am-mtn li{font-size:18px}' + R + '.am-matchers.am-mnames-on .am-mtn .am-mmem{font-size:14px}' + '}'
    ];
    var st = document.createElement('style'); st.id = 'amc26-css'; st.textContent = typeScale(rules.join('\n')) + '\n' + typeRules.join('\n');
    (document.head || document.documentElement).appendChild(st);
  }

  /* small line icons for the giving levels */
  var ICONS = [
    '<path d="M12 3c2 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z"/>',
    '<path d="M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.3 7.2 18.9l.9-5.4-3.9-3.8 5.4-.8z"/>',
    '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
    '<path d="M12 3l8 9-8 9-8-9z"/>',
    '<circle cx="12" cy="12" r="7"/><path d="M12 8v8M8 12h8"/>',
    '<path d="M5 12h14M12 5v14"/>'
  ];
  function icon(i) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('stroke-linecap', 'round');
    s.innerHTML = ICONS[i % ICONS.length];
    return s;
  }

  /* ---------- page ---------- */
  var UI = {};
  function giveBtn(text, cls) {
    var b = el('button', 'am-btn am-gold' + (cls ? ' ' + cls : ''), text || 'Donate now'); b.type = 'button';
    b.addEventListener('click', function () { openGive(); });
    return b;
  }
  function section(cls, eyebrow, title) {
    var s = el('section', cls);
    var w = el('div', 'am-wrap');
    if (eyebrow) w.appendChild(el('div', 'am-eyebrow', eyebrow));
    if (title) { var h = el('h2', null, title); w.appendChild(h); w.appendChild(el('div', 'am-rule')); }
    s.appendChild(w);
    return { s: s, w: w };
  }
  function build(host) {
    var root = el('div'); root.id = 'amc26';

    /* top bar */
    var topLogo = el('img'); topLogo.src = asset('chabad-jcc-logo-white-gold.png'); topLogo.alt = CFG.ORG; topLogo.width = 160; topLogo.height = 50;
    var homeA = add(el('a'), topLogo); homeA.href = 'https://www.jewishriverside.com/';
    var homeT = el('a', 'am-home', 'JewishRiverside.com'); homeT.href = 'https://www.jewishriverside.com/';
    var top = add(el('div', 'am-top'), add(el('div', 'am-wrap'), homeA, homeT));

    /* banner */
    var bn = el('div', 'am-bn');
    var bg = add(el('div', 'am-bg'), el('div', 'am-glow'));
    UI.pill = el('span', 'am-pill');
    var tx = el('div', 'am-tx');
    var h1 = el('h1'); h1.appendChild(document.createTextNode('Building Jewish Life, '));
    h1.appendChild(el('span', null, 'One Light at a Time'));
    UI.cdl = el('div', 'am-cdl', '');
    UI.count = el('div', 'am-count'); UI.count.setAttribute('aria-hidden', 'true');
    UI.cv = {};
    [['d', 'Days'], ['h', 'Hours'], ['m', 'Min'], ['s', 'Sec']].forEach(function (u) {
      UI.cv[u[0]] = el('b', null, '0');
      add(UI.count, add(el('div'), UI.cv[u[0]], el('small', null, u[1])));
    });
    UI.cd = add(el('div', 'am-cd'), UI.cdl, UI.count);
    add(tx, add(el('div', 'am-tags'), el('span', 'am-tag', 'Annual Matching Campaign'), UI.pill), h1,
      (UI.sub = el('p', 'am-sub', 'Every gift is doubled. One light becomes two.')), UI.cd);
    /* the banner photos take turns (CFG.PHOTOS); add or remove photos there */
    var cuts = el('div', 'am-photos'), imgs = [];
    /* Dec 16, 2026 (Rabbi Fuss): the UCR view opens on the same first photo as the main page; only a CFG.UCR_HERO image, when set, goes first in the UCR view */
    var photos = CFG.PHOTOS.slice(), start = 0;
    if (ucrView()) {
      if (CFG.UCR_HERO) photos.unshift({ src: CFG.UCR_HERO, pos: CFG.UCR_HERO_POS, mpos: CFG.UCR_HERO_POS, alt: 'Students at Chabad at UCR' });
    }
    photos.forEach(function (c, i) {
      var im = el('img', 'am-photo' + (i === start ? ' on' : '')); im.src = asset(c.src); im.alt = c.alt;
      if (i !== start) im.loading = 'lazy';
      im.style.setProperty('--p', c.pos); im.style.setProperty('--mp', c.mpos);
      if (c.mfit) im.className += ' am-mfit';
      imgs.push(im); add(cuts, im);
    });
    /* arrows + dots (like the jewishriverside.com home page); a click or swipe pauses autoplay for 12 s, then it carries on */
    var pnav = null;
    if (imgs.length > 1) {
      var cur = start, hold = (ucrView() && CFG.UCR_HERO) ? Date.now() + 12000 : 0, dots = [];   /* a UCR_HERO image stays up for the first 12 s */
      var go = function (n, byUser) {
        n = (n + imgs.length) % imgs.length; if (n === cur) return;
        imgs[cur].classList.remove('on'); dots[cur].classList.remove('on'); dots[cur].removeAttribute('aria-current');
        cur = n; imgs[cur].classList.add('on'); dots[cur].classList.add('on'); dots[cur].setAttribute('aria-current', 'true');
        if (byUser) hold = Date.now() + 12000;
      };
      var arrow = function (cls, label, d, ch) {
        var b = el('button', 'am-pa ' + cls, ch); b.type = 'button'; b.setAttribute('aria-label', label);
        b.addEventListener('click', function () { go(cur + d, true); }); return b;
      };
      var dw = el('div', 'am-pdots');
      imgs.forEach(function (im, k) {
        var b = el('button', 'am-pd' + (k === start ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-label', 'Photo ' + (k + 1) + ' of ' + imgs.length);
        if (k === start) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', function () { go(k, true); }); dots.push(b); dw.appendChild(b);
      });
      pnav = add(el('div', 'am-pnav'), arrow('am-pprev', 'Previous photo', -1, '‹'), dw, arrow('am-pnext', 'Next photo', 1, '›'));
      pnav.setAttribute('role', 'group'); pnav.setAttribute('aria-label', 'Banner photos');
      setInterval(function () { if (Date.now() >= hold && !document.hidden) go(cur + 1, false); }, (CFG.PHOTO_S || 5) * 1000);
      var tsx = null, tsy = 0;
      bn.addEventListener('touchstart', function (e) { tsx = e.touches[0].clientX; tsy = e.touches[0].clientY; }, { passive: true });
      bn.addEventListener('touchend', function (e) {
        if (tsx === null) return; var dx = e.changedTouches[0].clientX - tsx, dy = e.changedTouches[0].clientY - tsy; tsx = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? cur + 1 : cur - 1, true);
      }, { passive: true });
    }
    add(bn, bg, add(el('div', 'am-wrap'), tx), cuts, el('div', 'am-fade'));
    if (pnav) add(bn, pnav);
    /* very wide screens: the banner text grows with the screen so it fills the dark side instead of leaving a gap */
    function amz() { var w = window.innerWidth || 0; bn.style.setProperty('--amz', w >= 1440 ? Math.min(1.6, w / 1440).toFixed(3) : '1'); }
    amz(); window.addEventListener('resize', amz);   /* desktop: a clean edge into the progress bar; phones: a soft fade */

    /* stats bar */
    UI.raised = el('div', 'am-raised', '');
    UI.raisedS = el('small', null, 'Raised');
    UI.fill = el('div', 'am-fill');
    UI.bar = add(el('div', 'am-bar'), UI.fill);
    UI.bar.setAttribute('role', 'progressbar'); UI.bar.setAttribute('aria-valuemin', '0'); UI.bar.setAttribute('aria-label', 'Raised toward the goal');
    UI.donorsM = el('span', null, ''); UI.goalM = el('span', null, '');
    UI.pct = el('div', 'am-pct', '');
    var stats = add(el('div', 'am-stats'), add(el('div', 'am-wrap'),
      add(el('div'), UI.raised),
      add(el('div', 'am-barw'), UI.bar, add(el('div', 'am-meta'), UI.donorsM, UI.goalM)),
      UI.pct,
      add(el('div', 'am-donw'), giveBtn('Donate now', 'am-hbtn')),
      (UI.mcd = add(el('div', 'am-mcd'), (UI.mcdL = el('span', null, '')), (UI.mcdT = el('b', null, ''))))));
    /* Dec 14, 2026 (Rabbi Fuss and Tzippy): the campaign goal is part of the year's budget; "Why this goal?" opens the explanation inline */
    var ctx = el('div', 'am-ctx');
    var whyB = el('button', 'am-whyb'); whyB.type = 'button'; add(whyB, el('span', null, 'Why this goal?'), el('span', 'am-whyc')); whyB.lastChild.setAttribute('aria-hidden', 'true');
    whyB.setAttribute('aria-expanded', 'false'); whyB.setAttribute('aria-controls', 'amc26-whyp');
    var whyP = el('p', 'am-whyp', 'Our 2027 budget is $803,500. It keeps Jewish life in Riverside going all year: Shabbat and the holidays, our Chanukah Festival downtown, Chabad at UCR, the JUDA After-School Program and Camp Gan Israel, Community Care, and the Riverside Mikvah. These three days raise $150,000 of it, and every gift is doubled.');
    whyP.id = 'amc26-whyp'; whyP.hidden = true;
    whyB.addEventListener('click', function () {
      var open = whyB.getAttribute('aria-expanded') === 'true';
      whyB.setAttribute('aria-expanded', open ? 'false' : 'true'); whyP.hidden = open;
    });
    add(ctx, el('p', 'am-ctxl', 'Part of our $803,500 annual budget for Jewish life in Riverside'), whyB, whyP);
    var note = el('div', 'am-note');
    add(note, document.createTextNode('Tuesday, December 15 at 10\u00a0AM to '), el('span', 'am-nw', 'Thursday, December 17 at 10\u00a0PM'));

    /* Recent gifts ticker (Dec 14, 2026, Rabbi Fuss approved): hidden until 15 donors */
    var tickS = el('div', 'am-tick'); tickS.id = 'amc26-tick';
    tickS.setAttribute('role', 'region'); tickS.setAttribute('aria-label', 'Recent gifts');
    var tickL = add(el('span', 'am-tickl'), el('i'), document.createTextNode('Recent gifts')); tickL.firstChild.setAttribute('aria-hidden', 'true');
    UI.tickT = el('div', 'am-tickt');
    var tickAll = el('button', 'am-tickall', 'See all donors'); tickAll.type = 'button';
    tickAll.addEventListener('click', function () {
      var d = document.querySelector('#amc26 .am-donors'); if (!d) return;
      if (UI.showTab) UI.showTab('donors');
      d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    add(tickS, add(el('div', 'am-tickw'), tickL, add(el('div', 'am-tickv'), UI.tickT), tickAll));
    UI.tick = tickS;

    /* matchers */
    var namesOnly = !CFG.MATCHER_TIERS;
    /* Dec 15, 2026, 12:19 AM (Rabbi Fuss): compact matchers section, one small gold label instead of the heading and the line */
    var mat = namesOnly ? section('am-matchers', 'Doubled by our matchers', '') : section('am-matchers', 'Our matchers', 'Every dollar you give is doubled');
    UI.mgrid = el('div', 'am-mgrid');
    add(mat.w, UI.mgrid, el('p', 'am-mnote', 'Our matchers give their full match up front. (Installment plans available.)'));
    if (!CFG.SHOW_MATCHERS) {
      mat.s.className += ' am-mhide';
      mat.w.appendChild(el('p', 'am-mline', 'Every gift is doubled, thanks to our generous matchers.'));
    } else if (namesOnly) {
      mat.s.className += ' am-mnames-on';
    }

    /* teams (Dec 14, 2026) */
    var tms = { s: el('div', 'am-teams am-tabpane'), w: null };
    tms.w = tms.s;
    UI.tgrid = el('div', 'am-tgrid');
    UI.tmore = el('button', 'am-more', 'Show all teams \u25be'); UI.tmore.type = 'button'; UI.tmore.hidden = true;
    UI.tmore.addEventListener('click', function () { UI.tAll = true; paintTeams(); });
    var startT = el('button', 'am-tstart', 'Start a team'); startT.type = 'button';
    startT.addEventListener('click', function () { openTeamForm(); });
    UI.tempty = el('p', 'am-tempty', '');
    add(tms.w, UI.tempty, UI.tgrid, add(el('div', 'am-tfoot'), UI.tmore), startT);
    UI.tSec = tms.s;
    UI.tmore.textContent = 'See all teams ▾';

    /* donors */
    var don = section('am-donors', 'Our community', null);
    UI.dTitle = el('h2', null, 'Lighting the way together');
    UI.search = document.createElement('input'); UI.search.type = 'search'; UI.search.placeholder = 'Search donors'; UI.search.setAttribute('aria-label', 'Search donors');
    UI.sort = document.createElement('select'); UI.sort.setAttribute('aria-label', 'Sort donors');
    [['new', 'Newest'], ['big', 'Largest']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; UI.sort.appendChild(op); });
    UI.dgrid = el('div', 'am-dgrid');
    UI.more = el('button', 'am-more', 'Load more ▾'); UI.more.type = 'button';
    UI.dEmpty = el('p', 'am-empty', 'Be one of the first to light the way.');
    UI.shown = CFG.WALL_PAGE;
    UI.search.addEventListener('input', function () { UI.shown = CFG.WALL_PAGE; paintWall(); });
    UI.sort.addEventListener('change', function () { UI.shown = CFG.WALL_PAGE; paintWall(); });
    UI.more.addEventListener('click', function () { UI.shown += CFG.WALL_PAGE; paintWall(); });
    var dpane = el('div', 'am-tabpane');
    UI.dnote = el('p', 'am-dnote', 'Amounts shown include the 2× match.');
    add(dpane, UI.dnote,
      add(el('div', 'am-dtools'), UI.search, UI.sort), UI.dgrid, UI.dEmpty, UI.more);
    var tabs = el('div', 'am-tabs'); tabs.id = 'amc26-teams'; tabs.style.scrollMarginTop = '20px';
    tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Donors and teams');
    var tabD = el('button', 'am-tab', 'Donors'); tabD.type = 'button'; tabD.setAttribute('role', 'tab');
    var tabT = el('button', 'am-tab', 'Teams'); tabT.type = 'button'; tabT.setAttribute('role', 'tab');
    add(tabs, tabD, tabT);
    UI.tabD = tabD; UI.tabT = tabT; UI.dpane = dpane;
    function showTab(which) {
      var teams = which === 'teams';
      tabD.setAttribute('aria-selected', teams ? 'false' : 'true'); tabT.setAttribute('aria-selected', teams ? 'true' : 'false');
      dpane.hidden = teams; tms.s.hidden = !teams;
    }
    UI.showTab = showTab;
    tabD.addEventListener('click', function () { showTab('donors'); });
    tabT.addEventListener('click', function () { showTab('teams'); });
    add(don.w, UI.dTitle, el('div', 'am-rule'), tabs, dpane, tms.s);
    showTab(location.hash === '#amc26-teams' || (hashTeamEarly() && !ucrView()) ? 'teams' : 'donors');

    /* why it matters: Rabbi Fuss's impact graphic on the left, a slider of program stories on the right
       (same height as the graphic), modelled on his 2026 donor deck */
    var why = section('am-story', 'Why it matters', 'One community. One light.');
    var intro = el('p', 'am-intro', 'From Shabbat and the holidays to life\u2019s biggest moments, from toddlers and teens to college students, from standing by each other in hard times to celebrating together as a city, our community grows one light at a time. For 60 hours, every gift is doubled.');
    UI.intro = intro; UI.introFull = intro.textContent;
    UI.ss = CFG.STORIES.map(function (st, k) {
      var ph = el('div', 'am-sph'); ph.style.backgroundImage = 'url("' + asset('campaign/stories/' + st.img) + '")'; ph.style.backgroundPosition = st.pos || 'center 35%';
      ph.setAttribute('role', 'img'); ph.setAttribute('aria-label', st.alt);
      var body = add(el('div', 'am-stx'), el('div', 'am-sk', st.k), el('h4', null, st.t));
      if (st.n) { var nn = el('div', 'am-sn'); add(nn, el('b', null, st.n), document.createTextNode(' ' + st.nl)); body.appendChild(nn); }
      if (st.q) add(body, add(el('blockquote'), document.createTextNode(st.q), el('cite', null, st.qc)));
      /* Dec 15, 2026 (Quality Reviewer): the privacy footnote on its own line directly under the quote */
      if (st.q && st.qn) add(body, el('p', 'am-qn', st.qn));
      if (st.p) body.appendChild(el('p', null, st.p));
      return add(el('div', 'am-slide' + (k ? '' : ' on')), ph, body);
    });
    UI.sdots = UI.ss.map(function (x, k) { var d = el('button', k ? null : 'on'); d.type = 'button'; d.setAttribute('aria-label', 'Story ' + (k + 1) + ': ' + CFG.STORIES[k].k); return d; });
    UI.sPrev = el('button', 'am-sarr', '\u2190'); UI.sNext = el('button', 'am-sarr', '\u2192');
    UI.sPrev.type = UI.sNext.type = 'button'; UI.sPrev.setAttribute('aria-label', 'Previous story'); UI.sNext.setAttribute('aria-label', 'Next story');
    UI.slider = add(el('div', 'am-slider'), add.apply(null, [el('div', 'am-slides')].concat(UI.ss)),
      add(el('div', 'am-snav'), UI.sPrev, add.apply(null, [el('div', 'am-sdots')].concat(UI.sdots)), UI.sNext));
    add(why.w, intro, add(el('div', 'am-why'), UI.slider),
      add(el('div', 'am-whycta'), (UI.dbl = giveBtn('Double my gift', 'am-hbtn'))));


    /* giving levels */
    /* our story (timeline) */
    var tl = section('am-tl', 'Our story', null);
    var tlh = el('h2'); add(tlh, document.createTextNode('More than twenty years. '), el('em', null, 'One trajectory.'));
    add(tl.w, tlh, el('div', 'am-rule'));
    UI.tlv = el('div', 'am-tlv'); UI.tlt = el('div', 'am-tlt'); UI.tlf = el('div', 'am-tlf');
    add(UI.tlt, el('div', 'am-tll'), UI.tlf);
    UI.tlc = CFG.TIMELINE.map(function (m) {
      var im = el('img'); im.src = asset('campaign/timeline/' + m[2]); im.alt = m[1]; im.loading = 'lazy'; im.width = 435; im.height = 348;
      var c = add(el('div', 'am-tlc'), el('i', 'am-tld'), im, el('div', 'am-tly', m[0]), el('p', null, m[1]));
      UI.tlt.appendChild(c); return c;
    });
    UI.tlv.appendChild(UI.tlt);
    var tlPrev = el('button', null, '\u2190'), tlNext = el('button', null, '\u2192');
    tlPrev.type = tlNext.type = 'button'; tlPrev.setAttribute('aria-label', 'Earlier'); tlNext.setAttribute('aria-label', 'Later');
    UI.tlPrev = tlPrev; UI.tlNext = tlNext;
    add(tl.w, UI.tlv, add(el('div', 'am-tlnav'), tlPrev, tlNext),
      add(el('div', 'am-tlend'), el('p', null, 'Every step was paid for by people who saw what was coming next.'), giveBtn('Light the next step')));

    var tiers = section('am-tiers', 'Light the way', 'Choose your gift');
    add(tiers.w, el('p', 'am-lead', 'Give at once, monthly, or split your gift into easy payments. Every level is doubled by our matchers.'));
    var tg = el('div', 'am-tgrid');
    CFG.TIERS.forEach(function (t, i) {
      var b = el('button', 'am-tier'); b.type = 'button';
      var ic = add(el('span', 'am-ic'), icon(i));
      var per = Math.round(t[0] / t[1] * 100) / 100;
      add(b, ic, add(el('span'), el('b', null, money(t[0])), el('span', 'am-p', 'Doubled to ' + money(t[0] * CFG.MATCH)),
        el('small', null, 'or ' + t[1] + ' × ' + (per % 1 ? '$' + per.toFixed(2) : money(per)))));
      /* Dec 14, 2026, 7:45 PM (Rabbi Fuss): "Double Chai" tag on $360, which is also the featured tile */
      if (t[0] === 360) { b.appendChild(el('span', 'am-mtag', 'Double Chai')); b.className += ' feat'; }
      b.addEventListener('click', function () {
        [].forEach.call(tg.querySelectorAll('.am-tier.sel'), function (x) { x.classList.remove('sel'); });
        b.classList.add('sel');
        openGive(t[0]);
      });
      tg.appendChild(b);
    });
    tiers.w.appendChild(tg);
    var otherB = el('button', 'am-other', 'Other amount'); otherB.type = 'button';
    otherB.addEventListener('click', function () {
      [].forEach.call(tg.querySelectorAll('.am-tier.sel'), function (x) { x.classList.remove('sel'); });
      openGive();
      setTimeout(function () { var o = document.getElementById('dn26-other'); if (o) try { o.focus(); } catch (e) {} }, 350);
    });
    tiers.w.appendChild(otherB);

    /* share */
    var share = el('div', 'am-share');
    /* Dec 15, 2026, 1:10 AM (Rabbi Fuss): shares use a small share page that carries the campaign banner for link previews
       (Facebook, WhatsApp, texts). The ChabadOne page itself only shows the generic Chabad logo. The share page sends people on to the campaign. */
    /* Dec 15, 2026, 1:26 AM (Rabbi Fuss): shared links must show jewishriverside.com, never the github.io address. matching-share.html stays in the repo, unused, until share.jewishriverside.com exists. */
    /* Dec 15, 2026, 7:15 AM (Rabbi Fuss): share.jewishriverside.com is live with HTTPS, so shares use it again. Its link preview shows the v8 campaign banner,
       and visitors go straight on to jewishriverside.com/matching. */
    var url = 'https://share.jewishriverside.com/';
    var msg = 'Every gift to the Chabad Jewish Center of Riverside Annual Matching Campaign is doubled. One light becomes two! ';
    var row = el('div', 'am-row');
    function shareA(text, h) { var a = el('a', null, text); a.href = h; a.target = '_blank'; a.rel = 'noopener'; return a; }
    var enc = encodeURIComponent;
    add(row, shareA('WhatsApp', 'https://wa.me/?text=' + enc(msg + url)),
      shareA('Text', 'sms:?' + String.fromCharCode(38) + 'body=' + enc(msg + url)),
      emailShare(msg, url),
      shareA('Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url)));
    var copy = el('button', null, 'Copy link'); copy.type = 'button';
    copy.addEventListener('click', function () {
      function done() { copy.textContent = 'Copied!'; setTimeout(function () { copy.textContent = 'Copy link'; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
      else window.prompt('Copy this link:', url);
    });
    row.appendChild(copy);
    /* Dec 15, 2026, 1:10 AM (Rabbi Fuss): a mailto: link only opens the device's default mail app, which many people never set up.
       Tapping Email now opens a small menu: Gmail, Outlook, Yahoo, the mail app, and Copy link (plus the phone's own share sheet where there is one). */
    function emailShare(msg, url) {
      var wrap = el('div', 'am-eshare');
      var btn = el('button', null, 'Email'); btn.type = 'button';
      btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
      var subject = 'Every gift doubled: Annual Matching Campaign';
      var body = msg + '\n\n' + url;
      var menu = el('div', 'am-emenu'); menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Send by email');
      var back = el('div', 'am-eback'); back.hidden = true;
      menu.appendChild(el('div', 'am-emt', 'Send by email with'));
      function item(label, href) {
        var a = el('a', null, label); a.href = href; a.setAttribute('role', 'menuitem');
        if (!/^mailto:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
        a.addEventListener('click', function () { setTimeout(close, 50); });
        menu.appendChild(a); return a;
      }
      function mbtn(label, fn) { var b = el('button', null, label); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.addEventListener('click', fn); menu.appendChild(b); return b; }
      if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '')) {
        mbtn('Share with other apps', function () { close(); navigator.share({ title: subject, text: msg, url: url }).catch(function () {}); });
      }
      item('Gmail', 'https://mail.google.com/mail/?view=cm&fs=1&su=' + enc(subject) + '&body=' + enc(body));
      item('Outlook', 'https://outlook.live.com/mail/0/deeplink/compose?subject=' + enc(subject) + '&body=' + enc(body));
      item('Yahoo Mail', 'https://compose.mail.yahoo.com/?subject=' + enc(subject) + '&body=' + enc(body));
      item('Your mail app (Apple Mail, Outlook app)', 'mailto:?subject=' + enc(subject) + String.fromCharCode(38) + 'body=' + enc(body));
      var cp = mbtn('Copy link', function () {
        function done() { cp.textContent = 'Link copied!'; setTimeout(function () { cp.textContent = 'Copy link'; close(); }, 1200); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); close(); });
        else { window.prompt('Copy this link:', url); close(); }
      });
      function open() { menu.hidden = false; back.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = menu.querySelector('a,button'); if (f) try { f.focus(); } catch (e) {} }
      function close() { menu.hidden = true; back.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
      btn.addEventListener('click', function (e) { e.stopPropagation(); if (menu.hidden) open(); else close(); });
      back.addEventListener('click', close);
      document.addEventListener('click', function (e) { if (!menu.hidden && !wrap.contains(e.target)) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { close(); try { btn.focus(); } catch (x) {} } });
      add(wrap, btn, menu, back);
      return wrap;
    }

    add(share, add(el('div', 'am-wrap'), el('h3', null, 'Help spread the light'), el('p', null, 'Sharing this with one friend does more than you think.'), row));

    /* footer */
    var fLogo = el('img'); fLogo.src = asset('chabad-jcc-logo-white-gold.png'); fLogo.alt = CFG.ORG; fLogo.loading = 'lazy';
    var ftel = el('a', null, CFG.PHONE); ftel.href = 'tel:' + CFG.PHONE.replace(/\D/g, '');
    var fweb = el('a', null, 'JewishRiverside.com'); fweb.href = 'https://www.jewishriverside.com/';
    var foot = add(el('div', 'am-foot'), add(el('div', 'am-wrap'), fLogo,
      add(el('div'), el('b', null, CFG.ORG), add(el('div'), fweb, document.createTextNode(' · '), ftel),
        el('small', null, 'A 501(c)(3) nonprofit, Tax ID ' + CFG.TAX_ID + '. Gifts are tax-deductible as allowed by law.'))));

    /* sticky bar */
    UI.sRaised = el('div', 'am-sraised', '');
    UI.sFill = el('div', 'am-fill');
    UI.sTime = el('div', 'am-stime', '');
    UI.sticky = add(el('div', 'am-sticky'), add(el('div', 'am-wrap'), UI.sRaised, add(el('div', 'am-bar'), UI.sFill), UI.sTime, giveBtn('Donate', 'am-hbtn')));
    UI.sticky.setAttribute('aria-hidden', 'true');

    add(root, top, bn, buildUcrPanel(), stats, ctx, note, tickS, mat.s, why.s, tl.s, tiers.s, don.s, share, foot, UI.sticky);
    UI.root = root; UI.mat = mat.s; UI.share = share; UI.vHide = [ctx, tiers.s]; /* Dec 14, 2026, 8:33 PM: Donors | Teams tabs sit after the gift tiles, near the bottom */
    startTimeline();
    startStories();
    host.insertBefore(root, host.firstChild);
    UI.stats = stats;

    /* the gift pop-up (outside #amc26 so it sits above everything) */
    var ov = el('div'); ov.id = 'amc26-ov';
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'amc26-mt');
    var mLogo = el('img'); mLogo.src = asset('chabad-jcc-logo-white-gold.png'); mLogo.alt = CFG.ORG;
    var mt = el('h3', null, 'Double your gift'); mt.id = 'amc26-mt';
    var x = el('button', 'am-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    UI.slot = add(el('div', 'am-mbody'), el('div', 'am-wait', 'Loading the gift form…'));
    var mban = el('div', 'am-mbanner');
    add(mban, el('b', null, 'Every gift is doubled. '), document.createTextNode('One light becomes\u00a0two.'));   /* Dec 15, 2026: "two." never alone on a line */
    add(ov, add(el('div', 'am-modal'), add(el('div', 'am-mh'),
      add(el('div', 'am-mbrand'), mLogo, add(el('div'), el('small', null, 'Annual Matching Campaign'), mt)), x), mban, UI.slot));
    document.body.appendChild(ov);
    UI.ov = ov;
    x.addEventListener('click', closeGive);
    ov.addEventListener('click', function (e) { if (e.target === ov) closeGive(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.className === 'on') closeGive(); });
    buildTeamForm();
    return root;
  }

  /* ---------- pop-up ---------- */
  var lastFocus = null;
  function openGive(amount) {
    if (ucrView()) { openUcr(); return; }   /* UCR view: every Give button opens Chabad at UCR's own form */
    if (!UI.ov) return;
    lastFocus = document.activeElement;
    UI.ov.className = 'on';
    document.body.classList.add('amc26-lock');
    if (amount && window.CFDonate && window.CFDonate.ui && window.CFDonate.ui.preset) {
      try { window.CFDonate.ui.preset(amount); } catch (e) { log('preset: ' + e); }
    }
    UI.ov.scrollTop = 0;
    setTimeout(function () { var x = UI.ov.querySelector('.am-x'); if (x) try { x.focus(); } catch (e) {} }, 30);
    if (window.gtag) try { window.gtag('event', 'cta_click', { cta: 'campaign_give', amount: amount || '' }); } catch (e) {}
  }
  function closeGive() {
    if (!UI.ov) return;
    UI.ov.className = '';
    document.body.classList.remove('amc26-lock');
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  /* ---------- numbers ---------- */
  function tsOf(v, fb) { var t = Date.parse(v || ''); return isFinite(t) ? t : Date.parse(fb); }
  function phase() {
    var t = now(), a = tsOf(S.start, CFG.START), b = tsOf(S.end, CFG.END);
    return t < a ? 'before' : t < b ? 'live' : 'after';
  }
  function skel(w) { var x = el('span', 'am-skel'); x.style.width = w; x.setAttribute('aria-label', 'Loading'); return x; }
  /* ---------- Chabad at UCR view (#team=chabad-at-ucr) ---------- */
  /* a UCR team: the id has ucr as a word (chabad-at-ucr, chabad-on-campus-at-ucr, ...) or the feed's team of that id has UCR in its name */
  function isUcr(id) {
    id = String(id || ''); if (!id) return false;
    if (CFG.UCR_ID_RE.test(id)) return true;
    var re = CFG.TEAM_NOT_COUNTED_NAME;
    return !!re && (S.teams || []).some(function (t) { return t.id === id && re.test(String(t.name || '')); });
  }
  /* Dec 17, 2026, 2:36 PM (Rabbi Fuss): "Remove Chabad campus team from the teams. Chabad UCR, remove."
     The UCR view is off, so #team=ucr, #team=chabad-at-ucr and #team=chabad-on-campus-at-ucr open the normal campaign page.
     UCR gifts stay out of the raised total, bar and donor count (TEAM_NOT_COUNTED_NAME). Page 7762108 itself is unchanged. */
  var UCR_TEAM_OFF = true;
  function ucrView() { return !UCR_TEAM_OFF && isUcr(hashTeam()); }
  /* the ONE UCR team shown: UCR_PREFER_ID, else UCR_TEAM_ID, else the first UCR team, with every UCR team's gifts added together */
  function ucrTeam() {
    var l = (S.teams || []).filter(function (t) { return isUcr(t.id); });
    if (!l.length) return null;
    var main = null;
    [CFG.UCR_PREFER_ID, CFG.UCR_TEAM_ID].forEach(function (id) { if (!main) l.forEach(function (t) { if (!main && t.id === id) main = t; }); });
    main = main || l[0];
    var m = {}; for (var k in main) if (Object.prototype.hasOwnProperty.call(main, k)) m[k] = main[k];
    m.raised = 0; m.donors = 0; m.ucr = true;
    l.forEach(function (t) { m.raised += Number(t.raised) || 0; m.donors += Number(t.donors) || 0; });
    return m;
  }
  /* the teams the Teams tab lists: every other team, plus ONE UCR card in the place of the first UCR team */
  function shownTeams() {
    var out = [], u = UCR_TEAM_OFF ? null : ucrTeam(), done = false;
    (S.teams || []).forEach(function (t) { if (!isUcr(t.id)) out.push(t); else if (!done && u) { out.push(u); done = true; } });
    return out;
  }
  /* opens Chabad at UCR's own donate form in a new tab (a real link click: phones and pop-up blockers allow it) */
  function openUcr() {
    var a = el('a'); a.href = CFG.UCR_FORM_URL; a.target = '_blank'; a.rel = 'noopener';
    a.style.display = 'none'; document.body.appendChild(a);
    try { a.click(); } finally { document.body.removeChild(a); }
    if (window.gtag) try { window.gtag('event', 'cta_click', { cta: 'ucr_give' }); } catch (e) {}
  }
  function ucrLink(text, cls) {
    var a = el('a', 'am-btn am-gold' + (cls ? ' ' + cls : ''), text); a.href = CFG.UCR_FORM_URL; a.target = '_blank'; a.rel = 'noopener';
    return a;
  }
  function buildUcrPanel() {
    var p = section('am-ucr', 'Chabad at UCR', 'Jewish life on campus, together');
    p.s.hidden = true;
    add(p.w, el('p', 'am-lead', 'Chabad at UCR is part of our Chabad family, led by Rabbi Mendel and Chani Kleyman. Every student who walks in finds a home away from home, and every gift sets another place at the table.'));
    UI.ucrPh = el('div', 'am-tph'); UI.ucrPh.textContent = 'UCR';
    UI.ucrName = el('b', null, 'Chabad at UCR'); UI.ucrCap = el('small', null, '');
    UI.ucrNum = el('div', 'am-tnum'); UI.ucrFill = el('i'); UI.ucrBar = add(el('div', 'am-tbar'), UI.ucrFill);
    UI.ucrCard = add(el('div', 'am-ucrc'), add(el('div', 'am-thd'), UI.ucrPh, add(el('div'), UI.ucrName, UI.ucrCap)), UI.ucrNum, UI.ucrBar,
      ucrLink('Give to Chabad at UCR'));
    UI.ucrCard.hidden = true;
    add(p.w, UI.ucrCard,
      el('p', 'am-ucrnote', 'You\u2019ll complete your gift on our secure Chabad at UCR giving page. Thank you for being part of their home away from home.'),
      /* Dec 16, 2026 (Rabbi Fuss): quiet family line, UCR view only (this whole section is hidden outside #team=chabad-at-ucr) */
      el('p', 'am-ucrfam', 'Chabad at UCR is proudly part of the Chabad Jewish Center of Riverside family.'));
    UI.ucr = p.s;
    return p.s;
  }
  function paintUcr() {
    if (!UI.ucr) return;
    var uv = ucrView(), t = ucrTeam();
    UI.ucr.hidden = !uv;
    if (!uv || !S.loaded || !t) { UI.ucrCard.hidden = true; return; }
    UI.ucrCard.hidden = false;
    UI.ucrName.textContent = t.name || 'Chabad at UCR';
    UI.ucrCap.textContent = t.captain ? 'Captain: ' + t.captain : '';
    var r = Number(t.raised) || 0, g = Number(t.goal) || 0, d = Number(t.donors) || 0;
    UI.ucrNum.textContent = '';
    add(UI.ucrNum, add(el('span'), el('b', null, money(r)), document.createTextNode(g > 0 ? ' of ' + money(g) : ' raised')), el('span', null, d + (d === 1 ? ' donor' : ' donors')));
    UI.ucrFill.style.width = (g > 0 ? Math.min(100, r / g * 100) : 0).toFixed(1) + '%';
    UI.ucrBar.hidden = !(g > 0);
  }
  /* switches the page between the main view and the UCR view (also on a hash change) */
  function applyView() {
    if (!UI.root) return;
    var uv = ucrView();
    UI.root.classList.toggle('am-ucrv', uv);
    (UI.vHide || []).forEach(function (n) { if (n) n.hidden = uv; });
    if (UI.mat) UI.mat.hidden = uv && !CFG.UCR_MATCHED;
    if (UI.share) UI.share.hidden = uv;
    if (UI.dnote) UI.dnote.hidden = uv && !CFG.UCR_MATCHED;
    var noDbl = uv && !CFG.UCR_MATCHED;   /* UCR view while UCR gifts are not matched: no doubling claim anywhere on the page */
    if (UI.intro) UI.intro.textContent = noDbl ? UI.introFull.replace(/\s*For 60 hours, every gift is doubled\.$/, '') : UI.introFull;
    if (UI.dbl) UI.dbl.textContent = noDbl ? 'Give to Chabad at UCR' : 'Double my gift';
    if (UI.sub) UI.sub.hidden = noDbl;   /* UCR view, unmatched: no subline under the heading (nothing to say about doubling) */
    paintNums(); paintUcr();
  }
  function paintNums() {
    var goal = Number(S.goal) || CFG.GOAL, uv = ucrView();   /* one goal everywhere: the UCR view shows the same total as the main page plus the UCR gifts, against the same goal */
    UI.raisedS.textContent = 'Raised of ' + money(goal);
    UI.goalM.textContent = 'Goal ' + money(goal);
    if (!S.loaded) {   /* Dec 14, 2026: no $0 / 0% while the numbers load */
      /* Dec 14, 2026: no goal figure (not even the fallback) until the Campaign Office numbers arrive, so no old goal flashes */
      UI.raisedS.textContent = ''; add(UI.raisedS, skel('6.5em'));
      UI.goalM.textContent = ''; UI.goalM.appendChild(skel('5em'));
      UI.raised.textContent = ''; add(UI.raised, skel('5.2em'), UI.raisedS);
      UI.fill.style.width = '0'; UI.sFill.style.width = '0';
      UI.pct.textContent = ''; add(UI.pct, skel('2.2em'), el('small', null, 'of goal'));
      UI.donorsM.textContent = '';
      UI.sRaised.textContent = ''; add(UI.sRaised, skel('4.4em'), el('small', null, ''), skel('3.6em'));
      UI.bar.className = UI.bar.className.replace(/ am-loading/g, '') + ' am-loading';
      return;
    }
    UI.bar.className = UI.bar.className.replace(/ am-loading/g, '');
    var r = S.raised == null ? 0 : Math.max(0, Number(S.raised) || 0), p;
    var donorsN = Number(S.donors) || 0;
    if (uv) { r += (S.ucrHeld && S.ucrHeld.raised) || 0; donorsN += (S.ucrHeld && S.ucrHeld.donors) || 0; }   /* the UCR gifts are left out of the main total, so adding them back counts each once */
    p = goal > 0 ? r / goal * 100 : 0;
    UI.raised.textContent = money(r);
    UI.raised.appendChild(UI.raisedS);
    var w = Math.min(100, p).toFixed(1) + '%';
    UI.fill.style.width = w; UI.sFill.style.width = w;
    UI.bar.setAttribute('aria-valuemax', String(goal)); UI.bar.setAttribute('aria-valuenow', String(Math.round(r)));
    UI.pct.textContent = (p >= 10 ? Math.floor(p) : Math.round(p * 10) / 10) + '%';
    UI.pct.appendChild(el('small', null, 'of goal'));
    UI.donorsM.textContent = donorsN > 0 ? donorsN.toLocaleString('en-US') + (donorsN === 1 ? ' donor' : ' donors') : '';
    UI.sRaised.textContent = money(r);
    UI.sRaised.appendChild(el('small', null, 'of ' + money(goal)));
    UI.dTitle.textContent = donorsN > 0 ? donorsN.toLocaleString('en-US') + (donorsN === 1 ? ' Donor' : ' Donors') : 'Lighting the way together';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tick() {
    var ph = phase(), t = now();
    var target = ph === 'before' ? tsOf(S.start, CFG.START) : tsOf(S.end, CFG.END);
    var left = Math.max(0, Math.floor((target - t) / 1000));
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60);
    UI.cv.d.textContent = pad(d); UI.cv.h.textContent = pad(h); UI.cv.m.textContent = pad(m); UI.cv.s.textContent = pad(left % 60);
    UI.mcdT.textContent = (d ? d + 'd ' : '') + pad(h) + 'h ' + pad(m) + 'm ' + pad(left % 60) + 's';
    UI.sTime.textContent = ph === 'after' ? 'Thank you!' : (d ? d + 'd ' : '') + h + 'h ' + pad(m) + 'm ' + (ph === 'before' ? 'until we go live' : 'left');
    if (ph !== UI.ph) {
      UI.ph = ph;
      UI.pill.textContent = '';
      if (ph === 'live') add(UI.pill, el('i'), document.createTextNode('Live now'));
      else UI.pill.textContent = ph === 'before' ? 'Goes live Tue, Dec 15 \u00b7 10 AM' : 'Thank you!';
      UI.mcdL.textContent = ph === 'before' ? 'Starts in' : 'Left in the campaign';
      UI.mcd.style.display = ph === 'after' ? 'none' : '';
      UI.cdl.textContent = ph === 'before' ? 'The campaign starts in' : 'Left in the campaign';
      UI.cd.style.display = ph === 'after' ? 'none' : '';
    }
  }

  function card(name, sub, gold) {
    return add(el('div', 'am-mcard'), el('div', 'am-av' + (gold ? ' g' : ''), initials(name)), add(el('div'), el('b', null, name), el('span', null, sub)));
  }
  /* timeline: the light moves one milestone at a time, left to right; it waits while someone is
     scrolling or swiping it, then carries on from where they are; at the end it holds, then starts over */
  /* "Why it matters" stories: one at a time, every CFG.STORY_S seconds, only while the slider is on screen;
     arrows and dots for visitors; waits a while after someone uses them */
  function startStories() {
    var n = UI.ss.length, i = 0, wait = 0, visible = false;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(k) {
      i = (k + n) % n;
      UI.ss.forEach(function (sl, j) { sl.classList.toggle('on', j === i); });
      UI.sdots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
    }
    function user(k) { wait = Date.now() + 15000; show(k); }
    UI.sPrev.addEventListener('click', function () { user(i - 1); });
    UI.sNext.addEventListener('click', function () { user(i + 1); });
    UI.sdots.forEach(function (d, j) { d.addEventListener('click', function () { user(j); }); });
    UI.slider.addEventListener('mouseenter', function () { wait = Date.now() + 15000; });
    var sx = null;
    UI.slider.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    UI.slider.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) user(dx < 0 ? i + 1 : i - 1); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { visible = e.isIntersecting; }); }, { threshold: 0.4 }).observe(UI.slider);
    } else visible = true;
    if (!still) setInterval(function () { if (visible && !document.hidden && Date.now() > wait) show(i + 1); }, CFG.STORY_S * 1000);
  }
  function startTimeline() {
    var cards = UI.tlc, n = cards.length, i = -1, paused = 0, timer = null, seen = false;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function center(c) { return c.offsetLeft + c.offsetWidth / 2; }
    function show(k, smooth) {
      i = Math.max(0, Math.min(n - 1, k));
      cards.forEach(function (c, j) { c.classList.toggle('on', j === i); c.classList.toggle('lit', j < i); });
      UI.tlf.style.width = center(cards[i]) + 'px';
      var left = center(cards[i]) - UI.tlv.clientWidth / 2;
      /* ChabadOne pages load Prototype.js, which replaces element.scrollTo, so move scrollLeft ourselves */
      glide(left, smooth === false || still ? 0 : 800);
    }
    var anim = 0;
    function glide(to, ms) {
      var from = UI.tlv.scrollLeft, t0 = null, id = ++anim;
      if (!ms) { UI.tlv.scrollLeft = to; return; }
      function step(t) {
        if (id !== anim) return;
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        UI.tlv.scrollLeft = from + (to - from) * e;
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function nearest() {
      var mid = UI.tlv.scrollLeft + UI.tlv.clientWidth / 2, best = 0;
      cards.forEach(function (c, j) { if (Math.abs(center(c) - mid) < Math.abs(center(cards[best]) - mid)) best = j; });
      return best;
    }
    function tick() {
      if (!visible || Date.now() < paused || document.hidden) return;
      if (i >= n - 1) { paused = Date.now() + 4000; i = -1; return; }
      show(i + 1);
    }
    function hold() { paused = Date.now() + 9000; anim++; }
    ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) { UI.tlv.addEventListener(ev, hold, { passive: true }); });
    UI.tlv.addEventListener('scroll', function () { if (Date.now() < paused) { var k = nearest(); if (k !== i) { i = k; cards.forEach(function (c, j) { c.classList.toggle('on', j === i); c.classList.toggle('lit', j < i); }); UI.tlf.style.width = center(cards[i]) + 'px'; } } }, { passive: true });
    UI.tlPrev.addEventListener('click', function () { hold(); show(i - 1); });
    UI.tlNext.addEventListener('click', function () { hold(); show(i + 1); });
    /* drag with the mouse on desktop */
    var drag = null;
    UI.tlv.addEventListener('mousedown', function (e) { drag = { x: e.clientX, l: UI.tlv.scrollLeft }; UI.tlv.style.cursor = 'grabbing'; });
    window.addEventListener('mousemove', function (e) { if (drag) { UI.tlv.scrollLeft = drag.l - (e.clientX - drag.x); hold(); } });
    window.addEventListener('mouseup', function () { drag = null; UI.tlv.style.cursor = ''; });
    function go() { if (seen) return; seen = true; show(0, false); if (!still) timer = setInterval(tick, CFG.TL_STEP_S * 1000); }
    /* moves only while it is on screen: starts when the visitor scrolls down to it, waits while it is scrolled away */
    var visible = false;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { visible = e.isIntersecting; if (visible) go(); }); }, { threshold: 0.6 }).observe(UI.tlv);
    } else { visible = true; go(); }
  }
  /* last name for A to Z: the last word, skipping titles and suffixes */
  function matcherLast(n) {
    var so = CFG.MATCHER_SORT || {}, sk = matcherKey(matcherShown(n)), hit = null;
    Object.keys(so).forEach(function (key) { if (matcherKey(key) === sk) hit = so[key]; });
    if (hit) return String(hit).toLowerCase();
    var w = String(n || '').replace(/[.,]/g, ' ').split(/\s+/).filter(function (x) { return x && !/^(jr|sr|ii|iii|md|phd|family|foundation)$/i.test(x); });
    return (w.length ? w[w.length - 1] : '').toLowerCase();
  }
  /* Dec 15, 2026: the Campaign Office feed still sends 'Aryeh Leib & Edis Fuss' and 'Dr. Charles Hyman'; the page always shows 'Aryeh & Edis Fuss' and 'Charles Hyman',
     whatever capitals or spacing the feed uses. Display only; the Campaign Office data is not changed. */
  function matcherShown(n) {
    var k = matcherKey(n), map = CFG.MATCHER_DISPLAY || {}, out = null;
    Object.keys(map).forEach(function (key) { if (matcherKey(key) === k) out = map[key]; });
    if (out) return out;
    return String(n || '').trim().replace(/^dr\.?\s+/i, '').replace(/\bAryeh\s+Leib\b/i, 'Aryeh');
  }
  function matcherKey(n) { return String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function paintMatcherNames() {
    var seen = {}, list = [];
    function addName(n) { n = String(n || '').trim(); if (!n || seen[matcherKey(n)] || seen[matcherKey(matcherShown(n))]) return; seen[matcherKey(n)] = 1; seen[matcherKey(matcherShown(n))] = 1; list.push(n); }
    (S.matchers || []).forEach(function (lv) { (lv.names || []).forEach(addName); });
    if (S.loaded) (CFG.MATCHER_EXTRA || []).forEach(addName);   /* only once the Campaign Office numbers are in, so a lone extra name never shows while the page loads */
    list.sort(function (a, b) { return matcherLast(a).localeCompare(matcherLast(b)) || a.localeCompare(b); });
    UI.mgrid.className = 'am-mgrid';
    if (!list.length) { if (!S.loaded) UI.mgrid.appendChild(el('p', 'am-mload', 'Loading our matchers\u2026')); return; }
    if (CFG.MATCHER_TIERED) { paintMatcherTiers(list); return; }
    var ul = el('ul', 'am-mnames');
    list.forEach(function (n) {
      var li = el('li'), note = (CFG.MATCHER_NOTES || {})[n];
      li.appendChild(el('span', 'am-mnm', String(matcherShown(n)).replace(/[\s\u00a0\u2000-\u200b]+/g, ' ').trim())); /* Dec 15, 2026: collapse double spaces / nbsp in matcher names */
      note = note || (CFG.MATCHER_NOTES || {})[matcherShown(n)];
      if (note) {
        /* Dec 15, 2026, 11:18 AM (Quality Reviewer): normal single space; the italic f is kept off Abby by a little padding after a span around "of" (Dec 15, 11:55 PM: only before a capital that leans over it, A V W Y T, so 'of Robert' keeps a plain single space) */
        var mem = el('span', 'am-mmem'), nt = String(note).replace(/[\s\u00a0\u2000-\u200b]+/g, ' ').trim(), om = /^(.*?\bof)( .*)$/.exec(nt);
        if (om && /^ [AVWYT]/.test(om[2])) { mem.appendChild(el('span', 'am-mof', om[1])); mem.appendChild(document.createTextNode(om[2])); } else mem.textContent = nt;
        li.appendChild(mem);
      }
      else li.appendChild(el('span', 'am-mmem am-mmem-sp', '\u00a0'));
      ul.appendChild(li);
    });
    UI.mgrid.appendChild(ul);
  }
  /* one matcher as a list item: the name, and its memorial line if it has one (same markup as the single list) */
  function matcherItem(n) {
    var li = el('li'), note = (CFG.MATCHER_NOTES || {})[n] || (CFG.MATCHER_NOTES || {})[matcherShown(n)];
    /* display only: a straight apostrophe shows curly (De’Anne); the keys in MATCHER_TIER_OF and the feed keep the straight one */
    li.appendChild(el('span', 'am-mnm', String(matcherShown(n)).replace(/[\s\u00a0\u2000-\u200b]+/g, ' ').trim().replace(/'/g, '\u2019')));
    if (note) {
      var mem = el('span', 'am-mmem'), nt = String(note).replace(/[\s\u00a0\u2000-\u200b]+/g, ' ').trim(), om = /^(.*?\bof)( .*)$/.exec(nt);
      if (om && /^ [AVWYT]/.test(om[2])) { mem.appendChild(el('span', 'am-mof', om[1])); mem.appendChild(document.createTextNode(om[2])); } else mem.textContent = nt;
      li.appendChild(mem);
    }
    return li;
  }
  /* Dec 16, 2026 (Rabbi Fuss): recognition levels, highest first, A to Z inside each level; empty levels are skipped.
     Names step up in size level by level; the Partners keep exactly today's name style, so nobody looks smaller than before.
     On desktop, levels with one name share a row (higher levels on the left) so five levels fit in the old list's height. */
  function paintMatcherTiers(list) {
    var of = {}, names = CFG.MATCHER_TIER_NAMES || [], last = names.length ? names[names.length - 1][0] : 't6';
    Object.keys(CFG.MATCHER_TIER_OF || {}).forEach(function (k) { of[matcherKey(k)] = CFG.MATCHER_TIER_OF[k]; });
    var box = el('div', 'am-mtiers' + (CFG.MATCHER_TIER_STACK ? ' am-mstack' : '')), blocks = [];
    names.forEach(function (t) {
      var inTier = list.filter(function (n) { return (of[matcherKey(matcherShown(n))] || of[matcherKey(n)] || last) === t[0]; });
      if (!inTier.length) return;
      var ul = el('ul', 'am-mtn');
      inTier.forEach(function (n) { ul.appendChild(matcherItem(n)); });
      blocks.push({ solo: inTier.length === 1, b: add(el('div', 'am-mtier am-mtier-' + t[0] + (blocks.length ? '' : ' am-mtier-top') + (inTier.length === 1 ? ' am-mtier-solo' : '')), add(el('div', 'am-mtl'), el('span', null, (t[0] === 't6' && CFG.MATCHER_T6_LABEL) || t[1])), ul) });
    });
    /* levels with one name share a desktop row, up to three to a row, split evenly (four make two rows of two) */
    for (var i = 0; i < blocks.length; ) {
      if (!blocks[i].solo) { box.appendChild(blocks[i].b); i++; continue; }
      var run = []; while (i < blocks.length && blocks[i].solo) run.push(blocks[i++].b);
      if (run.length === 1) { box.appendChild(run[0]); continue; }
      var rows = Math.ceil(run.length / 3), per = Math.ceil(run.length / rows);
      for (var r = 0; r < run.length; r += per) { var row = el('div', 'am-mpair'); run.slice(r, r + per).forEach(function (b) { row.appendChild(b); }); box.appendChild(row); }
    }
    UI.mgrid.appendChild(box);
  }
  function paintMatchers() {
    UI.mgrid.textContent = '';
    if (!CFG.MATCHER_TIERS) { paintMatcherNames(); return; }
    if (!S.loaded) { UI.mgrid.appendChild(el('p', 'am-mload', 'Loading our matchers\u2026')); return; }
    var named = [];
    (S.matchers || []).forEach(function (lv) {
      var info = CFG.LEVELS.filter(function (l) { return l[0].toLowerCase() === String(lv.level || '').toLowerCase(); })[0];
      (lv.names || []).forEach(function (n) { named.push({ n: n, lv: info || [lv.level, lv.min || 0, false] }); });
    });
    UI.mgrid.classList.toggle('grp', named.length > 0);
    if (named.length) {
      /* one centered group per level, biggest first; $18,000 and up as cards (larger for the top two levels), the rest as name chips */
      var lvls = [];
      named.forEach(function (m) { var g = lvls.filter(function (x) { return x.lv[0] === m.lv[0]; })[0]; if (!g) lvls.push(g = { lv: m.lv, names: [] }); g.names.push(m.n); });
      lvls.sort(function (a, b) { return b.lv[1] - a.lv[1]; });
      lvls.forEach(function (g) {
        var h = add(el('div', 'am-lvh'), el('i'), document.createTextNode(g.lv[0] + ' '), el('em', null, money(g.lv[1]) + ' match'), el('i'));
        var box;
        if (g.lv[1] >= 18000) { box = el('div', 'am-lvc' + (g.lv[1] >= 25000 ? ' big' : '')); g.names.forEach(function (n, i) { box.appendChild(card(n, g.lv[0], i % 2)); }); }
        else { box = el('div', 'am-chips'); g.names.forEach(function (n) { box.appendChild(el('span', 'am-chip', n)); }); }
        UI.mgrid.appendChild(add(el('div', 'am-lvl'), h, box));
      });
      return;
    }
    /* no names yet (Rabbi Fuss: set up by level, empty for now) */
    CFG.LEVELS.slice().reverse().forEach(function (l, i) {
      var c = add(el('div', 'am-mcard'), el('div', 'am-av' + (i % 2 ? ' g' : ''), l[0].charAt(0)),
        add(el('div'), el('b', null, l[0] + ' \u00b7 ' + money(l[1])), el('span', null, 'Names coming soon')));
      UI.mgrid.appendChild(c);
    });
  }
  /* ---------- teams ---------- */
  /* Dec 14, 2026, 8:58 PM: short team link; jewishriverside.com/matching redirects to the campaign page and keeps #team=<id> */
  /* a UCR team's link is the short one, jewishriverside.com/matching#team=ucr (Dec 16, 2026, Rabbi Fuss: easy for Mendel to share); #team=ucr, #team=chabad-at-ucr and #team=chabad-on-campus-at-ucr all open the same UCR view */
  function teamUrl(id) { return 'https://www.jewishriverside.com/matching#team=' + (isUcr(id) ? 'ucr' : id); }
  function hashTeamEarly() { return /(?:^|[#&])team=/i.test(location.hash || ''); }
  function hashTeam() { var m = /(?:^|[#&])team=([a-z0-9-]{1,40})/i.exec(location.hash || ''); return m ? m[1].toLowerCase() : ''; }
  /* the teams our own gift form offers: never the UCR team (its gifts go to Chabad at UCR's form, not ours) */
  function formTeams() { return (S.teams || []).filter(function (t) { return !isUcr(t.id) && !CFG.TEAM_NOT_COUNTED_NAME.test(String(t.name || '')); }); }
  function giveTeam(id) {
    if (isUcr(id)) { openUcr(); return; }   /* Chabad at UCR gives on its own form, never on ours */
    openGive();
    if (window.CFDonate && window.CFDonate.teams) try { window.CFDonate.teams(formTeams(), id); } catch (e) { log('team preset: ' + e); }
  }
  /* Dec 14, 2026, 8:40 PM (Rabbi Fuss): the suggested team share message */
  function teamShareText(t) {
    if (isUcr(t.id)) return 'Please join me in supporting Chabad at UCR, part of Chabad Jewish Center of Riverside. ' + (CFG.UCR_MATCHED ? 'Every gift is doubled through Thursday at 10 PM. ' : '') + 'Your gift supports Jewish students at UCR. ' + teamUrl(t.id);
    return 'I started a team for Chabad Jewish Center of Riverside’s Annual Matching Campaign, because it means so much to me. Every gift is doubled through Thursday at 10 PM. Will you join me? ' + teamUrl(t.id);
  }
  function copyText(text, done, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this message:', text); if (fail) fail(); });
    else window.prompt('Copy this message:', text);
  }
  function shareTeam(t, msgEl) {
    var url = teamUrl(t.id), text = teamShareText(t);
    function done() { msgEl.textContent = 'Link copied. Paste it in a text or email.'; setTimeout(function () { msgEl.textContent = ''; }, 3500); }
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) { navigator.share({ title: t.name, text: text }).catch(function () {}); return; }
    copyText(text, done);
  }
  /* a Google Drive share link (".../file/d/<id>/view" or "open?id=<id>") shows as an image through lh3 */
  function photoUrl(u) { u = String(u || ''); var m = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(u); return m ? 'https://lh3.googleusercontent.com/d/' + m[1] + '=s300' : u; }
  function paintTeams() {
    if (!UI.tgrid) return;
    UI.tgrid.textContent = '';
    if (!S.loaded) { UI.tempty.textContent = 'Loading teams\u2026'; UI.tempty.hidden = false; UI.tmore.hidden = true; return; }
    var list = shownTeams(), pick = S.teamPick, ut = ucrTeam();
    if (pick && isUcr(pick) && ut) pick = ut.id;   /* any UCR team link highlights the one UCR card */
    UI.tempty.hidden = list.length > 0;
    UI.tempty.textContent = 'No teams yet. Be the first to start one!';
    var max = UI.tAll ? list.length : 3;
    if (pick) list.forEach(function (t, i) { if (t.id === pick && i >= max) max = i + 1; });
    list.slice(0, max).forEach(function (t, i) {
      var ph = el('div', 'am-tph' + (i % 2 ? ' g' : ''));
      if (t.photo) { ph.style.backgroundImage = 'url("' + photoUrl(t.photo).replace(/["\\]/g, '') + '")'; ph.setAttribute('role', 'img'); ph.setAttribute('aria-label', t.name); }
      else ph.textContent = initials(t.name);
      var hd = add(el('div', 'am-thd'), ph, add(el('div'), el('b', null, t.name), t.captain ? el('small', null, 'Captain: ' + t.captain) : null), el('span', 'am-trank', '#' + (i + 1)));
      var p = t.goal > 0 ? Math.min(100, t.raised / t.goal * 100) : 0;
      var num = add(el('div', 'am-tnum'), add(el('span'), el('b', null, money(t.raised)), document.createTextNode(t.goal > 0 ? ' of ' + money(t.goal) : ' raised')),
        el('span', null, t.donors + (t.donors === 1 ? ' donor' : ' donors')));
      var bar = null;
      if (t.goal > 0) { bar = el('div', 'am-tbar'); var fi = el('i'); fi.style.width = p.toFixed(1) + '%'; bar.appendChild(fi); }
      var give = el('button', 'am-btn am-gold', 'Give with this team'); give.type = 'button';
      give.addEventListener('click', function () { giveTeam(t.id); });
      var dB = el('button', 'am-tlink', 'Donors'); dB.type = 'button'; dB.setAttribute('aria-expanded', 'false');
      var shB = el('button', 'am-tlink', 'Share'); shB.type = 'button';
      var msg = el('span', 'am-tcopied', '');
      var dl = el('div', 'am-tdon'); dl.hidden = true;
      dB.addEventListener('click', function () {
        var open = dl.hidden; dl.hidden = !open; dB.setAttribute('aria-expanded', String(open));
        if (!open) return;
        dl.textContent = '';
        var ds = (S.wall || []).filter(function (d) { return t.ucr ? isUcr(d.tm) : d.tm === t.id; });
        if (!ds.length) dl.appendChild(el('p', null, 'No gifts yet. Be the first!'));
        ds.forEach(function (d) { dl.appendChild(add(el('div'), el('span', null, niceName(d.n) || 'A friend'), el('b', null, money(d.a)))); });
      });
      shB.addEventListener('click', function () { shareTeam(t, msg); });
      var card = add(el('div', 'am-team' + (t.id === pick ? ' hl' : '')), hd, num, bar, add(el('div', 'am-tact'), give, dB, shB), msg, dl);
      card.id = 'amc26-team-' + t.id;
      UI.tgrid.appendChild(card);
    });
    UI.tmore.hidden = list.length <= max;
    if (pick && !UI.tScrolled && !ucrView() && list.some(function (t) { return t.id === pick; })) {
      UI.tScrolled = true;
      var c = document.getElementById('amc26-team-' + pick);
      if (c) setTimeout(function () { try { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {} }, 300);
      if (window.CFDonate && window.CFDonate.teams) try { window.CFDonate.teams(formTeams(), pick); } catch (e) {}
    }
  }
  function buildTeamForm() {
    var tm = el('div'); tm.id = 'amc26-tm';
    tm.setAttribute('role', 'dialog'); tm.setAttribute('aria-modal', 'true'); tm.setAttribute('aria-labelledby', 'amc26-tmt');
    var logo = el('img'); logo.src = asset('chabad-jcc-logo-white-gold.png'); logo.alt = CFG.ORG;
    var t = el('h3', null, 'Start a team'); t.id = 'amc26-tmt';
    var x = el('button', 'am-x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    var body = el('div', 'am-tmb');
    add(tm, add(el('div', 'am-modal'), add(el('div', 'am-mh'), add(el('div', 'am-mbrand'), logo, add(el('div'), el('small', null, 'Annual Matching Campaign'), t)), x), body));
    document.body.appendChild(tm);
    UI.tm = tm; UI.tmb = body;
    function close() { tm.className = ''; document.body.classList.remove('amc26-lock'); }
    x.addEventListener('click', close);
    tm.addEventListener('click', function (e) { if (e.target === tm) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tm.className === 'on') close(); });
    UI.tmClose = close;
  }
  function fld(label, type, max, ph) {
    var i = document.createElement('input'); i.type = type; if (max) i.maxLength = max; if (ph) i.placeholder = ph;
    return { w: add(el('label'), el('span', null, label), i), i: i };
  }
  function openTeamForm() {
    var b = UI.tmb; b.textContent = '';
    var tt0 = document.getElementById('amc26-tmt'); if (tt0) tt0.textContent = 'Start a team';
    var nm = fld('Team name', 'text', 60, 'e.g. The Cohen Family Team'), cp = fld('Your name (team captain)', 'text', 60), em = fld('Your email', 'email', 120),
      gl = fld('Team goal (optional)', 'text', 9, 'e.g. 5,000');
    em.i.autocomplete = 'email'; cp.i.autocomplete = 'name'; gl.i.inputMode = 'numeric';
    var hp = document.createElement('input'); hp.type = 'text'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
    var hpw = add(el('div', 'am-hp'), hp);
    var err = el('div', 'am-terr', ''); err.setAttribute('role', 'alert');
    var go = el('button', 'am-btn', 'Create my team'); go.type = 'button';
    add(b, el('p', null, 'Rally family and friends behind a shared goal. You’ll get a link to share; every gift made with it counts toward your team and is doubled.'),
      nm.w, cp.w, em.w, gl.w, hpw, err, go);
    go.addEventListener('click', function () {
      var name = nm.i.value.trim(), cap = cp.i.value.trim(), mail = em.i.value.trim(), goal = Number(String(gl.i.value).replace(/[$,\s]/g, '')) || 0;
      if (name.length < 2) { err.textContent = 'Please enter a team name.'; nm.i.focus(); return; }
      if (cap.length < 2) { err.textContent = 'Please enter your name.'; cp.i.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { err.textContent = 'Please enter a valid email.'; em.i.focus(); return; }
      if (goal < 0 || goal > 1000000) { err.textContent = 'Please enter a goal up to $1,000,000.'; gl.i.focus(); return; }
      err.textContent = ''; go.disabled = true; go.textContent = 'Creating\u2026';
      var req = PV && PV.teamCreate ? Promise.resolve(PV.teamCreate) : fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
        body: JSON.stringify({ action: 'teamCreate', name: name, captain: cap, email: mail, goal: goal, website: hp.value }) }).then(function (r) { return r.json(); });
      req.then(function (r) {
        go.disabled = false; go.textContent = 'Create my team';
        if (!r || !r.ok) { err.textContent = (r && r.error) || 'That didn\u2019t work. Please try again.'; return; }
        var team = { id: r.team.id, name: r.team.name, captain: cap, goal: goal, raised: 0, donors: 0 };
        if (!(S.teams || []).some(function (x) { return x.id === team.id; })) { S.teams = (S.teams || []).concat([team]); }
        S.teamPick = team.id; UI.tAll = true; paintTeams();
        b.textContent = '';
        var ta = document.createElement('textarea'); ta.className = 'am-tshare'; ta.rows = 7; ta.value = teamShareText(team);
        ta.setAttribute('aria-label', 'Your share message');
        setTimeout(function () { try { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + ta.offsetHeight - ta.clientHeight) + 'px'; } catch (e) {} }, 30);
        var enc = encodeURIComponent;
        function shareBtn(label, href) { var a = el('a', 'am-tshareb', label); a.href = href(); a.target = '_blank'; a.rel = 'noopener';
          a.addEventListener('click', function () { a.href = href(); });
          a.addEventListener('pointerdown', function () { a.href = href(); }); return a; }
        var wa = shareBtn('WhatsApp', function () { return 'https://wa.me/?text=' + enc(ta.value); });
        var sms = shareBtn('Text', function () { return 'sms:?&body=' + enc(ta.value); }); sms.removeAttribute('target');
        var eml = shareBtn('Email', function () { return 'mailto:?subject=' + enc(team.name + ': Annual Matching Campaign') + '&body=' + enc(ta.value); }); eml.removeAttribute('target');
        var cp2 = el('button', 'am-tshareb', 'Copy'); cp2.type = 'button';
        var give2 = el('button', 'am-btn', 'Make the first gift'); give2.type = 'button';
        var note = el('div', 'am-terr', '');
        cp2.addEventListener('click', function () { copyText(ta.value, function () { note.textContent = 'Message copied. Paste it anywhere.'; setTimeout(function () { note.textContent = ''; }, 3500); }); });
        give2.addEventListener('click', function () { UI.tmClose(); giveTeam(team.id); });
        add(b, add(el('div', 'am-tok'), el('div', 'am-ok-ico', '\u2713'), el('h4', null, team.name + ' is live!'),
          el('p', null, 'Share this message with family and friends. Every gift made with your link counts toward your team.'), ta,
          add(el('div', 'am-tshare-row'), wa, sms, eml, cp2), note,
          add(el('div', 'am-trow'), give2),
          el('p', 'am-tmail', 'We emailed you your team link and a private link to edit your team. We’ll also email you each time someone gives with your team.')));
        load();
      }, function () { go.disabled = false; go.textContent = 'Create my team'; err.textContent = 'We couldn\u2019t reach the campaign. Please check your connection and try again.'; });
    });
    UI.tm.className = 'on'; document.body.classList.add('amc26-lock');
    setTimeout(function () { try { nm.i.focus(); } catch (e) {} }, 40);
  }

  /* Dec 15, 2026: the captain's private edit link (...#team-edit=<id>.<key>, from their email) opens "Edit your team" */
  function hashEdit() { var m = /(?:^|[#&])team-edit=([a-z0-9-]{1,40})\.([a-f0-9]{16,40})/i.exec(location.hash || ''); return m ? { id: m[1].toLowerCase(), key: m[2] } : null; }
  function teamApi(body) {
    if (PV && PV.teamApi) return Promise.resolve(PV.teamApi(body));
    return fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function openTeamEdit(h) {
    if (!UI.tm) return;
    var b = UI.tmb; b.textContent = '';
    var tt = document.getElementById('amc26-tmt'); if (tt) tt.textContent = 'Edit your team';
    b.appendChild(el('p', null, 'Loading your team…'));
    UI.tm.className = 'on'; document.body.classList.add('amc26-lock');
    teamApi({ action: 'teamGet', id: h.id, key: h.key }).then(function (r) {
      b.textContent = '';
      if (!r || !r.ok) { add(b, el('div', 'am-terr', (r && r.error) || 'This edit link isn’t working. Please call us at (951) 222-2005.')); return; }
      var t = r.team;
      var nm = fld('Team name', 'text', 60), cp = fld('Captain', 'text', 60), gl = fld('Team goal (optional)', 'text', 9, 'e.g. 5,000'),
        ph = fld('Team photo link (optional)', 'url', 400, 'https://...');
      nm.i.value = t.name || ''; cp.i.value = t.captain || ''; gl.i.value = t.goal ? String(t.goal) : ''; ph.i.value = t.photo || ''; gl.i.inputMode = 'numeric';
      var err = el('div', 'am-terr', ''); err.setAttribute('role', 'alert');
      var go = el('button', 'am-btn', 'Save changes'); go.type = 'button';
      add(b, el('p', null, 'Change your team’s name, captain, goal or photo. Your team link stays the same.'), nm.w, cp.w, gl.w, ph.w,
        el('p', 'am-tmail', 'For the photo, paste a link to an image, or a Google Drive photo shared “Anyone with the link”.'), err, go);
      go.addEventListener('click', function () {
        var goal = Number(String(gl.i.value).replace(/[$,\s]/g, '')) || 0, photo = ph.i.value.trim();
        if (nm.i.value.trim().length < 2) { err.textContent = 'Please enter a team name.'; nm.i.focus(); return; }
        if (cp.i.value.trim().length < 2) { err.textContent = 'Please enter the captain’s name.'; cp.i.focus(); return; }
        if (goal < 0 || goal > 1000000) { err.textContent = 'Please enter a goal up to $1,000,000.'; gl.i.focus(); return; }
        if (photo && !/^https:\/\//i.test(photo)) { err.textContent = 'The photo link must start with https://'; ph.i.focus(); return; }
        err.textContent = ''; go.disabled = true; go.textContent = 'Saving…';
        teamApi({ action: 'teamEdit', id: h.id, key: h.key, name: nm.i.value.trim(), captain: cp.i.value.trim(), goal: goal, photo: photo }).then(function (r2) {
          go.disabled = false; go.textContent = 'Save changes';
          if (!r2 || !r2.ok) { err.textContent = (r2 && r2.error) || 'That didn’t save. Please try again.'; return; }
          b.textContent = '';
          var view = el('button', 'am-btn', 'See my team'); view.type = 'button';
          view.addEventListener('click', function () { UI.tmClose(); location.hash = 'team=' + h.id; });
          add(b, add(el('div', 'am-tok'), el('div', 'am-ok-ico', '✓'), el('h4', null, 'Saved!'),
            el('p', null, r2.team.name + ' is updated. The page shows the change within a minute.'), add(el('div', 'am-trow'), view)));
          load();
        }, function () { go.disabled = false; go.textContent = 'Save changes'; err.textContent = 'We couldn’t reach the campaign. Please try again.'; });
      });
    }, function () { b.textContent = ''; add(b, el('div', 'am-terr', 'We couldn’t reach the campaign. Please check your connection and reload the page.')); });
  }

  /* Recent gifts ticker: on by itself once the donor count (test gifts already removed) reaches 15.
     Names exactly as the donor list shows them (d.n, or 'A friend'); anonymous gifts come as 'Anonymous'. Newest first, up to 30. */
  var TICKER_MIN = 10, TICKER_MAX = 30; /* Dec 15, 2026, 10:46 AM (Rabbi Fuss): show from 10 donors (was 15) */
  /* Dec 15, 2026, 11:00 AM (Rabbi Fuss): donor notes on the donor wall, only notes he approved. This is an allowlist:
     a note shows only if the gift matches one entry here (donor name and gift time, plus the note text itself when the
     campaign feed sends it). Any new note stays private until it is added here. Anonymous gifts never show a note.
     The campaign feed does not send notes today, so the approved text is kept here, word for word as the donor wrote it. */
  var WALL_NOTES = [
    { names: ['david tsikman', 'dovid and sarah tsikman', 'dovid & sarah tsikman'], t: 1797360499000, a: 720,
      note: 'Our family is inspired and so proud of the work of Chabad in Riverside and UCR!' }
  ];
  function normName(n) { return String(n || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  /* Dec 16, 2026 (Rabbi Fuss): names on the wall in Title Case. Only a word that is ALL CAPS or all lower case is changed ("OFER MASACHI", "Eli palace",
     "Hemley-mccay"); a word already in mixed case ("McCay", "DeLeon") and small joining words ("and", "of", "family") are left as the donor wrote them.
     Mc and Mac names keep their second capital, and each part of a hyphenated name is capitalised. Display only: the data and the control-sheet matching are untouched. */
  var KEEP_LOWER = { and: 1, of: 1, the: 1, family: 1, families: 1, de: 1, la: 1, del: 1, di: 1, van: 1, von: 1, der: 1, den: 1 };
  var MAC_NAMES = /^mac(donald|arthur|gregor|millan|dougall|intosh|lean|leod|neil|kay|kenzie|pherson|farlane|laren|aulay|allister|bride|beth)$/;
  function niceWord(w, first) {
    return w.split('-').map(function (seg) {
      var letters = seg.replace(/[^A-Za-z\u00C0-\u024F]/g, '');
      if (!letters) return seg;
      var low = seg.toLowerCase(), up = seg.toUpperCase();
      if (seg !== low && seg !== up) return seg;                       /* mixed case: the donor's own spelling */
      if (seg === up && letters.length <= 2) return seg;               /* initials: S. JB */
      if (seg === low && !first && KEEP_LOWER[low]) return seg;
      var o = low.replace(/(^|['\u2019.])([a-z\u00E0-\u024F])/g, function (m, a, b) { return a + b.toUpperCase(); });
      if (/^mc[a-z]/.test(low)) o = 'Mc' + low.charAt(2).toUpperCase() + low.slice(3);
      else if (MAC_NAMES.test(low)) o = 'Mac' + low.charAt(3).toUpperCase() + low.slice(4);
      return o;
    }).join('-');
  }
  function niceName(n) {
    var i = 0;
    return String(n == null ? '' : n).replace(/\S+/g, function (w) { return niceWord(w, i++ === 0); });
  }
  /* the dedication under a name: the feed already begins it with "In honor of" / "In memory of"; when the donor typed those words again, show them once */
  function cleanDed(t) {
    t = String(t == null ? '' : t).trim();
    var m = /^(in (?:honou?r|memory|loving memory) of)\b[\s:,\-]*([\s\S]*)$/i.exec(t);
    if (!m) return t;
    var rest = m[2], re = new RegExp('^in (?:' + (/memory/i.test(m[1]) ? 'loving memory|memory' : 'honou?r') + ') of\\b[\\s:,\\-]*([\\s\\S]*)$', 'i'), x;
    while ((x = re.exec(rest))) rest = x[1];
    return rest ? m[1] + ' ' + rest : t;
  }
  function wallNote(d) {
    if (!d || /^anonymous$/i.test(String(d.n || '').trim())) return '';
    for (var i = 0; i < WALL_NOTES.length; i++) {
      var w = WALL_NOTES[i];
      if (w.names.indexOf(normName(d.n)) < 0) continue;
      if (w.t && Number(d.t) !== w.t) continue;
      if (w.a && Number(d.a) !== w.a) continue;
      var feed = d.note != null ? d.note : d.msg;
      if (feed != null && String(feed).replace(/\s+/g, ' ').trim() !== w.note) continue;
      return w.note;
    }
    return '';
  }
  function noteKey(d) { return (d.n || '') + '|' + d.a + '|' + d.t; }
  function paintTicker() {
    var sec = UI.tick; if (!sec) return;
    var list = (S.wall || []).slice().sort(function (a, b) { return (b.t || 0) - (a.t || 0); }).slice(0, TICKER_MAX);
    if (!S.loaded || (Number(S.donors) || 0) < TICKER_MIN || !list.length) { sec.className = 'am-tick'; UI.tickKey = ''; return; }
    var key = list.map(function (d) { return (d.n || '') + '|' + d.a + '|' + d.t; }).join(';');
    sec.className = 'am-tick on';
    if (key === UI.tickKey) return;   /* nothing new: keep the scroll going */
    UI.tickKey = key;
    var track = UI.tickT; track.textContent = '';
    function item(d, dup) {
      var n = el('span', 'am-ticki');
      if (dup) n.setAttribute('aria-hidden', 'true');
      var sep = el('span', 's', '\u00b7'); sep.setAttribute('aria-hidden', 'true');
      return add(n, el('b', null, niceName(d.n) || 'A friend'), d.noAmt ? null : el('span', 'a', money(d.a)), sep);
    }
    list.forEach(function (d) { track.appendChild(item(d, false)); });
    list.forEach(function (d) { track.appendChild(item(d, true)); });
    var half = track.scrollWidth / 2;
    track.style.setProperty('--dur', Math.max(30, Math.round(half / 45)) + 's');
  }
  function paintWall() {
    if (!S.loaded) { UI.dgrid.textContent = ''; UI.dEmpty.hidden = false; UI.dEmpty.textContent = 'Loading donors\u2026'; UI.more.hidden = true; return; }
    var q = String(UI.search.value || '').trim().toLowerCase();
    var list = (S.wall || []).filter(function (d) { return !q || (String(d.n || '') + ' ' + String(d.d || '')).toLowerCase().indexOf(q) > -1; });
    if (UI.sort.value === 'big') list = list.slice().sort(function (a, b) { return (b.noAmt ? 0 : b.a || 0) - (a.noAmt ? 0 : a.a || 0); });
    UI.dgrid.textContent = '';
    list.slice(0, UI.shown).forEach(function (d) {
      var info = add(el('div'), el('b', null, niceName(d.n) || 'A friend'), el('small', null, d.t ? ago(d.t) : ''));
      if (d.d) info.appendChild(el('div', 'am-ded', cleanDed(d.d)));
      var nt = wallNote(d);
      if (nt) info.appendChild(noteBox(d, nt));
      var amt = add(el('div', 'am-amt'), document.createTextNode(d.noAmt ? '' : money(d.a)));
      UI.dgrid.appendChild(add(el('div', 'am-donor'), info, amt));
    });
    UI.dEmpty.hidden = list.length > 0 || !!q;
    if (q && !list.length) { UI.dEmpty.hidden = false; UI.dEmpty.textContent = 'No donors match “' + UI.search.value + '”.'; }
    else UI.dEmpty.textContent = 'Be one of the first to light the way.';
    UI.more.hidden = list.length <= UI.shown;
  }
  /* the note under a donor's name: 2 lines when closed; "Read more" / "Show less" opens it inside the box */
  function noteBox(d, text) {
    var key = noteKey(d);
    UI.openNotes = UI.openNotes || {};
    var open = !!UI.openNotes[key];
    var w = el('div', 'am-dnote-w' + (open ? ' open' : ''));
    var p = el('p', 'am-dnote-t', text);
    var b = el('button', 'am-dnote-b', open ? 'Show less' : 'Read more'); b.type = 'button';
    b.setAttribute('aria-expanded', String(open));
    b.hidden = !open;
    b.addEventListener('click', function () {
      var now = !w.classList.contains('open');
      w.classList.toggle('open', now); UI.openNotes[key] = now;
      b.textContent = now ? 'Show less' : 'Read more'; b.setAttribute('aria-expanded', String(now));
    });
    add(w, p, b);
    /* show "Read more" only when the closed note is actually cut off (checked after it is on the page) */
    var check = function () { if (!w.isConnected) return; if (!w.classList.contains('open')) b.hidden = p.scrollHeight <= p.clientHeight + 1; };
    setTimeout(check, 0); setTimeout(check, 600);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(check);
    return w;
  }
  /* Control sheet (CFG.CONTROL_CSV): exceptions only. Every gift counts by default. Rows:
       Type "Exclude online gift": a gift already in the Campaign Office (same name and same amount). Count in tally unchecked = taken out of the
         raised total, the bar and the donor count; Show on wall unchecked = taken off the wall. It stays on the wall when Show is checked.
       Type "Wall-only gift": a gift NOT in the Campaign Office: added to the wall when Show is checked; added to the total (doubled like every gift)
         and the donor count, once, only when Count in tally is checked. A row that matches a Campaign Office gift is ignored (never counted twice).
     Gifts through a team named in CFG.TEAM_NOT_COUNTED_* are treated like unchecked "Count in tally" with no sheet row. */
  function csvRows(text) {
    var rows = [], row = [], cur = '', q = false, i = 0, c;
    text = String(text || '').replace(/^\ufeff/, '');
    for (; i < text.length; i++) {
      c = text.charAt(i);
      if (q) { if (c === '"') { if (text.charAt(i + 1) === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text.charAt(i + 1) === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  function parseControl(text) {
    var rows = csvRows(text);
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return String(h).replace(/\s+/g, ' ').trim().toLowerCase(); });
    var ix = { n: head.indexOf('name as shown on wall'), a: head.indexOf('amount'), s: head.indexOf('show on wall'), c: head.indexOf('count in tally'), t: head.indexOf('type'), when: head.indexOf('time') };
    if (ix.n < 0 || ix.a < 0 || ix.s < 0 || ix.c < 0 || ix.t < 0) throw new Error('control sheet header not recognised');
    var yes = function (v) { return /^(true|yes|1)$/i.test(String(v == null ? '' : v).trim()); };
    var out = [];
    rows.slice(1).forEach(function (r) {
      var n = String(r[ix.n] || '').replace(/\s+/g, ' ').trim(), a = Number(String(r[ix.a] || '').replace(/[$,\s]/g, '')), t = String(r[ix.t] || '').trim().toLowerCase();
      if (!n || !(a > 0)) return;
      if (t !== 'wall-only gift' && t !== 'exclude online gift') return;
      var when = 0;
      if (ix.when > -1) { var parsed = Date.parse(String(r[ix.when] || '').trim()); if (parsed > 0) when = parsed; }
      out.push({ n: n, a: a, show: yes(r[ix.s]), count: yes(r[ix.c]), wallOnly: t === 'wall-only gift', when: when });
    });
    return out;
  }
  var CTL_KEY = 'amc26-ctl-v2';
  function readCtlCache() {
    try { var c = JSON.parse(localStorage.getItem(CTL_KEY) || 'null'); if (c && c.rows && Date.now() - c.t >= 0 && Date.now() - c.t < CACHE_MS) return c.rows; } catch (e) {}
    return null;
  }
  /* resolves to the rows, or null on any problem (then the page behaves exactly as without the sheet) */
  function fetchControl() {
    if (!CFG.CONTROL_CSV || !window.fetch) return Promise.resolve(null);
    var ctl = window.AbortController ? new AbortController() : null, done = false;
    var url = CFG.CONTROL_CSV + (CFG.CONTROL_CSV.indexOf('?') < 0 ? '?' : '&') + '_=' + Date.now();
    return new Promise(function (res) {
      var timer = setTimeout(function () { if (!done) { done = true; if (ctl) try { ctl.abort(); } catch (e) {} res(null); } }, CFG.CONTROL_TIMEOUT_MS);
      fetch(url, { cache: 'no-store', credentials: 'omit', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) {
          var rows = parseControl(t);
          if (!done) { done = true; clearTimeout(timer); try { localStorage.setItem(CTL_KEY, JSON.stringify({ t: Date.now(), rows: rows })); } catch (e) {} res(rows); }
        })
        .catch(function (e) { if (!done) { done = true; clearTimeout(timer); log('control sheet not used: ' + e); res(null); } });
    });
  }
  function teamNotCounted(id) {
    if (!id) return false;
    if ((CFG.TEAM_NOT_COUNTED_IDS || []).indexOf(id) > -1) return true;
    var re = CFG.TEAM_NOT_COUNTED_NAME;
    return !!re && (S.teams || []).some(function (t) { return t.id === id && re.test(String(t.name || '')); });
  }
  function applyControl() {
    var rows = S.ctl || [], held = {}, drop = {}, used = {}, adds = [], mult = Number(S.match) || CFG.MATCH || 2;
    S.held = { raised: 0, donors: 0 }; S.ucrHeld = { raised: 0, donors: 0 };
    function hold(i) { if (held[i]) return; held[i] = true; var amt = Number(S.wall[i].a) || 0; S.raised = Math.max(0, S.raised - amt); S.donors = Math.max(0, S.donors - 1); S.held.raised += amt; S.held.donors++; }
    /* gifts through a team that is not counted; the UCR ones are remembered so the UCR view's "Together" total can add them back once */
    for (var i = 0; i < S.wall.length; i++) if (teamNotCounted(S.wall[i].tm)) {
      hold(i);
      if (isUcr(S.wall[i].tm)) { S.ucrHeld.raised += Number(S.wall[i].a) || 0; S.ucrHeld.donors++; }
    }
    function find(name, a) {
      var nm = normName(name);
      for (var k = 0; k < S.wall.length; k++) {
        if (used[k] || normName(S.wall[k].n) !== nm) continue;
        var wa = Number(S.wall[k].a);
        if (wa === a * mult || wa === a) return k;
      }
      return -1;
    }
    rows.forEach(function (r) {
      var k = find(r.n, r.a);
      if (r.wallOnly) {
        if (k > -1) { used[k] = true; return; }   /* already in the Campaign Office: never add or count it a second time */
        var amt = r.a * mult;
        if (r.show) adds.push({ n: r.n, a: amt, t: r.when || 0, d: '', k: '', tm: '', wo: true });
        if (r.count) { S.raised += amt; S.donors += 1; }
        return;
      }
      if (k < 0) return;
      used[k] = true;
      if (!r.count) hold(k);
      if (!r.show) drop[k] = true;
    });
    if (Object.keys(drop).length) S.wall = S.wall.filter(function (d, k) { return !drop[k]; });
    if (adds.length) S.wall = adds.concat(S.wall);
    /* Dec 17, 2026 (Rabbi Fuss): Newest means newest. Hand-added wall gifts used to be placed first with no time, so they stayed above later gifts. Sort the whole wall by time, newest first. A hand-added gift with no time goes to the bottom. */
    S.wall = S.wall.slice().sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
  }
  function apply(s, ctl) {
    if (!s || !s.ok) return;
    S.loaded = true;
    S.ctl = ctl || null;
    /* right after a gift on this page, never show less than what the donor just saw (the Sheet may be a few seconds behind) */
    if (S.floor && Date.now() < S.floor.until && (Number(s.raised) || 0) < S.floor.raised) {
      s.raised = S.floor.raised; s.donors = Math.max(Number(s.donors) || 0, S.floor.donors);
    } else S.floor = null;
    if (s.goal > 0) S.goal = s.goal;
    if (s.start) S.start = s.start;
    if (s.end) S.end = s.end;
    if (s.match) S.match = s.match;
    S.raised = Number(s.raised) || 0;
    S.donors = Number(s.donors) || 0;
    S.matchers = s.matchers || null;
    /* Dec 14, 2026: Yudell Reis's $24 test gifts stay off the public donor wall and team donor lists (display only; the records stay in the Sheet) */
    S.wall = (s.wall || []).filter(function (d) { return !(/^yudell\s+re[iy][sz]$/i.test(String(d.n || '').trim()) && Number(d.a) === 24); });
    /* Dec 14, 2026, 7:48 PM: the donor count still included the hidden test gifts, so it said 5 while 4 showed */
    S.donors = Math.max(0, S.donors - ((s.wall || []).length - S.wall.length));
    var hid = (s.wall || []).filter(function (d) { return /^yudell\s+re[iy][sz]$/i.test(String(d.n || '').trim()) && Number(d.a) === 24; });
    S.raised = Math.max(0, S.raised - hid.reduce(function (a, d) { return a + (Number(d.a) || 0); }, 0));
    S.teams = s.teams || [];
    applyControl();
    /* what the page takes off the Campaign Office numbers (test gifts, held gifts), so the after-gift floor compares like with like */
    S.adjR = (Number(s.raised) || 0) - S.raised; S.adjD = (Number(s.donors) || 0) - S.donors;
    S.teams = s.teams || [];
    applyView(); paintMatchers(); paintWall(); paintTeams(); paintTicker(); UI.ph = ''; tick();
    if (window.CFDonate && window.CFDonate.teams) try { window.CFDonate.teams(formTeams(), undefined); } catch (e) {}
  }
  /* Dec 15, 2026 (speed): the Apps Script takes about 1 second to answer (sometimes 4 to 7 seconds), and the request
     used to start only after the whole page, footer.js and this file had loaded. Now:
     1) header.js starts the same request in the page's <head> (window.AMC26_PRE; footer.js starts it if header.js didn't),
        and the first load() uses that answer instead of asking again;
     2) the last numbers this browser saw are kept in localStorage (12 hours) and shown at once on a return visit,
        then replaced by the live numbers as soon as they arrive (and every refresh after that). */
  var CACHE_KEY = 'amc26-stats-v1', CACHE_MS = 12 * 3600 * 1000;
  function readCache() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && c.s && c.s.ok && Date.now() - c.t >= 0 && Date.now() - c.t < CACHE_MS) return c.s;
    } catch (e) {}
    return null;
  }
  function saveCache(s) {
    try { if (s && s.ok) localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), s: s })); } catch (e) {}
  }
  function fetchStats() {
    /* POST, not GET ?c=stats: Apps Script reserves the parameter name "c" and answers "Page not found" */
    return fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', cache: 'no-store',
      body: JSON.stringify({ action: 'campaignStats' }) })
      .then(function (r) { return r.json(); });
  }
  function load() {
    if (PV && PV.stats) { apply(PV.stats, PV.control || null); return; }
    if (!CFG.API) return;
    var pre = window.AMC26_PRE;
    window.AMC26_PRE = null;   /* only the first load uses the early request; every later load asks again */
    /* use it only if it asked the same Apps Script address as CFG.API, and only in the first 30 seconds */
    var req = pre && pre.api === CFG.API && pre.p && typeof pre.p.then === 'function' && Date.now() - (pre.t || 0) < 30000
      ? pre.p.then(function (s) { return s && s.ok ? s : fetchStats(); }, fetchStats)
      : fetchStats();
    /* the control sheet is fetched at the same time (short timeout; null = not used, so the page behaves exactly as before) */
    var ctlP = fetchControl();
    Promise.all([req, ctlP]).then(function (a) { saveCache(a[0]); apply(a[0], a[1]); }, function (e) { log('stats not loaded: ' + e); });
  }

  /* donate-2026.js tells us right after a gift, so the numbers move at once (the Sheet catches up on the next load) */
  window.CFCampaign = {
    paid: function (g) {
      if (!g) return;
      var base = g.split ? g.pledge : g.monthly ? g.amount * 12 : g.amount;
      var amt = (Number(base) || 0) * (S.match || CFG.MATCH);
      if (teamNotCounted(g.team)) { S.adjR = (S.adjR || 0) + amt; S.adjD = (S.adjD || 0) + 1; }   /* a gift through a team that is not counted: the Campaign Office counts it, the page does not */
      else { S.raised = (S.raised || 0) + amt; S.donors = (S.donors || 0) + 1; }
      S.floor = { raised: S.raised + (S.adjR || 0), donors: S.donors + (S.adjD || 0), until: Date.now() + 120000 };   /* in Campaign Office terms */
      paintNums();
      setTimeout(load, 15000);
    },
    /* donate-2026.js asks for the teams once it has loaded (the numbers may have come first) */
    teamsNow: function () { return { list: formTeams(), pick: S.teamPick || '' }; },
    /* Dec 14, 2026, 8:33 PM: the thank-you pop-up's "Start a team" link opens the start-a-team form */
    startTeam: function () {
      try { if (UI.ov && UI.ov.className === 'on') closeGive(); } catch (e) {}
      openTeamForm();
    },
    /* donate-2026.js: the gift is recorded and the campaign script has synced it, so load the real numbers now */
    synced: function () { load(); setTimeout(load, 6000); }
  };

  /* ---------- gift form (donate-2026.js) ---------- */
  function placeForm(tries) {
    var f = document.getElementById('dn26');
    if (f) { UI.slot.textContent = ''; UI.slot.appendChild(f); return; }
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
    /* Dec 14, 2026: the "Message us" chat button (GetButton, inline bottom:14px !important) sat on top of the sticky
       Donate bar; lift it above the bar on this page only. The widget can load late, so keep watching for it. */
    (function liftChat() {
      function lift() {
        var on = !!(UI.sticky && /(^| )on( |$)/.test(UI.sticky.className));
        /* Dec 15, 2026 (Quality Reviewer): hide the chat button while the gift pop-up is open, so it never covers the form */
        var modal = !!(UI.ov && UI.ov.className === 'on');
        [].forEach.call(document.querySelectorAll('[id^="gb-widget"]'), function (w) {
          if (on) { if (w.style.getPropertyValue('bottom') !== '86px') w.style.setProperty('bottom', '86px', 'important'); }
          else if (w.style.getPropertyValue('bottom') === '86px') w.style.setProperty('bottom', '14px', 'important');
          /* Dec 15, 2026 (Quality Reviewer): on phones the chat button, even lifted, sat on donor card amounts above the sticky bar.
             Hide it while the gift pop-up is open, and while the sticky bar shows on phones (760 px and narrower). Decided in one step, so it never flickers. */
          var hide = modal || (on && window.innerWidth <= 760);
          if (hide) { if (w.style.getPropertyValue('visibility') !== 'hidden') w.style.setProperty('visibility', 'hidden', 'important'); }
          else if (w.style.getPropertyValue('visibility') === 'hidden') w.style.removeProperty('visibility');
        });
      }
      liftChatNow = lift;
      lift();
      window.addEventListener('resize', lift);
      try { new MutationObserver(lift).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] }); } catch (e) {}
    })();
    document.title = 'Annual Matching Campaign - ' + CFG.ORG;
    S.teamPick = hashTeam();
    window.addEventListener('hashchange', function () { var h = hashTeam(); if (h) { S.teamPick = h; UI.tScrolled = false; if (UI.showTab && !ucrView()) UI.showTab('teams'); paintTeams(); } applyView(); var he = hashEdit(); if (he) openTeamEdit(he); });
    (function () { var he = hashEdit(); if (he) setTimeout(function () { openTeamEdit(he); }, 300); })();
    applyView(); paintMatchers(); paintWall(); paintTeams(); tick();
    /* a return visit: show the last numbers this browser saw right away (load() replaces them in about a second) */
    if (!(PV && PV.stats)) { var cached = readCache(); if (cached) try { apply(cached, CFG.CONTROL_CSV ? readCtlCache() : null); } catch (e) {} }
    setInterval(tick, 1000);
    load();
    setInterval(function () { if (!document.hidden && phase() !== 'after') load(); }, CFG.REFRESH_S * 1000);
    loadDonate();
    placeForm(0);
    /* the sticky bar shows once the progress bar has scrolled away */
    function sticky() {
      var r = UI.stats.getBoundingClientRect(), on = r.bottom < 0 && UI.ov.className !== 'on';
      UI.sticky.className = 'am-sticky' + (on ? ' on' : '');
      UI.sticky.setAttribute('aria-hidden', on ? 'false' : 'true');
      liftChatNow();
    }
    window.addEventListener('scroll', sticky, { passive: true });
    sticky();
    uncover();
    log('ready');
    /* a link to the gift form (#give, ?give, #amc26-give) or a return from a bank page opens the pop-up */
    /* Dec 14, 2026, 7:54 PM: tonight's email links to #amc26-teams; scroll to the Teams section once it is drawn (no form opens) */
    function teamsHash() {
      if (location.hash !== '#amc26-teams') return;
      if (UI.showTab) UI.showTab('teams');
      var tries = 0;
      (function go() {
        var t = document.getElementById('amc26-teams');
        if (t && t.offsetParent !== null) { try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { t.scrollIntoView(); } return; }
        if (++tries < 40) setTimeout(go, 250);
      })();
    }
    setTimeout(teamsHash, 400);
    /* photos and the numbers can still change the page height after the first scroll, so settle it again */
    [1500, 3000, 5000, 8000].forEach(function (ms) { setTimeout(function () {
      var t = document.getElementById('amc26-teams');
      if (location.hash === '#amc26-teams' && t && Math.abs(t.getBoundingClientRect().top - 20) > 30) teamsHash();
    }, ms); });
    window.addEventListener('hashchange', teamsHash);
    if (/^#(amc26-)?give$/.test(window.location.hash) || /[?&]give(=|&|$)/.test(window.location.search) || /[?&]payment_intent=/.test(window.location.search)) {
      setTimeout(function () { openGive(); }, 300);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
