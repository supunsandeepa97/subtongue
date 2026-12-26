// Matches subtitle timing to a reference track of the same title. No text translation: uses line starts and "?" marks.
export const RATES = [1, 25 / 23.976, 23.976 / 25, 24 / 23.976, 23.976 / 24, 25 / 24, 24 / 25];
const STEP = 0.2, SIG = 0.28, JUMP = 5, DEL = 0.42, REENTER = 1.5;

export function cleanRef(ref) {
  return ref.filter(c => c[2].replace(/\[[^\]]*\]|\([^)]*\)|♪/g, '').replace(/^[A-Z0-9 .'-]+:/gm, '').trim().length > 0);
}
function lowerBound(a, t) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < t) lo = m + 1; else hi = m; } return lo; }
function nearest(a, t) { const k = lowerBound(a, t); if (k === 0) return 0; if (k === a.length) return k - 1; return a[k] - t < t - a[k - 1] ? k : k - 1; }

function solve(subs, ref, rate, maxOff) {
  const es = ref.map(c => c[0]), q = ref.map(c => c[2].includes('?'));
  const N = subs.length, G = Math.round(2 * maxOff / STEP) + 1, off = g => g * STEP - maxOff;
  // Precompute match strength on a fine time table so each step is a lookup.
  const TR = 0.05, T0 = -maxOff - 10, TN = Math.ceil((Math.max(es.at(-1), subs.at(-1)[0] * rate) + 2 * maxOff + 20) / TR);
  const tab = [new Float32Array(TN), new Float32Array(TN)];
  es.forEach((e, j) => { for (let d = -14; d <= 14; d++) { const i = Math.round((e - T0) / TR) + d; if (i < 0 || i >= TN) continue; const s = Math.exp(-((d * TR / SIG) ** 2));
    for (const sq of [0, 1]) { const v = s * (sq === +q[j] ? (sq ? 1.35 : 1) : 0.6); if (v > tab[sq][i]) tab[sq][i] = v; } } });
  let M = new Float32Array(G), D = new Float32Array(G).fill(-1e9), M2 = new Float32Array(G), D2 = new Float32Array(G);
  for (let g = 0; g < G; g++) M[g] = -Math.min(2, Math.abs(off(g)) / 60);
  const bm = [], bd = [], gm = new Int32Array(N), gd = new Int32Array(N);
  const sub = i => { const t = subs[i][0] * rate, tb = tab[subs[i][2].includes('?') ? 1 : 0]; const base = (t + maxOff - T0) / TR, k = STEP / TR; return g => tb[Math.round(base - g * k)] || 0; };
  const e0 = sub(0); for (let g = 0; g < G; g++) M[g] += e0(g);
  for (let i = 1; i < N; i++) {
    let am = 0, ad = 0; for (let g = 1; g < G; g++) { if (M[g] > M[am]) am = g; if (D[g] > D[ad]) ad = g; }
    gm[i] = am; gd[i] = ad; const jm = M[am] - JUMP, jd = D[ad] - REENTER - 1.5; const em = sub(i), B = new Uint8Array(G), C = new Uint8Array(G);
    for (let g = 0; g < G; g++) {
      let b = M[g], c = 0;
      if (g && M[g - 1] - 0.3 > b) { b = M[g - 1] - 0.3; c = 1; }
      if (g < G - 1 && M[g + 1] - 0.3 > b) { b = M[g + 1] - 0.3; c = 2; }
      if (D[g] - REENTER > b) { b = D[g] - REENTER; c = 3; }
      if (jm > b) { b = jm; c = 4; } if (jd > b) { b = jd; c = 5; }
      B[g] = c; M2[g] = b + em(g);
      if (M[g] - JUMP / 2 > D[g]) { C[g] = 1; D2[g] = M[g] - JUMP / 2 + DEL; } else D2[g] = D[g] + DEL;
    }
    bm.push(B); bd.push(C); [M, M2] = [M2, M]; [D, D2] = [D2, D];
  }
  let g = 0, st = 0, best = -1e9; for (let k = 0; k < G; k++) { if (M[k] > best) { best = M[k]; g = k; st = 0; } if (D[k] > best) { best = D[k]; g = k; st = 1; } }
  const path = new Array(N); path[N - 1] = [st, g];
  for (let i = N - 1; i > 0; i--) {
    if (st) { st = bd[i - 1][g] ? 0 : 1; }
    else switch (bm[i - 1][g]) { case 1: g--; break; case 2: g++; break; case 3: st = 1; break; case 4: g = gm[i]; break; case 5: g = gd[i]; st = 1; }
    path[i - 1] = [st, g];
  }
  return { best: best / N, path: path.map(([s, k]) => [s, off(k)]), es };
}

const median = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };

/** subs, ref: [start, end, text][]. Returns {cues, confidence 0..1, kept, dropped, rate, scenes}. */
export function align(subs, ref, { maxOff = 1500, minScene = 5, minQuality = 0.6 } = {}) {
  subs = [...subs].sort((a, b) => a[0] - b[0]); ref = cleanRef(ref);
  if (subs.length < 20 || ref.length < 20) return { cues: [], confidence: 0, kept: 0, dropped: subs.length, rate: 1, scenes: [] };
  let win = null;
  for (const r of RATES) { const s = solve(subs, ref, r, maxOff); if (!win || s.best > win.best + 0.03) win = { ...s, rate: r }; if (r === 1 && s.best > 0.72) break; }
  const { path, es, rate } = win, seg = [];
  path.forEach(([s, o], i) => { const l = seg.at(-1); if (l && l.s === s && Math.abs(l.o - o) < 0.45) { l.b = i; l.o = o; } else seg.push({ s, o, a: i, b: i }); });
  for (const x of seg) if (!x.s) {
    const res = []; let hit = 0;
    for (let i = x.a; i <= x.b; i++) { const t = subs[i][0] * rate - path[i][1], d = t - es[nearest(es, t)]; if (Math.abs(d) < 0.45) { hit++; res.push(subs[i][0] * rate - es[nearest(es, t)]); } }
    x.q = hit / (x.b - x.a + 1); x.hit = hit; x.off = res.length ? median(res) : x.o; x.ok = hit >= minScene && x.q >= minQuality;
  }
  // Lines with no counterpart (foreign speech, missing captions) stay only if both sides agree on the shift.
  for (let i = 0; i < seg.length; i++) if (!seg[i].ok) {
    let p = i - 1, n = i + 1; while (p >= 0 && !seg[p].ok) p--; while (n < seg.length && !seg[n].ok) n++;
    if (seg[p] && seg[n] && Math.abs(seg[p].off - seg[n].off) < 0.6) { seg[i].fill = (seg[p].off + seg[n].off) / 2; }
  }
  const out = []; let matched = 0;
  for (const x of seg) { const o = x.ok ? x.off : x.fill; if (o === undefined) continue; if (x.ok) matched += x.hit;
    for (let i = x.a; i <= x.b; i++) { const s = subs[i][0] * rate - o, e = subs[i][1] * rate - o; if (e > 0) out.push([Math.max(0, s), e, subs[i][2]]); } }
  out.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < out.length; i++) if (out[i][1] > out[i + 1][0] - 0.04) out[i][1] = Math.max(out[i][0] + 0.3, out[i + 1][0] - 0.04);
  return { cues: out.map(c => [+c[0].toFixed(3), +c[1].toFixed(3), c[2]]), confidence: matched / subs.length, kept: out.length, dropped: subs.length - out.length, rate, scenes: seg.filter(x => x.ok).map(x => ({ n: x.b - x.a + 1, off: +x.off.toFixed(2), q: +x.q.toFixed(2) })) };
}
