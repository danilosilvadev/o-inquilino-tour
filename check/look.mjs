import { chromium, webkit, devices } from 'playwright-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const T = { html:'text/html', js:'text/javascript', css:'text/css', webp:'image/webp', ttf:'font/ttf', svg:'image/svg+xml' };
http.createServer((q, r) => { let p = 'site' + new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()] ?? '' }); fs.createReadStream(p).pipe(r); }).listen(4173);
const U = 'http://localhost:4173/o-inquilino-tour/';
fs.mkdirSync('shots', { recursive: true });
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? 'PASS' : 'FAIL', n, x); if (!c) bad++; };

// a stand-in for YouTube's script: records calls, runs a clock
const FAKE = `(()=>{ window.CALLS=[]; const S={ENDED:0,PLAYING:1,PAUSED:2,BUFFERING:3,CUED:5};
class Player{ constructor(el,o){ this.o=o; this.t=0; this.s=-1; CALLS.push(['new',o.videoId,o.playerVars]); this.f=document.createElement('iframe'); this.f.srcdoc='<body style="background:#333">'; el.replaceWith(this.f); window.P=this;
 setTimeout(()=>{o.events.onReady({target:this}); if(!window.BLOCK) this.set(1); else o.events.onAutoplayBlocked({});},window.SLOW||50);} set(s){this.s=s;this.o.events.onStateChange({data:s});}
 getIframe(){return this.f} getCurrentTime(){return this.t} getPlayerState(){return this.s}
 loadVideoById(a){CALLS.push(['load',a]);this.t=a.startSeconds;this.set(1)} cueVideoById(a){CALLS.push(['cue',a]);this.t=a.startSeconds;this.set(5)} destroy(){CALLS.push(['destroy']);this.f.remove()} }
window.YT={Player,PlayerState:S}; window.onYouTubeIframeAPIReady&&window.onYouTubeIframeAPIReady(); })()`;
const WIDE = { pt:'_4gmITpE7mU', en:'R-uJR9zrycM', es:'amNwJEVkbbk' }, TALL = { pt:'e61MZiTcMzY', en:'0kkJ2N3fqqY', es:'bbq6PUtKbdk' };

const each = async (list, fn, n = 5) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
const V = {
  computer: { viewport: { width: 1440, height: 810 } },
  bigscreen: { viewport: { width: 1920, height: 1080 } },
  smallwindow: { viewport: { width: 1024, height: 700 } },
  phone: { ...devices['iPhone 14'] },
  phoneside: { ...devices['iPhone 14 landscape'] },
  smallphone: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  tablet: { ...devices['iPad (gen 7)'] },
};
const PART = process.argv[2];
const engines = PART === 'real' ? {} : { [PART]: PART === 'webkit' ? await webkit.launch() : await chromium.launch({ channel: 'chrome' }) };

