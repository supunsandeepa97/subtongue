import { EXTRA, DEFAULT } from './edition.js';
// Talks to the AI service. The default needs no account and no key: Kilo's gateway allows anonymous use of its free models.
export const SERVICES = {
  ...EXTRA,
  free: { name: 'Free AI (no account)', url: 'https://ai-gateway.kilo.ai/api/v1', fast: ['kilo-auto/small', 'kilo-auto/free', 'nvidia/nemotron-3.5-super-vl:free'], best: ['kilo-auto/free', 'kilo-auto/small', 'nvidia/nemotron-3.5-super-vl:free'] },
  gemini: { name: 'Google Gemini (your key)', url: 'https://generativelanguage.googleapis.com/v1beta/openai', key: true },
  groq: { name: 'Groq (your key)', url: 'https://api.groq.com/openai/v1', key: true },
  openrouter: { name: 'OpenRouter (your key)', url: 'https://openrouter.ai/api/v1', key: true },
  mistral: { name: 'Mistral (your key)', url: 'https://api.mistral.ai/v1', key: true },
  ollama: { name: 'Ollama on this computer', url: 'http://localhost:11434/v1' }
};
export const setModels = (fast, best) => { if (!SERVICES.free) return; if (fast) SERVICES.free.fast = fast; if (best) SERVICES.free.best = best; };
export const origin = s => new URL(SERVICES[s].url).origin + '/*';
const resting = new Map(); // model -> time when it may be tried again
let limited = 0; // until when the free limit counts as used up
export class Busy extends Error { constructor(wait) { super('busy'); this.wait = wait; } }

async function once(url, key, body, signal, onText) {
  const c = new AbortController(), stop = () => c.abort(); signal?.addEventListener('abort', stop); let timer = setTimeout(stop, 40000); const end = setTimeout(stop, 300000);
  try {
    const r = await fetch(url + '/chat/completions', { method: 'POST', signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'content-type': 'application/json', ...(key ? { authorization: 'Bearer ' + key } : {}) }, body: JSON.stringify(body) });
    if (!r.ok) { const e = new Error((await r.text()).slice(0, 200)); e.status = r.status; e.after = +r.headers.get('retry-after') || 0; throw e; }
    const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '', text = '';
    for (;;) {
      const { done, value } = await rd.read(); if (done) break; buf += value; const ls = buf.split('\n'); buf = ls.pop(); let grew = false;
      for (const l of ls) { if (!l.startsWith('data:') || l.includes('[DONE]')) continue; let j; try { j = JSON.parse(l.slice(5)); } catch { continue; } if (j.error) throw new Error(String(j.error.message || 'error').slice(0, 200)); const d = j.choices?.[0]?.delta?.content; if (d) { text += d; grew = true; } }
      if (grew) { clearTimeout(timer); timer = setTimeout(stop, 25000); onText?.(text); }
    }
    if (!text.trim()) throw new Error('empty answer'); return text;
  } finally { clearTimeout(timer); clearTimeout(end); signal?.removeEventListener('abort', stop); }
}
export async function chat(cfg, { system, user, fast, signal, onText, check }) {
  const s = SERVICES[cfg.service] || SERVICES[DEFAULT], models = s[fast ? 'fast' : 'best'] || [cfg.model]; let last, poor;
  for (const model of models) {
    const id = s.url + model; if ((resting.get(id) || 0) > Date.now()) continue;
    try { const t = await once(s.url, s.key ? cfg.key : '', { model, stream: true, temperature: 0.2, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }, signal, onText); if (!check || check(t)) return t; poor = t; continue; } // answered, but not usefully: ask the next model
    catch (e) {
      if (signal?.aborted) throw e; last = e;
      if (s.key && (e.status === 401 || e.status === 403 || (e.status === 400 && /key/i.test(e.message)))) { const x = new Error('Your key was refused. Check it in Settings.'); x.final = true; throw x; }
      if (e.status === 404 && models.length === 1) { const x = new Error(`The model "${model}" was not found. Check it in Settings.`); x.final = true; throw x; }
      if (e.status === 429 && /LIMIT_REACHED/.test(e.message)) { for (const m of models) resting.set(s.url + m, Date.now() + 180000); limited = Date.now() + 180000; const b = new Busy(180); b.limit = true; throw b; } // one hourly limit for all free models: asking the others only uses it up
      resting.set(id, Date.now() + 1000 * Math.min(900, e.after || (e.status === 429 ? 60 : e.status ? 30 : 8)));
    }
  }
  if (poor !== undefined) return poor;
  const wait = Math.max(5, Math.ceil((Math.min(...models.map(m => resting.get(s.url + m) || 0)) - Date.now()) / 1000)); const b = new Busy(wait); b.cause = last; b.limit = limited > Date.now(); throw b;
}
