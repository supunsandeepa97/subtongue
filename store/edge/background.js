// Opens Settings, and matches a subtitle file the person loads to the title being played. No network use.
import { align } from './align.js';
import { unzip, decode, parse, isEpisode } from './subs.js';
import { scriptTest } from './langs.js';
const GOOD = 0.5;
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
  async options() { await chrome.runtime.openOptionsPage(); return {}; }
};
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !Object.hasOwn(actions, m?.do)) return;
  actions[m.do](m).then(reply, e => reply({ error: e.message })); return true;
});