for (const [en, b] of Object.entries(engines)) {
  // 1. the logic, with the stand-in
  await each(['computer', 'phone', 'phoneside', 'smallphone', 'tablet', 'smallwindow'].flatMap((v) => ['pt', 'en', 'es'].map((l) => [v, l])), async ([vn, l]) => {
    const o = { ...V[vn] }; delete o.defaultBrowserType;
    const c = await b.newContext(o); const p = await c.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route('https://www.youtube.com/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
    const tag = `${en} ${vn} ${l}`, ID = /^(phone|smallphone|tablet)$/.test(vn) ? TALL : WIDE;
    await p.goto(U + (l === 'pt' ? '' : vn === 'phone' ? `?lang=${l}` : `${l}/`)); await p.waitForTimeout(900);
    if (vn === 'computer' || vn === 'phone') await p.screenshot({ path: `shots/${en}-${vn}-${l}-0-sewing.jpg`, type: 'jpeg', quality: 80 }); await p.waitForTimeout(5200);
    const sewn = await p.evaluate(() => { const v = document.querySelector('#stitch'); return { t: v.currentTime, d: v.duration, poster: !!v.poster, err: v.error?.message }; }); ok(`${tag} title sewn`, sewn.t > 4 || sewn.poster, JSON.stringify(sewn));
    await p.screenshot({ path: `shots/${en}-${vn}-${l}-1-open.jpg`, type: 'jpeg', quality: 80 });
    const over = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); const d = r('.door'), s = r('.strip'), L = r('#langs');
      return { fits: d.left >= 0 && d.right <= innerWidth && d.top >= 0 && d.bottom <= s.top + 1 && L.left >= 0 && L.right <= innerWidth + 1, scroll: document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight }; });
    ok(`${tag} opening fits`, over.fits && !over.scroll, JSON.stringify(over));
    await p.locator('#play').click(); await p.waitForTimeout(300);
    ok(`${tag} plays right film`, await p.evaluate((id) => CALLS[0][1] === id, ID[l]));
    const g = await p.evaluate(() => { const f = document.querySelector('.film iframe').getBoundingClientRect(), s = document.querySelector('.strip').getBoundingClientRect(); return { f: [f.x, f.y, f.width, f.height], strip: s.top, w: innerWidth, h: innerHeight }; });
    ok(`${tag} player full width, nothing over it`, g.f[0] === 0 && g.f[2] === g.w && g.f[1] + g.f[3] <= g.strip + 0.5, JSON.stringify(g));
    await p.screenshot({ path: `shots/${en}-${vn}-${l}-2-film.jpg`, type: 'jpeg', quality: 70 });
    const o2 = l === 'en' ? 'es' : 'en';
    await p.evaluate(() => { P.t = 700; }); await p.locator(`button[data-lang=${o2}]`).click();
    ok(`${tag} language keeps place`, await p.evaluate((id) => { const c = CALLS.at(-1); return c[0] === 'load' && c[1].videoId === id && c[1].startSeconds === 700; }, ID[o2]) && new URL(p.url()).pathname.endsWith(`/${o2}/`) && !p.url().includes('lang='));
    await p.evaluate(() => { P.t = 900; P.set(2); }); await p.locator('button[data-lang=pt]').click();
    if (l !== 'pt' || true) ok(`${tag} paused stays paused`, await p.evaluate((id) => { const c = CALLS.at(-1); return c[0] === 'cue' && c[1].videoId === id && c[1].startSeconds === 900; }, ID.pt) && new URL(p.url()).pathname.endsWith('/o-inquilino-tour/'));
    await p.locator(`button[data-lang=${o2}]`).click();
    await p.evaluate(() => P.set(0)); await p.waitForTimeout(1700);
    ok(`${tag} end`, await p.evaluate(() => document.body.dataset.state === 'end' && !document.querySelector('iframe') && !document.querySelector('#links').hidden));
    await p.screenshot({ path: `shots/${en}-${vn}-${l}-3-end.jpg`, type: 'jpeg', quality: 70 });
    await p.locator('#play').click(); await p.waitForTimeout(200);
    ok(`${tag} plays again`, await p.evaluate(() => CALLS.at(-1)[0] === 'new' && document.body.dataset.state === 'film'));
    ok(`${tag} no errors`, !errs.length, errs.join('|')); await c.close();
  });
  for (const pg of ['', 'en/', 'es/']) { const c = await b.newContext(); const p = await c.newPage(); const miss = []; p.on('response', (r) => r.url().includes('localhost') && r.status() >= 400 && miss.push(r.url())); await p.goto(U + pg); await p.waitForTimeout(800);
    const hs = await p.evaluate(async () => { const o = []; for (const e of document.querySelectorAll('link[rel*=icon]')) o.push((await fetch(e.href)).status); return o; }); ok(`${en} ${pg || 'pt'} files`, !miss.length && hs.every((x) => x === 200), miss.join()); await c.close(); }
  { const c = await b.newContext({ ...V.computer, reducedMotion: 'reduce' }); const p = await c.newPage(); await p.goto(U + 'en/'); await p.waitForTimeout(600); ok(`${en} calm title`, await p.evaluate(() => !!document.querySelector('#stitch').poster && !document.querySelector('#stitch').getAttribute('src'))); await p.screenshot({ path: `shots/${en}-computer-calm.jpg`, type: 'jpeg' }); await c.close(); }
  // 2. sound refused, slow script, script missing, language changed while loading, odd addresses
  { const c = await b.newContext({ ...V.computer }); const p = await c.newPage();
    await p.addInitScript('window.BLOCK=1'); await p.route('**/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE })); await p.goto(U + '?lang=xx');
    ok(`${en} unknown lang is pt`, (await p.locator('#title').textContent()) === 'O Inquilino' && (await p.title()) === 'O Inquilino · Dan Si');
    await p.locator('#play').click(); await p.waitForTimeout(300); ok(`${en} refused sound says tap`, (await p.locator('#note').textContent()).startsWith('toque')); await c.close(); }
  { const c = await b.newContext({ ...V.computer }); const p = await c.newPage();
    await p.route('**/iframe_api', async (r) => { await new Promise((s) => setTimeout(s, 3000)); r.fulfill({ contentType: 'text/javascript', body: FAKE }); });
    await p.goto(U, { waitUntil: 'commit' }); await p.locator('#play').click(); await p.locator('button[data-lang=es]').click(); await p.waitForTimeout(3600);
    ok(`${en} slow script, language changed meanwhile`, await p.evaluate((id) => CALLS.length === 1 && CALLS[0][1] === id, WIDE.es)); await c.close(); }
  { const c = await b.newContext({ ...V.computer }); const p = await c.newPage(); await p.route('**/iframe_api', (r) => r.abort()); await p.goto(U); await p.locator('#play').click(); await p.waitForTimeout(500);
    ok(`${en} no script, plain player`, ((await p.locator('.film iframe').getAttribute('src')) ?? '').includes(WIDE.pt)); await p.locator('button[data-lang=en]').click();
    ok(`${en} no script, language`, ((await p.locator('.film iframe').getAttribute('src')) ?? '').includes(WIDE.en)); await c.close(); }
  // 3. a vertical film once there is one, and turning the phone
  { const c = await b.newContext({ ...V.phone, defaultBrowserType: undefined }); const p = await c.newPage(); await p.route('**/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: FAKE }));
    await p.goto(U); await p.locator('#play').click(); await p.waitForTimeout(300); ok(`${en} upright phone takes vertical`, await p.evaluate((id) => CALLS[0][1] === id, TALL.pt));
    await p.screenshot({ path: `shots/${en}-phone-vertical-ready.jpg`, type: 'jpeg' });
    await p.evaluate(() => { P.t = 50; }); await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(400);
    ok(`${en} turned phone takes wide, same place`, await p.evaluate((id) => CALLS.at(-1)[1].videoId === id && CALLS.at(-1)[1].startSeconds === 50, WIDE.pt));
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); await p.locator('button[data-lang=en]').click(); await p.waitForTimeout(200);
    await p.evaluate(() => P.o.events.onError({ data: 150 })); await p.waitForTimeout(200);
    ok(`${en} refused vertical falls back to wide`, await p.evaluate((id) => CALLS.at(-1)[1].videoId === id, WIDE.en) && (await p.locator('#note').textContent()) === 'turn the device');
    await p.evaluate(() => P.o.events.onError({ data: 150 })); ok(`${en} refused wide says so`, (await p.locator('#note').textContent()).startsWith('the film did not open')); await c.close(); }
}
// 4. the real YouTube, for information: a data centre may be asked to sign in
if (PART === 'real') {
const chrome = await chromium.launch({ channel: 'chrome' }); const kit = await webkit.launch();
await each([['chrome', chrome], ['webkit', kit]].flatMap((e) => ['computer', 'phone'].flatMap((v) => ['pt', 'en', 'es'].map((l) => [e, v, l]))), async ([[en, b], vn, l]) => {
  const o = { ...V[vn] }; delete o.defaultBrowserType;
  const c = await b.newContext(o); const p = await c.newPage(); await p.goto(U + `?lang=${l}`); await p.waitForTimeout(2500); await p.locator('#play').click(); await p.waitForTimeout(25000);
  const f = p.frames().find((f) => f.url().includes('/embed/'));
  const info = f ? await f.evaluate(() => { const v = document.querySelector('video'); return { t: v?.currentTime, w: v?.videoWidth, h: v?.videoHeight, paused: v?.paused, muted: v?.muted, err: document.querySelector('.ytp-error')?.innerText?.slice(0, 200), text: document.body.innerText.replace(/\s+/g, ' ').slice(0, 200) }; }).catch((e) => e.message) : 'no frame';
  console.log('REAL', en, vn, l, JSON.stringify(info), 'note:', await p.locator('#note').textContent());
  await p.screenshot({ path: `shots/real-${en}-${vn}-${l}.jpg`, type: 'jpeg', quality: 85 });
  await c.close();
});
await chrome.close(); await kit.close();
}
for (const b of Object.values(engines)) await b.close();
// the pictures travel in the log, as one sheet for each shape
{ const b = await chromium.launch(); const p = await b.newPage();
  for (const [name, re, w, cols] of [['wide', /(computer|phoneside|smallwindow).*(0|1|3|calm)/, 640, 3], ['tall', /(phone|smallphone|tablet)-.*(0|1|3)-/, 300, 6]]) {
    const fs_ = fs.readdirSync('shots').filter((f) => re.test(f)).sort(); if (!fs_.length) continue;
    await p.setViewportSize({ width: cols * (w + 6), height: 600 });
    await p.setContent(`<body style="margin:0;background:#777;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:6px;align-items:start">` + fs_.map((f) => `<div style="font:10px sans-serif">${f}<img style="width:100%;display:block" src="data:image/jpeg;base64,${fs.readFileSync('shots/' + f, 'base64')}"></div>`).join(''));
    const j = (await p.screenshot({ fullPage: true, type: 'jpeg', quality: 72 })).toString('base64');
    for (let i = 0; i < j.length; i += 8000) console.log(`SHEET ${PART}-${name} ${j.slice(i, i + 8000)}`);
  } await b.close(); }
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
