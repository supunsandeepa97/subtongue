// Once a day: fetches live.json from this project's GitHub page. It holds text only (language guides, names of the free AI models, the newest version number), never code.
import { setGuides } from './guides.js';
import { setModels } from './ai.js';
const URL_ = 'https://raw.githubusercontent.com/supunsandeepa97/subtongue/main/live.json', DAY = 864e5;
export const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
// Keeps only what has the expected shape and size; anything else is dropped.
export function clean(j) {
  if (!/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(j?.version)) return null; const names = l => Array.isArray(l) && l.length && l.length <= 6 && l.every(m => typeof m === 'string' && /^[\w.:/-]{3,80}$/.test(m)) ? l : null;
  return { version: j.version, guides: Object.fromEntries(Object.entries(j.guides || {}).filter(([k, v]) => /^[A-Za-z-]{2,12}$/.test(k) && typeof v === 'string' && v.length <= 4000).slice(0, 300)), fast: names(j.fast), best: names(j.best) };
}
const mine = chrome.runtime?.getManifest?.().version || '0.0.0', use = l => { if (l && !newer(mine, l.version)) { setGuides(l.guides); setModels(l.fast, l.best); } }; // an older file never replaces newer built-in notes
export const loaded = (async () => { try { use((await chrome.storage.local.get('live')).live); } catch {} })();
let asking = false;
export async function check() {
  if (asking) return; asking = true;
  try {
    const { live, liveAt = 0 } = await chrome.storage.local.get(['live', 'liveAt']); if (Date.now() - liveAt < DAY) return; await chrome.storage.local.set({ liveAt: live ? Date.now() : Date.now() - DAY + 36e5 }); // after a failed first try: again in an hour
    const r = await fetch(URL_, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache', signal: AbortSignal.timeout(15000) }); if (!r.ok) return; const t = await r.text(); if (t.length > 400000) return;
    const l = clean(JSON.parse(t)); if (l) { await chrome.storage.local.set({ live: l, liveAt: Date.now() }); use(l); }
  } catch {} finally { asking = false; }
}
