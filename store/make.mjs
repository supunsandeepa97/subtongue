// Icons and store pictures, made from the logo and the real extension. usage: node store/make.mjs (after starting test/server.mjs on 9700)
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const R = process.cwd(), svg = fs.readFileSync(R + '/logo/logo.svg', 'utf8'), X = R + '/extension', nap = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ executablePath: process.env.BROWSER, args: ['--headless=new'] }), p = await b.newPage();
for (const n of [16, 32, 48, 128]) { await p.setViewportSize({ width: n, height: n }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>` + svg); await p.screenshot({ path: `${X}/icons/${n}.png`, omitBackground: true }); }
await p.setViewportSize({ width: 440, height: 280 }); await p.setContent(`<style>*{margin:0}body{background:#2B1330;color:#fff;font:700 40px system-ui;display:flex;align-items:center;justify-content:center;gap:22px;height:280px}svg{width:120px}</style>${svg}<div>Subtongue</div>`); await p.screenshot({ path: R + '/store/promo-440x280.png' }); await b.close();
const c = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'st-')), { executablePath: process.env.BROWSER, headless: false, viewport: { width: 1280, height: 800 }, ignoreHTTPSErrors: true, ignoreDefaultArgs: ['--disable-extensions'], args: ['--headless=new', '--lang=en-US', `--disable-extensions-except=${X}`, `--load-extension=${X}`, '--disable-features=DisableLoadExtensionCommandLineSwitch', '--host-resolver-rules=MAP www.netflix.com 127.0.0.1:9700,MAP cdn.nflxvideo.net 127.0.0.1:9700', '--ignore-certificate-errors'] });
let sw; for (let i = 0; !sw && i < 40; i++) { await nap(250); sw = c.serviceWorkers().find(w => w.url().endsWith('/background.js')); } const g = c.pages()[0]; let k = 1;
for (const [lang, dual, panel] of [['es', true, true], ['si', false, false], ['ja', true, false]]) {
  await sw.evaluate(x => chrome.storage.local.set({ pref: x }), { agreed: true, lang, dual, size: 1.25 }); await g.goto('https://www.netflix.com/watch/1');
  await g.addStyleTag({ content: '#w{background:radial-gradient(circle at 72% 30%,#ffd9a0 0 5%,transparent 5.5%),linear-gradient(#26345f 0 45%,#c9705a 72%,#1c1a2b 72.2%)}video{opacity:0}#fs,.player-timedtext{display:none}' });
  for (let i = 0; i < 80; i++) { const s = await g.evaluate(() => { const v = document.querySelector('video'); v.currentTime = 52; const e = document.querySelector('#osubs-host')?.shadowRoot.querySelector('.t'); return e && !e.classList.contains('en') && e.textContent; }); if (s) break; await nap(500); }
  await g.mouse.move(300, 300); if (panel) await g.locator('.b').click(); await nap(600); await g.screenshot({ path: `${R}/store/screenshot-${k++}.png` });
}
await c.close();
