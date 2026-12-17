/* Footer loader - jewishriverside.com (Chabad Jewish Community Center, Riverside)
   The ONLY line in this site's ChabadOne footer that points here:
     <script src="https://virtualshliach.github.io/riverside-footer/footer.js"></script>
   This file decides, per page, which project file (if any) to load from this folder.
   To add a project: add an entry to PAGES. To retire one: delete its entry.
   Bump V whenever any project file in this folder changes (forces fresh copies). */
(function () {
  'use strict';
  var SITE = 'riverside-footer';
  var V = '2026-12-17b';

  /* page id (aid) -> project. file: name in this folder.
     cover: background color to hold the page while the project loads (optional).
     onResponse: also load on the form's thank-you (response) page (optional). */
  var PAGES = {
    /* Sukkot & Simchat Torah 5787. Holiday is over; stays on so the page keeps its design.
       onResponse: it also shows the confirmation on the form's thank-you page. */
    '7457011': { file: 'sukkot-5787.js', cover: '#F5EBDF', coverId: 'hh26-cover', onResponse: true },
    /* Chanukah Festival 2026 - LIVE page, everyone sees it (chanukah-2026.js). */
    '4949424': { file: 'chanukah-2026.js', cover: '#0f2936', coverId: 'cf26-cover' },
    /* Chanukah Festival 2026 - DRAFT page, for reviewing changes before they go live (chanukah-2026-draft.js). */
    '7553387': { file: 'chanukah-2026-draft.js', cover: '#0f2936', coverId: 'cf26-cover' },
    /* Menorah Contest 2026 (all ages) registration (hidden page): festival hero + restyled form, and the thank-you page. */
    '7606745': { file: 'menorah-contest-2026.js', onResponse: true },
    /* Dreidel Guessing Contest (JewishRiverside.com/Guess, booth banner QR). Form + thank-you page. */
    '5738793': { file: 'dreidel-2026.js', onResponse: true },
    /* Join Our Mailing List form: California as the default state. */
    '5333083': { file: 'mailing-list.js' },
    /* Ignite Riverside year-end campaign - client-review MOCKUP (dummy data, no payments). */
    '7621668': { file: 'ignite-2026.js', cover: '#042a34', coverId: 'ig26-cover' },
    /* Donate page ("Donate 2.0", also jewishriverside.com/donation): step-by-step Stripe donate form;
       each gift is also sent to the page's ChabadOne form. White cover: no flash of the old page. */
    '7643000': { file: 'donate-2026.js', cover: '#ffffff', coverId: 'dn26-cover' },
    /* 2026 Matching Campaign "Give Now" (hidden page): the same donate form, preset to "Annual Matching Campaign".
       No ChabadOne form of its own; gifts go to the Donate 2.0 page's ChabadOne form. */
    '7642564': { file: 'donate-2026.js', cover: '#ffffff', coverId: 'dn26-cover' },
    /* 2026 Annual Matching Campaign page (its own ChabadOne form). matching-2026.js draws the campaign page
       and loads donate-2026.js for the gift form (split payments, donor wall name, anonymous). */
    '7739262': { file: 'matching-2026.js', cover: '#082739', coverId: 'amc26-cover' },
    /* Campaign Office (hidden page, not in menus or search): the office's password-protected campaign admin. */
    '7739373': { file: 'campaign-admin-2026.js', cover: '#ffffff', coverId: 'amca-cover' }
  };

  /* domain roots that should load a project without an aid in the URL */
  var HOSTS = {
    'chanukahfestival.org': '4949424',
    /* the festival's own ChabadOne site until its DNS moves to chanukahfestival.org */
    '12899.centers.clhosting.org': '4949424'
  };

  /* ChabadOne short addresses on jewishriverside.com that show a page without its id in the address
     (same list as header.js). Also matched with /designation/x, /fund/x or /payment_intent/... after them. */
  var PATHS = { '/donation': '7643000' };
  /* Old links: /donate as Donate 2.0, only once /donate is pointed at /donation (REDIRECT-PLAN.md). Same flag in donate-2026.js and header.js.
     The page's own id (Co.ArticleId) still comes first, so the old form page is never taken over. */
  var REDIRECT_READY = false;
  if (REDIRECT_READY) PATHS['/donate'] = '7643000';

  /* Google Analytics 4 for the pages listed above. ON
     (GA4 property "Chanukah Festival", set up Nov 18 2026). Project files send
     share_click / cta_click events through window.gtag. */
  var GA4_ID = 'G-7T1ZM87VNH';

  /* Link click tracking for jewishriverside.com (Shmuel's OK, Nov 27 2026). Runs on every page of
     jewishriverside.com / www.jewishriverside.com only (this file also runs on chanukahfestival.org),
     once per page. Sends GA4 events to the site's own tag G-DXD2G9J87R (loaded by the ChabadOne
     footer box) and G-V0WLX637CY (property "Chabad Jewish Riverside - jewishriverside.com", 566026333;
     its config line sits in the footer box right after G-DXD2G9J87R's). Uses the existing window.gtag
     (waits up to 10 s for it), never loads gtag.js, never changes the page or an href, never blocks a click.
     Events: donate_click, contact_click (mailto / tel / sms), newsletter_click, outbound_click. */
  (function () {
    var w = window, d = document;
    if (!/^(www\.)?jewishriverside\.com$/i.test(w.location.hostname || '') || w.__jrClickTrack) return;
    w.__jrClickTrack = V;
    var TO = ['G-DXD2G9J87R', 'G-V0WLX637CY'], q = [], tries = 0,
        OWN = /^(www\.)?jewishriverside\.com$/i,
        DON = /donat|\/give(\b|\/|$)|giving|fundrais|charidy|\/sponsor/i,
        DONTXT = /^\s*(donate|give|sponsor)/i,
        NEWS = /subscri|newsletter|opt-?in|mailing-?list|sign-?up/i;
    function flush() { while (q.length) { var e = q.shift(); try { w.gtag('event', e[0], e[1]); } catch (x) {} } }
    function send(n, p) {
      p.send_to = TO; p.page_path = w.location.pathname;
      q.push([n, p]);
      if (typeof w.gtag === 'function') flush();
    }
    (function waitTag() {
      if (typeof w.gtag === 'function') { flush(); return; }
      if (++tries < 50) setTimeout(waitTag, 200);
    })();
    function label(a) {
      var t = a.getAttribute('aria-label') || a.innerText || a.textContent || a.title || '';
      if (!t.replace(/\s/g, '')) { var im = a.querySelector('img[alt]'); if (im) t = im.getAttribute('alt'); }
      return String(t).replace(/\s+/g, ' ').trim().slice(0, 100);
    }
    function track(e) {
      try {
        if (e.type === 'auxclick' && e.button !== 1) return;
        var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!a) return;
        var h = a.getAttribute('href') || '', t = label(a), u = String(a.href).split('#')[0];
        if (/^mailto:/i.test(h)) send('contact_click', { link_type: 'email', link_url: h.split('?')[0], link_text: t });
        else if (/^(tel|sms):/i.test(h)) send('contact_click', { link_type: 'phone', link_url: h.split('?')[0], link_text: t });
        else if (/^(javascript:|#)/i.test(h) || !/^https?:$/i.test(a.protocol)) return;
        else if (DON.test(h) || DONTXT.test(t)) send('donate_click', { link_type: 'donate', link_url: u, link_text: t, link_domain: a.hostname, outbound: !OWN.test(a.hostname) });
        else if (NEWS.test(h) || NEWS.test(t)) send('newsletter_click', { link_type: 'newsletter', link_url: u, link_text: t });
        else if (!OWN.test(a.hostname)) send('outbound_click', { link_type: 'outbound', link_url: u, link_text: t, link_domain: a.hostname });
      } catch (x) {}
    }
    d.addEventListener('click', track, true);
    d.addEventListener('auxclick', track, true);
    if (w.console) console.log('[' + SITE + '] ' + V + ' click tracking on');
  })();

  /* Dec 16, 2026 (Rabbi Fuss): Chabad at UCR campaign donate page 7762108 only, phones only (max-width 767px):
     the hero photo sits below the page title. ChabadOne strips <style> from page content, so the CSS is added here, once (id jr-ucr7762108-m). */
  (function () {
    try {
      var d = document;
      if (!/^(www\.)?jewishriverside\.com$/i.test(window.location.hostname || '')) return;
      if (!/\/7762108(?:[\/.]|$)/.test(window.location.pathname || '') || d.getElementById('jr-ucr7762108-m')) return;
      var st = d.createElement('style');
      st.id = 'jr-ucr7762108-m';
      /* phone-hero-v11.css, approved Dec 16, 2026 (title spacing fix), as one string */
      st.textContent = '@media (max-width:767px){\nhtml body #BodyContainer #co_content_container .master-content-wrapper.master-content-wrapper{height:400px !important;min-height:0 !important;padding:0 !important;margin:0 !important;background-color:#161616 !important;background-image:url(https://w2.chabad.org/media/images/1402/DuDO14028275.jpg),linear-gradient(#161616,#161616) !important;background-blend-mode:normal !important;background-repeat:no-repeat !important;background-position:center bottom,left top !important;background-size:auto 300px,100% 100px !important;display:flex !important;align-items:flex-start !important;justify-content:center !important}\nhtml body #BodyContainer #co_content_container .master-content-wrapper.master-content-wrapper::before{display:none !important}\nhtml body #BodyContainer .master-content-wrapper .article-header{width:100% !important;height:100px !important;padding:0 15px !important;margin:0 !important;display:flex !important;align-items:center !important;justify-content:center !important;box-sizing:border-box !important;position:relative !important;z-index:1 !important}\nhtml body #BodyContainer .master-content-wrapper .article-header::before,html body #BodyContainer .master-content-wrapper .article-header::after{display:none !important}\nhtml body #BodyContainer .master-content-wrapper .article-header__title{font-size:24px !important;line-height:1.2 !important;margin:0 !important;padding:0 !important;color:#fff !important}\n}';
      (d.head || d.documentElement).appendChild(st);
    } catch (e) {}
  })();

  /* Dec 16, 2026 (Rabbi Fuss): Chabad at UCR campaign donate page 7762108 only, desktop and phones: the closing note
     ("100% of your gift supports..." and the family line) and the SUBMIT button are centered. The platform puts both in
     its right-hand input column, so the rows are found by their text / button and tagged (jr-ucr-c, jr-ucr-sb), then
     centered by the CSS below (id jr-ucr7762108-c). phone-hero-v11 above is untouched. */
  (function () {
    try {
      var d = document;
      if (!/^(www\.)?jewishriverside\.com$/i.test(window.location.hostname || '')) return;
      if (!/\/7762108(?:[\/.]|$)/.test(window.location.pathname || '') || d.getElementById('jr-ucr7762108-c')) return;
      var st = d.createElement('style');
      st.id = 'jr-ucr7762108-c';
      st.textContent = ''
        + 'html body .jr-ucr-c,html body .jr-ucr-sb{display:block !important;float:none !important;width:100% !important;max-width:none !important;margin-left:0 !important;margin-right:0 !important;padding-left:0 !important;padding-right:0 !important;text-align:center !important;box-sizing:border-box !important;grid-column:1 / -1 !important}'
        + 'html body .jr-ucr-c *,html body .jr-ucr-sb *:not(button):not(input){float:none !important;width:auto !important;max-width:none !important;margin-left:auto !important;margin-right:auto !important;padding-left:0 !important;padding-right:0 !important;text-align:center !important;grid-column:1 / -1 !important}'
        + 'html body .jr-ucr-c .form-label,html body .jr-ucr-sb .form-label,html body .jr-ucr-c label:empty,html body .jr-ucr-sb label:empty{display:none !important}'
        + 'html body .jr-ucr-sb button,html body .jr-ucr-sb input[type=submit]{display:inline-block !important;float:none !important;margin:0 auto !important;position:static !important;left:auto !important;transform:none !important}'
        /* 2026-12-16k: the theme forces .co_body .content .form-all .form-input-wide .form-buttons-wrapper{text-align:left !important}
           (0,5,0) and the wrapper has an inline text-indent:156px, so these win with a higher specificity (0,7,2) and reset the indent */
        + 'html body .form-all .jr-ucr-sb.jr-ucr-sb .form-input-wide.jr-ucr-sb .form-buttons-wrapper.jr-ucr-sb.jr-ucr-sb,html body .form-all .jr-ucr-sb.jr-ucr-sb .form-buttons-wrapper.jr-ucr-sb.jr-ucr-sb.jr-ucr-sb{text-align:center !important;text-indent:0 !important;margin-left:0 !important;margin-right:0 !important;padding-left:0 !important;padding-right:0 !important;width:100% !important}'
        + 'html body .form-all .jr-ucr-c.jr-ucr-c.jr-ucr-c .form-input-wide,html body .form-all .jr-ucr-c.jr-ucr-c.jr-ucr-c .form-html,html body .form-all .jr-ucr-c.jr-ucr-c.jr-ucr-c p,html body .form-all .jr-ucr-c.jr-ucr-c.jr-ucr-c div{text-align:center !important;text-indent:0 !important}';
      (d.head || d.documentElement).appendChild(st);
      function row(n) { return (n.closest && n.closest('li')) || n; }
      /* 2026-12-16k: the SUBMIT button is looked for only inside the form's own rows (li.form-line). Before, the first
         button[type=submit] on the page was the site header's search button, so the header (and html/body) were tagged
         and re-centered, and the real SUBMIT was never tagged. Tags never climb above the button's own row. */
      function tag() {
        var done = 0, btn = null;
        [].some.call(d.querySelectorAll('li.form-line .form-submit-button, li[data-type=control_button] button, li[data-type=control_button] input[type=submit], li.form-line button, li.form-line input[type=submit]'), function (b) {
          if (b.closest('#header, header, #MainSearchForm, nav')) return false;
          if (b.classList.contains('form-submit-button') || /^\s*submit\s*$/i.test(b.textContent || b.value || '')) { btn = b; return true; }
          return false;
        });
        if (btn) {
          var r = btn.closest('li');
          if (r && r !== d.body && !r.contains(d.getElementById('header'))) {
            r.classList.add('jr-ucr-sb'); done++;
            for (var p = btn.parentNode; p && p !== r && p.classList; p = p.parentNode) p.classList.add('jr-ucr-sb');
          }
        }
        [].forEach.call(d.querySelectorAll('p, div, span, li'), function (n) {
          if (n.children.length > 3) return;
          var t = n.textContent || '';
          if (t.length < 400 && (/100% of your gift supports the educational programs/i.test(t) || /Chabad Jewish Center of Riverside family/i.test(t))) {
            var r2 = row(n); if (r2 && !r2.contains(btn || null)) { r2.classList.add('jr-ucr-c'); done++; }
          }
        });
        return done >= 2;
      }
      var tries = 0;
      (function go() { if (tag() || ++tries > 40) return; setTimeout(go, 250); })();
    } catch (e) {}
  })();

  /* Annual Matching Campaign announcement bar (Rabbi Fuss, Dec 15, 2026). A slim branded bar fixed at the
     very top of every jewishriverside.com page, linking to the campaign page (/matching). Not on the campaign
     page itself, not on the Campaign Office, not inside frames. It takes itself off after Thu, Dec 17, 2026, 10 PM PT. */
  (function () {
    var w = window, d = document;
    try {
      if (!/^(www\.)?jewishriverside\.com$/i.test(w.location.hostname || '') || w.__jrMatchBar) return;
      w.__jrMatchBar = 1;
      try { if (w.self !== w.top) return; } catch (e) { return; }
      var END = Date.parse('2026-12-17T22:00:00-08:00');
      var now = Date.now();
      var preview = /[?&]amcbar=preview(?:&|$)/.test(w.location.search);
      if (!preview && now >= END) return;
      var path = (w.location.pathname || '').toLowerCase();
      /* the campaign page (/matching, or its address ending 2026-Annual-Matching-Campaign.htm, also seen in its
         canonical link when the address is only the page id) and the Campaign Office */
      var canon = d.querySelector('link[rel="canonical"]');
      canon = canon ? String(canon.getAttribute('href') || '').toLowerCase() : '';
      if (/^\/matching\/?$/.test(path) || /annual-matching-campaign\.htm$/.test(path) || /annual-matching-campaign\.htm$/.test(canon)) return;
      if (/^campaign office\b/i.test(d.title || '')) return;
      if (/cf-sync|cf-embed/.test(w.location.hash)) return;
      /* Dec 16, 2026: on Chabad at UCR's own donate form (ChabadOne form 3726919) the bar says "Every gift doubled" only while UCR gifts are matched.
         Keep UCR_MATCHED the same as CFG.UCR_MATCHED in matching-2026.js (Rabbi Fuss decides; false = UCR gifts are not doubled, so no doubling claim). */
      var UCR_MATCHED = false;
      var ucrForm = /3726919/.test(path + ' ' + canon);
      var noDouble = !UCR_MATCHED && ucrForm;
      /* Dec 16, 2026: on UCR's own form the bar leads back to the Chabad at UCR view of the campaign page, not the main view */
      var H = 46, placed = false, bar = null, tries = 0;
      var css = '#amcbar{position:fixed;top:0;left:0;right:0;height:' + H + 'px;z-index:90;display:flex;align-items:center;justify-content:center;'
        + 'background:linear-gradient(90deg,#063b48 0%,#0a5769 55%,#0d6a7e 100%);border-bottom:2px solid #c9a15a;box-sizing:border-box;'
        + 'font-family:Mulish,Montserrat,Arial,sans-serif;text-decoration:none !important;color:#fff !important;cursor:pointer}'
        + '#amcbar:hover,#amcbar:focus{text-decoration:none !important}'
        + '#amcbar .amcbar-in{display:flex;align-items:center;justify-content:center;gap:16px;padding:0 14px;max-width:100%;box-sizing:border-box}'
        + '#amcbar .amcbar-t{display:flex;align-items:center;gap:8px;white-space:nowrap;font-size:16px;line-height:1.15;font-weight:800;letter-spacing:.01em;color:#fff}'
        + '#amcbar .amcbar-dot{color:#e2b866;font-weight:700}'
        + '#amcbar .amcbar-g{color:#f3c969;font-weight:700}'
        + '#amcbar .amcbar-b{display:inline-block;background:#e2b866;color:#06303a;font-weight:800;font-size:14px;line-height:1;border-radius:999px;padding:7px 16px;white-space:nowrap;letter-spacing:.02em}'
        + '#amcbar:hover .amcbar-b{background:#f0cc85}'
        + '@media (max-width:640px){#amcbar .amcbar-in{gap:12px;width:100%;justify-content:space-between;padding:0 14px}'
        + '#amcbar .amcbar-t{flex-direction:column;align-items:flex-start;gap:1px;font-size:15px;white-space:nowrap}'
        + '#amcbar .amcbar-dot{display:none}#amcbar .amcbar-g{font-size:13.5px}'
        + '#amcbar .amcbar-b{padding:8px 14px;font-size:13.5px}}'
        + '@media (max-width:340px){#amcbar .amcbar-t{font-size:14px}#amcbar .amcbar-g{font-size:12.5px}}'
        + 'html body #header{top:' + H + 'px !important}';
      function place() {
        if (placed || !d.body) return;
        placed = true;
        var st = d.createElement('style');
        st.id = 'amcbar-style';
        st.textContent = css;
        (d.head || d.documentElement).appendChild(st);
        var mt = parseFloat(w.getComputedStyle(d.body).marginTop) || 0;
        d.body.style.setProperty('margin-top', (mt + H) + 'px', 'important');
        bar = d.createElement('a');
        bar.id = 'amcbar';
        bar.href = ucrForm ? 'https://www.jewishriverside.com/matching#team=chabad-at-ucr' : '/matching';
        bar.setAttribute('aria-label', noDouble ? 'Annual Matching Campaign. Give now' : 'Annual Matching Campaign: every gift doubled. Give now');
        bar.innerHTML = '<span class="amcbar-in"><span class="amcbar-t"><span>Annual Matching Campaign</span>'
          + (noDouble ? '' : '<span class="amcbar-dot" aria-hidden="true">&middot;</span><span class="amcbar-g">Every gift doubled</span>') + '</span>'
          + '<span class="amcbar-b">Give now</span></span>';
        d.body.insertBefore(bar, d.body.firstChild);
        if (!preview) setTimeout(remove, Math.max(0, END - Date.now()));
      }
      function remove() {
        var s = d.getElementById('amcbar-style'); if (s && s.parentNode) s.parentNode.removeChild(s);
        if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
        if (d.body) d.body.style.removeProperty('margin-top');
      }
      if (d.body) place();
      else {
        d.addEventListener('DOMContentLoaded', place);
        (function wait() { if (placed) return; if (d.body) { place(); return; } if (++tries < 200) setTimeout(wait, 25); })();
      }
    } catch (e) {}
  })();

  var href = window.location.href;
  var isResponse = href.indexOf('ArticleCcoResponse') > -1;

  /* Dec 15, 2026 (Rabbi Fuss: "Can we put a heart? ... it makes it stand out more, and it's a lot warmer"): a small solid
     heart before "Donate" in the site's main menu button (the outlined DONATE pill, desktop and the phone menu). It is drawn
     in the button's own color (currentColor), so the pill's colors, border and hover stay exactly as the theme has them. */
  (function () {
    var w = window, d = document;
    try {
      if (!/^(www\.)?jewishriverside\.com$/i.test(w.location.hostname || '') && !/^(127\.0\.0\.1|localhost)$/.test(w.location.hostname || '')) return;
      if (d.getElementById('jr-donate-heart')) return;
      var HEART = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21.2l-1.4-1.3C5.4 15.3 2 12.2 2 8.4 2 5.3 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.3 22 8.4c0 3.8-3.4 6.9-8.6 11.5L12 21.2z'/%3E%3C/svg%3E\")";
      var st = d.createElement('style');
      st.id = 'jr-donate-heart';
      st.textContent = 'body #tabContentMain .co_menu_item.donate_link span.parent a{white-space:nowrap}'
        + 'body #tabContentMain .co_menu_item.donate_link span.parent a::before{content:"";display:inline-block;width:.95em;height:.95em;'
        + 'margin:0 .42em 0 0;vertical-align:-.13em;background-color:currentColor;-webkit-mask:' + HEART + ' center/contain no-repeat;mask:' + HEART + ' center/contain no-repeat}';
      (d.head || d.documentElement).appendChild(st);
    } catch (e) {}
  })();

  /* Dec 15, 2026 (Quality Reviewer): on the Donate pages (jewishriverside.com's own Donate page 4970020, Donate 2.0 7643000
     at /donation, and the campaign Give Now page 7642564), the green "Message us" chat button (GetButton, inline
     bottom:14px !important) covered the $36, $100 and $500 buttons on phones when the page opened. On phones narrower
     than 412 px it now stays hidden until the visitor has scrolled about 250 px, then shows (and stays) in a spot about
     70 px higher. At 412 px and up nothing changes (the Donate 2.0 pages keep their raised spot from donate-2026.js).
     This only moves or hides the button; the Donate page itself is left alone. */
  (function () {
    var w = window, d = document;
    try {
      if (!/^(www\.)?jewishriverside\.com$/i.test(w.location.hostname || '') && !/^(127\.0\.0\.1|localhost)$/.test(w.location.hostname || '')) return;
      try { if (w.self !== w.top) return; } catch (e) { return; }
      var DON = { '4970020': 1, '7643000': 1, '7642564': 1 };
      var pid = findAid();
      if (!(pid && DON[pid]) && !/\/templates\/donate_cdo\//i.test(w.location.pathname)) return;
      var mq = w.matchMedia ? w.matchMedia('(max-width:411px)') : null;
      var shown = false;
      function fix() {
        var small = !!(mq && mq.matches);
        if ((w.pageYOffset || d.documentElement.scrollTop || 0) >= 250) shown = true;
        [].forEach.call(d.querySelectorAll('[id^="gb-widget"]'), function (g) {
          if (small) {
            if (g.style.getPropertyValue('bottom') !== '84px') g.style.setProperty('bottom', '84px', 'important');
            if (!shown) { if (g.getAttribute('data-jr-hide') !== '1') { g.setAttribute('data-jr-hide', '1'); g.style.setProperty('visibility', 'hidden', 'important'); } }
            else if (g.getAttribute('data-jr-hide') === '1') { g.removeAttribute('data-jr-hide'); g.style.removeProperty('visibility'); }
          } else if (g.getAttribute('data-jr-hide') === '1') { g.removeAttribute('data-jr-hide'); g.style.removeProperty('visibility'); }
        });
      }
      function start() {
        fix();
        w.addEventListener('scroll', fix, { passive: true });
        w.addEventListener('resize', fix);
        try { new MutationObserver(fix).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }); } catch (e) {}
      }
      if (d.body) start(); else d.addEventListener('DOMContentLoaded', start);
    } catch (e) {}
  })();

  function findAid() {
    var m = /\/aid\/(\d+)(?:[\/.]|$)/i.exec(window.location.pathname) ||
            /[?&]aid=(\d+)(?:&|$)/i.exec(window.location.search);
    if (m) return m[1];
    var host = (window.location.hostname || '').toLowerCase().replace(/^www\./, '');
    var path = window.location.pathname;
    if (HOSTS[host] && (path === '/' || path === '')) return HOSTS[host];
    if (window.Co && window.Co.ArticleId) return String(window.Co.ArticleId);
    /* ChabadOne's own page id comes first; the short-address list is the backup */
    if (/(^|\.)jewishriverside\.com$/.test(host)) {
      var pm = /^(\/[a-z0-9-]+)(?:\/(?:designation|fund|payment_intent)\/.*)?\/?$/i.exec(path);
      var pk = pm ? pm[1].toLowerCase() : '';
      if (pk && Object.prototype.hasOwnProperty.call(PATHS, pk)) return PATHS[pk];
    }
    return null;
  }

  /* Short links on the festival's own site: chanukahfestival.org/guess, /dreidel, /menorah, /menorah-contest, /donate.
     ChabadOne has no such pages, so they reach its "Page Not Found" page with the address kept;
     send them to the festival page, which opens the matching form (?guess, ?menorah, ?donate). */
  var SHORT = { guess: 'guess', guest: 'guess', dreidel: 'guess', menorah: 'menorah', 'menorah-contest': 'menorah', donate: 'donate', support: 'donate', volunteer: 'volunteer', vote: 'vote' };
  var sm = /^\/([a-z-]+)\/?$/i.exec(window.location.pathname);
  var sh = (window.location.hostname || '').toLowerCase().replace(/^www\./, '');
  if (sm && HOSTS[sh] && Object.prototype.hasOwnProperty.call(SHORT, sm[1].toLowerCase())) {
    window.location.replace(window.location.protocol + '//' + window.location.host + '/?' + SHORT[sm[1].toLowerCase()]);
    return;
  }
  /* ChabadOne answers /donate itself, by sending visitors to the site's built-in Donate page
     (/templates/donate_cdo/...). On the festival's site, that page and the old ChabadOne Donate
     article (4194665) both go on to the festival's own Donate pop-up instead. Not inside a frame (the pop-up's backup shows that page). */
  var onTop = false;
  try { onTop = window.self === window.top; } catch (e) {}
  if (onTop && HOSTS[sh] && (/\/aid\/4194665(?:[\/.]|$)/i.test(window.location.pathname) || /\baid=4194665\b/i.test(window.location.search) || /\/templates\/donate_cdo\//i.test(window.location.pathname))) {
    window.location.replace(window.location.protocol + '//' + window.location.host + '/?donate');
    return;
  }

  /* Volunteer sign-up: chanukahfestival.org/volunteer is sent to /?volunteer (SHORT above), where the
     festival page opens the volunteer form (festival-forms.js) in a pop-up, like the other forms. */

  /* Hidden SMS share page for festival emails (Gmail on Android strips sms: links):
     chanukahfestival.org/?text. Loads text-share-2026.js instead of the festival page. */
  var TEXT = { file: 'text-share-2026.js', cover: '#0A5769', coverId: 'ts26-cover' };
  var isText = !!HOSTS[sh] &&
    (window.location.pathname === '/' || window.location.pathname === '') && /[?&]text(?:[=&]|$)/i.test(window.location.search);

  /* Menorah Contest guest vote: chanukahfestival.org/?vote (the QR code at table #15; /vote is sent here by SHORT above).
     Loads vote-2026.js instead of the festival page. */
  var VOTE = { file: 'vote-2026.js', cover: '#0f2730', coverId: 'vf26-cover' };
  var isVote = !!HOSTS[sh] &&
    (window.location.pathname === '/' || window.location.pathname === '') && /[?&]vote(?:[=&]|$)/i.test(window.location.search);

  var aid = isText ? 'text' : isVote ? 'vote' : findAid();

  /* Only ever load from this loader's own folder. */
  var me = document.currentScript && document.currentScript.src;
  if (!me) {
    var all = document.getElementsByTagName('script');
    for (var i = all.length - 1; i >= 0; i--) {
      if (all[i].src.indexOf('/' + SITE + '/footer.js') > -1) { me = all[i].src; break; }
    }
  }
  if (!me) return;
  var base = me.split('?')[0].replace(/[^\/]+$/, '');

  function load(file) {
    if (!/^[a-z0-9][a-z0-9-]*\.js$/.test(file)) return;
    var sc = document.createElement('script');
    sc.src = base + file + '?v=' + V;
    sc.onerror = function () {
      uncover();
      if (window.console) console.error('[' + SITE + '] could not load ' + file);
    };
    (document.head || document.documentElement).appendChild(sc);
  }

  /* Forms shown inside the festival's pop-up (an iframe on the festival page, on this site or on
     chanukahfestival.org). In that frame, embed.js shows just the form. Only these pages. */
  var EMBED = { '4194665': 'donate', '7606745': 'contest', '5333083': 'mailing' };
  var framed = false;
  try { framed = window.self !== window.top; } catch (e) { framed = true; }
  if (framed && aid && Object.prototype.hasOwnProperty.call(EMBED, aid)) {
    var flag = /cf-embed/.test(window.location.hash);
    try {
      if (flag) sessionStorage.setItem('cf26-embed', '1');
      else flag = sessionStorage.getItem('cf26-embed') === '1';
    } catch (e) {}
    if (flag) load('embed.js');
  }

  var page = isText ? TEXT : isVote ? VOTE : aid && Object.prototype.hasOwnProperty.call(PAGES, aid) ? PAGES[aid] : null;
  /* nothing to draw here: if header.js covered this page anyway (for example a short address that turned out
     to be another page), take its cover off now instead of after 8 seconds */
  if (!page || (isResponse && !page.onResponse)) {
    var ids = {};
    ids[TEXT.coverId] = 1;
    ids[VOTE.coverId] = 1;
    for (var pk2 in PAGES) if (PAGES[pk2].coverId) ids[PAGES[pk2].coverId] = 1;
    for (var cid in ids) { var ce; while ((ce = document.getElementById(cid)) && ce.parentNode) ce.parentNode.removeChild(ce); }
  }
  if (!page) return;
  if (isResponse && !page.onResponse) return;
  if (!/^[a-z0-9][a-z0-9-]*\.js$/.test(page.file)) return;

  /* the Donate page's hidden copy of itself (#cf-sync, in a frame) is never drawn: no cover there */
  var syncCopy = framed && /cf-sync/.test(window.location.hash);
  var coverId = page.coverId || 'fc-cover';
  if (page.cover && !isResponse && !syncCopy && !document.getElementById(coverId)) {
    var c = document.createElement('div');
    c.id = coverId;
    c.setAttribute('style', 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147481000;background:' + page.cover);
    (document.body || document.documentElement).appendChild(c);
    setTimeout(uncover, 8000);
  }
  function uncover() {
    /* header.js's <style> and this file's <div> can share the id: remove every one */
    var el;
    while ((el = document.getElementById(coverId)) && el.parentNode) el.parentNode.removeChild(el);
  }

  /* ChabadOne pages already run their own Google tag (another GA4 ID). Ours is added next to it:
     one gtag.js handles several IDs, and events without send_to go to every configured ID. */
  if (/^G-[A-Z0-9]{4,}$/.test(GA4_ID) && !window.CF26_GA4) {
    window.CF26_GA4 = GA4_ID;
    var hadTag = typeof window.gtag === 'function';
    window.dataLayer = window.dataLayer || [];
    if (!hadTag) {
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
    }
    var gcfg = { page_title: document.title, anonymize_ip: true };
    /* share links count as the share campaign. Shortest form (Nov 16): ?wt = app + place
       (app: t Text, w WhatsApp, e Email, g Gmail, f Facebook, i Instagram, c Copy, a More apps;
       place: none festival page, t top of it, c Menorah Contest thank-you, d Dreidel thank-you).
       Older links (?s=whatsapp-top) still count. */
    var SHARE_APP = { t: 'sms', w: 'whatsapp', e: 'email', g: 'gmail', f: 'facebook', i: 'instagram', c: 'copy', a: 'native' };
    var SHARE_PLACE = { '': 'festival', t: 'top', c: 'contest', d: 'dreidel' };
    var sm = /[?&]s=([a-z]+)(?:-([a-z0-9]+))?(?:&|$)/.exec(window.location.search);
    var sk = /^\?([a-z])([a-z]?)(?:&|$)/.exec(window.location.search);
    if (!sm && sk && SHARE_APP[sk[1]] && SHARE_PLACE[sk[2]]) sm = [sk[0], SHARE_APP[sk[1]], SHARE_PLACE[sk[2]] === 'festival' ? '' : SHARE_PLACE[sk[2]]];
    if (sm) { gcfg.campaign_source = sm[1]; gcfg.campaign_medium = 'share'; gcfg.campaign_name = 'chanukah2026'; gcfg.campaign_content = sm[2] || 'festival'; }
    /* printed / on-screen QR codes (Nov 30): one letter, never a share app.
       ?u = UCR students, the UCR HUB digital signage QR code (opens the normal festival page). */
    var QR_CODE = { u: ['ucr-hub', 'signage'] };
    if (!sm && sk && !sk[2] && QR_CODE[sk[1]] && !SHARE_APP[sk[1]]) { gcfg.campaign_source = QR_CODE[sk[1]][0]; gcfg.campaign_medium = QR_CODE[sk[1]][1]; gcfg.campaign_name = 'chanukah2026'; gcfg.campaign_content = 'festival'; }
    window.gtag('config', GA4_ID, gcfg);
    var gtagLoaded = [].some.call(document.scripts, function (sc) { return /googletagmanager\.com\/gtag\/js/.test(sc.src || ''); });
    if (!gtagLoaded) {
      var ga = document.createElement('script');
      ga.async = true;
      ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
      (document.head || document.documentElement).appendChild(ga);
    }
  }

  /* Dec 15, 2026 (speed): the campaign page's numbers. header.js normally asks the Apps Script for them in the page's
     <head>; if it didn't (an older cached header.js), ask now, alongside matching-2026.js, instead of after it. */
  if (page.file === 'matching-2026.js' && !window.AMC26_PRE && window.fetch) {
    try {
      var AMC26_API = 'https://script.google.com/macros/s/AKfycbx3Z5vbbWZe9Up8Mqhmb6VO43123zp5NSJ612cavhiTP1mqftf-0gAnmUvhUx-4njA/exec';
      window.AMC26_PRE = { api: AMC26_API, t: Date.now(), p: fetch(AMC26_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow', cache: 'no-store', body: JSON.stringify({ action: 'campaignStats' }) }).then(function (r) { return r.json(); }) };
      window.AMC26_PRE.p.then(null, function () {});
    } catch (e) {}
  }
  load(page.file);
  if (window.console) console.log('[' + SITE + '] ' + V + ' aid ' + aid + ' -> ' + page.file);
})();
