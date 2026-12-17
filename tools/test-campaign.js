/* Tests for the Annual Matching Campaign page (7739262): matching-2026.js (the campaign page) and the
   campaign options in donate-2026.js (split payments, donor wall name, anonymous). Also checks that the
   regular Donate page (7643000) shows none of the campaign options.
   Fake Stripe.js, fake Apps Scripts and a fake ChabadOne form. Nothing real is called.
   Run from the repo root: node tools/test-campaign.js */
'use strict';
var fs = require('fs'), path = require('path');
var jsdom = require('jsdom');
var JSDOM = jsdom.JSDOM;
var ROOT = path.join(__dirname, '..');
var PAGES_BASE = 'https://virtualshliach.github.io/riverside-footer/';
function testSrc(s) {
  return s.replace(/ENDPOINT: '[^']*',/, "ENDPOINT: 'https://script.google.com/macros/s/TESTDEPLOY/exec',")
    .replace(/PUBLISHABLE_KEY: '[^']*',/, "PUBLISHABLE_KEY: 'pk_test_abc',")
    .replace(/CAMPAIGN_API: '[^']*'/, "CAMPAIGN_API: 'https://script.google.com/macros/s/CAMPAIGN/exec'");
}
var DONATE = testSrc(fs.readFileSync(path.join(ROOT, 'donate-2026.js'), 'utf8'));
var MATCHING = fs.readFileSync(path.join(ROOT, 'matching-2026.js'), 'utf8').replace(/API: '[^']*'/, "API: 'https://script.google.com/macros/s/CAMPAIGN/exec'");
var HEADER = fs.readFileSync(path.join(ROOT, 'header.js'), 'utf8');
var FOOTER = fs.readFileSync(path.join(ROOT, 'footer.js'), 'utf8');

var pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m); } }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

var CAMP = 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7739262/jewish/2026-Annual-Matching-Campaign.htm';
var DON = 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7643000/jewish/Donate-20.htm';
var FIELDS = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
function coForm(id) {
  return '<div id="formContainer"><form id="' + id + '" class="userform-form"><ul>' +
    FIELDS.map(function (i) { return '<li><input id="input_' + i + '" type="text"></li>'; }).join('') +
    '<li><button id="input_2" type="button">Submit</button></li></ul></form></div>';
}
function shell(aid, head, tail) {
  return '<!doctype html><html><head>' + (head || '') + '</head><body><div id="co_content_container"><div class="clearfix">' +
    '<div class="article-header"><h1 class="article-header__title">2026 Annual Matching Campaign</h1></div>' + coForm(aid) +
    '</div></div><script>window.Co = { ArticleId: ' + aid + ' };</script>' + (tail || '') + '</body></html>';
}
var STATS = { ok: true, goal: 772000, raised: 1000, donors: 3, match: 2, start: '2026-12-15T10:00:00-08:00', end: '2026-12-17T22:00:00-08:00',
  matchers: [{ level: 'Partner', names: ['The Gold Family'] }, { level: 'Visionary', names: [] }],
  wall: [{ n: 'Anonymous', a: 720, k: '' }, { n: 'The Cohen Family', a: 864, k: 'monthly', d: 'In honor of Sam' }] };

function fakes(w, T) {
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.fetch = function (u, o) {
    var b = o && o.body ? JSON.parse(o.body) : { action: 'GET' };
    T.posts.push({ url: String(u), body: b });
    var r = { ok: true };
    if (/CAMPAIGN/.test(u) && b.action === 'campaignStats') r = STATS;
    else if (b.action === 'start') r = { ok: true, id: 'pi_T1', clientSecret: 'pi_T1_secret_x', mode: b.mode, features: ['fee', 'address', 'note', 'optin', 'split', 'wall'] };
    else if (b.action === 'finish') r = { ok: true, status: 'succeeded', receipt: true, method: 'Visa ending 4242' };
    return Promise.resolve({ json: function () { return Promise.resolve(r); } });
  };
  w.Stripe = function () {
    return {
      elements: function () { return { fetchUpdates: function () { return Promise.resolve({}); },
        create: function () { var h = {}; return { on: function (ev, fn) { h[ev] = fn; }, mount: function () { setTimeout(function () { h.ready && h.ready(); }, 5); }, destroy: function () {} }; } }; },
      confirmPayment: function () { return Promise.resolve({ paymentIntent: { id: 'pi_T1', status: 'succeeded' } }); }
    };
  };
  /* the hidden ChabadOne copy: give it the form and record what was sent */
  new w.MutationObserver(function (ms) {
    ms.forEach(function (m) {
      [].forEach.call(m.addedNodes, function (n) {
        if (n.tagName !== 'IFRAME') return;
        setTimeout(function () {
          var d = n.contentDocument;
          if (!d.documentElement) d.appendChild(d.createElement('html'));
          if (!d.body) d.documentElement.appendChild(d.createElement('body'));
          d.body.innerHTML = coForm('x');
          d.getElementById('input_2').addEventListener('click', function () {
            T.co = {};
            FIELDS.forEach(function (i) { T.co['input_' + i] = d.getElementById('input_' + i).value; });
          });
          n.onload && n.onload();
        }, 10);
      });
    });
  }).observe(w.document.body || w.document, { childList: true, subtree: true });
}
function unit(url, aid, scripts) {
  var dom = new JSDOM(shell(aid), { url: url, runScripts: 'dangerously', pretendToBeVisual: true });
  var w = dom.window, T = { posts: [], errors: [] };
  w.console.log = function () {};
  w.console.error = function () { T.errors.push([].join.call(arguments, ' ')); };
  w.addEventListener('error', function (e) { T.errors.push(e.message); });
  fakes(w, T);
  scripts.forEach(function (src) { var s = w.document.createElement('script'); s.textContent = src; w.document.body.appendChild(s); });
  return wait(60).then(function () { return { w: w, d: w.document, T: T }; });
}
function btn(p, text) { return [].filter.call(p.d.querySelectorAll('#dn26 button'), function (b) { return b.textContent.trim() === text; })[0]; }
async function details(p) {
  [['first', 'Test'], ['last', 'Donor'], ['email', 'test@example.com'], ['addr1', '1 Main St'], ['city', 'Riverside'], ['state', 'CA'], ['zip', '92501']]
    .forEach(function (f) { p.d.getElementById('dn26-' + f[0]).value = f[1]; });
}
function startOf(p) { return p.T.posts.filter(function (x) { return x.body.action === 'start'; })[0]; }

