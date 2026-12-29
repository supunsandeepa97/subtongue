import { align } from './align.js';
import { unzip, decode, parse, isEpisode } from './subs.js';
import { accept, scriptTest } from './langs.js';
import { chat, SERVICES } from './ai.js';
import { rules, guideRules, guideText, readGuide, batchText } from './prompts.js';
import { DEFAULT, LOCAL } from './edition.js';
import { loaded, check } from './live.js';
const GOOD = 0.5, config = async () => (await loaded, { service: DEFAULT, ...(await chrome.storage.local.get('ai')).ai });
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

function fit(cues, ref) {
  if (!ref?.length) return { cues, synced: false, confidence: 0 };
  const a = align(cues, ref); return a.confidence >= GOOD ? { cues: a.cues, synced: true, confidence: a.confidence } : { cues, synced: false, confidence: a.confidence };
}
const actions = {
  async file({ meta, ref, data, name, lang }) {
    const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0)); let files = bytes[0] === 0x50 && bytes[1] === 0x4b ? await unzip(bytes.buffer) : [{ name, bytes }];
    if (meta.episode && files.length > 1) files = files.filter(f => isEpisode(f.name, meta.season, meta.episode));
    let list = files.slice(0, 20).map(f => ({ name: f.name.split('/').pop(), cues: parse(decode(f.bytes)) })).filter(f => f.cues.length);
    const good = scriptTest(lang || ''), mine = f => f.cues.filter(c => good(c[2], 'aa')).length / f.cues.length > 0.5; if (list.some(mine)) list = list.filter(mine);
    if (!list.length) return { error: 'No subtitle for this title was found in that file.' };
    let best = null; for (const f of list) { const r = { ...fit(f.cues, ref), name: f.name }; if (!best || r.confidence > best.confidence) best = r; }
    await chrome.storage.local.set({ ['f' + meta.id]: best }); return { best };
  },
  async options() { await chrome.runtime.openOptionsPage(); return {}; },
  async test({ ai }) { const t = await chat({ service: DEFAULT, ...ai }, { system: rules('Spanish', 'es'), user: 'Translate:\n1|Good morning.', fast: true, check: x => accept(x, [[1, 'Good morning.']], 'es', true)[1] }); const text = accept(t, [[1, 'Good morning.']], 'es', true)[1]; return text ? { text } : { error: 'This model did not follow the format. Try another model.' }; }
};
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !Object.hasOwn(actions, m?.do)) return;
  actions[m.do](m).then(reply, e => reply({ error: e.wait ? `The service is busy or not reachable. Try again in ${e.wait} seconds.` : e.message })); return true;
});

// One open port per playing title. Each message is one batch of lines, or the whole script for the character guide.
chrome.runtime.onConnect.addListener(port => {
  if (port.name !== 'translate' || port.sender?.id !== chrome.runtime.id) return;
  const c = new AbortController(), post = m => { try { port.postMessage(m); } catch {} }; port.onDisconnect.addListener(() => c.abort()); if (!LOCAL) check(); // only runs once the person has agreed and a title plays
  port.onMessage.addListener(async m => {
    if (m.ping) return; const cfg = await config();
    try {
      if (m.script) { const t = await chat(cfg, { system: guideRules(m.lang.name), user: guideText(m), signal: c.signal, check: readGuide }); return post({ id: 0, ...readGuide(t) }); }
      let sent = 0; const some = t => { const l = accept(t, m.lines, m.lang.code, false), n = Object.keys(l).length; if (n > sent) { sent = n; post({ id: m.id, part: true, lines: l }); } };
      const t = await chat(cfg, { system: rules(m.lang.name, m.lang.code, m.lines.length < 10), user: batchText(m), fast: true, signal: c.signal, onText: some, check: x => Object.keys(accept(x, m.lines, m.lang.code, true)).length > 0 });
      post({ id: m.id, lines: accept(t, m.lines, m.lang.code, true) });
    } catch (e) { if (!c.signal.aborted) post({ id: m.id, error: e.message, wait: e.wait || 0, limit: !!e.limit, final: !!e.final }); }
  });
});
