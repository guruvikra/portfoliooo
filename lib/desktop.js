// The desktop engine: window manager, apps, dock, Spotlight, Mission Control, clock and boot.
// Moved from the tested single-file Mac design (concept 21). It runs once, in the browser only.
import gsap from 'gsap';

/**
 * @param {import('@/data/profile').Profile} G  the portfolio content
 * @param {import('@/lib/github').GitHubData} GH  GitHub profile and hand-picked repos
 */
export function boot(G, GH) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Entrance animation for a list of items, run by the browser itself (Web Animations). gsap.from on many items reads each
  // item's style as it starts, which recalculates the whole page once per item; this never reads back, and opacity,
  // translate and scale run on the compositor. Each item ends at its normal style, like gsap.from.
  const EASE = { p2: 'cubic-bezier(.25,.46,.45,.94)', p3: 'cubic-bezier(.215,.61,.355,1)', expo: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.56,.64,1)', back2: 'cubic-bezier(.34,1.8,.64,1)' };
  function rise(els, { x = 0, y = 0, s = 1, d = .45, st = 0, delay = 0, e = 'p2' } = {}) {
    if (reduce) return;
    [...(typeof els === 'string' ? document.querySelectorAll(els) : els)].forEach((el, i) => el.animate(
      [{ offset: 0, opacity: 0, translate: `${x}px ${y}px`, scale: String(s) }],
      { duration: d * 1000, delay: (delay + i * st) * 1000, easing: EASE[e], fill: 'backwards' }));
  }
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches; if (fine) document.documentElement.classList.add('fine');
  const mq = matchMedia('(max-width:760px)'), isM = () => mq.matches;
  const IMG = (k) => `/work/${k}.webp`;
  const REF = { atai: 'atatus-ai', mcp: 'atatus-mcp', kelu: 'kelu', bq: 'beforequery', cn: 'counselnorth', oz: 'ozana', hc: 'hindocare', lp: 'lowerplane', tg: 'websites', atw: 'websites', nl: 'websites' };
  const TYPE = { 'atatus-ai': ['ai'], 'atatus-mcp': ['ai'], kelu: ['ai', 'saas'], beforequery: ['ai', 'saas'], counselnorth: ['ai', 'saas'], ozana: ['ai'], hindocare: ['erp'], lowerplane: ['saas'], websites: ['web'] };
  const LCOL = ['var(--acc)', '#8ec7f0', '#3ddc84', '#f0b45e'];
  const accHex = () => getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#3d8bff';
  const SK = G.layers.flatMap((l, i) => l.skills.map((s) => ({ ...s, layer: l.name, li: i })));
  const P = (k) => G.work.find((w) => w.key === k);
  const pad = (s, n) => esc(s) + ' '.repeat(Math.max(1, n - String(s).length));
  const host = (p) => p.url ? p.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : 'private client app';

  /* ---------- icons ---------- */
  const GL = {
    files: '<svg viewBox="0 0 24 24"><path d="M2.5 7.2c0-1.2.9-2.1 2.1-2.1h4.6l2 2h8.2c1.2 0 2.1.9 2.1 2.1v8.6c0 1.2-.9 2.1-2.1 2.1H4.6c-1.2 0-2.1-.9-2.1-2.1z" fill="#fff"/><path d="M2.5 10h19" stroke="#1a6dff" stroke-width="1.1" opacity=".4"/></svg>',
    term: '<b class="gt">&gt;_</b>',
    web: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.8" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M15.9 8.1l-2.6 5.2-5.2 2.6 2.6-5.2z" fill="#fff"/><circle cx="12" cy="12" r="1.1" fill="#1b6dff"/></svg>',
    notes: '<svg viewBox="0 0 24 24"><path d="M5 12h14M5 15.5h14M5 19h9" stroke="#c4b48a" stroke-width="1.3" stroke-linecap="round"/></svg>',
    skills: '<svg viewBox="0 0 24 24"><path d="M3 17l4.5-5.5 3.5 3 4-7 6 6.5" fill="none" style="stroke:var(--acc)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 20.5h18" stroke="#55555c"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2" fill="#fff"/><path d="M3.8 6.7l8.2 6.3 8.2-6.3" fill="none" stroke="#1d74ff" stroke-width="1.4"/></svg>',
    about: '<b class="gv2">GV</b>',
    lp: '<svg viewBox="0 0 24 24">' + [6, 12, 18].map((y) => [6, 12, 18].map((x) => `<rect x="${x - 2.3}" y="${y - 2.3}" width="4.6" height="4.6" rx="1.3" fill="#fff" opacity=".92"/>`).join('')).join('') + '</svg>',
    set: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="6.6"/></svg>',
    gh: '<svg viewBox="0 0 24 24"><path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.4 5.5l-2.8 13" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bin: '<svg viewBox="0 0 24 24"><path d="M5.5 7h13l-1.1 12.2c-.1 1-.9 1.8-1.9 1.8h-7c-1 0-1.8-.8-1.9-1.8z" fill="rgba(255,255,255,.3)" stroke="#fff" stroke-width="1"/><path d="M4 7h16M9.5 7V5h5v2M10 10.5v7M14 10.5v7" stroke="#fff" stroke-width="1.1" fill="none"/></svg>',
  };
  const ico = (k) => `<span class="ic ic-${k}">${GL[k]}</span>`;
  const FOLDER = '<svg viewBox="0 0 64 52"><path d="M2 8a6 6 0 0 1 6-6h15l6 6h27a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" fill="#2f7cf0"/><path d="M2 17a6 6 0 0 1 6-6h48a6 6 0 0 1 6 6v27a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z" fill="#5fa6ff"/><path d="M22 31h20" stroke="#2f7cf0" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></svg>';
  const DOC = (ext, c) => `<svg viewBox="0 0 48 60"><path d="M5 2h27l13 13v41a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#f3f2ee"/><path d="M32 2v11a2 2 0 0 0 2 2h11z" fill="#cfcec8"/><rect x="7" y="36" width="34" height="13" rx="3" style="fill:${c}"/><text x="24" y="45.6" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700" fill="#fff">${ext}</text></svg>`;
  const NAMES = { about: 'About Guru', files: 'Projects', term: 'Terminal', web: 'Browser', notes: 'Notes', skills: 'Skills Monitor', mail: 'Mail', set: 'Settings', gh: 'GitHub', lp: 'Launchpad', bin: 'Trash' };

  /* ---------- dock, desktop icons, widgets, home ---------- */
  const dock = $('#dock');
  const MDOCK = ['term', 'files', 'web', 'mail'];
  dock.innerHTML = ['about', 'files', 'term', 'web', 'notes', 'skills', 'mail', 'gh', '|', 'set', 'lp', 'bin'].map((k) => k === '|' ? '<i class="dsep"></i>' : `<button class="di${MDOCK.includes(k) ? '' : ' dm'}" data-launch="${k}" aria-label="${NAMES[k]}">${ico(k)}<span class="tip">${NAMES[k]}</span></button>`).join('');
  const DESK = [['files', FOLDER, 'Projects'], ['notes', DOC('TXT', '#8a8984'), 'about-me.txt'], ['skills', DOC('JSON', 'var(--acc)'), 'skills.json'], ['hire', DOC('SH', '#1f9d55'), 'hire-me.sh'], ['gh', ico('gh'), 'GitHub']];
  $('#icons').innerHTML = DESK.map(([k, g, n]) => `<button class="dic" data-dk="${k}"><span class="gfx">${g}</span><span>${n}</span></button>`).join('');
  const FEAT = G.work.filter((w) => w.kind !== 'client');
  const wProfile = () => `<div class="wg wide prof"><div class="ava">${G.photo ? `<img src="${esc(G.photo)}" alt="">` : ''}<b>GV</b></div><div><h2>${esc(G.name)}</h2><p>${esc(G.role)}</p><p class="av"><i></i>Open to freelance</p></div><div class="ist" data-cal data-reltip><small>India</small><b data-ist>--:--</b><small data-rel>IST</small></div></div>`;
  const wStats = () => `<div class="wg wide stats">${G.stats.map(([n, s], i) => `<div><b data-count="${n}">${n}</b><em>${s}</em><small>${['Products built', 'MCP tools', 'ERPs in use', 'Sites live'][i]}</small></div>`).join('')}</div>`;
  const wFeat = () => `<button class="wg wide feat" data-proj="${FEAT[0].key}"><span class="fimg"><img class="on" src="${IMG(FEAT[0].img)}" alt=""><img src="" alt=""></span><span class="fcap"><small>Featured project</small><b>${esc(FEAT[0].name)}</b><span>${esc(FEAT[0].cat)}</span></span><i class="fprog"></i></button>`;
  const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="${i % 3 ? 9 : 8}" x2="50" y2="${i % 3 ? 13 : 16}" stroke="${i % 3 ? '#77766f' : '#eee'}" stroke-width="${i % 3 ? 1.5 : 2.5}" stroke-linecap="round" transform="rotate(${i * 30} 50 50)"/>`).join('');
  const NUMS = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${(50 + Math.sin(a) * 35).toFixed(1)}" y="${(50 - Math.cos(a) * 35 + 3).toFixed(1)}">${i + 1}</text>`; }).join('');
  const MINS = Array.from({ length: 60 }, (_, i) => (i % 5 ? `<line x1="50" y1="4.6" x2="50" y2="6.6" transform="rotate(${i * 6} 50 50)"/>` : `<line class="h5" x1="50" y1="4.4" x2="50" y2="7.4" transform="rotate(${i * 6} 50 50)"/>`)).join('');
  const wClock = () => `<button type="button" class="wg clockw" data-cal aria-label="Time in India"><svg viewBox="0 0 100 100"><circle class="cf" cx="50" cy="50" r="48"/><g class="mt">${MINS}</g><g class="nm">${NUMS}</g><text class="city" x="50" y="32">IND</text><text class="dg" x="50" y="73" data-ist>--:--</text><line class="hd hh" x1="50" y1="54" x2="50" y2="28"/><line class="hd mm" x1="50" y1="55" x2="50" y2="13"/><line class="hd ss" x1="50" y1="61" x2="50" y2="9"/><circle class="cc" cx="50" cy="50" r="2.4"/><circle class="ci" cx="50" cy="50" r="1"/></svg></button>`;
  const wHire = () => `<button class="wg hirew" data-launch="mail"><small>Open to freelance</small><b>Hire<br>me</b><span>Start a project →</span></button>`;
  $('#widgets').innerHTML = wProfile() + wStats() + wClock() + wHire() + wFeat();
  const HOME = ['about', 'files', 'term', 'web', 'notes', 'skills', 'mail', 'set', 'gh'];
  $('#home').innerHTML = wProfile() + wStats() + `<div class="hgrid">${HOME.map((k) => `<button data-launch="${k}">${ico(k)}<span>${NAMES[k].replace(' Monitor', '')}</span></button>`).join('')}</div>` + wFeat();
  let fi = 0;
  const featTick = () => {
    fi++; const w = FEAT[fi % FEAT.length];
    $$('.feat').forEach((f) => { const im = $$('.fimg img', f), on = im[fi % 2], off = im[(fi + 1) % 2]; on.src = IMG(w.img); on.classList.add('on'); off.classList.remove('on'); f.dataset.proj = w.key; $('.fcap b', f).textContent = w.name; $('.fcap>span', f).textContent = w.cat; const pr = $('.fprog', f); pr.classList.remove('go'); void pr.offsetWidth; pr.classList.add('go'); });
  };

  /* ---------- clocks ---------- */
  const istNow = () => new Date(Date.now() + (330 + new Date().getTimezoneOffset()) * 60000);
  const T0 = Date.now(), I0 = istNow(), S0 = I0.getSeconds(), M0 = I0.getMinutes() + S0 / 60, H0 = (I0.getHours() % 12) + M0 / 60;
  const tick = () => {
    const d = new Date(), ist = istNow();
    $('#mtime').innerHTML = isM() ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : `<span class="md">${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}&nbsp;&nbsp;</span>${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
    $$('[data-ist]').forEach((e) => (e.textContent = ist.toTimeString().slice(0, 5)));
    const el = Math.round((Date.now() - T0) / 1000);
    $$('.clockw').forEach((c) => { $('.ss', c).style.transform = `rotate(${(S0 + el) * 6}deg)`; $('.mm', c).style.transform = `rotate(${(M0 + el / 60) * 6}deg)`; $('.hh', c).style.transform = `rotate(${(H0 + el / 3600) * 30}deg)`; });
    $$('[data-loc]').forEach((e) => (e.textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })));
    if (window.__tpOpen && d.getSeconds() === 0) window.__tpDraw();
    const lc = $('#lclock'); if (lc) { lc.textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); $('#ldate').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
  };
  tick(); setInterval(tick, 1000);
  /* show how far India is from the visitor: "IST · +5:30", or just "IST" for visitors in India */
  (() => {
    const diff = 330 + new Date().getTimezoneOffset(); if (!diff) return;
    const h = Math.floor(Math.abs(diff) / 60), m = Math.abs(diff) % 60, sign = diff > 0 ? '+' : '−';
    const words = `${h ? h + ' h' : ''}${h && m ? ' ' : ''}${m ? m + ' min' : ''} ${diff > 0 ? 'ahead of' : 'behind'} you`;
    $$('[data-rel]').forEach((e) => (e.textContent = `IST · ${sign}${h}:${String(m).padStart(2, '0')}`));
    $$('[data-reltip]').forEach((e) => (e.title = `My time in India. That is ${words}.`));
    $$('.clockw').forEach((e) => e.setAttribute('aria-label', `Time in India, ${words}`));
  })();

  /* ---------- time panel: your time, my time, and a good moment to reach me ---------- */
  const tpan = $('#tpan'), DIFF = 330 + new Date().getTimezoneOffset();
  const myCity = (() => { try { return (Intl.DateTimeFormat().resolvedOptions().timeZone || '').split('/').pop().replace(/_/g, ' '); } catch { return ''; } })() || 'Your time';
  const hhmm = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const dayPos = (d) => ((d.getHours() + d.getMinutes() / 60) / 24 * 100).toFixed(2) + '%';
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="#f5a524" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="#f5a524"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="#8ea2ff"/></svg>';
  function drawTime() {
    const d = new Date(), ist = istNow(), y = d.getFullYear(), mo = d.getMonth(), off = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
    const cal = 'MTWTFSS'.split('').map((c) => `<u>${c}</u>`).join('') + '<i></i>'.repeat(off) + Array.from({ length: n }, (_, i) => { const wd = (off + i) % 7; return `<i class="${i + 1 === d.getDate() ? 'now' : wd > 4 ? 'we' : ''}">${i + 1}</i>`; }).join('');
    const h = ist.getHours(), part = h < 5 ? 'late night' : h < 8 ? 'early morning' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
    const up = h >= 8 && h < 22, dd = Math.round((new Date(ist.getFullYear(), ist.getMonth(), ist.getDate()) - new Date(y, mo, d.getDate())) / 864e5);
    const when = dd > 0 ? 'tomorrow' : dd < 0 ? 'yesterday' : 'today';
    const rel = DIFF ? `${Math.floor(Math.abs(DIFF) / 60)}h${Math.abs(DIFF) % 60 ? ' ' + (Math.abs(DIFF) % 60) + 'm' : ''} ${DIFF > 0 ? 'ahead' : 'behind'}, ${when}` : 'Same time as you';
    tpan.innerHTML = `<div class="tph"><div><small>${d.toLocaleDateString('en-GB', { weekday: 'long' })}</small><b>${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</b></div><em data-loc>${hhmm(d)}</em></div>
      <div class="cal"><p>${d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>${cal}</div>
      ${DIFF ? `<div class="zr"><i style="background:#9aa0ff"></i><span>${esc(myCity)}<small>You</small></span><b data-loc>${hhmm(d)}</b></div>` : ''}
      <div class="zr"><i style="background:var(--acc)"></i><span>India${DIFF ? '' : ' · you and me'}<small>${DIFF ? 'Guru · ' + rel : 'Same time zone'}</small></span><b data-ist>${hhmm(ist)}</b></div>
      <div class="day">${DIFF ? `<i class="you" style="left:${dayPos(d)};background:#9aa0ff"></i>` : ''}<i class="me" style="left:${dayPos(ist)};background:var(--acc)"></i></div>
      <div class="hrs"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
      <div class="st">${up ? SUN : MOON}<span>${up ? `It is ${part} in India. A good time to reach me.` : `It is ${part} in India. Leave a message and I will reply in the morning.`}</span><button class="go" data-launch="mail">Send a message</button></div>`;
  }
  window.__tpDraw = drawTime;
  function openTime() {
    closeMenu(); closeSpot(); closeLP(); drawTime(); tpan.hidden = false; window.__tpOpen = true; $('#mtime').classList.add('open'); $('#mtime').setAttribute('aria-expanded', 'true');
    if (reduce) return;
    gsap.fromTo(tpan, { opacity: 0, y: -8, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .38, ease: 'expo.out' });
    rise($$('.cal i', tpan), { s: .6, d: .4, st: .006, e: 'back2', delay: .06 });
    gsap.from($$('.day i', tpan), { left: 0, duration: 1, ease: 'expo.out', delay: .12 });
  }
  function closeTime() {
    if (!window.__tpOpen) return; window.__tpOpen = false; $('#mtime').classList.remove('open'); $('#mtime').setAttribute('aria-expanded', 'false');
    if (reduce) { tpan.hidden = true; return; }
    gsap.to(tpan, { opacity: 0, y: -6, scale: .97, duration: .18, ease: 'power2.in', onComplete: () => { if (!window.__tpOpen) tpan.hidden = true; } });
  }
  const toggleTime = () => (window.__tpOpen ? closeTime() : openTime());

  /* ---------- window manager ---------- */
  const desk = $('#desk'), W = {}; let Z = 20, focused = null;
  const APPS = {};
  function area(ext) { const wide = innerWidth > 1180; const L = wide && !ext ? 334 : 14, R = wide ? 118 : 14; return { x: L, y: 28 + 10, w: innerWidth - L - R, h: innerHeight - 28 - 10 - 96 }; }
  /* window sizes follow the screen: big windows shrink on laptops, small ones only a little */
  function fit(A) {
    const k = Math.max(.74, Math.min(1, (innerWidth - 120) / 1500, (innerHeight - 60) / 840));
    const s = (v, big) => Math.round(v * (v > big ? k : (1 + k) / 2));
    return [Math.max(360, s(A.size[0], 640)), Math.max(260, s(A.size[1], 500))];
  }
  const widgetsRect = () => { const el = $('#widgets'); if (!el || !el.offsetWidth) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const PRE = {};
  const ovl = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const rectOf = (el) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
  const shown = () => Object.values(W).filter((x) => !x.min && !x.closing);
  /* smart placement: the free spot closest to the app's usual place; never hide another window's title bar; cascade when the screen is full */
  function place(A) {
    const a = area(), F = area(1), [fw, fh] = fit(A), w = Math.min(fw, F.w), h = Math.min(fh, a.h);
    const cx = (x, R) => Math.round(Math.min(R.x + R.w - w, Math.max(R.x, x))), cy = (y) => Math.round(Math.min(a.y + a.h - h, Math.max(a.y, y)));
    const home = w <= a.w ? a : F, px = cx(home.x + (home.w - w) * A.at[0], home), py = cy(a.y + (a.h - h) * A.at[1]);
    const st = shown().sort((p, q) => p.el.style.zIndex - q.el.style.zIndex).map((x) => rectOf(x.el)); if (!st.length) return { w, h, x: px, y: py };
    /* what of each window can still be seen: sample points on its title bar and body that no higher window covers.
       Covering something already hidden is free; hiding a visible title bar is expensive. */
    const inR = (x, y, R) => x >= R.x && x < R.x + R.w && y >= R.y && y < R.y + R.h;
    st.forEach((o, i) => {
      const up = st.slice(i + 1); o.tp = []; o.bp = [];
      for (let k = 0; k < 24; k++) { const x = o.x + (k + .5) * o.w / 24, y = o.y + 20; if (!up.some((R) => inR(x, y, R))) o.tp.push([x, y]); }
      for (let u = 0; u < 8; u++) for (let v = 0; v < 6; v++) { const x = o.x + (u + .5) * o.w / 8, y = o.y + 44 + (v + .5) * (o.h - 44) / 6; if (!up.some((R) => inR(x, y, R))) o.bp.push([x, y]); }
    });
    const WG = widgetsRect(), diag = Math.hypot(a.w, a.h) || 1;
    const cost = (x, y, hh = h) => {
      const r = { x, y, w, h: hh }; let t = 0, b = 0, same = 0;
      for (const o of st) { t += o.tp.filter(([qx, qy]) => inR(qx, qy, r)).length / 24; b += o.bp.filter(([qx, qy]) => inR(qx, qy, r)).length / 48; if (Math.abs(o.x - x) < 24 && Math.abs(o.y - y) < 24) same = 1; }
      return { t, b, same, wg: WG ? ovl(r, WG) / (WG.w * WG.h) : 0, d: Math.hypot(x - px, y - py) / diag };
    };
    /* 1. a free spot: hides no title bar and almost nothing else. The one closest to the app's usual place wins. */
    let best = null;
    const grid = [[px, py]];
    for (const R of F.x < a.x ? [a, F] : [a]) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 8; j++) grid.push([cx(R.x + (R.w - w) * i / 12, R), cy(a.y + (a.h - h) * j / 8)]);
    for (const [x, y] of grid) { const c = cost(x, y); if (c.t || c.same || c.b > .15) continue; const s = c.d + c.b + c.wg * .6; if (!best || s < best.s) best = { s, x, y }; }
    if (best) return { w, h, x: best.x, y: best.y };
    /* 2. no free spot: cascade like macOS, down and to the right of a window, so every title bar stays visible */
    /* on short screens the window gets a little shorter instead of sliding over the title bar above it */
    const casc = [[cx(a.x + 14, home), a.y, h]];
    st.forEach((o, i) => { const y = o.y + 36, hh = Math.min(h, a.y + a.h - y), top = i === st.length - 1; casc.push(hh >= Math.max(300, h * .6) ? [cx(o.x + 36, F), y, hh, top] : [cx(o.x + 36, F), cy(o.y + 36), h, top]); });
    for (const [x, y, hh, top] of casc) {
      const c = cost(x, y, hh), s = c.t * 4 + c.b + c.same * 6 + c.wg * .5 + c.d * .4 - (top ? .25 : 0) + (h - hh) / h * .3;
      if (!best || s < best.s) best = { s, x, y, h: hh };
    }
    return { w, h: best.h, x: best.x, y: best.y };
    return { w, h, x: best.x, y: best.y };
  }
  /* first view: Terminal + About as one centred pair in the space above the big name */
  function introLayout() {
    const a = area(), T = fit(APPS.term), B = fit(APPS.about), g = 28, nameTop = ($('.bigname')?.offsetTop || innerHeight) - 24;
    let tw = Math.min(T[0], a.w), th = Math.min(T[1], a.h), bw = Math.min(B[0], a.w), bh = Math.min(B[1], a.h);
    if (tw + g + bw > a.w) { const k = (a.w - g) / (tw + bw); if (k >= .86) { tw = Math.round(tw * k); bw = Math.round(bw * k); } }
    const free = Math.max(0, Math.min(nameTop, a.y + a.h) - a.y - bh); let y0 = a.y + Math.round(free * .42);
    /* the welcome notification sits top right: start the pair below it if they would touch */
    const pairR = a.x + (a.w + tw + g + bw) / 2, toastL = innerWidth - 12 - 350;
    if (pairR > toastL - 8) y0 = Math.max(y0, Math.min(a.y + a.h - bh, 28 + 10 + 84 + 14));
    if (tw + g + bw <= a.w) { const x0 = Math.round(a.x + (a.w - tw - g - bw) / 2); PRE.term = { x: x0, y: y0 + Math.round((bh - th) / 2), w: tw, h: th }; PRE.about = { x: x0 + tw + g, y: y0, w: bw, h: bh }; }
    else { PRE.term = { x: a.x, y: a.y + 14, w: tw, h: th }; PRE.about = { x: a.x + a.w - bw, y: a.y, w: bw, h: bh }; }
  }
  /* tiling: halves and fill, like macOS */
  const tileRect = (z) => {
    const x = 8, y = 36, w = innerWidth - 16, h = innerHeight - 36 - 92, hw = Math.round((w - 8) / 2), hh = Math.round((h - 8) / 2);
    const R = { L: [x, y, hw, h], R: [x + hw + 8, y, hw, h], TL: [x, y, hw, hh], TR: [x + hw + 8, y, hw, hh], BL: [x, y + hh + 8, hw, hh], BR: [x + hw + 8, y + hh + 8, hw, hh] }[z] || [x, y, w, h];
    return { x: R[0], y: R[1], w: R[2], h: R[3] };
  };
  const moveTo = (w, r, d = .5) => gsap.to(w.el, { left: r.x, top: r.y, width: r.w, height: r.h, duration: reduce ? 0 : d, ease: 'expo.out' });
  function tile(w, z) {
    if (isM() || !w) return; if (w.min) unmin(w); focus(w);
    if (!z) { if (w.prev) moveTo(w, w.prev); w.prev = null; w.tile = null; return; }
    if (!w.tile) w.prev = rectOf(w.el); w.tile = z; moveTo(w, tileRect(z));
  }
  function centerWin(w) { if (isM() || !w) return; const a = area(), r = rectOf(w.el); w.tile = null; w.prev = null; moveTo(w, { x: Math.round(a.x + (a.w - r.w) / 2), y: Math.round(a.y + Math.max(0, (a.h - r.h) / 2)), w: r.w, h: r.h }); }
  function arrange() {
    if (isM()) return; const ws = shown(); if (!ws.length) return; const F = tileRect('F'), n = ws.length, g = 10;
    ws.sort((p, q) => (Math.round(p.el.offsetTop / 120) - Math.round(q.el.offsetTop / 120)) || (p.el.offsetLeft - q.el.offsetLeft));
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols), cw = (F.w - g * (cols - 1)) / cols, ch = (F.h - g * (rows - 1)) / rows;
      if (cw < 400 || ch < 280) continue;
      const score = Math.min(cw / 900, ch / 600) - (rows * cols - n) * .04;   // bigger cells win, empty cells cost a little
      if (!best || score > best.score) best = { cols, cw, ch, score };
    }
    if (best) {
      const { cols, cw, ch } = best;
      ws.forEach((w, i) => {
        const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols), x0 = F.x + (F.w - (inRow * cw + (inRow - 1) * g)) / 2;
        w.tile = null; w.prev = null;
        moveTo(w, { x: Math.round(x0 + c * (cw + g)), y: Math.round(F.y + r * (ch + g)), w: Math.round(cw), h: Math.round(ch) }, .65);
      });
      return;
    }
    /* too many windows for a grid: a tidy cascade, every title bar visible, the focused window on top */
    const step = 40, k = n - 1, order = ws.filter((x) => x !== focused).concat(ws.includes(focused) ? [focused] : []);
    order.forEach((w, i) => {
      const [fw, fh] = fit(w.A), ww = Math.max(360, Math.min(fw, F.w - step * k)), hh = Math.max(260, Math.min(fh, F.h - step * k));
      w.tile = null; w.prev = null; w.el.style.zIndex = ++Z;
      moveTo(w, { x: F.x + step * i, y: F.y + step * i, w: ww, h: hh }, .65);
    });
    focus(order[order.length - 1]);
  }
  let orig = null, origT = 0;
  const setOrig = (el) => { const r = el.getBoundingClientRect(); if (r.width) { orig = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; origT = performance.now(); } };
  function iconPos(id, click) {
    if (click && orig && performance.now() - origT < 150) return orig;
    const c = $$(`.dock [data-launch="${id}"],.home [data-launch="${id}"]`).find((x) => x.getBoundingClientRect().width > 0);
    if (c) { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    return { x: innerWidth / 2, y: innerHeight - 40 };
  }
  const dockRun = (id, on) => $$(`.di[data-launch="${id}"]`).forEach((d) => d.classList.toggle('running', on));
  const bounce = (id) => { if (reduce || isM()) return; const d = $(`.di[data-launch="${id}"] .ic`); d && gsap.fromTo(d, { y: 0 }, { y: -20, duration: .26, ease: 'power2.out', yoyo: true, repeat: 3 }); };
  function focus(w) { if (!w) return; focused = w; w.el.style.zIndex = ++Z; $$('.win').forEach((x) => x.classList.toggle('focus', x === w.el)); $('#appname').textContent = w.A.name; }
  function refocus() { const v = Object.values(W).filter((x) => !x.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; if (v) focus(v); else { focused = null; $('#appname').textContent = 'Desktop'; $$('.win').forEach((x) => x.classList.remove('focus')); } }
  function openApp(id, arg) {
    if (id === 'lp') return openLP();
    if (id === 'bin') return notify('Trash', 'Empty. Old code lives in git history.', 'bin');
    if (id === 'hire') return openApp('term', './hire-me.sh');
    const A = APPS[id]; if (!A) return;
    closeLP(); closeSpot(); closeMenu(); if (mc) missionOff();
    let w = W[id];
    if (w) { if (w.min) unmin(w); focus(w); A.update && A.update(w, arg); return w; }
    const el = document.createElement('section'); el.className = 'win' + (A.uni ? ' uni' : ''); el.dataset.app = id; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', A.name);
    el.innerHTML = `<header class="wt"><div class="tl"><button class="c" data-wa="close" aria-label="Close">×</button><button class="m" data-wa="min" aria-label="Minimize">−</button><button class="z" data-wa="zoom" aria-label="Zoom">+</button></div><button class="back" data-wa="close">‹ Home</button><b class="wn">${A.title ?? A.name}</b></header><div class="wb">${A.html()}</div><i class="rz"></i><button class="hbar" data-wa="close" aria-label="Go home"></button>`;
    const r = PRE[id] || place(A); delete PRE[id]; Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    desk.appendChild(el); w = W[id] = { id, el, A }; document.body.classList.add('inapp'); focus(w); dockRun(id, true); bounce(id);
    A.init && A.init(w, arg);
    if (!reduce) { const ic = iconPos(id, 1), b = el.getBoundingClientRect(); gsap.fromTo(el, { x: ic.x - (b.left + b.width / 2), y: ic.y - (b.top + b.height / 2), scale: .05, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: isM() ? .5 : .6, ease: 'expo.out', clearProps: 'transform,opacity' }); }
    return w;
  }
  function closeWin(w) {
    if (!w || w.closing) return; w.closing = true; document.body.classList.toggle('inapp', Object.values(W).some((x) => !x.closing));
    const done = () => { w.el.remove(); delete W[w.id]; dockRun(w.id, false); w.A.close && w.A.close(w); refocus(); };
    if (reduce) return done();
    if (isM()) { const ic = iconPos(w.id), b = w.el.getBoundingClientRect(); gsap.to(w.el, { x: ic.x - (b.left + b.width / 2), y: ic.y - (b.top + b.height / 2), scale: .07, opacity: 0, borderRadius: 60, duration: .42, ease: 'power3.in', onComplete: done }); }
    else gsap.to(w.el, { scale: .9, y: 10, opacity: 0, duration: .24, ease: 'power2.in', onComplete: done });
  }
  function minWin(w) {
    if (isM()) return closeWin(w);
    const b = w.el.getBoundingClientRect(), ic = iconPos(w.id); w.min = true; w.el.classList.remove('focus');
    if (reduce) { w.el.style.visibility = 'hidden'; return refocus(); }
    const ix = Math.min(94, Math.max(6, (ic.x - b.left) / b.width * 100));
    gsap.set(w.el, { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' });
    w.tl = gsap.timeline({ onComplete: () => { w.el.style.visibility = 'hidden'; refocus(); }, onReverseComplete: () => { gsap.set(w.el, { clearProps: 'transform,opacity,clipPath' }); w.tl = null; } })
      .to(w.el, { clipPath: `polygon(0% 0%, 100% 0%, ${ix + 5}% 100%, ${ix - 5}% 100%)`, duration: .34, ease: 'power2.in' })
      .to(w.el, { x: ic.x - (b.left + b.width / 2), y: ic.y - (b.top + b.height / 2), scaleX: .12, scaleY: .03, opacity: .1, duration: .4, ease: 'power3.in' }, .12);
  }
  function unmin(w) { w.min = false; w.el.style.visibility = ''; w.tl ? w.tl.reverse() : 0; }
  function zoomWin(w) { if (isM() || !w) return; tile(w, w.tile ? null : 'F'); }
  /* drag: move, resize, and snap to the left half, right half or full screen */
  let drag = null, snapZ = null;
  const ghost = document.createElement('div'); ghost.className = 'snapgh'; ghost.hidden = true; desk.appendChild(ghost);
  function showGhost(z, el) {
    if (!z) { gsap.to(ghost, { opacity: 0, scale: .97, duration: reduce ? 0 : .16, onComplete: () => (ghost.hidden = true) }); return; }
    const r = tileRect(z), b = rectOf(el); ghost.hidden = false;
    gsap.fromTo(ghost, { left: b.x, top: b.y, width: b.w, height: b.h, opacity: 0, scale: 1 }, { left: r.x, top: r.y, width: r.w, height: r.h, opacity: 1, duration: reduce ? 0 : .34, ease: 'expo.out' });
  }
  desk.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.win'); if (!el) return; const w = W[el.dataset.app]; if (!w) return;
    if (mc) { e.preventDefault(); return missionOff(w); }
    if (focused !== w) focus(w);
    if (isM()) return;
    if (e.target.closest('.rz')) drag = { w, rz: 1, sx: e.clientX, sy: e.clientY, ow: el.offsetWidth, oh: el.offsetHeight };
    else if ((e.target.closest('.wt') || (el.classList.contains('uni') && e.clientY - el.getBoundingClientRect().top < 52)) && !e.target.closest('button,a,input,textarea,.btab,[data-fk]')) drag = { w, sx: e.clientX, sy: e.clientY, ox: el.offsetLeft, oy: el.offsetTop, oh: el.offsetHeight, ow: el.offsetWidth };
    else return;
    e.preventDefault(); el.classList.add('drag');
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return; const w = drag.w, el = w.el, dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (drag.rz) { el.style.width = Math.max(360, drag.ow + dx) + 'px'; el.style.height = Math.max(260, drag.oh + dy) + 'px'; w.tile = null; w.prev = null; return; }
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return; drag.moved = true;
      if (w.tile && w.prev) { const p = w.prev, fx = (drag.sx - drag.ox) / drag.ow; drag.ox = Math.round(drag.sx - fx * p.w); drag.ow = p.w; drag.oh = p.h; el.style.width = p.w + 'px'; el.style.height = p.h + 'px'; w.tile = null; w.prev = null; }
      el.style.zIndex = Z += 2; ghost.style.zIndex = Z - 1;
    }
    el.style.left = Math.min(innerWidth - 90, Math.max(90 - el.offsetWidth, drag.ox + dx)) + 'px'; el.style.top = Math.min(innerHeight - 70, Math.max(28, drag.oy + dy)) + 'px';
    const cX = e.clientX, cY = e.clientY, top = cY < 110, bot = cY > innerHeight - 150;
    const z = cX <= 6 ? (top ? 'TL' : bot ? 'BL' : 'L') : cX >= innerWidth - 6 ? (top ? 'TR' : bot ? 'BR' : 'R') : cY <= 30 ? (cX < 70 ? 'TL' : cX > innerWidth - 70 ? 'TR' : 'F') : null;
    if (z !== snapZ) { snapZ = z; showGhost(z, el); }
  });
  addEventListener('pointerup', () => {
    if (!drag) return; const w = drag.w; w.el.classList.remove('drag');
    if (snapZ && !drag.rz) { const z = snapZ; snapZ = null; showGhost(null); w.prev = { x: drag.ox, y: drag.oy, w: drag.ow, h: drag.oh }; w.tile = z; moveTo(w, tileRect(z), .45); }
    drag = null;
  });
  /* keep windows on screen when the browser window changes size */
  addEventListener('resize', () => {
    if (isM()) return; if (mc) missionOff();
    shown().forEach((w) => {
      const el = w.el; if (w.tile) { const r = tileRect(w.tile); return Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); }
      el.style.width = Math.min(el.offsetWidth, innerWidth - 16) + 'px'; el.style.height = Math.min(el.offsetHeight, innerHeight - 36 - 92) + 'px';
      el.style.left = Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, el.offsetLeft)) + 'px'; el.style.top = Math.max(36, Math.min(innerHeight - 92 - el.offsetHeight, el.offsetTop)) + 'px';
    });
  });

  /* ---------- mission control: every window side by side ---------- */
  let mc = null;
  const mission = () => (mc ? missionOff() : missionOn());
  function missionOn() {
    if (isM() || mc) return; const ws = shown();
    if (!ws.length) return notify('Mission Control', 'No windows open yet. Open an app from the Dock.', 'lp');
    closeLP(); closeSpot(); closeMenu(); if (drag) { drag.w.el.classList.remove('drag'); drag = null; }
    const R = { x: 56, y: 28 + 70, w: innerWidth - 112, h: innerHeight - 28 - 70 - 128 }, g = 36, lab = 36;
    let best = null;
    for (let cols = 1; cols <= ws.length; cols++) {
      const rows = Math.ceil(ws.length / cols), cw = (R.w - g * (cols - 1)) / cols, ch = (R.h - (g + lab) * rows + g) / rows; if (cw < 60 || ch < 60) continue;
      const area = ws.reduce((t, w) => { const s = Math.min(cw / w.el.offsetWidth, ch / w.el.offsetHeight, .82); return t + s * s * w.el.offsetWidth * w.el.offsetHeight; }, 0);
      if (!best || area > best.area) best = { cols, rows, cw, ch, area };
    }
    const { cols, rows, cw, ch } = best, cen = (w) => ({ x: w.el.offsetLeft + w.el.offsetWidth / 2, y: w.el.offsetTop + w.el.offsetHeight / 2 });
    const order = ws.slice().sort((p, q) => cen(p).y - cen(q).y), grid = [];
    for (let r = 0; r < rows; r++) grid.push(order.slice(r * cols, r * cols + cols).sort((p, q) => cen(p).x - cen(q).x));
    const gh = rows * (ch + lab) + (rows - 1) * g, y0 = R.y + (R.h - gh) / 2;
    const bg = document.createElement('div'); bg.className = 'mcbg'; bg.innerHTML = '<p class="mch">Click a window to bring it to the front · Esc to go back</p>';
    grid.forEach((row, r) => {
      const x0 = R.x + (R.w - (row.length * cw + (row.length - 1) * g)) / 2;
      row.forEach((w, c) => {
        const el = w.el, s = Math.min(cw / el.offsetWidth, ch / el.offsetHeight, .82), ccx = x0 + c * (cw + g) + cw / 2, ccy = y0 + r * (ch + lab + g) + ch / 2, o = cen(w);
        el.style.setProperty('--mcs', s);
        gsap.to(el, { x: ccx - o.x, y: ccy - o.y, scale: s, duration: reduce ? 0 : .6, ease: 'expo.out', delay: reduce ? 0 : (r * cols + c) * .025 });
        const l = document.createElement('span'); l.className = 'mcl'; l.innerHTML = `${ico(w.id)}${esc(w.A.name)}`; l.style.left = ccx + 'px'; l.style.top = ccy + el.offsetHeight * s / 2 + 12 + 'px'; bg.appendChild(l); w.mcl = l;
      });
    });
    document.body.appendChild(bg); document.body.classList.add('mc');
    if (!reduce) { gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .4 }); rise($$('.mcl', bg), { y: 10, d: .45, delay: .25, st: .03 }); }
    bg.addEventListener('pointerdown', () => missionOff());
    mc = { ws, bg };
  }
  function missionOff(pick) {
    if (!mc) return; const { ws, bg } = mc; mc = null; document.body.classList.remove('mc');
    if (pick) focus(pick);
    ws.forEach((w) => { w.el.classList.remove('mcon'); w.mcl = null; gsap.to(w.el, { x: 0, y: 0, scale: 1, duration: reduce ? 0 : .5, ease: 'expo.out', clearProps: 'transform' }); });
    gsap.to(bg, { opacity: 0, duration: reduce ? 0 : .3, onComplete: () => bg.remove() });
  }
  desk.addEventListener('pointerover', (e) => { if (!mc) return; const el = e.target.closest('.win'); mc.ws.forEach((w) => { const on = w.el === el; w.el.classList.toggle('mcon', on); w.mcl && w.mcl.classList.toggle('on', on); }); });
  desk.addEventListener('dblclick', (e) => { const win = e.target.closest('.win'); if (win && (e.target.closest('.wt') || (win.classList.contains('uni') && e.clientY - win.getBoundingClientRect().top < 52)) && !e.target.closest('button,input,a,.btab,[data-fk]')) zoomWin(W[win.dataset.app]); });

  /* ---------- dock magnification ---------- */
  if (fine) {
    const items = $$('.di', dock); let base = null;
    dock.addEventListener('mousemove', (e) => {
      if (!base) base = items.map((it) => { const r = it.getBoundingClientRect(); return r.left + r.width / 2; });
      dock.classList.add('live');
      items.forEach((it, i) => { const d = Math.abs(e.clientX - base[i]); it.style.setProperty('--s', (1 + .6 * Math.max(0, Math.cos(Math.min(d / 160, 1) * Math.PI / 2)) ** 1.5).toFixed(3)); });
    });
    dock.addEventListener('mouseleave', () => { base = null; dock.classList.remove('live'); items.forEach((it) => it.style.setProperty('--s', 1)); });
  }

  /* ---------- notifications ---------- */
  function notify(title, body, ic = 'about', act) {
    const t = document.createElement('button'); t.className = 'toast';
    t.innerHTML = `${ico(ic)}<div><b>${esc(title)}</b><p>${esc(body)}</p></div><small>now</small>`;
    $('#toasts').prepend(t);
    const kill = () => { if (t.dead) return; t.dead = 1; gsap.to(t, isM() ? { y: -120, opacity: 0, duration: .35, ease: 'power2.in', onComplete: () => t.remove() } : { x: 380, opacity: 0, duration: .4, ease: 'power2.in', onComplete: () => t.remove() }); };
    if (!reduce) gsap.from(t, isM() ? { y: -120, opacity: 0, duration: .6, ease: 'expo.out' } : { x: 380, opacity: 0, duration: .65, ease: 'expo.out' });
    t.addEventListener('click', () => { act && act(); kill(); }); setTimeout(kill, 7000);
  }

  /* ---------- terminal ---------- */
  const T = {};
  const GVF = { G: [' ██████╗ ', '██╔════╝ ', '██║  ███╗', '██║   ██║', '╚██████╔╝', ' ╚═════╝ '], V: ['██╗   ██╗', '██║   ██║', '██║   ██║', '╚██╗ ██╔╝', ' ╚████╔╝ ', '  ╚═══╝  '] };
  const gvSVG = () => { let h = ''; GVF.G.map((r, i) => r + GVF.V[i]).forEach((row, y) => [...row].forEach((c, x) => { if (c === '█') h += `<rect x="${x}" y="${(y * 1.85).toFixed(2)}" width="1.04" height="1.9"/>`; })); return `<svg class="gvsvg" viewBox="0 0 19 12" aria-hidden="true"><g transform="translate(.45 .75)" style="fill:color-mix(in srgb,var(--acc) 30%,transparent)">${h}</g><g style="fill:var(--acc)">${h}</g></svg>`; };
  const NEO = ['   ▄██████▄   ██       ██', '  ██▀    ▀██  ██       ██', '  ██            ██     ██', '  ██    ▄▄▄▄   ██     ██', '  ██     ▀██    ██   ██', '  ▀██▄▄▄▄██▀     ██ ██', '    ▀▀▀▀▀▀        ▀█▀'];
  const print = (h, c = '') => { if (!T.out) return; const d = document.createElement('div'); if (c) d.className = c; d.innerHTML = h; T.out.appendChild(d); T.box.scrollTop = T.box.scrollHeight; return d; };
  const PS = '<span class="ps">guru@mac <b>~</b> %</span> ';
  const contact = () => { print(`Hi, I'm Guru. Let's build something real.`); print(`<span class="o">email   </span> <span class="cmd" data-launch="mail">${esc(G.email)}</span>`); print(`<span class="o">github  </span> <a class="cmd" href="${G.github}" target="_blank" rel="noopener">${G.github.replace('https://', '')}</a>`); if (G.linkedin) print(`<span class="o">linkedin</span> <a class="cmd" href="${esc(G.linkedin)}" target="_blank" rel="noopener">${esc(G.linkedin.replace('https://www.', ''))}</a>`); print(`<span class="o">status  </span> <span class="ok">● open to freelance</span> · ${esc(G.based)}`); };
  const proof = (q) => {
    const s = SK.find((x) => x.name.toLowerCase() === q.toLowerCase()) || SK.find((x) => x.name.toLowerCase().includes(q.toLowerCase())); if (!q || !s) return false;
    print(`<span class="ac">${esc(s.name)}</span> <span class="o">· ${esc(s.layer)} · used in ${s.used.length} project${s.used.length > 1 ? 's' : ''}</span>`);
    s.used.forEach(([p, line]) => print(`  ${REF[p] ? `<span class="cmd" data-proj="${REF[p]}">${esc(G.pj[p][0])}</span>` : esc(G.pj[p][0])}  <span class="o">${esc(line)}</span>`)); return true;
  };
  const wb = (t) => new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])');
  const ask = (q) => {
    const l = q.toLowerCase(); print('<span class="o">thinking · searching projects and skills…</span>');
    if (/hire|price|cost|freelance|available|contact|email|reach/.test(l)) return contact();
    const w = G.work.find((x) => l.includes(x.name.toLowerCase())) || G.work.find((x) => (x.key === 'atatus-mcp' && /\bmcp\b/.test(l)) || (x.name.split(' ')[0].length > 4 && wb(x.name.split(' ')[0].toLowerCase()).test(l)));
    if (w) { print(`<span class="ac">${esc(w.name)}</span> <span class="o">· ${esc(w.cat)}</span>`); print(esc(w.desc)); print(`<span class="o">opening it in the browser → </span><span class="cmd" data-proj="${w.key}">${esc(host(w))}</span>`); openApp('web', w.key); return; }
    const s = SK.find((x) => { const n = x.name.toLowerCase(), f = n.split(/[ ·+]/)[0]; return wb(n).test(l) || (f.length > 2 && f !== 'ai' && wb(f).test(l)); });
    if (s) return proof(s.name);
    if (/stack|tech|skill|language/.test(l)) return CMD.skills();
    if (/\bai\b|agent|llm|rag/.test(l)) { print('AI work, all shipped:'); G.work.filter((x) => TYPE[x.key].includes('ai')).forEach((x) => print(`  <span class="cmd" data-proj="${x.key}">${pad(x.name, 20)}</span><span class="o">${esc(x.cat)}</span>`)); return; }
    print(`I only know about Guru's work. Try <span class="cmd" data-run="ask what is kelu">ask what is kelu</span> or <span class="cmd" data-run="ask where did you use go">ask where did you use go</span>.`);
  };
  const neofetch = () => {
    const info = [`<span class="ac">guru</span>@<span class="ac">mac</span>`, '<span class="o">────────────────────────</span>', ['Name', G.name], ['Role', G.role], ['Host', G.based], ['Kernel', 'AI agents + MCP'], ['Packages', `${G.work.length} projects · ${SK.length} skills`], ['Shell', 'Python · Go · TypeScript'], ['Web', 'React · Next.js · Vue'], ['Data', 'PostgreSQL · ClickHouse'], ['Uptime', '<span class="ok">open to freelance</span>']].map((x) => Array.isArray(x) ? `<span class="ac">${pad(x[0], 9)}</span>${x[1]}` : x);
    print(`<div class="nf">${gvSVG()}<div>${info.join('<br>')}<div class="pal">${['#1d1d20', '#ff5f57', '#3ddc84', '#febc2e', '#7aa2ff', '#c678dd', '#56b6c2', '#e6e5e0'].map((c) => `<i style="background:${c}"></i>`).join('')}</div></div></div>`);
  };
  const hints = () => print(`<div class="chips">${['help', 'projects', 'skills', 'ask what is mcp', 'sudo hire-me'].map((c) => `<button data-run="${c}">${c}</button>`).join('')}</div>`);
  const CMD = {
    help: () => { [['neofetch', 'system info, but about me'], ['projects', 'all 9 projects'], ['open <name>', 'open a project or app'], ['skills', 'skills by layer'], ['repos', 'my open-source code'], ['proof <skill>', 'where I used a skill'], ['ask <question>', 'ask about my work'], ['about', 'open my notes'], ['./hire-me.sh', 'say hello'], ['clear', 'clear the screen'], ['exit', 'close Terminal']].forEach(([c, d]) => print(`  <span class="cmd" data-run="${c.split(' ')[0]}">${pad(c, 16)}</span><span class="o">${d}</span>`)); },
    neofetch, whoami: () => print(`${esc(G.name)} · <span class="ac">${esc(G.role)}</span> · ${esc(G.based)}`),
    ls: (a) => a[0] && a[0].startsWith('proj') ? print(G.work.map((w) => `<span class="cmd" data-proj="${w.key}">${w.key}</span>`).join('  ')) : print(`<span class="cmd" data-launch="files">Projects/</span>  <span class="cmd" data-launch="notes">about-me.txt</span>  <span class="cmd" data-launch="skills">skills.json</span>  <span class="cmd" data-run="./hire-me.sh">hire-me.sh</span>`),
    projects: () => G.work.forEach((w) => print(`  <span class="cmd" data-proj="${w.key}">${pad(w.name, 26)}</span><span class="${w.kind === 'live' ? 'ok' : w.kind === 'building' ? 'y' : 'c'}">${pad(w.kind, 10)}</span><span class="o">${w.tags.join(' · ')}</span>`)),
    open: (a) => { const q = a.join(' ').toLowerCase().replace(/\/$/, ''); const app = Object.keys(APPS).find((k) => k === q || NAMES[k].toLowerCase() === q || (q.length > 2 && NAMES[k].toLowerCase().startsWith(q))); const w = !app && q && G.work.find((x) => x.key === q || x.name.toLowerCase().includes(q)); if (app) { openApp(app); print(`<span class="ok">✓</span> <span class="o">opened ${NAMES[app]}</span>`); } else if (w) { openApp('web', w.key); print(`<span class="ok">✓</span> <span class="o">opened ${esc(host(w))}</span>`); } else print(`<span class="er">not found:</span> ${esc(q)}. Try <span class="cmd" data-run="projects">projects</span>.`); },
    skills: () => { G.layers.forEach((l, i) => print(`  <span style="color:${LCOL[i]}">${pad(l.name, 16)}</span>${l.skills.map((s) => `<span class="cmd" data-run="proof ${esc(s.name)}">${esc(s.name)}</span>`).join('<span class="o">, </span>')}`)); print('<span class="o">  click a skill for proof, or open the </span><span class="cmd" data-launch="skills">Skills Monitor</span>'); },
    proof: (a) => proof(a.join(' ')) || print(`<span class="er">unknown skill:</span> ${esc(a.join(' '))}. Try <span class="cmd" data-run="skills">skills</span>.`),
    ask: (a) => ask(a.join(' ')),
    about: () => { openApp('notes'); print('<span class="o">opened Notes → About me</span>'); },
    './hire-me.sh': () => { contact(); setTimeout(() => openApp('mail'), 500); }, contact: () => CMD['./hire-me.sh'](),
    sudo: (a) => { print('[sudo] password for recruiter: ••••••••'); print('<span class="ok">✓ access granted.</span> Good choice.'); CMD['./hire-me.sh'](); },
    clear: () => (T.out.innerHTML = ''), exit: () => closeWin(W.term), date: () => print(new Date().toString()), pwd: () => print('/Users/guru'),
    echo: (a) => print(esc(a.join(' '))), cd: () => print('<span class="o">you are already home.</span>'), history: () => T.hist.forEach((h, i) => print(`  ${i + 1}  ${esc(h)}`)),
    rm: () => print('<span class="er">permission denied.</span> Nice try.'), vim: () => print('<span class="o">:q! There, I saved you.</span>'),
  };
  CMD.repos = () => { GH.repos.forEach((r) => print(`  <a class="cmd" href="${esc(r.url)}" target="_blank" rel="noopener">${pad(r.name, 30)}</a><span class="o">${esc(r.lang || '')}</span>`)); print(`<span class="o">all of them:</span> <span class="cmd" data-launch="gh">open GitHub</span>`); };
  CMD.github = CMD.repos; CMD.cat = CMD.open; CMD.nano = CMD.vim; CMD.hire = CMD['./hire-me.sh'];
  function run(line) {
    line = line.trim(); if (!line) return; print(PS + esc(line)); T.hist.push(line); T.hi = T.hist.length;
    const [c, ...a] = line.split(/\s+/), fn = Object.hasOwn(CMD, c) ? CMD[c] : (c === 'sh' || c === 'bash') ? CMD['./hire-me.sh'] : null;
    fn ? fn(a) : print(`<span class="er">zsh: command not found:</span> ${esc(c)}. Type <span class="cmd" data-run="help">help</span>.`);
  }
  const typeRun = (cmd, cb) => { if (!T.inp) return; if (reduce) { run(cmd); return cb && cb(); } clearInterval(T.ty); let i = 0; T.ty = setInterval(() => { if (!T.inp) return clearInterval(T.ty); T.inp.value = cmd.slice(0, ++i); if (i >= cmd.length) { clearInterval(T.ty); setTimeout(() => { if (!T.inp) return; T.inp.value = ''; run(cmd); cb && cb(); }, 240); } }, 48); };
  APPS.term = {
    name: 'Terminal', title: 'guru — zsh — 80×24', size: [560, 400], at: [0, .06],
    html: () => `<div class="term"><div class="tout"></div><form class="tin"><span class="ps">guru@mac <b>~</b> %</span><input aria-label="Terminal input" autocomplete="off" spellcheck="false" autocapitalize="off"></form></div>`,
    init(w, cmd) {
      Object.assign(T, { out: $('.tout', w.el), inp: $('input', w.el), box: $('.term', w.el), hist: T.hist || [], hi: 0 });
      $('.tin', w.el).addEventListener('submit', (e) => { e.preventDefault(); run(T.inp.value); T.inp.value = ''; });
      T.inp.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && T.hi > 0) { T.inp.value = T.hist[--T.hi]; e.preventDefault(); }
        else if (e.key === 'ArrowDown') { T.hi = Math.min(T.hist.length, T.hi + 1); T.inp.value = T.hist[T.hi] || ''; }
        else if (e.key === 'Tab') { e.preventDefault(); const v = T.inp.value, parts = v.split(' '), last = parts.pop(); const pool = parts.length ? [...G.work.map((x) => x.key), ...Object.keys(APPS)] : Object.keys(CMD); const m = pool.find((x) => x.startsWith(last)); if (m) T.inp.value = [...parts, m].join(' '); }
        else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); CMD.clear(); }
      });
      T.box.addEventListener('click', (e) => { if (!e.target.closest('[data-run],[data-proj],[data-launch],a') && !String(getSelection())) T.inp.focus({ preventScroll: true }); });
      print(`<span class="o">Last login: ${new Date().toDateString()} on ttys001</span>`);
      setTimeout(() => typeRun(cmd || 'neofetch', () => !cmd && hints()), reduce ? 0 : 500);
    },
    update(w, cmd) { cmd && typeRun(cmd); },
    close() { clearInterval(T.ty); T.out = T.inp = T.box = null; },
  };
  const termRun = (cmd) => { if (W.term && T.inp) { openApp('term'); typeRun(cmd); } else openApp('term', cmd); };

  /* ---------- about ---------- */
  APPS.about = {
    name: 'About Guru', title: '', size: [400, 470], at: [1, 0],
    html: () => `<div class="abt"><div class="ava">${G.photo ? `<img src="${esc(G.photo)}" alt="">` : ''}<b>GV</b></div><h1>${esc(G.name)}</h1><p class="ar">${esc(G.role)}</p><dl>${[['Chip', 'AI agents + MCP'], ['Memory', `${G.work.length} products shipped`], ['Startup disk', 'Atatus · full-time'], ['Graphics', 'GSAP, smooth on phones'], ['Location', esc(G.based)], ['Status', '<span class="av"><i></i>Open to freelance</span>']].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><div class="abtn"><button class="btn" data-launch="notes">More Info…</button><button class="btn" data-launch="files">Projects</button><button class="btn pri" data-launch="mail">Hire me</button></div><small>Built by me with Next.js and GSAP. No template.</small></div>`,
    init(w) { rise($$('.abt dt, .abt dd, .abt .abtn', w.el), { y: 8, st: .04, d: .5, delay: .25 }); },
  };

  /* ---------- files ---------- */
  const CATS = [['all', 'All projects', () => true], ['ai', 'AI', (w) => TYPE[w.key].includes('ai')], ['saas', 'SaaS', (w) => TYPE[w.key].includes('saas')], ['erp', 'ERP', (w) => TYPE[w.key].includes('erp')], ['web', 'Websites', (w) => TYPE[w.key].includes('web')]];
  const TAGS = [['live', 'Live', '#3ddc84'], ['building', 'Building', '#ff9a3c'], ['client', 'Client work', '#5fb3ff']];
  const KIND = { live: 'Live', building: 'Building now', client: 'Client work · demo data' };
  const FOLD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 7.5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
  APPS.files = {
    name: 'Projects', size: [930, 580], at: [.35, .3],
    html: () => `<div class="files"><nav class="side"><h6>Favorites</h6>${CATS.map(([k, n, f]) => `<button data-fc="${k}">${FOLD}${n}<small>${G.work.filter(f).length}</small></button>`).join('')}<h6>Tags</h6>${TAGS.map(([k, n, c]) => `<button data-ft="${k}"><i class="tg" style="--c:${c}"></i>${n}</button>`).join('')}</nav><div class="fmain"><div class="fbar"><b class="ftt">All projects</b><span class="fct"></span><input class="fq" placeholder="Search" aria-label="Search projects"></div><div class="fchips">${CATS.map(([k, n]) => `<button data-fc="${k}">${n}</button>`).join('')}</div><div class="fgrid"></div></div><aside class="prev"></aside></div>`,
    init(w) { w.f = 'all'; w.q = ''; w.sel = G.work[0].key; $('.fq', w.el).addEventListener('input', (e) => { w.q = e.target.value.toLowerCase(); drawFiles(w); }); drawFiles(w); },
  };
  function drawFiles(w, anim = true) {
    const cat = CATS.find((c) => c[0] === w.f), list = G.work.filter((x) => (cat ? cat[2](x) : x.kind === w.f) && (!w.q || (x.name + ' ' + x.tags.join(' ') + ' ' + x.cat).toLowerCase().includes(w.q)));
    $('.ftt', w.el).textContent = cat ? cat[1] : TAGS.find((t) => t[0] === w.f)[1]; $('.fct', w.el).textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    $$('[data-fc],[data-ft]', w.el).forEach((b) => b.classList.toggle('on', (b.dataset.fc || b.dataset.ft) === w.f));
    const g = $('.fgrid', w.el);
    g.innerHTML = list.map((x) => `<button class="fi${x.key === w.sel ? ' on' : ''}" data-fk="${x.key}"><span class="th"><img src="${IMG(x.img)}" alt="" loading="lazy"></span><span class="nm">${esc(x.name)}</span><span class="kd">${KIND[x.kind].split(' ·')[0]}</span></button>`).join('') || '<p style="color:#777;padding:20px">No projects match.</p>';
    if (anim && !reduce) rise($$('.fi', g), { y: 14, s: .96, st: .035, d: .45, e: 'p3' });
    drawPrev(w);
  }
  function drawPrev(w) {
    const x = P(w.sel), pv = $('.prev', w.el);
    pv.innerHTML = `<div class="pth"><img src="${IMG(x.img)}" alt="${esc(x.name)} screenshot"></div><span class="kb ${x.kind}">● ${KIND[x.kind]}</span><h3 style="margin-top:8px">${esc(x.name)}</h3><p class="pc">${esc(x.cat)}</p><p>${esc(x.desc)}</p><div class="tags">${x.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div><div class="pbtn"><button class="btn pri" data-proj="${x.key}">Open in Browser</button>${x.url ? `<a class="btn" href="${x.url}" target="_blank" rel="noopener">Live site ↗</a>` : ''}</div>`;
    rise(pv.children, { x: 10, st: .04, d: .4 });
  }

  /* ---------- browser ---------- */
  APPS.web = {
    name: 'Browser', title: '', size: [1010, 680], at: [.55, 0],
    html: () => `<div class="web"><div class="btabs"></div><div class="bbar"><button data-bb="back" aria-label="Back">‹</button><button data-bb="fwd" aria-label="Forward">›</button><button data-bb="reload" aria-label="Reload">↻</button><div class="addr"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg><span class="hst"></span><i class="load"></i></div><a class="bopen" target="_blank" rel="noopener">Open live ↗</a></div><div class="pgw"><div class="page"></div></div></div>`,
    init(w, key) {
      w.tabs = []; const pg = $('.page', w.el); w.y = 0;
      const stop = () => { w.auto = false; }; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ev) => pg.addEventListener(ev, stop, { passive: true }));
      const step = (now) => {
        w.raf = requestAnimationFrame(step); if (!w.auto || w.min || now < w.t0 || reduce) return;
        const max = pg.scrollHeight - pg.clientHeight; if (max <= 0) return;
        if (w.back) { pg.scrollTo({ top: 0, behavior: 'smooth' }); w.y = 0; w.back = false; w.t0 = now + 2200; return; }
        if (w.y >= max - 1) { w.back = true; w.t0 = now + 2000; return; }
        w.y = Math.min(max, w.y + 1.1); pg.scrollTop = w.y;
      };
      w.raf = requestAnimationFrame(step); tab(w, key || 'start');
    },
    update(w, key) { key && tab(w, key); },
    close(w) { cancelAnimationFrame(w.raf); },
  };
  function tab(w, key) { if (!w.tabs.includes(key)) w.tabs.push(key); w.at = key; drawTabs(w); load(w, key); }
  function drawTabs(w) {
    $('.btabs', w.el).innerHTML = w.tabs.map((k) => { const p = P(k), n = p ? p.name : 'Start page'; return `<div class="btab${k === w.at ? ' on' : ''}" data-bt="${k}"><span class="fav" style="${p ? '' : 'background:#555'}">${p ? n[0] : '★'}</span><span class="tn">${esc(n)}</span><button data-btx="${k}" aria-label="Close tab">×</button></div>`; }).join('') + '<button class="bnew" data-bt="start" aria-label="New tab">+</button>';
    const on = $('.btab.on', w.el); on && on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function load(w, key) {
    const pg = $('.page', w.el), pw = $('.pgw', w.el), p = P(key), op = $('.bopen', w.el), bar = $('.load', w.el);
    $('.pinfo', pw)?.remove(); pg.scrollTop = 0; w.y = 0; w.back = false;
    $('.wn', w.el).textContent = p ? p.name : 'Start page'; $('.hst', w.el).textContent = p ? host(p) : 'Start page';
    op.hidden = !(p && p.url); if (p && p.url) op.href = p.url;
    if (!reduce) gsap.fromTo(bar, { width: '0%', opacity: 1 }, { width: '100%', duration: .8, ease: 'power2.out', onComplete: () => gsap.to(bar, { opacity: 0, duration: .3 }) });
    if (!p) {
      w.auto = false;
      pg.innerHTML = `<div class="start"><h2>Guru's <em>work</em></h2><p>${G.work.length} projects. Click one to open it.</p><div class="sgrid">${G.work.map((x) => `<button class="stile" data-proj="${x.key}"><span class="sth"><img src="${IMG(x.img)}" alt="" loading="lazy"></span><b>${esc(x.name)}</b><small>${esc(host(x))}</small></button>`).join('')}</div></div>`;
      rise($$('.stile', pg), { y: 20, st: .04, d: .55, e: 'p3', delay: .1 });
      return;
    }
    pg.innerHTML = `${p.kind === 'client' ? '<div class="demo">Client app · demo data. The real app is private.</div>' : ''}<img src="${IMG(p.img)}" alt="${esc(p.name)} screenshot">`;
    pw.insertAdjacentHTML('beforeend', `<div class="pinfo"><button class="x" data-pmin aria-label="Hide info">–</button><b class="mh" data-pmin>ⓘ ${esc(p.name)}</b><span class="kb ${p.kind}">● ${KIND[p.kind]}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="tags" style="margin-bottom:0">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`);
    if (!reduce) { gsap.from($('img', pg), { opacity: 0, y: 18, duration: .7, delay: .2, ease: 'power3.out' }); gsap.from($('.pinfo', pw), { opacity: 0, y: 20, duration: .6, delay: .5, ease: 'expo.out' }); }
    w.auto = true; w.t0 = performance.now() + 1600;
  }

  /* ---------- notes ---------- */
  const NOTES = [
    ['About me', 'I build AI that has to be right.', `<p class="nbig">I build AI that has to be <em>right.</em></p><p>Agents that use real tools. Answers that show their sources. Contract reviews that cite the exact clause.</p><p>Taking complicated systems and making them feel simple is what I do best.</p><div class="nst">${G.stats.map(([n, s, l]) => `<div><b>${n}${s}</b><small>${esc(l)}</small></div>`).join('')}</div><p>Full-time at Atatus, building AI for an observability platform. I also build my own AI and SaaS products, and take freelance work.</p>`],
    ['How I build AI', 'AI that shows its work.', `<h1>AI that shows its work</h1><ul class="chk"><li><span><b>Grounded</b>Every answer shows its sources. If the data is not there, the AI says so instead of guessing.</span></li><li><span><b>Uses real tools</b>Agents call APIs, databases and MCP tools to get real numbers, not just write text.</span></li><li><span><b>Tested with evals</b>Each release runs against real questions, so quality does not slip when models or prompts change.</span></li></ul><h3>Example run</h3><pre class="run">${['<span>$ agent ask "Why did checkout get slow at 14:05?"</span>', '<span><b style="color:var(--acc)">plan  </b> Find the slow service, then the cause.</span>', '<span><b style="color:#8ec7f0">tool  </b> traces.search service=checkout p95&gt;2s  <span class="ok" style="display:inline">✓ 212 traces</span></span>', '<span><b style="color:#8ec7f0">tool  </b> logs.query "timeout" 14:00-14:10        <span class="ok" style="display:inline">✓ 38 lines</span></span>', '<span><b style="color:#8ec7f0">tool  </b> db.slow_queries db=orders               <span class="ok" style="display:inline">✓ 1 match</span></span>', '<span><b style="color:#3ddc84">answer</b> A missing index on orders.created_at.</span>', '<span class="o">sources: trace 8f21 · log 14:05:12 · query q-114</span>'].join('')}</pre><p class="o" style="font-size:12px">Example run, to show how my agents work.</p>`],
    ['What I can build for you', 'AI agents, SaaS, ERP, websites.', `<h1>What I can build for you</h1><ul class="chk">${[['AI agents & assistants', 'Chat assistants, agents that use real tools, RAG with sources and MCP servers. Tested with evals before launch.'], ['SaaS platforms', 'Multi-tenant products with login, roles, billing, dashboards and APIs. From the first version to scale.'], ['ERP & business tools', 'GST billing, stock, production, accounts and reports. Desktop or web, on your own server.'], ['Websites that move', 'Fast product sites with smooth scrolling and motion that stay smooth on phones.']].map(([a, b]) => `<li><span><b>${a}</b>${b}</span></li>`).join('')}</ul><h3>How we work</h3>${[['01 Understand', 'We talk about the problem, the users and the data. You get a short plan and a clear price.'], ['02 Build', 'Working software every week. You see real progress, not slides.'], ['03 Test', 'Real data, real devices, and evals for anything AI.'], ['04 Launch', 'Deploy, monitor and support after launch, so it keeps working.']].map(([a, b]) => `<p><b>${a}.</b> ${b}</p>`).join('')}<p><button class="btn pri" data-launch="mail">Start a project</button></p>`],
    ['Experience', 'Atatus, my products, freelance.', `<h1>Experience</h1>${[['Full-time', 'Atatus', 'AI for an observability platform: Atatus AI, the MCP server with 60+ tools, and the atatus.com website.'], ['Products', 'AI & SaaS products', 'Kelu, BeforeQuery and CounselNorth on the AI side. LowerPlane, TruePrivacy, TrustVendor and TigerTrust for security and compliance.'], ['Freelance', 'Client work', 'Hindocare: two desktop ERPs for manufacturing and trading. Ozana: an AI medical scribe for UK hospitals.']].map(([a, b, c]) => `<div class="exp"><small>${a}</small><div><b>${b}</b><p>${c}</p></div></div>`).join('')}<p style="margin-top:14px"><button class="btn" data-launch="files">See the projects</button></p>`],
  ];
  APPS.notes = {
    name: 'Notes', size: [780, 560], at: [.25, .55],
    html: () => `<div class="notes"><nav class="nlist"><h6>Guru's notes</h6>${NOTES.map(([t, s], i) => `<button data-nt="${i}"><b>${t}</b><small>Today · ${s}</small></button>`).join('')}</nav><article class="ndoc"></article></div>`,
    init(w, i) { note(w, i || 0); }, update(w, i) { i != null && note(w, i); },
  };
  function note(w, i) {
    $$('[data-nt]', w.el).forEach((b) => b.classList.toggle('on', +b.dataset.nt === +i));
    const d = $('.ndoc', w.el); d.innerHTML = `<p class="nd">Today at ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>` + NOTES[i][2]; d.scrollTop = 0;
    rise($$('.ndoc > *, .run span', w.el), { y: 10, st: .05, d: .45 });
  }

  /* ---------- skills monitor ---------- */
  APPS.skills = {
    name: 'Skills Monitor', size: [860, 580], at: [.6, .7],
    html: () => `<div class="skm"><div class="skt"><div class="seg">${['All', ...G.layers.map((l) => l.name)].map((n, i) => `<button data-seg="${i - 1}">${esc(n)}</button>`).join('')}</div></div><div class="sktab"><table><thead><tr><th>Skill</th><th>Layer</th><th>Projects</th><th>Proof</th></tr></thead><tbody></tbody></table></div><div class="skbot"><div class="proofp"></div><div class="graph"><canvas></canvas><div class="lg">${G.layers.map((l, i) => `<span><i style="--c:${LCOL[i]}"></i>${esc(l.name)}</span>`).join('')}</div></div></div></div>`,
    init(w, key) { w.seg = -1; w.sel = key || 'agents'; drawSk(w); graph(w); },
    update(w, key) { if (key) { w.sel = key; w.seg = -1; drawSk(w); } },
    close(w) { cancelAnimationFrame(w.raf); },
  };
  function drawSk(w) {
    $$('[data-seg]', w.el).forEach((b) => b.classList.toggle('on', +b.dataset.seg === w.seg));
    const rows = SK.filter((s) => w.seg < 0 || s.li === w.seg), tb = $('tbody', w.el);
    tb.innerHTML = rows.map((s) => `<tr data-sk="${s.key}" class="${s.key === w.sel ? 'on' : ''}"><td><span class="sw" style="--c:${LCOL[s.li]}"></span>${esc(s.name)}</td><td>${esc(s.layer)}</td><td><span class="pb" style="--c:${LCOL[s.li]}"><i data-w="${s.used.length / 2 * 100}"></i></span>${s.used.length}</td><td>${s.used.map(([p]) => esc(G.pj[p][0])).join(', ')}</td></tr>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.pb i', tb).forEach((i) => (i.style.width = i.dataset.w + '%'))));
    rise($$('tr', tb), { x: -8, st: .02, d: .35 });
    skProof(w);
  }
  function skProof(w) {
    const s = SK.find((x) => x.key === w.sel); $$('tbody tr', w.el).forEach((r) => r.classList.toggle('on', r.dataset.sk === w.sel));
    const pp = $('.proofp', w.el);
    pp.innerHTML = `<h4>${esc(s.name)}<small>${esc(s.layer)} · used in ${s.used.length} project${s.used.length > 1 ? 's' : ''}</small></h4><ul>${s.used.map(([p, line]) => `<li>${REF[p] ? `<button data-proj="${REF[p]}">${esc(G.pj[p][0])} ↗</button>` : `<b>${esc(G.pj[p][0])}</b>`}<span>${esc(line)}</span></li>`).join('')}</ul>`;
    rise($$('li', pp), { y: 8, st: .06, d: .4 });
  }
  function graph(w) {
    const cv = $('canvas', w.el), cx = cv.getContext('2d'), N = G.layers.map((l) => l.skills.length), mx = Math.max(...N);
    let W2 = 0, H = 0, COL = [], cT = -1e9;   // size and colours are cached: reading them every frame forced a page layout per frame
    new ResizeObserver(([e]) => { W2 = e.contentRect.width; H = e.contentRect.height; }).observe(cv);
    const draw = (now) => {
      w.raf = requestAnimationFrame(draw); if (w.min || !W2) return;
      if (now - cT > 500) { COL = LCOL.map((c) => c[0] === 'v' ? accHex() : c); cT = now; }
      const dpr = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(W2 * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W2 * dpr); cv.height = Math.round(H * dpr); }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W2, H);
      cx.strokeStyle = 'rgba(255,255,255,.06)'; cx.lineWidth = 1; for (let y = 0; y <= 4; y++) { cx.beginPath(); cx.moveTo(0, y * H / 4 + .5); cx.lineTo(W2, y * H / 4 + .5); cx.stroke(); }
      const t = (reduce ? 0 : now) / 1000;
      N.forEach((n, i) => {
        const lvl = H - 10 - (n / mx) * (H - 28); cx.beginPath();
        for (let x = 0; x <= W2; x += 4) { const y = lvl + Math.sin(x * .045 + t * (1.2 + i * .3) + i * 2) * 5 + Math.sin(x * .013 - t * .7 + i) * 6; x ? cx.lineTo(x, y) : cx.moveTo(x, y); }
        cx.strokeStyle = COL[i]; cx.lineWidth = 1.8; cx.stroke();
        cx.lineTo(W2, H); cx.lineTo(0, H); cx.closePath(); cx.fillStyle = COL[i] + '14'; cx.fill();
      });
    };
    w.raf = requestAnimationFrame(draw);
  }

  /* ---------- github: hand-picked repos, with stars and dates from the GitHub API ---------- */
  const LANG = { Python: '#3572A5', JavaScript: '#f1e05a', TypeScript: '#3178c6', 'Jupyter Notebook': '#DA5B0B', Go: '#00ADD8', Java: '#b07219' };
  const ago = (iso) => {
    const d = (Date.now() - new Date(iso).getTime()) / 864e5, n = (v, u) => `${v} ${u}${v === 1 ? '' : 's'} ago`;
    return d < 1 ? 'today' : d < 30 ? n(Math.round(d), 'day') : d < 365 ? n(Math.round(d / 30.4), 'month') : n(Math.round(d / 365), 'year');
  };
  const REPO = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 2.5A1.5 1.5 0 0 1 4.5 1H13v11H4.5A1.5 1.5 0 0 0 3 13.5zM3 13.5A1.5 1.5 0 0 0 4.5 15H13v-3"/></svg>';
  APPS.gh = {
    name: 'GitHub', title: `github.com/${GH.login}`, size: [760, 560], at: [.55, .2],
    html: () => `<div class="ghx"><div class="ghh">${GH.avatar ? `<img class="gha" src="${esc(GH.avatar)}" alt="">` : ''}<div class="ghn"><h2>${esc(G.name)}</h2><p>@${esc(GH.login)}${GH.location ? ` · ${esc(GH.location)}` : ''}</p></div><div class="ghs"><b>${GH.publicRepos}</b><small>repos</small></div><div class="ghs"><b>${GH.followers}</b><small>followers</small></div><a class="btn pri" href="${esc(G.github)}" target="_blank" rel="noopener">Open GitHub ↗</a></div>
      <p class="ghl">Pinned · ${GH.repos.length} hand-picked repos</p>
      <div class="ghg">${GH.repos.map((r) => `<a class="ghr" href="${esc(r.url)}" target="_blank" rel="noopener"><b>${REPO}${esc(r.name)}</b><p>${esc(r.desc)}</p><span>${r.lang ? `<i style="background:${LANG[r.lang] || '#8b8b8b'}"></i><em>${esc(r.lang)}</em>` : ''}${r.stars ? `<em>★ ${r.stars}</em>` : ''}<em>Updated ${ago(r.pushed)}</em></span></a>`).join('')}</div></div>`,
    init(w) { rise($$('.ghr', w.el), { y: 14, d: .5, st: .04, delay: .15 }); },
  };

  /* ---------- mail ---------- */
  APPS.mail = {
    name: 'Mail', title: 'New Message', size: [580, 470], at: [.8, .45],
    html: () => `<div class="mail"><div class="mrow"><span>To:</span><b>${esc(G.email)}</b><button class="mini" data-copy>Copy</button></div><div class="mrow"><span>Subject:</span><input class="subj" value="Let's build something" aria-label="Subject"></div><textarea class="mbody" aria-label="Message"></textarea><div class="mfoot"><a href="${G.github}" target="_blank" rel="noopener">GitHub ↗</a>${G.linkedin ? `<a href="${G.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}<button class="btn pri send" data-send>Send <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 11.5L21 3l-6.5 18-3-7.5z"/></svg></button></div></div>`,
    init(w) {
      const ta = $('.mbody', w.el), msg = "Hi Guru,\n\nI want to build ";
      if (reduce) { ta.value = msg; return; }
      let i = 0; const stopT = () => clearInterval(w.ty); ta.addEventListener('focus', stopT);
      w.ty = setInterval(() => { ta.value = msg.slice(0, ++i); if (i >= msg.length) stopT(); }, 42);
    },
    close(w) { clearInterval(w.ty); },
  };
  function send(w) {
    const s = $('.subj', w.el).value, b = $('.mbody', w.el).value;
    const href = `mailto:${G.email}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
    const fin = () => { w.el.remove(); delete W.mail; document.body.classList.toggle('inapp', Object.keys(W).length > 0); dockRun('mail', false); refocus(); notify('Mail', 'Opening your email app. Talk soon!', 'mail'); location.href = href; };
    if (reduce) return fin();
    w.closing = true; gsap.to(w.el, { y: -innerHeight * .9, x: 120, scale: .4, rotation: -8, opacity: 0, duration: .75, ease: 'power3.in', onComplete: fin });
  }

  /* ---------- looks + settings ---------- */
  const LOOKS = [
    { id: 'day', name: 'Daylight', desc: 'Light mode with soft pastel waves.', best: 1 },
    { id: 'aurora', name: 'Aurora', desc: 'Deep blue night with moving light.' },
    { id: 'sunset', name: 'Sunset', desc: 'Warm waves in orange and pink.' },
    { id: 'ocean', name: 'Ocean', desc: 'Deep teal waves. Calm and fresh.' },
    { id: 'graphite', name: 'Graphite', desc: 'Black, a dot grid and a light that follows the mouse.' },
  ];
  const TC = { aurora: '#05061a', sunset: '#12072a', ocean: '#020a12', graphite: '#0b0b0c', day: '#dce9ff' };
  const WV = [[150, 40, 1, 0, 18, 3, 1.2, 70], [240, 36, 2, 1.5, 14, 3, .4, 55], [330, 30, 1, 3.1, 16, 4, 2.2, 42], [420, 26, 2, .7, 10, 5, 1, 34]];
  $('.waves').innerHTML = WV.map(([b, a, k, ph, a2, k2, ph2, sp], i) => { const pts = []; for (let x = 0; x <= 2880; x += 24) pts.push(`${x},${(b + a * Math.sin(2 * Math.PI * k * x / 1440 + ph) + a2 * Math.sin(2 * Math.PI * k2 * x / 1440 + ph2)).toFixed(1)}`); return `<div class="wv" style="--sp:${sp}s"><svg viewBox="0 0 2880 560" preserveAspectRatio="none"><path d="M0,560 L${pts.join(' L')} L2880,560 Z" style="fill:var(--wv${i + 1})"/></svg></div>`; }).join('');
  /* the big name in Daylight: SVG text with a flowing gradient and a fade to the bottom */
  const bn = $('.bigname'), bnText = bn.firstChild;
  function drawName() {
    $('.bnsvg', bn)?.remove(); bn.classList.remove('svgon');
    const box = bn.getBoundingClientRect(); if (!box.width || !bnText) return;
    const cs = getComputedStyle(bn), cx2 = document.createElement('canvas').getContext('2d'); cx2.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const fm = cx2.measureText('GURU'), A = fm.fontBoundingBoxAscent, D = fm.fontBoundingBoxDescent; if (!A) return;
    const lines = [], txt = bnText.textContent; let i = 0;
    for (const word of txt.split(' ')) {   // group the words into the lines the browser made (the name wraps on phones)
      const rg = document.createRange(); rg.setStart(bnText, i); rg.setEnd(bnText, i + word.length); i += word.length + 1;
      const r = rg.getBoundingClientRect(), l = lines.find((q) => Math.abs(q.top - r.top) < 4);
      if (l) { l.t += ' ' + word; l.right = r.right; } else lines.push({ t: word, top: r.top, left: r.left, right: r.right, h: r.height });
    }
    const W = Math.round(box.width), H = Math.round(box.height);
    const flow = reduce ? '' : `<animateTransform attributeName="gradientTransform" type="translate" values="0 0;${-1.2 * W} 0;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="32s" repeatCount="indefinite"/>`;
    bn.insertAdjacentHTML('beforeend', `<svg class="bnsvg" aria-hidden="true" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
      <linearGradient id="bnG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${2.2 * W}" y2="0"><stop offset="0" stop-color="#1d1d1f"/><stop offset=".28" stop-color="#2f3aa8"/><stop offset=".52" stop-color="#b8407e"/><stop offset=".8" stop-color="#1d1d1f"/><stop offset="1" stop-color="#2f3aa8"/>${flow}</linearGradient>
      <linearGradient id="bnF" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset=".38" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
      <mask id="bnM" maskUnits="userSpaceOnUse" x="-100" y="-200" width="${W + 200}" height="${H + 400}"><rect x="-100" y="-200" width="${W + 200}" height="${H + 400}" fill="url(#bnF)"/></mask></defs>
      <g mask="url(#bnM)" fill="url(#bnG)">${lines.map((l) => `<text x="${((l.left + l.right) / 2 - box.left).toFixed(1)}" y="${(l.top - box.top + l.h * A / (A + D)).toFixed(1)}" text-anchor="middle">${esc(l.t.toUpperCase())}</text>`).join('')}</g></svg>`);
    bn.classList.add('svgon');
  }
  drawName(); document.fonts && document.fonts.ready.then(drawName);
  let bnT = 0; addEventListener('resize', () => { clearTimeout(bnT); bnT = setTimeout(drawName, 120); });
  function setLook(id) {
    if (!LOOKS.some((l) => l.id === id)) return; const root = document.documentElement, old = root.dataset.look; if (old === id) return;
    if (!reduce && old) { const wl = $('.wall'), c = wl.cloneNode(true); c.dataset.look = old; c.classList.add('wclone'); wl.after(c); gsap.to(c, { opacity: 0, duration: 1.2, ease: 'power2.inOut', onComplete: () => c.remove() }); }
    root.dataset.look = id; try { localStorage.setItem('gv21l2', id); } catch (e) {}
    $('meta[name="theme-color"]').content = TC[id];
    $$('[data-look-pick]').forEach((b) => b.classList.toggle('on', b.dataset.lookPick === id));
  }
  $('meta[name="theme-color"]').content = TC[document.documentElement.dataset.look] || '#dce9ff';
  APPS.set = {
    name: 'Settings', title: 'Wallpaper & Color', size: [760, 616], at: [.5, .3],
    html: () => `<div class="set"><h2>Wallpaper &amp; Color</h2><p>Pick a look. The whole desktop changes live.</p><div class="lgrid">${LOOKS.map((l) => `<button class="lk${document.documentElement.dataset.look === l.id ? ' on' : ''}" data-look-pick="${l.id}"><span class="lth" data-look="${l.id}"><i></i></span><b>${l.name}${l.best ? '<em>Best</em>' : ''}</b><small>${l.desc}</small></button>`).join('')}</div><p class="tipx">${isM() ? 'Your choice is saved on this device.' : 'Tip: right-click the desktop to open this window. Your choice is saved.'}</p></div>`,
    init(w) { rise($$('.lk', w.el), { y: 18, s: .95, st: .06, d: .55, e: 'back', delay: .15 }); },
  };
  addEventListener('contextmenu', (e) => { if (isM() || e.target.closest('.win,.mbar,.dock,.dd,.widgets,.icons,.toasts,.spot,.lp,input,textarea,a')) return; e.preventDefault(); openApp('set'); });
  if (fine && !reduce) {
    const wall = $('.wall'); let raf = 0, mx = 0, my = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const st = wall.style; st.setProperty('--px', (mx / innerWidth * 2 - 1).toFixed(3)); st.setProperty('--py', (my / innerHeight * 2 - 1).toFixed(3)); st.setProperty('--mx', mx + 'px'); st.setProperty('--my', my + 'px'); }); }, { passive: true });
  }

  /* ---------- spotlight ---------- */
  const spot = $('#spot'), sin = $('#sin'), slist = $('#slist'); let sItems = [], sSel = 0;
  const POOL = () => [
    ...['about', 'files', 'term', 'web', 'notes', 'skills', 'mail', 'gh', 'set'].map((k) => ({ g: 'Applications', t: NAMES[k], s: 'App', v: ico(k), go: () => openApp(k) })),
    ...G.work.map((x) => ({ g: 'Projects', t: x.name, s: x.cat, v: `<img src="${IMG(x.img)}" alt="">`, go: () => openApp('web', x.key) })),
    ...SK.map((x) => ({ g: 'Skills', t: x.name, s: 'used in ' + x.used.map(([p]) => G.pj[p][0]).join(', '), v: ico('skills'), go: () => openApp('skills', x.key) })),
    ...LOOKS.map((l) => ({ g: 'Wallpaper & Color', t: l.name, s: l.desc, v: `<span class="lth" data-look="${l.id}"></span>`, go: () => setLook(l.id) })),
    ...NOTES.map((n, i) => ({ g: 'Notes', t: n[0], s: n[1], v: ico('notes'), go: () => openApp('notes', i) })),
    ...GH.repos.map((r) => ({ g: 'GitHub', t: r.name, s: r.desc, v: ico('gh'), go: () => window.open(r.url, '_blank', 'noopener') })),
  ];
  const fz = (q, s) => { q = q.toLowerCase(); s = s.toLowerCase(); if (s.includes(q)) return 2; let j = 0; for (const ch of s) if (ch === q[j]) j++; return j === q.length ? 1 : 0; };
  function drawSpot() {
    const q = sin.value.trim();
    sItems = q ? POOL().map((x) => ({ ...x, sc: fz(q, x.t) * 2 + fz(q, x.s) })).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 9) : POOL().filter((x) => x.g === 'Projects').slice(0, 5);
    sItems = [...new Set(sItems.map((x) => x.g))].flatMap((g) => sItems.filter((x) => x.g === g));   // keep each group together, best group first
    sSel = Math.min(sSel, Math.max(0, sItems.length - 1)); let g = '';
    slist.innerHTML = sItems.map((x, i) => `${x.g !== g ? `<h6>${(g = x.g)}</h6>` : ''}<li data-si="${i}" class="${i === sSel ? 'on' : ''}">${x.v}<span class="st1"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><small>${i === sSel ? '↵' : ''}</small></li>`).join('') || (q ? '<h6>No results</h6>' : '');
  }
  function openSpot() { closeLP(); closeMenu(); spot.hidden = false; sin.value = ''; sSel = 0; drawSpot(); sin.focus(); if (!reduce) gsap.fromTo('.sbox', { scale: .96, opacity: 0 }, { scale: 1, opacity: 1, duration: .25, ease: 'power2.out' }); }
  function closeSpot() { spot.hidden = true; }
  sin.addEventListener('input', () => { sSel = 0; drawSpot(); });
  sin.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { sSel = Math.min(sItems.length - 1, sSel + 1); drawSpot(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sSel = Math.max(0, sSel - 1); drawSpot(); e.preventDefault(); } else if (e.key === 'Enter' && sItems[sSel]) { const x = sItems[sSel]; closeSpot(); x.go(); } });
  slist.addEventListener('click', (e) => { const li = e.target.closest('[data-si]'); if (li) { setOrig(li); const x = sItems[+li.dataset.si]; closeSpot(); x.go(); } });
  spot.addEventListener('click', (e) => e.target === spot && closeSpot());

  /* ---------- launchpad ---------- */
  const lp = $('#lp');
  $('#lpg').innerHTML = ['about', 'files', 'term', 'web', 'notes', 'skills', 'mail', 'set', 'gh'].map((k) => `<button data-launch="${k}">${ico(k)}<span>${NAMES[k]}</span></button>`).join('');
  function openLP() { closeSpot(); lp.hidden = false; if (!reduce) { gsap.fromTo(lp, { opacity: 0 }, { opacity: 1, duration: .3 }); rise('#lpg button', { s: 1.25, st: .025, d: .45, e: 'expo' }); } }
  function closeLP() { lp.hidden = true; }
  lp.addEventListener('click', (e) => e.target.closest('[data-launch]') || closeLP());

  /* ---------- menus ---------- */
  const dd = $('#dd'); let menuOn = null;
  const MENUS = {
    gv: [['About Guru', () => openApp('about')], ['Wallpaper & Color…', () => openApp('set')], 0, ['Hire Guru…', () => openApp('mail')], ['GitHub', () => openApp('gh')], 0, ['Restart…', () => { sessionStorage.removeItem('gv21'); location.reload(); }]],
    app: () => [[`About ${focused ? focused.A.name : 'Desktop'}`, () => openApp('about')], 0, [`Close ${focused ? focused.A.name : 'Window'}`, () => focused && closeWin(focused)]],
    File: [['Open Projects', () => openApp('files')], ['New Terminal', () => openApp('term')], ['New Message', () => openApp('mail')], 0, ['Close Window', () => focused && closeWin(focused)]],
    View: [['Wallpaper & Color…', () => openApp('set')], ['Launchpad', openLP], ['Search', openSpot, 'Ctrl K'], ['Show All Windows', mission, 'F3'], 0, ['Zoom Window', () => zoomWin(focused)]],
    Go: () => G.work.map((x) => [x.name, () => openApp('web', x.key)]),
    Window: () => [['Minimize', () => focused && minWin(focused)], ['Zoom', () => zoomWin(focused)], 0, ['Tile Left', () => tile(focused, 'L')], ['Tile Right', () => tile(focused, 'R')], ['Center', () => centerWin(focused)], 0, ['Arrange All', arrange], ['Show All Windows', mission, 'F3'], 0, ...Object.values(W).map((w) => [(w === focused ? '✓ ' : '') + w.A.name, () => { w.min && unmin(w); focus(w); }])],
    Help: [['Terminal commands', () => termRun('help')], ['Ask about my stack', () => termRun('ask what is your stack')]],
  };
  function openMenu(b) {
    closeTime(); const k = b.dataset.menu, m = typeof MENUS[k] === 'function' ? MENUS[k]() : MENUS[k]; menuOn = b; $$('.mbar>button').forEach((x) => x.classList.toggle('open', x === b));
    dd.innerHTML = m.map((x, i) => x ? `<button data-mi="${i}">${esc(x[0])}${x[2] ? `<kbd>${x[2]}</kbd>` : ''}</button>` : '<hr>').join(''); dd.hidden = false; dd.style.left = b.getBoundingClientRect().left + 'px'; dd._m = m;
  }
  function closeMenu() { closeTime(); dd.hidden = true; menuOn = null; $$('.mbar>button').forEach((x) => x.classList.remove('open')); }
  $('#mbar').addEventListener('click', (e) => { const b = e.target.closest('[data-menu]'); if (b) { menuOn === b ? closeMenu() : openMenu(b); e.stopPropagation(); } else if (e.target.closest('[data-cal]')) toggleTime(); else if (e.target.closest('[data-spot]')) openSpot(); else if (e.target.closest('[data-mc]')) mission(); });
  $('#mbar').addEventListener('mouseover', (e) => { const b = e.target.closest('[data-menu]'); if (b && menuOn && menuOn !== b) openMenu(b); });
  dd.addEventListener('click', (e) => { const b = e.target.closest('[data-mi]'); if (b) { const f = dd._m[+b.dataset.mi][1]; closeMenu(); f(); } });

  /* ---------- desktop icons ---------- */
  const icons = $('#icons');
  icons.addEventListener('click', (e) => { const b = e.target.closest('.dic'); b && setOrig(b); $$('.dic').forEach((x) => x.classList.toggle('sel', x === b)); if (b) openApp(b.dataset.dk); });
  icons.addEventListener('dblclick', (e) => { const b = e.target.closest('.dic'); if (b) setOrig(b), openApp(b.dataset.dk); });
  icons.addEventListener('keydown', (e) => { const b = e.target.closest('.dic'); if (b && e.key === 'Enter') openApp(b.dataset.dk); });

  /* ---------- one click handler ---------- */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#dd,#mbar,#tpan,[data-cal]')) closeMenu();
    const cal = e.target.closest('[data-cal]'); if (cal && !cal.closest('#mbar')) return toggleTime();
    const t = e.target.closest('[data-look-pick],[data-wa],[data-launch],[data-proj],[data-run],[data-fc],[data-ft],[data-fk],[data-bt],[data-btx],[data-bb],[data-seg],[data-sk],[data-nt],[data-send],[data-copy],[data-pmin]'); if (!t) return;
    const win = t.closest('.win'), w = win && W[win.dataset.app], d = t.dataset; setOrig(t);
    if (d.lookPick) return setLook(d.lookPick);
    if (d.wa) return w && (d.wa === 'close' ? closeWin(w) : d.wa === 'min' ? minWin(w) : zoomWin(w));
    if (d.launch) return openApp(d.launch);
    if (d.proj) return openApp('web', d.proj);
    if (d.run) return termRun(d.run);
    if (d.fc || d.ft) { w.f = d.fc || d.ft; return drawFiles(w); }
    if (d.fk) { if (!fine) return openApp('web', d.fk); w.sel = d.fk; $$('.fi', w.el).forEach((x) => x.classList.toggle('on', x === t)); return drawPrev(w); }
    if (d.btx) { e.stopPropagation(); const i = w.tabs.indexOf(d.btx); w.tabs.splice(i, 1); if (!w.tabs.length) return closeWin(w); if (w.at === d.btx) return tab(w, w.tabs[Math.max(0, i - 1)]); return drawTabs(w); }
    if (d.bt) return tab(w, d.bt);
    if (d.bb) { const i = w.tabs.indexOf(w.at); return d.bb === 'reload' ? load(w, w.at) : tab(w, w.tabs[Math.max(0, Math.min(w.tabs.length - 1, i + (d.bb === 'back' ? -1 : 1)))]); }
    if (d.seg) { w.seg = +d.seg; return drawSk(w); }
    if (d.sk) { w.sel = d.sk; return skProof(w); }
    if (d.nt) return note(w, +d.nt);
    if (d.send != null) return send(w);
    if (d.copy != null) { navigator.clipboard && navigator.clipboard.writeText(G.email).catch(() => {}); t.textContent = 'Copied ✓'; return setTimeout(() => (t.textContent = 'Copy'), 1500); }
    if (d.pmin != null) return t.closest('.pinfo').classList.toggle('min');
  });
  desk.addEventListener('dblclick', (e) => { const f = e.target.closest('[data-fk]'); if (f) setOrig(f), openApp('web', f.dataset.fk); });
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'k' || e.code === 'Space')) { e.preventDefault(); spot.hidden ? openSpot() : closeSpot(); }
    else if (e.key === 'F3' || (e.ctrlKey && e.key === 'ArrowUp')) { e.preventDefault(); mission(); }
    else if (e.key === 'Escape') { closeSpot(); closeLP(); closeMenu(); missionOff(); }
  });

  ['files', 'notes', 'skills', 'web', 'about', 'set'].forEach((k) => APPS[k] && (APPS[k].uni = 1));

  /* ---------- boot, login, desktop ---------- */
  let entered = false;
  function countUp() { if (reduce) return; $$('[data-count]').forEach((b) => { const o = { v: 0 }, n = +b.dataset.count; gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', delay: .3, onUpdate: () => (b.textContent = Math.round(o.v)) }); }); }
  function enter(anim) {
    if (entered) return; entered = true;
    if (anim && !reduce) {
      gsap.from('.mbar', { y: -40, duration: .7, ease: 'expo.out' });
      gsap.from('.dock', { y: 150, duration: 1, ease: 'expo.out', delay: .1, clearProps: 'transform' });
      gsap.from('.bigname', { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out' });
      rise('.widgets .wg, .home .wg', { y: 26, s: .9, st: .08, d: .8, e: 'back', delay: .15 });
      rise('.dic', { x: 30, st: .06, d: .7, e: 'expo', delay: .3 });
      rise('.hgrid button', { s: .3, st: .03, d: .7, e: 'back', delay: .1 });
    }
    countUp(); setTimeout(featTick, 4000); setInterval(featTick, 5000); $$('.fprog').forEach((p) => p.classList.add('go'));
    if (!isM()) { introLayout(); setTimeout(() => openApp('term'), anim ? 600 : 0); setTimeout(() => openApp('about'), anim ? 1100 : 60); }
    setTimeout(() => notify(G.name, isM() ? 'Hi! Tap Projects to see my work, or Terminal to type commands.' : 'Hi! Open Projects, type in the Terminal, or press Ctrl+K to search everything.', 'about', () => openApp('files')), anim ? 3000 : 1200);
  }
  function unlock() {
    const lk = $('#lock'); if (!lk || lk.dataset.out) return; lk.dataset.out = 1; $('#boot')?.remove();
    if (reduce) { lk.remove(); return enter(false); }
    gsap.to(lk, { opacity: 0, scale: 1.06, duration: .7, ease: 'power2.inOut', onComplete: () => lk.remove() }); enter(true);
  }
  const seen = sessionStorage.getItem('gv21'); sessionStorage.setItem('gv21', '1');
  if (reduce || seen || location.hash === '#skip') { $('#boot').remove(); $('#lock').remove(); enter(!reduce); }
  else {
    const tl = gsap.timeline();
    tl.to('.bootbar i', { width: '100%', duration: 1.4, ease: 'power2.inOut' })
      .to('#boot', { opacity: 0, duration: .45 }, '+=.15').add(() => $('#boot')?.remove())
      .from('.lt', { y: -40, opacity: 0, duration: .8, ease: 'expo.out' }, '-=.2')
      .from('.who', { y: 40, opacity: 0, duration: .8, ease: 'expo.out' }, '<.1')
      .to({}, { duration: .7, onUpdate() { $('#pdots').textContent = '•'.repeat(Math.round(this.progress() * 8)); } }, '+=.2')
      .add(unlock, '+=.25');
    const skip = () => { tl.kill(); unlock(); };
    addEventListener('pointerdown', skip, { once: true }); addEventListener('keydown', skip, { once: true });
  }
}
