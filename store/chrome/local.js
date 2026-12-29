// Translates with the browser's own built-in Translator. The text stays on this computer.
const FIX = { 'zh-Hans': 'zh', fil: 'tl' }, made = new Map(), watch = new Map();
export const here = () => 'Translator' in self;
// Netflix writes en-US or es-419; the browser may know only the short form.
const forms = c => [...new Set([FIX[c] || c, c.split('-')[0]])].filter(x => !(c === 'zh-Hant' && x === 'zh'));
const state = (a, b) => Translator.availability({ sourceLanguage: a, targetLanguage: b }).catch(() => 'unavailable');
export async function pair(from, to) { if (here()) for (const a of forms(from)) for (const b of forms(to)) if (await state(a, b) !== 'unavailable') return [a, b]; return null; }
export async function known(codes) { if (!here()) return new Set(); const l = await Promise.all(codes.map(async c => c === 'en' || await pair('en', c) ? c : null)); return new Set(l.filter(Boolean)); }
// Throws NotAllowedError when the language files are missing and the person has not just clicked.
export function translator([a, b], onLoad) {
  const k = a + '>' + b; if (onLoad) watch.set(k, onLoad); if (made.has(k)) return made.get(k);
  const p = Translator.create({ sourceLanguage: a, targetLanguage: b, monitor(m) { m.addEventListener('downloadprogress', e => watch.get(k)?.(e.loaded)); } }); made.set(k, p); p.catch(() => made.delete(k)); return p;
}
// The browser's Sinhala loses the invisible joiner and leaves a space inside a word ("\u0dc1\u0dca \u0dbb\u0dd3"). Joined again only where a word cannot really end: after a lone consonant, after letters no Sinhala word ends in, and in listed words.
const HAL = '\u0dca', NOT = '(?<![\u0d80-\u0dff\u200d])', RARE = '[\u0dc1\u0dc2\u0daf\u0db0\u0dae\u0d9b\u0d9d\u0db7\u0dab]|\u0d82\u0d9c|\u0db1\u0dca\u0dad', WORDS = 'සත්|අසත්|නිත්|සාහිත්|මිත්|පුත්|රාත්|චිත්|ස්ත්|සාමාන්|ධාන්|රාජ්|වාක්|මූල්';
const GAP = new RegExp(`(${NOT}[\u0d9a-\u0dc6]${HAL}|(?:${RARE})${HAL}|${NOT}(?:${WORDS})) (?=[\u0dba\u0dbb])`, 'g'), BARE = new RegExp(`([\u0dc1\u0daf\u0db0]${HAL})(?=[\u0dba\u0dbb])`, 'g');
export const join = s => s.replace(GAP, '$1\u200d').replace(BARE, '$1\u200d');
// Two people speaking in one caption ("Hello. / - Hi.") are translated one by one, so their lines do not run together.
export const say = async (t, text) => { const out = []; for (const x of text.split(' / ')) { const m = /^(-\s*)?(.*)$/s.exec(x); out.push((m[1] || '') + (/\p{L}/u.test(m[2]) ? join((await t.translate(m[2])).replace(/\s+/g, ' ').trim()) : m[2])); } return out.join(' / '); };