/* the whole page: real header.js, footer.js, matching-2026.js and donate-2026.js served from this repo */
function full(url, aid) {
  var errors = [], requests = [];
  class RepoLoader extends jsdom.ResourceLoader {
    fetch(u) {
      requests.push(u);
      if (u.indexOf(PAGES_BASE) === 0) {
        var rel = decodeURIComponent(u.slice(PAGES_BASE.length).split('?')[0]);
        var file = path.join(ROOT, rel);
        if (rel === 'donate-2026.js') return Promise.resolve(Buffer.from(DONATE));
        if (rel === 'matching-2026.js') return Promise.resolve(Buffer.from(MATCHING));
        if (file.indexOf(ROOT) === 0 && fs.existsSync(file)) return Promise.resolve(Buffer.from(fs.readFileSync(file, 'utf8')));
        return Promise.reject(new Error('404 ' + u));
      }
      return Promise.resolve(Buffer.from(''));
    }
  }
  var T = { posts: [] };
  var dom = new JSDOM(shell(aid, '<script src="' + PAGES_BASE + 'header.js"></script>',
    '<script>window.__before = getComputedStyle(document.body).opacity;</script><script src="' + PAGES_BASE + 'footer.js"></script>'), {
    url: url, runScripts: 'dangerously', resources: new RepoLoader(), pretendToBeVisual: true,
    beforeParse: function (w) {
      w.console.log = function () {};
      w.console.error = function () { errors.push([].join.call(arguments, ' ')); };
      w.addEventListener('error', function (e) { errors.push(e.message); });
      fakes(w, T);
    }
  });
  return wait(900).then(function () { return { w: dom.window, d: dom.window.document, errors: errors, requests: requests, T: T }; });
}

