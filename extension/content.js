(async () => {
  const { parse } = await import(chrome.runtime.getURL('subs.js')), { units, line } = await import(chrome.runtime.getURL('units.js')), { list, nameOf, ownName, base, scriptTest } = await import(chrome.runtime.getURL('langs.js')), { LOCAL, DEFAULT, BUSY, NONE, ELSE, consent } = await import(chrome.runtime.getURL('edition.js')), engine = LOCAL && await import(chrome.runtime.getURL('local.js'));
  const APP = chrome.runtime.getManifest().name;
  const pref = Object.assign({ on: true, size: 1, bottom: 13, hideCC: true, dual: false, lang: '', other: '', agreed: false }, (await chrome.storage.local.get('pref')).pref);
  const savePref = () => chrome.storage.local.set({ pref });
  let service = (await chrome.storage.local.get('ai')).ai?.service || DEFAULT, can = null; const local = () => service === 'browser';
  let job = null, lang = '', meta = null, ref = null, refDone = false, cur = null, off = 0, run = 0;
  const ask = m => chrome.runtime.sendMessage(m).catch(() => ({ error: 'The extension was updated. Refresh this page.' }));

  const host = document.createElement('div'); host.id = 'osubs-host'; host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    *{box-sizing:border-box} .t{position:absolute;left:5%;right:5%;text-align:center;white-space:pre-line;color:#fff;font:600 32px/1.35 system-ui,"Segoe UI","Noto Sans",system-ui,sans-serif;text-shadow:0 0 4px #000,0 0 6px #000,2px 2px 3px #000,-1px -1px 2px #000}
    .t.en{color:#ddd;font-weight:400} .t small{display:block;font-size:.62em;font-weight:400;color:#ddd}
    select,input.x{width:100%;min-height:40px;border:1px solid #555;border-radius:5px;background:#2a2a2a;color:#fff;font:inherit;padding:0 10px} .c{border-bottom:1px solid #333;margin-bottom:12px;padding-bottom:12px} .c[hidden],.x[hidden]{display:none} .p button.go,.p button.get{background:#fff;color:#111;font-weight:600;width:100%;min-height:44px} .p button.go:hover,.p button.get:hover{background:#ddd} .h{font-weight:600;font-size:16px;margin:0 0 8px} .q{color:#bbb;margin:10px 0} .p button.get{margin-bottom:12px} .get[hidden]{display:none} .lb{display:block;margin-bottom:6px}
    .b{position:absolute;top:22px;right:110px;pointer-events:auto;min-height:40px;padding:0 14px;border:0;border-radius:6px;background:#000a;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}
    .b,.p{transition:opacity .15s}
    .p{color-scheme:dark;position:absolute;top:70px;right:40px;width:330px;max-height:calc(100% - 90px);overflow:auto;pointer-events:auto;background:#181818;color:#eee;border-radius:8px;padding:16px;font:14px/1.45 system-ui,sans-serif}
    .p[hidden],.v[hidden]{display:none} .v a{color:#fff} .s{margin:0 0 12px;white-space:pre-line;overflow-wrap:anywhere} .r{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px}
    .p button,.f{border:0;border-radius:5px;background:#3a3a3a;color:#fff;font:inherit;padding:8px 12px;cursor:pointer} .p button:hover,.f:hover{background:#4a4a4a} .p button:disabled{opacity:.45;cursor:default}
    button:focus-visible,input:focus-visible,.f:focus-within{outline:2px solid #fff;outline-offset:2px} .w[hidden]{display:none} .w{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px} input[type=file]{position:absolute;opacity:0;width:1px;height:1px} input[type=checkbox]{width:18px;height:18px}
  </style><div class="t" dir="auto"></div><button class="b" aria-expanded="false">Subtitles</button>
  <div class="p" role="dialog" aria-label="Translated subtitles" hidden>
    <div class="c"><label class="lb" for="lang">Watch in</label><select id="lang" class="lang"></select><input class="x" placeholder="Type any language" aria-label="Other language" maxlength="40" hidden></div>
    <div class="c first"><p class="h">Before you start</p><p class="q ask"></p><button class="go">Agree and translate</button></div>
    <p class="s" role="status"></p><p class="s n"></p><button class="get" hidden>Download and translate</button><p class="s v" hidden><span></span> <a target="_blank" rel="noreferrer" href="https://github.com/supunsandeepa97/subtongue/releases/latest">Get it</a></p>
    <div class="w"><button class="ai">Translate</button><label class="f">Load .srt or .zip<input type="file" accept=".srt,.vtt,.zip"></label><button class="set">Settings</button></div>
    <label class="r">Show translation<input type="checkbox" class="on"></label><label class="r">Show original below it<input type="checkbox" class="dual"></label><label class="r">Hide Netflix captions<input type="checkbox" class="cc"></label>
    <div class="r"><span>Timing <b class="o"></b></span><span><button class="e">Earlier</button> <button class="l">Later</button></span></div>
    <div class="r"><span>Text size</span><span><button class="m" aria-label="Smaller text">−</button> <button class="g" aria-label="Bigger text">+</button></span></div>
    <div class="r"><span>Position</span><span><button class="d">Lower</button> <button class="u">Higher</button></span></div></div>`;
  const $ = s => root.querySelector(s), txt = $('.t'), btn = $('.b'), pan = $('.p');
  const css = document.createElement('style'); css.textContent = 'html.osubs-hide-cc .player-timedtext,html.osubs-hide-cc .image-based-timed-text{opacity:0!important}'; document.documentElement.append(css);

  const fresh = async () => { { const m = chrome.runtime.getManifest(); if (m.browser_specific_settings || m.update_url) return; } /* packages that the browser updates by itself */ const v = (await chrome.storage.local.get('live')).live?.version || '0', [a, b] = [v, chrome.runtime.getManifest().version].map(x => x.split('.').reduce((n, y) => n * 1000 + +y, 0)); if (a > b) { $('.v span').textContent = `Version ${v} is ready.`; $('.v').hidden = false; } };
  const say = s => { $('.s').textContent = s; };
  const ready = () => !!cur?.machine && cur.cues.every(c => c[2]);
  // The chosen language: a code from the list, or a name typed by hand.
  const target = () => pref.lang === 'other' ? (pref.other ? { code: '', name: pref.other, key: 'x-' + pref.other.toLowerCase() } : null) : pref.lang ? { code: pref.lang, name: nameOf(pref.lang), key: pref.lang } : null;
  const sel = $('.lang'), guess = navigator.languages.map(base).find(l => l && l !== 'en'); sel.append(new Option('Choose a language…', ''), ...list().map(l => new Option(l.label, l.code)), new Option('Another language…', 'other'));
  // With the browser's own translator, only the languages it knows are offered.
  const offer = async () => { if (!LOCAL) return; if (local() && !engine.here()) { can = null; return say(NONE); } can = local() ? await engine.known(list().map(l => l.code)) : null; for (const o of sel.options) o.hidden = o.disabled = !!can && !!o.value && !can.has(o.value); refresh(); };
  if (!pref.lang && guess && [...sel.options].some(o => o.value === guess)) pref.lang = guess;
  const refresh = () => { $('.ask').textContent = consent(service); if (!job?.need) $('.get').hidden = true; sel.value = pref.lang; $('.x').hidden = pref.lang !== 'other'; if (root.activeElement !== $('.x')) $('.x').value = pref.other; $('.first').hidden = pref.agreed; $('.go').disabled = !target(); $('.w').hidden = !pref.agreed && !(local() && !engine.here()); $('.dual').checked = pref.dual; btn.textContent = pref.lang && pref.lang !== 'other' ? ownName(pref.lang) : pref.other || 'Subtitles'; $('.on').checked = pref.on; $('.cc').checked = pref.hideCC; $('.ai').textContent = job ? 'Stop' : ready() ? 'Translate again' : 'Translate'; $('.ai').disabled = !job && !(ref?.length && target()); $('.n').textContent = !meta || !pref.agreed ? '' : ref?.length ? `Netflix captions: ${ref.length} lines (${lang})` : refDone ? 'Netflix captions: none' : 'Netflix captions: waiting…'; $('.o').textContent = off ? (off > 0 ? '+' : '') + off.toFixed(2) + 's' : ''; txt.style.bottom = pref.bottom + '%'; hideCC(); };
  const hideCC = () => document.documentElement.classList.toggle('osubs-hide-cc', !!(cur && pref.on && pref.hideCC));
  const offKey = () => 'o' + meta?.id;
  const setOff = v => { off = Math.round(v * 100) / 100; if (meta) chrome.storage.local.set({ [offKey()]: off }); refresh(); };
  const show = b => { stop(); cur = b; say((b.machine ? 'All lines are translated (machine translation).' : b.synced ? `Your file is on and matched to this title (${Math.round(b.confidence * 100)}% of lines confirmed).` : 'Your file is on with its own timing. Use Earlier / Later if it is off.') + (b.name ? `\n${b.name}` : '')); refresh(); };

  // ---- Translate the captions, nearest scene first, in few large requests because the free AI counts requests: when under 10 minutes are ready, the next 120 lines are asked for ----
  const REFILL = 600, AHEAD = 1800, BLOCK = 120, video = () => document.querySelector('video'), clock = t => new Date(Math.max(0, t) * 1000).toISOString().slice(11, 19), br = t => t.replace(/ \/ /g, '\n');
  function stop() { if (!job) return; const j = job; job = null; clearInterval(j.timer); clearTimeout(j.saver); j.save(); try { j.port.disconnect(); } catch {} }
  const track = (u, done) => ({ name: '', machine: true, cues: u.map((x, n) => [x[0], x[1], br(done[n] || ''), br(x[2])]) }), store = () => 'm' + meta.id + '-' + target().key;
  async function translate() {
    const to = target(); if (!meta || !pref.agreed || !to) return refresh(); stop(); cur = null;
    if (!ref?.length) { say('Netflix has no text captions here to translate. You can load an .srt or .zip file.'); return refresh(); }
    if (to.code && base(lang) === base(to.code)) { say(`Netflix already has captions in ${to.name}. Turn them on in the player, or choose another language.`); return refresh(); }
    const id = meta.id, key = store(), old = (await chrome.storage.local.get(key))[key] || {}; if (meta?.id !== id || target()?.key !== to.key) return;
    const u = units(ref), same = old.n === u.length && old.from === lang, j = job = { done: same ? old.done : {}, names: same ? old.names : null, guide: same ? old.guide : '', guideBy: Date.now() + 60000, busy: new Map(), tries: {}, seq: 1, until: 0, ticks: 0 };
    const mine = cur = track(u, j.done), total = () => Object.keys(j.done).length, at = () => video()?.currentTime || 0;
    j.save = () => { if (total()) chrome.storage.local.set({ [key]: { n: u.length, from: lang, done: j.done, names: j.names, guide: j.guide } }); };
    const keep = () => { j.saver ??= setTimeout(() => { j.saver = null; j.save(); }, 800); }, tail = () => ` (${total()} of ${u.length} lines, machine translation)`;
    j.status = () => { if (j.until > Date.now()) return say(j.limit ? `The free limit for your internet connection is used up for now. It carries on by itself, next try in ${Math.ceil((j.until - Date.now()) / 60000)} min. To avoid waiting, add your own free key in Settings.` + tail() : `${BUSY} Trying again in ${Math.ceil((j.until - Date.now()) / 1000)} s; the original captions stay on.` + tail());
      const n = u.findIndex((x, i) => x[1] > at() && !(i in j.done) && ((j.tries[i] || 0) < 3 || j.busy.has(i))), end = n < 0 ? u[u.length - 1][1] : u[n][0];
      say((n >= 0 && end <= at() + 1 ? 'Translating this scene. The original shows until it is ready, so keep watching.' : `Playing in ${to.name}, ready up to ${clock(end)}. The rest is translated while you watch.`) + tail()); };
    const open = () => { j.port = chrome.runtime.connect({ name: 'translate' }); j.port.onMessage.addListener(got); j.port.onDisconnect.addListener(() => { if (job === j) { j.busy.clear(); j.asking = false; j.port = null; j.until = Math.max(j.until, Date.now() + 3000); } }); };
    const next = () => {
      if (job !== j) return; if (!chrome.runtime?.id) return stop(); if (j.until > Date.now() || !navigator.onLine) return; if (!j.port) open();
      const now = at() - 1, free = n => !(n in j.done) && !j.busy.has(n) && (j.tries[n] || 0) < 3;
      for (;;) {
        const first = u.findIndex((x, n) => x[1] >= now && x[0] < now + REFILL && free(n)); if (first < 0) break;
        const urgent = u[first][0] < now + 45, running = new Set(j.busy.values()).size; if (running >= (urgent ? 3 : 2) || (!urgent && !j.guide && Date.now() < j.guideBy)) break; // one place stays free for a jump; later scenes wait for the character guide
        const size = urgent ? (j.busy.size ? 20 : 8) : BLOCK, list = []; for (let n = first; n < u.length && list.length < size && u[n][0] < now + AHEAD; n++) if (free(n)) list.push(n); // a skipped line is asked for again together with new ones
        const b = j.seq++; for (const n of list) { j.busy.set(n, b); j.tries[n] = (j.tries[n] || 0) + 1; }
        const before = []; for (let n = Math.max(0, first - 8); n < first; n++) before.push(u[n][2] + (j.done[n] ? ' = ' + j.done[n] : ''));
        j.port.postMessage({ id: b, lang: to, title: meta.title, names: j.names || {}, guide: j.guide || '', who: list.filter(n => u[n][3]).map(n => [n, u[n][3]]), before, lines: list.map(n => [n, u[n][2]]) });
      }
      if (!j.guide && !j.asking && !j.noGuide && u.length > 30) { j.asking = true; j.port.postMessage({ id: 0, lang: to, title: meta.title, script: u.map(line) }); }
    };
    const got = m => {
      if (job !== j) return;
      if (m.id === 0) { j.asking = false; if (m.guide) { j.names = m.names; j.guide = m.guide; keep(); } else { j.guideBy = 0; j.noGuide = true; } return next(); } // the guide is a bonus: without it, translation simply goes on
      for (const n in m.lines) if (!(n in j.done)) { j.done[n] = m.lines[n]; mine.cues[n][2] = br(m.lines[n]); } if (m.lines) keep(); if (m.part) return j.status();
      let miss = false; for (const [n, b] of j.busy) if (b === m.id) { j.busy.delete(n); if (!(n in j.done)) { if (m.error || miss) j.tries[n]--; miss = true; } } // only the first missing line uses up a try
      if (m.final) { stop(); if (!total() && cur === mine) cur = null; say(m.error); return refresh(); }
      if (m.error) j.limit = m.limit; if (m.error) j.until = Date.now() + 1000 * Math.min(900, m.wait || 10);
      if (total() === u.length) { stop(); return show(mine); } j.status(); next();
    };
    if (total() === u.length) { j.port = { disconnect() {} }; return show(mine); }
    if (local()) return onDevice(j, u, mine, to, total, at, keep);
    j.timer = setInterval(() => { next(); if (job === j) { if (++j.ticks % 15 === 0) try { j.port?.postMessage({ ping: 1 }); } catch {} j.status(); } }, 1000); next(); j.status(); refresh();
  }

  // The browser's own translator: one line at a time, always the nearest one still missing, up to half an hour ahead.
  async function onDevice(j, u, mine, to, total, at, keep) {
    j.port = { disconnect() {} }; const live = () => job === j, halt = s => { if (!live()) return; stop(); if (!total() && cur === mine) cur = null; say(s); refresh(); }, tail = () => ` (${total()} of ${u.length} lines, translated on this computer)`;
    if (!engine.here()) return halt(NONE);
    say('Getting the translator ready…'); refresh(); const p = to.code && await engine.pair(lang, to.code); if (!live()) return; if (!p) return halt(`This browser cannot translate these captions into ${to.name}. Choose another language${ELSE}.`);
    let t, moved = Date.now(); const slow = setInterval(() => { if (!live() || j.need) return clearInterval(slow); if (Date.now() - moved > 45000) say('Still waiting for your browser to fetch the language files. Check your internet connection and free disk space. If nothing changes, close the browser and open it again. The original captions stay on.'); }, 1000);
    try { t = await engine.translator(p, x => { moved = Date.now(); if (live()) say(x < 1 ? `Downloading the language files, first time only: ${Math.floor(x * 100)}%. Keep watching with the original captions.` : 'Getting the translator ready…'); }); }
    catch (e) {
      if (!live()) return; if (e.name !== 'NotAllowedError') return halt('Your browser could not start its translator on this computer. Check your internet connection and free disk space, then press Translate.' + (ELSE && ' If it still fails' + ELSE.replace(' or', '') + '.'));
      j.need = true; say(`${to.name} needs a one-time download by your browser.`); $('.get').hidden = false; pan.hidden = false; btn.setAttribute('aria-expanded', 'true'); wake(); return refresh();
    }
    finally { clearInterval(slow); }
    if (!live()) return; refresh(); const good = scriptTest(to.code), bad = new Set(); let fails = 0;
    for (;;) {
      if (!chrome.runtime?.id) return stop(); const now = at() - 1, near = u.findIndex((x, i) => x[1] >= now && x[0] < now + AHEAD && !(i in j.done) && !bad.has(i));
      const end = near < 0 ? u.findLast(x => x[0] < now + AHEAD)?.[1] ?? 0 : u[near][0]; say((near >= 0 && end <= now + 2 ? 'Translating this scene. The original shows until it is ready, so keep watching.' : `Playing in ${to.name}, ready up to ${clock(end)}. The rest is translated while you watch.`) + tail());
      if (near < 0) { if (total() + bad.size >= u.length) { stop(); show(mine); if (bad.size) say(`Done. ${bad.size} of ${u.length} lines could not be translated and stay in the original.`); return; } await new Promise(r => setTimeout(r, 1000)); if (!live()) return; continue; }
      try { const s = await engine.say(t, u[near][2]); if (!live()) return; fails = 0; if (s && good(s, u[near][2])) { j.done[near] = s; mine.cues[near][2] = br(s); keep(); } else bad.add(near); }
      catch { if (!live()) return; bad.add(near); if (++fails > 4) return halt('The browser\'s translator stopped. Press Translate to go on.'); }
    }
  }

  async function start() {
    const my = ++run, m = meta; off = (await chrome.storage.local.get('o' + m.id))['o' + m.id] || 0; const f = (await chrome.storage.local.get('f' + m.id))['f' + m.id]; if (my !== run) return;
    if (!pref.agreed) { say(local() && !engine.here() ? NONE : ''); pan.hidden = false; btn.setAttribute('aria-expanded', 'true'); wake(); return refresh(); }
    if (f) return show(f); if (!target()) { say('Choose a language to start.'); return refresh(); }
    say('Reading the captions…'); refresh(); for (let i = 0; i < 80 && !refDone; i++) { await new Promise(r => setTimeout(r, 250)); if (my !== run) return; } translate();
  }
  window.addEventListener('message', e => {
    if (e.source !== window || e.origin !== location.origin || e.data?.osubs !== 1) return; const d = e.data;
    if (d.type === 'title' && Number.isFinite(d.meta?.id)) { if (meta?.id === d.meta.id) return; meta = { id: d.meta.id, title: String(d.meta.title).slice(0, 200), season: +d.meta.season || 0, episode: +d.meta.episode || 0, year: +d.meta.year || 0 }; stop(); lang = ''; ref = null; refDone = false; cur = null; refresh(); start(); }
    else if (d.type === 'left') { stop(); run++; meta = ref = cur = null; refDone = false; pan.hidden = true; refresh(); }
    else if (d.type === 'ref' && d.id === meta?.id && !refDone) { ref = parse(String(d.vtt)); lang = String(d.lang || '?').slice(0, 12); refDone = true; refresh(); }
    else if (d.type === 'noref' && d.id === meta?.id) { refDone = true; refresh(); }
  });
  const allow = () => window.postMessage({ osubs_allowed: pref.agreed }, location.origin); allow(); window.postMessage({ osubs_ask: 1 }, location.origin);

  addEventListener('pagehide', () => job?.save());
  btn.onclick = () => { pan.hidden = !pan.hidden; fresh(); btn.setAttribute('aria-expanded', String(!pan.hidden)); };
  $('input[type=file]').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f || !meta) return; if (f.size > 5e6) return say('That file is too large to be a subtitle.'); const my = ++run, m = meta; say('Syncing ' + f.name + '…');
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1] || ''); r.onerror = no; r.readAsDataURL(f); });
    for (let i = 0; i < 80 && !refDone && my === run; i++) await new Promise(r => setTimeout(r, 250)); if (my !== run) return; // syncing needs Netflix's captions
    const r = await ask({ do: 'file', meta: m, ref, data, name: f.name, lang: target()?.code }); if (my !== run) return; if (r.error) return say(r.error); setOff(0); show(r.best);
  };
  $('.ai').onclick = async () => { if (job) { stop(); say('Translation stopped. Finished lines stay on.'); return refresh(); } run++; const again = ready(); await chrome.storage.local.remove(['f' + meta.id, ...(again ? [store()] : [])]); translate(); };
  chrome.storage.onChanged.addListener(c => { if (pref.agreed && c.pref?.newValue?.agreed === false) { pref.agreed = false; allow(); stop(); say(''); refresh(); } }); // permission taken back in Settings
  $('.get').onclick = () => { $('.get').hidden = true; translate(); };
  if (LOCAL) chrome.storage.onChanged.addListener(c => { const s = c.ai?.newValue?.service; if (!s || s === service) return; service = s; stop(); if (cur?.machine) cur = null; offer(); if (meta && !(cur && !cur.machine)) start(); }); // another service chosen in Settings
  // The click also lets the browser fetch its language files; nearly all titles have English captions, and other languages go through English too.
  $('.go').onclick = () => { if (local() && target()?.code) engine.pair('en', target().code).then(p => p && engine.translator(p)).catch(() => {}); pref.agreed = true; allow(); savePref(); refresh(); start(); };
  const pickLang = () => { savePref(); stop(); if (cur?.machine) cur = null; refresh(); if (meta && pref.agreed && !(cur && !cur.machine)) start(); };
  sel.onchange = () => { pref.lang = sel.value; pickLang(); if (pref.lang === 'other') $('.x').focus(); }; $('.x').onchange = e => { pref.other = e.target.value.replace(/[^\p{L}\p{M}\p{N} ()'-]/gu, '').trim(); pickLang(); };
  $('.set').onclick = () => ask({ do: 'options' }); $('.dual').onchange = e => { pref.dual = e.target.checked; savePref(); refresh(); };
  $('.on').onchange = e => { pref.on = e.target.checked; savePref(); refresh(); }; $('.cc').onchange = e => { pref.hideCC = e.target.checked; savePref(); refresh(); };
  $('.e').onclick = () => setOff(off - 0.25); $('.l').onclick = () => setOff(off + 0.25);
  const num = (k, d, a, b) => () => { pref[k] = Math.round(Math.min(b, Math.max(a, pref[k] + d)) * 10) / 10; savePref(); refresh(); };
  $('.m').onclick = num('size', -0.1, 0.6, 2); $('.g').onclick = num('size', 0.1, 0.6, 2); $('.d').onclick = num('bottom', -3, 1, 60); $('.u').onclick = num('bottom', 3, 1, 60);
  for (const t of ['click', 'dblclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'keydown', 'keyup']) for (const x of [btn, pan]) x.addEventListener(t, e => e.stopPropagation());
  addEventListener('keydown', e => {
    if (!cur || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === '[') setOff(off - 0.25); else if (e.key === ']') setOff(off + 0.25); else if (e.key === 'h') { pref.on = !pref.on; savePref(); refresh(); } else return; e.preventDefault(); e.stopPropagation();
  }, true);
  let idle; const wake = () => { btn.style.opacity = 1; btn.style.pointerEvents = 'auto'; clearTimeout(idle); idle = setTimeout(() => { if (pan.hidden) { btn.style.opacity = 0; btn.style.pointerEvents = 'none'; } }, 3000); };
  addEventListener('mousemove', wake, true); wake();

  let last = null, lastFs = 0, lastEn = false;
  const tick = () => {
    if (!chrome.runtime?.id) { host.remove(); css.remove(); return; } requestAnimationFrame(tick);
    const f = document.fullscreenElement, parent = f && f.tagName !== 'VIDEO' ? f : document.body; if (host.parentNode !== parent) parent.append(host);
    host.style.display = meta ? '' : 'none'; if (!meta) return; let out = '', en = false, sub = '';
    const v = document.querySelector('video');
    if (v && cur && pref.on) { const t = v.currentTime - off, c = cur.cues; let lo = 0, hi = c.length - 1, k = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (c[m][0] <= t) { k = m; lo = m + 1; } else hi = m - 1; } if (k >= 0 && t < c[k][1]) { out = c[k][2]; if (!out && cur.machine) { out = c[k][3] || ''; en = true; } else if (pref.dual && cur.machine && out) sub = c[k][3] || ''; } }
    if (en !== lastEn) { lastEn = en; txt.classList.toggle('en', en); }
    if (out + '\0' + sub !== last) { last = out + '\0' + sub; txt.lang = en ? lang : pref.lang === 'other' ? '' : pref.lang; txt.textContent = out; if (sub) { const e = document.createElement('small'); e.dir = 'auto'; e.lang = lang; e.textContent = sub; txt.append(e); } }
    const fs = Math.max(18, Math.min(innerHeight * 0.045, innerWidth * 0.03)) * pref.size; if (fs !== lastFs) { lastFs = fs; txt.style.fontSize = fs + 'px'; }
  };
  refresh(); tick(); offer();
})();
