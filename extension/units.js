// Streaming captions split sentences over several cues. Join them into whole sentences before translating.
const clean = t => { const two = /^\s*-.*\n\s*-/.test(t.replace(/<[^>]+>/g, ''));
  t = t.replace(/<[^>]+>/g, '').replace(/\[[^\]]*\]|\([^)]*\)/g, '').replace(/♪/g, '').replace(/(^|\n|- ?)[A-Z][A-Z0-9 .'-]{1,24}:\s*/g, '$1');
  return (two ? t.replace(/\n\s*-/g, ' / -') : t.replace(/\n/g, ' ')).replace(/\s+/g, ' ').trim(); };
const LABEL = /^\s*(?:<[^>]+>)*\s*([A-Z][A-Z0-9 .'-]{1,24}):/; // "BARD: Stay still" - who is speaking, when Netflix says so
export function units(cues) {
  const u = [];
  for (const [a, b, raw] of cues) {
    const t = clean(raw); if (!/[\p{L}\p{N}]/u.test(t)) continue; const p = u[u.length - 1], who = LABEL.exec(raw)?.[1].trim() || '';
    const open = p && !who && (!/[.!?"”»。！？؟।॥։።]$/.test(p[2]) || (/(\.\.\.|…)$/.test(p[2]) && /^[a-z.…]/.test(t)));
    if (open && a - p[1] < 1.2 && b - p[0] < 6.5 && p[2].length + t.length < 84 && !/^-| \/ /.test(t) && !/^-| \/ /.test(p[2])) { p[1] = b; p[2] = p[2].replace(/(\.\.\.|…)$/, '') + ' ' + t.replace(/^[.… ]+/, ''); }
    else u.push([a, b, t, who]);
  }
  return u;
}
export const line = x => (x[3] ? `(${x[3]}) ` : '') + x[2];