(async function () {
  console.log('loader: footer.js and header.js');
  ok(/'7739262': \{ file: 'matching-2026\.js', cover: '#082739', coverId: 'amc26-cover' \}/.test(FOOTER), 'footer.js loads matching-2026.js on 7739262 (navy cover amc26-cover)');
  ok(/'7739262': \{ coverId: 'amc26-cover', cover: '#082739' \}/.test(HEADER), 'header.js covers 7739262 the same way');
  ok(!/7739262/.test(FOOTER.replace(/'7739262': \{ file: 'matching-2026\.js'[^}]*\}/, '').replace(/\/\*[\s\S]*?\*\//g, '')), 'no other footer.js entry for 7739262');
  var PV = /var V = '([0-9-]+[a-z])'/.exec(FOOTER);
  ok(/VERSION = 'matching-2026 2026-12-1\d[a-z]'/.test(MATCHING), 'matching-2026.js has a VERSION');
  ok(!/sk_live_|sk_test_|rk_live_/.test(MATCHING + DONATE), 'no secret keys in the campaign files');
  ok(!/CAMP_ADMIN_PASSWORD\s*[:=]\s*'/.test(fs.readFileSync(path.join(ROOT, 'matching-2026.js'), 'utf8')), 'no admin password in the page code');

  console.log('regular Donate page (7643000) has none of the campaign options');
  var d1 = await unit(DON, '7643000', [DONATE]);
  ok(d1.d.getElementById('dn26'), 'Donate form drawn');
  ok(!d1.d.querySelector('#dn26 .dn-split') && !d1.d.querySelector('#dn26 .dn-splitrow'), 'no Split payments');
  ok(!d1.d.getElementById('dn26-wall') && !d1.d.getElementById('dn26-anon'), 'no donor wall name or anonymous');
  ok(d1.d.querySelector('#dn26 .dn-funds'), '"Apply my gift to" still there');
  ok(btn(d1, '$18') && btn(d1, '$500'), 'its own amounts ($18 ... $500)');
  btn(d1, '$100').click(); btn(d1, 'Continue').click(); await details(d1);
  d1.d.querySelector('#dn26 .dn-gold').click(); await wait(80);
  var s1 = startOf(d1);
  ok(s1 && s1.body.installments === undefined && s1.body.wall === undefined && s1.body.anon === undefined, 'start sends no installments, wall or anon');
  d1.d.querySelector('#dn26 .dn-gold').click(); await wait(400);
  ok(d1.T.co && d1.T.co.input_13 === '' && d1.T.co.input_14 === '' && d1.T.co.input_15 === '', 'ChabadOne copy leaves input_13 to input_15 alone');
  ok(!d1.T.posts.some(function (x) { return x.body.action === 'campaignPaid'; }), 'the campaign Apps Script is not told');
  ok(d1.T.errors.length === 0, 'no errors (' + d1.T.errors.join(' | ') + ')');

  console.log('campaign page form (7739262): split payments');
  var c1 = await unit(CAMP, '7739262', [DONATE]);
  ok(!c1.d.querySelector('#dn26 .dn-funds'), 'no "Apply my gift to" (every gift goes to the campaign)');
  ok(btn(c1, '$180') && btn(c1, '$3,600'), 'campaign amounts $180 ... $3,600');
  var sp = c1.d.querySelector('#dn26 .dn-split');
  ok(sp && c1.d.querySelector('#dn26 .dn-splitrow').hidden, 'Split button there, payment counts hidden until picked');
  sp.click();
  ok(!c1.d.querySelector('#dn26 .dn-splitrow').hidden, 'Split shows 3 / 6 / 10 / 12');
  c1.d.querySelector('#dn26 .dn-splitrow button[data-n="6"]').click();
  btn(c1, '$1,800').click();
  var yl = [].filter.call(c1.d.querySelectorAll('#dn26 *'), function (e) { return /6 monthly payments of \$300/.test(e.textContent) && !e.children.length; })[0];
  ok(yl && /doubled to \$3,600/.test(yl.textContent), 'shows "$1,800 in 6 monthly payments of $300 · doubled to $3,600"');
  c1.d.querySelector('#dn26 .dn-chk input, #dn26 input[type=checkbox]').click();
  var dn = c1.d.querySelector('#dn26 input[placeholder="Full name"]');
  ok(dn, 'dedication field on the campaign form');
  dn.value = 'Grandma Ruth';
  btn(c1, 'Continue').click();
  ok(c1.d.getElementById('dn26-wall') && c1.d.getElementById('dn26-anon'), 'step 2 has donor wall name and anonymous');
  await details(c1);
  c1.d.getElementById('dn26-wall').value = 'The Test Family';
  c1.d.querySelector('#dn26 .dn-gold').click(); await wait(80);
  var s2 = startOf(c1);
  ok(s2 && s2.body.mode === 'monthly' && Number(s2.body.amount) === 300, 'Stripe: a $300 monthly gift (' + (s2 && s2.body.mode + ' ' + s2.body.amount) + ')');
  ok(s2 && Number(s2.body.installments) === 6, 'installments 6 sent (the Apps Script ends it after 6 payments)');
  ok(s2 && s2.body.wall === 'The Test Family' && s2.body.anon === false && s2.body.tag === 'matching-2026', 'wall name, anon false and tag matching-2026 sent');
  ok(/In honor of Grandma Ruth|Grandma Ruth/.test(JSON.stringify(s2 && s2.body)), 'dedication sent');
  c1.d.querySelector('#dn26 .dn-gold').click(); await wait(500);
  ok(c1.T.co && /Split - 6 monthly payments of 300(\.00)? \(1800(\.00)? total\)/.test(c1.T.co.input_7), 'ChabadOne Frequency: "' + (c1.T.co && c1.T.co.input_7) + '"');
  ok(c1.T.co && c1.T.co.input_13 === 'The Test Family' && c1.T.co.input_15 === '6' && /no|^$/i.test(c1.T.co.input_14), 'ChabadOne wall name, installments 6, anonymous no');
  ok(c1.T.co && /Grandma Ruth/.test(c1.T.co.input_9), 'ChabadOne dedication: "' + (c1.T.co && c1.T.co.input_9) + '"');
  var cp = c1.T.posts.filter(function (x) { return x.body.action === 'campaignPaid'; })[0];
  ok(cp && /CAMPAIGN/.test(cp.url) && cp.body.id === 'pi_T1' && cp.body.installments === 6 && cp.body.wall === 'The Test Family', 'campaign Apps Script told: campaignPaid pi_T1, 6 payments, wall name');
  var th = c1.d.getElementById('dn26').textContent;
  ok(/6 monthly payments of \$300/.test(th) && /counts as \$3,600/.test(th), 'thank-you: 6 payments of $300, counts as $3,600');
  ok(/\$300 a month \(\$1,800 over 6\s*months\) counts as \$3,600 toward the campaign\s*today\./.test(th) && !/over 12/.test(th), 'thank-you: $300 a month ($1,800 over 6 months) counts as $3,600 toward the campaign today');
  ok(c1.T.errors.length === 0, 'no errors (' + c1.T.errors.join(' | ') + ')');

  console.log('campaign page form: anonymous and one-time');
  var c2 = await unit(CAMP, '7739262', [DONATE]);
  btn(c2, '$360').click(); btn(c2, 'Continue').click(); await details(c2);
  c2.d.getElementById('dn26-wall').value = 'Should not be used';
  c2.d.getElementById('dn26-anon').click();
  ok(c2.d.getElementById('dn26-wall').disabled, 'anonymous turns off the wall name');
  c2.d.querySelector('#dn26 .dn-gold').click(); await wait(80);
  var s3 = startOf(c2);
  ok(s3 && s3.body.mode !== 'monthly' && Number(s3.body.amount) === 360 && s3.body.anon === true && s3.body.wall === '' && s3.body.installments === undefined, 'one-time $360, anon true, no wall name, no installments');
  var c3 = await unit(CAMP, '7739262', [DONATE]);
  c3.d.querySelector('#dn26 .dn-split').click();
  c3.d.querySelector('#dn26 .dn-splitrow button[data-n="12"]').click();
  c3.d.getElementById('dn26-other').value = '30';   /* 12 payments of $2.50 */
  c3.d.getElementById('dn26-other').dispatchEvent(new c3.w.Event('input', { bubbles: true }));
  btn(c3, 'Continue').click();
  ok(/at least/.test(c3.d.getElementById('dn26').textContent), 'a split with payments under the minimum is stopped');

  console.log('campaign page (header.js + footer.js + matching-2026.js + donate-2026.js)');
  var f = await full(CAMP, '7739262');
  var root = f.d.getElementById('amc26');
  ok(f.w.__before === '0', 'old page hidden before footer.js runs');
  ok(root && root.parentNode === f.d.getElementById('co_content_container'), 'campaign page drawn at the top of the content');
  ok(!f.d.getElementById('amc26-cover') && f.w.getComputedStyle(f.d.body).opacity !== '0', 'cover removed, page visible');
  var ov = f.d.getElementById('amc26-ov');
  ok(ov && f.d.getElementById('dn26') && f.d.getElementById('dn26').parentNode.className === 'am-mbody' && ov.contains(f.d.getElementById('dn26')), 'gift form moved into the branded pop-up');
  ok(ov && ov.className !== 'on', 'pop-up closed until someone clicks Donate');
  ok(ov && ov.querySelector('.am-mh img') && /Annual Matching Campaign/.test(ov.querySelector('.am-mh').textContent), 'pop-up opens with the logo and campaign name (brand header)');
  f.d.querySelector('#amc26 .am-donw .am-btn').click();
  ok(ov.className === 'on' && /amc26-lock/.test(f.d.body.className), 'Donate now opens the pop-up');
  ov.querySelector('.am-x').click();
  ok(ov.className === '', 'the close button closes it');
  f.d.querySelectorAll('#amc26 .am-tier')[1].click();
  var onChip = f.d.querySelector('#dn26 .dn-chip.on');
  ok(ov.className === 'on' && onChip && onChip.textContent === '$1,800', 'a giving level opens the pop-up with that amount chosen ($1,800)');
  ov.querySelector('.am-x').click();
  ok(!/Pacific|year-end/i.test(f.d.getElementById('amc26').querySelector('h1').textContent) && /Building Jewish\sLife/.test(f.d.querySelector('#amc26 h1').textContent), 'banner headline is the theme (not renamed by the gift form)');
  ok(f.d.querySelectorAll('#amc26 .am-photo').length === 9 && /banner-barmitzvah\.webp/.test(f.d.querySelector('#amc26 .am-photo.on').src), 'banner shows the 9 photos (Rabbi Fuss, Dec 14), the bar mitzvah one on first');
  ok(f.requests.some(function (u) { return /donate-2026\.js\?v=/.test(u); }), 'matching-2026.js loaded donate-2026.js with the version stamp');
  var park = f.d.getElementById('formContainer');
  ok(park && /dn26-park/.test(park.className) && f.w.getComputedStyle(park).display !== 'none', 'ChabadOne form parked off-screen, never display:none');
  ok(/\$1,000/.test(root.querySelector('.am-raised').textContent) && /\$772,000/.test(root.querySelector('.am-raised small').textContent), 'progress from the Sheet: $1,000 raised of $772,000');
  ok(/3 donors/.test(root.querySelector('.am-meta').textContent), 'donor count shown under the progress bar');
  var lv = ['Partner', 'Guardian', 'Builder', 'Pillar', 'Founder', 'Visionary'].filter(function (l) { return /The Gold Family/.test(root.querySelector('.am-mgrid').textContent) ? true : root.querySelector('.am-mgrid').textContent.indexOf(l) > -1; });
  ok(lv.join(',') === 'Partner,Guardian,Builder,Pillar,Founder,Visionary', 'matcher levels in order: ' + lv.join(', '));
  var mn = [].map.call(root.querySelectorAll('.am-mtiers li .am-mnm'), function (x) { return x.textContent; });
  ok(mn.join('|') === 'Marla Blumenthal|The Gold Family' && !root.querySelector('.am-mgrid .am-lvl') && !/\$|match\b/i.test(root.querySelector('.am-mgrid').textContent) && /Doubled by our matchers/i.test(root.querySelector('.am-matchers').textContent) && !/Thank you to our matchers|generous matchers/.test(root.querySelector('.am-matchers').textContent), 'matcher names A to Z within their level, memorial line, no amounts (Dec 16: grouped by recognition level): ' + mn.join('|'));
  var tl = [].map.call(root.querySelectorAll('.am-mtiers .am-mtl'), function (x) { return x.textContent; });
  ok(tl.join('|') === 'Partners', 'Dec 16: only levels with names show; unassigned matchers and Marla Blumenthal show as Partners: ' + tl.join('|'));
  ok(/In loving memory of\s+Robert Blumenthal/.test(root.querySelector('.am-mtiers li .am-mmem').textContent) && root.querySelectorAll('.am-mtiers li').length === 2, 'Marla Blumenthal is listed once (Dec 15) with the italic line In loving memory of Robert Blumenthal beneath her name');
  ok(/Installment plans available/.test(root.textContent), '"(Installment plans available)" note');
  ok(/The Cohen Family/.test(root.querySelector('.am-dgrid').textContent) && /In honor of Sam/.test(root.querySelector('.am-dgrid').textContent) && /3 Donors/.test(root.textContent), 'donor wall with dedication, donor count as the heading');
  ok(!/Monthly|Split/.test(root.querySelector('.am-dgrid').textContent), 'donor wall shows only the total, no Monthly or Split label');
  ok(root.querySelector('.am-teams') && root.querySelector('.am-tabs#amc26-teams') && root.querySelectorAll('.am-tabs .am-tab').length === 2 && !/Give together/.test(root.textContent) && /Start a team/.test(root.querySelector('.am-teams').textContent), 'Teams is a tab next to Donors (tabs hold id amc26-teams), with Start a team');
  ok(f.d.getElementById('amc26-tm') && f.d.getElementById('dn26-team'), 'start-a-team pop-up and the gift form team choice exist');
  ok(/if \(!S\.loaded\)/.test(fs.readFileSync(path.join(ROOT, 'matching-2026.js'), 'utf8')) && /REFRESH_S: 12/.test(fs.readFileSync(path.join(ROOT, 'matching-2026.js'), 'utf8')), 'numbers show a loading shimmer, never $0, until the Sheet answers; refresh every 12 s');
  ok(!root.querySelector('.am-why > img') && /1,500\b/.test(root.querySelector('.am-slider').textContent) && /2,054\b/.test(root.querySelector('.am-slider').textContent) && /Thousands joined/.test(root.querySelector('.am-slider').textContent) && /13,415/.test(root.querySelector('.am-slider').textContent), 'impact graphic replaced by the stories slider, which carries its four numbers');
  ok(!root.querySelector('.am-quote') && /beautiful angel/.test(root.querySelector('.am-slider').textContent) && root.querySelector('.am-slider .am-qn') && root.querySelector('.am-slider .am-qn').textContent === '*Names changed to protect privacy.' && /^Jennifer M\.\*$/.test(root.querySelector('.am-slider blockquote cite').textContent), 'hospital quote moved into the first story slide, with the privacy note on its own line ("*Names changed to protect privacy.", Dec 15)');
  ok(!root.querySelector('.am-yr') && !/A year of firsts/.test(root.textContent), '2026 at a glance removed (Rabbi Fuss, Dec 14)');
  ok(root.querySelectorAll('.am-slider .am-slide').length === 7 && root.querySelectorAll('.am-slider .am-slide.on').length === 1 && /18 babies born into our community/.test(root.querySelector('.am-slider').textContent) && !/33families/.test(root.textContent), 'seven program stories in the slider, one showing; 33 families card gone');
  var txt = root.textContent;
  ok(!/year-end|year end|Pacific|in need|keep our doors open|personal care/i.test(txt + root.innerHTML), 'none of the words Rabbi Fuss asked to avoid');
  ok(/Building Jewish\sLife/.test(txt) && /One Light at a Time/.test(txt) && /20-3027497/.test(txt), 'theme and Tax ID on the page');
  ok(f.errors.length === 0, 'no errors (' + f.errors.join(' | ') + ')');

  console.log('office admin page (7739373)');
  var ADMIN = fs.readFileSync(path.join(ROOT, 'campaign-admin-2026.js'), 'utf8');
  ok(/'7739373': \{ file: 'campaign-admin-2026\.js', cover: '#ffffff', coverId: 'amca-cover' \}/.test(FOOTER) &&
    /'7739373': \{ coverId: 'amca-cover', cover: '#ffffff' \}/.test(HEADER), 'footer.js and header.js list the admin page');
  ok(!/password\s*[:=]\s*'[^']+'/i.test(ADMIN), 'no password in the admin page code');
  ok(/noindex/.test(ADMIN), 'admin page asks search engines not to index it');
  ok(/'updateGift'/.test(ADMIN) && /'updateMatcher'/.test(ADMIN) && /Back to check, cash and other ways to pay/.test(ADMIN), 'office page can edit gifts and matchers, and go back from the card option');
  ok(/'removeOnline'/.test(ADMIN) && /'restoreOnline'/.test(ADMIN) && /Removed gifts/.test(ADMIN), 'office page can remove an online gift from the wall and total, and put it back');
  ok(/'addTeam'/.test(ADMIN) && /'updateTeam'/.test(ADMIN) && /'deleteTeam'/.test(ADMIN) && /By team/.test(ADMIN), 'office page has a Teams tab (add, edit, delete) and a By team report');
  ok(/'emailCaptain'/.test(ADMIN) && /Email the captain their team link/.test(ADMIN), 'office can email the captain their links');
  ok(/team-edit=/.test(fs.readFileSync(path.join(ROOT, 'matching-2026.js'), 'utf8')) && /'teamEdit'/.test(fs.readFileSync(path.join(ROOT, 'matching-2026.js'), 'utf8')), 'captain private edit link opens Edit your team');
  var AURL = 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7739373/jewish/Campaign-Office.htm';
  var DATA = { settings: { goal: 772000, start: '2026-12-15T10:00:00-08:00', end: '2026-12-17T22:00:00-08:00', match: 2, months: 12, extra: 0 },
    totals: { raised: 2000, online: 0, manual: 2000, count: 1, monthly: 0, split: 0 },
    levels: [['Visionary', 50000], ['Partner', 3600]], methods: ['Check', 'Cash', 'Pledge', 'Other'], schedules: ['One time', 'Monthly', 'Split'],
    gifts: [{ src: 'Manual', key: 'M1', row: 2, date: '2026-12-11 12:00', day: '2026-12-11', type: 'One time', method: 'Check', payments: 1, amount: 1000, pledge: 1000, counts: 2000, name: 'A B', shown: 'A B', email: '', ded: 'In honor of C' }],
    matchers: [] };
  var adom = new JSDOM('<!doctype html><html><head></head><body><div id="co_content_container"><div class="article-header"><h1>Campaign Office</h1></div></div><script>window.Co={ArticleId:7739373};</script></body></html>',
    { url: AURL, runScripts: 'dangerously', pretendToBeVisual: true });
  var aw = adom.window, AP = [];
  aw.console.log = function () {};
  aw.fetch = function (u, o) {
    var b = JSON.parse(o.body); AP.push(b);
    var r = b.pw !== 'right' ? { ok: false, auth: false, error: 'Wrong password.' } : { ok: true, data: DATA };
    return Promise.resolve({ json: function () { return Promise.resolve(r); } });
  };
  aw.open = function (u) { AP.push({ opened: u }); };
  var as = aw.document.createElement('script'); as.textContent = ADMIN.replace(/var API = '[^']*'/, "var API = 'https://script.google.com/macros/s/CAMPAIGN/exec'"); aw.document.body.appendChild(as);
  await wait(50);
  var ad = aw.document;
  ok(ad.getElementById('amca-pw') && !ad.querySelector('#amca .a-kpis'), 'asks for the password first, shows nothing else');
  ad.getElementById('amca-pw').value = 'nope'; ad.querySelector('#amca .a-login .a-btn').click(); await wait(50);
  ok(/Wrong password/.test(ad.getElementById('amca').textContent) && !ad.querySelector('#amca .a-kpis'), 'wrong password: refused by the Apps Script, stays on sign-in');
  ok(!aw.sessionStorage.getItem('amca-pw'), 'a wrong password is not kept');
  ad.getElementById('amca-pw').value = 'right'; ad.querySelector('#amca .a-login .a-btn').click(); await wait(50);
  ok(ad.querySelector('#amca .a-kpis') && /\$2,000/.test(ad.querySelector('#amca .a-kpis').textContent), 'right password: dashboard with totals');
  var sels = ad.querySelectorAll('#amca .a-card select');
  var methodSel = sels[0], schedSel = sels[1], dedSel = sels[2];
  ok([].map.call(methodSel.options, function (o) { return o.value; }).join(',') === 'Card,Check,Cash,Pledge,Other', 'payment methods: card plus the offline ones');
  function setv(elm, v) { elm.value = v; elm.dispatchEvent(new aw.Event('change', { bubbles: true })); }
  setv(methodSel, 'Card');
  ok(/Open the gift form/.test(ad.getElementById('amca').textContent), 'Credit card shows "Open the gift form to charge a card"');
  [].filter.call(ad.querySelectorAll('#amca button'), function (b) { return /Open the gift form/.test(b.textContent); })[0].click();
  ok(AP.some(function (x) { return x.opened && /aid\/7739262\/.*#amc26-give$/.test(x.opened); }), 'it opens the campaign gift form (Stripe + ChabadOne + Sheet)');
  setv(methodSel, 'Check'); setv(schedSel, 'Split');
  var ins = ad.querySelectorAll('#amca .a-card input.a-in');
  function byPh(ph) { return [].filter.call(ins, function (i) { return i.placeholder === ph; })[0]; }
  var txt = [].filter.call(ins, function (i) { return i.type === 'text' && !i.placeholder; });
  txt[0].value = 'Dan'; txt[1].value = 'Levi';
  byPh('0.00').value = '250'; byPh('0.00').dispatchEvent(new aw.Event('input', { bubbles: true }));
  ad.querySelector('#amca input[type=number]').value = '4';
  setv(dedSel, 'In memory of'); byPh('Name').value = 'Esther Levi';
  byPh('Name').dispatchEvent(new aw.Event('input', { bubbles: true }));
  ok(/\$250 × 4 payments = \$1,000 → counts as \$2,000/.test(ad.querySelector('#amca .a-sum').textContent), 'shows how it counts: $250 × 4 = $1,000 → $2,000');
  [].filter.call(ad.querySelectorAll('#amca button'), function (b) { return b.textContent === 'Add this gift'; })[0].click(); await wait(50);
  var addG = AP.filter(function (x) { return x.op === 'addGift'; })[0];
  ok(addG && addG.pw === 'right' && addG.data.method === 'Check' && addG.data.schedule === 'Split' && Number(addG.data.payments) === 4 && addG.data.amount === 250,
    'addGift: Check, Split × 4, $250 each');
  ok(addG && addG.data.ded === 'In memory of Esther Levi' && addG.data.first === 'Dan' && addG.data.matched === 'yes', 'addGift carries the dedication, name and matched');
  ad.querySelector('#amca .a-tab[data-t=gifts]').click();
  ok(/In honor of C/.test(ad.getElementById('amca').textContent), 'All gifts shows the dedication column');
  ad.querySelector('#amca .a-tab[data-t=reports]').click();
  ok(/By day/.test(ad.getElementById('amca').textContent) && /By donor/.test(ad.getElementById('amca').textContent), 'reports by day, method, type and donor');

  console.log('Chabad at UCR team restored (Dec 16, 2026, 2026-12-16i): any UCR team id opens UCR page 7762108, never our Stripe form; one UCR card; not counted; no doubling');
  var savedStats = STATS;
  var UCR_URL = 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7762108/jewish/Chabad-at-UCR-Annual-Matching-Campaign.htm';
  async function ucrCase(hash) {
    STATS = Object.assign({}, savedStats, { raised: 1500, donors: 4,
      teams: [{ id: 'chabad-at-ucr', name: 'Chabad at UCR', captain: 'Rabbi Mendel & Chani Kleyman', goal: 5000, raised: 0, donors: 0 },
              { id: 'fuss-boys', name: 'Fuss Boys', captain: 'Shalom Fuss', goal: 1000, raised: 100, donors: 1 },
              { id: 'chabad-on-campus-at-ucr', name: 'Chabad on Campus at UCR', captain: 'Mendel Kleyman', goal: 5000, raised: 500, donors: 1 }],
      wall: [{ n: 'Anonymous', a: 720, k: '' }, { n: 'The Cohen Family', a: 864, k: 'monthly' }, { n: 'Test UCR Friend', a: 500, k: '', tm: 'chabad-on-campus-at-ucr' }, { n: 'Test Boys Friend', a: 100, k: '', tm: 'fuss-boys' }] });
    var p = await full(CAMP + hash, '7739262');
    STATS = savedStats;
    p.opened = [];
    var A = p.w.HTMLAnchorElement.prototype;
    A.click = function () { p.opened.push(this.href); };   /* records the link a Give button opens (no navigation in the test) */
    return p;
  }
  function ovOn(p) { var o = p.d.getElementById('amc26-ov'); return !!o && /\bon\b/.test(o.className); }
  function vis(n) { for (; n && n.nodeType === 1; n = n.parentNode) if (n.hidden) return false; return true; }

  /* main view (no hash) */
  var u0 = await ucrCase('');
  ok(u0.errors.length === 0, 'no errors (no hash)' + (u0.errors.length ? ': ' + u0.errors[0] : ''));
  ok(!vis(u0.d.querySelector('.am-ucr')) && !u0.d.getElementById('amc26').classList.contains('am-ucrv'), 'main view: UCR panel and family line hidden');
  ok(/\$1,000/.test(u0.d.querySelector('.am-raised').textContent) && /3 donors/.test(u0.d.querySelector('.am-meta').textContent), 'main total leaves UCR gifts out ($1,500 - $500 = $1,000, 3 donors)');
  var tc = [].slice.call(u0.d.querySelectorAll('.am-team'));
  var ucrCards = tc.filter(function (c) { return /UCR/.test(c.textContent); });
  ok(tc.length === 2 && ucrCards.length === 1, 'Teams tab: exactly one UCR card (2 cards: Fuss Boys + UCR, got ' + tc.length + ')');
  ok(ucrCards.length === 1 && ucrCards[0].id === 'amc26-team-chabad-on-campus-at-ucr' && /Chabad on Campus at UCR/.test(ucrCards[0].textContent) && /\$500/.test(ucrCards[0].textContent) && !/Chabad at UCR\b(?! )/.test(ucrCards[0].querySelector('b').textContent.replace('Chabad on Campus at UCR', '')), 'the one UCR card is Mendel\u2019s new team (Chabad on Campus at UCR, $500), the empty older duplicate is hidden');
  var tn = u0.w.CFCampaign.teamsNow().list.map(function (t) { return t.id; });
  ok(tn.length === 1 && tn[0] === 'fuss-boys', 'our Stripe form is offered only non-UCR teams (' + tn.join(',') + ')');
  var ucrGive = ucrCards[0] && [].filter.call(ucrCards[0].querySelectorAll('button'), function (b) { return /Give/.test(b.textContent); })[0];
  ucrGive.click(); await wait(80);
  ok(u0.opened.length === 1 && u0.opened[0] === UCR_URL && !ovOn(u0), 'UCR card Give opens page 7762108 in a new tab, our Stripe pop-up stays closed');
  var fbGive = [].filter.call(tc.filter(function (c) { return /Fuss Boys/.test(c.textContent); })[0].querySelectorAll('button'), function (b) { return /Give/.test(b.textContent); })[0];
  fbGive.click(); await wait(300);
  ok(u0.opened.length === 1 && ovOn(u0), 'a regular team still gives on our own form');
  var sel = u0.d.getElementById('dn26-team');
  if (sel) ok(![].some.call(sel.options, function (o) { return /ucr/i.test(o.value + ' ' + o.textContent); }), 'our Stripe form team list has no UCR option');

  /* UCR view through either UCR team id */
  for (var hh of ['#team=ucr', '#team=chabad-on-campus-at-ucr', '#team=chabad-at-ucr']) {
    var p = await ucrCase(hh), lab = ' (' + hh + ')';
    ok(p.errors.length === 0, 'no errors' + lab + (p.errors.length ? ': ' + p.errors[0] : ''));
    ok(p.d.getElementById('amc26').classList.contains('am-ucrv') && vis(p.d.querySelector('.am-ucr')) && vis(p.d.querySelector('.am-ucrc')), 'UCR view opens with the UCR card' + lab);
    ok(/Chabad on Campus at UCR/.test(p.d.querySelector('.am-ucrc').textContent) && /\$500/.test(p.d.querySelector('.am-ucrc').textContent) && /1 donor/.test(p.d.querySelector('.am-ucrc').textContent), 'UCR card shows the one UCR team with all UCR gifts' + lab);
    var fam = p.d.querySelector('.am-ucrfam');
    ok(fam && vis(fam) && fam.textContent === 'Chabad at UCR is proudly part of the Chabad Jewish Center of Riverside family.', 'quiet family line at the bottom of the UCR view' + lab);
    ok(!/auspices|affiliate/i.test(p.d.getElementById('amc26').textContent), 'never "auspices" or "affiliate"' + lab);
    var visTxt = [].filter.call(p.d.querySelectorAll('#amc26 p, #amc26 h1, #amc26 h2, #amc26 .am-btn, #amc26 small'), vis).map(function (n) { return n.textContent; }).join(' | ');
    ok(!/doubled|double my gift|match/i.test(visTxt), 'UCR_MATCHED false: no doubling claim visible in the UCR view' + lab);
    var b = [].filter.call(p.d.querySelectorAll('#amc26 button.am-btn'), function (x) { return vis(x) && /Give to Chabad at UCR/.test(x.textContent); })[0];
    ok(!!b, 'main button reads Give to Chabad at UCR' + lab);
    if (b) { b.click(); await wait(80); }
    ok(p.opened.length === 1 && p.opened[0] === UCR_URL && !ovOn(p), 'Give opens page 7762108, never our Stripe pop-up' + lab);
    var links = [].filter.call(p.d.querySelectorAll('.am-ucrc a'), function (a) { return /Give/.test(a.textContent); });
    ok(links.length === 1 && links[0].href === UCR_URL && links[0].target === '_blank', 'card link goes to 7762108 in a new tab' + lab);
  }
  ok(/teamUrl\(id\) \{ return 'https:\/\/www\.jewishriverside\.com\/matching#team=' \+ \(isUcr\(id\) \? 'ucr' : id\)/.test(MATCHING), 'UCR team share link is the short jewishriverside.com/matching#team=ucr');
  ok(/UCR_MATCHED: false,/.test(MATCHING) && /var UCR_MATCHED = false;/.test(FOOTER), 'UCR_MATCHED false in matching-2026.js and footer.js');
  ok(/TEAM_NOT_COUNTED_NAME: \/\\bucr\\b\/i,/.test(MATCHING), 'TEAM_NOT_COUNTED_NAME kept');
  ok(!/proudly part of the Chabad Jewish Center/.test(FOOTER), 'family line is not added by footer.js (so never on 7762108, 3726919 or jewishucr.com)');
  ok(/phone-hero-v11/.test(FOOTER), 'footer.js keeps the approved phone-hero-v11 CSS for 7762108');

  /* 2026-12-16j: page 7762108 closing note and SUBMIT button centered (CSS scoped to 7762108, id jr-ucr7762108-c) */
  (function () {
    var start = FOOTER.indexOf('  /* Dec 16, 2026 (Rabbi Fuss): Chabad at UCR campaign donate page 7762108 only, desktop and phones');
    var end = FOOTER.indexOf('  /* Annual Matching Campaign announcement bar', start);
    var snip = FOOTER.slice(start, end);
    var html = '<!doctype html><html><head></head><body><form><ul class="form-section">' +
      '<li class="form-line" data-type="control_textarea"><label class="form-label form-label-left">Comments</label><div class="form-input"><textarea></textarea></div></li>' +
      '<li class="form-line" data-type="control_text"><div class="form-input-wide"><div class="form-html"><p>100% of your gift supports the educational programs of Chabad at UCR.</p><p>Chabad at UCR is proudly part of the Chabad Jewish Center of Riverside family.</p></div></div></li>' +
      '<li class="form-line" data-type="control_button"><div class="form-input-wide"><div class="form-buttons-wrapper" style="margin-left:206px"><button type="submit" class="form-submit-button">SUBMIT</button></div></div></li>' +
      '</ul></form></body></html>';
    function run(url) { var dm = new JSDOM(html, { url: url, runScripts: 'outside-only' }); dm.window.eval(snip); return dm.window.document; }
    var dd = run('https://www.jewishriverside.com/templates/articlecco_cdo/aid/7762108/jewish/Chabad-at-UCR-Annual-Matching-Campaign.htm');
    var css = (dd.getElementById('jr-ucr7762108-c') || {}).textContent || '';
    ok(!!css && /text-align:center !important/.test(css) && /margin:0 auto !important/.test(css), '7762108: centering CSS added once (jr-ucr7762108-c)');
    ok(dd.querySelector('li[data-type=control_text]').classList.contains('jr-ucr-c'), '7762108: closing note row tagged for centering');
    ok(dd.querySelector('li[data-type=control_button]').classList.contains('jr-ucr-sb') && dd.querySelector('.form-buttons-wrapper').classList.contains('jr-ucr-sb'), '7762108: SUBMIT row and its wrapper tagged for centering');
    ok(!dd.querySelector('li[data-type=control_textarea]').classList.contains('jr-ucr-c'), '7762108: other rows untouched');
    /* 2026-12-16k: live page has the site header's search button (type=submit) before the form; it must never be picked */
    var html2 = html.replace('<body>', '<body><div id="header"><div class="wrapper header-wrapper"><form id="MainSearchForm"><div class="co_global_submit"><button type="submit" class="button" value=" "></button></div></form><ul class="nav"><li><a href="#">YOUTH</a></li></ul></div></div>');
    var dm2 = new JSDOM(html2, { url: 'https://www.jewishriverside.com/templates/articlecco_cdo/aid/7762108/jewish/Chabad-at-UCR-Annual-Matching-Campaign.htm', runScripts: 'outside-only' }); dm2.window.eval(snip); var d2 = dm2.window.document;
    ok(!d2.documentElement.classList.contains('jr-ucr-sb') && !d2.body.classList.contains('jr-ucr-sb') && !d2.querySelector('#header.jr-ucr-sb, #header .jr-ucr-sb, #header .jr-ucr-c'), '7762108: site header, html and body never tagged (header search button ignored)');
    ok(d2.querySelector('li[data-type=control_button]').classList.contains('jr-ucr-sb') && d2.querySelector('.form-buttons-wrapper').classList.contains('jr-ucr-sb') && d2.querySelectorAll('.jr-ucr-sb').length === 3, '7762108: with the header present, only the SUBMIT row and its two wrappers are tagged');
    var other = run('https://www.jewishriverside.com/templates/articlecco_cdo/aid/7643000/jewish/Donate.htm');
    ok(!other.getElementById('jr-ucr7762108-c') && !other.querySelector('.jr-ucr-c, .jr-ucr-sb'), 'other pages: no centering CSS, nothing tagged');
  })();

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
