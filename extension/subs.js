// Reading subtitle files: zip, text encoding, SRT / WebVTT.
const MAX = 5e6;
export async function unzip(buf) {
  const d = new DataView(buf), u = new Uint8Array(buf), out = [];
  let e = -1; for (let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (d.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('Not a zip file');
  let p = d.getUint32(e + 16, true);
  for (let n = d.getUint16(e + 10, true); n > 0; n--) {
    if (d.getUint32(p, true) !== 0x02014b50) break;
    const method = d.getUint16(p + 10, true), size = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), cl = d.getUint16(p + 32, true), lo = d.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if (!/\.(srt|vtt)$/i.test(name) || /__MACOSX|\/\._/.test(name)) continue;
    const s = lo + 30 + d.getUint16(lo + 26, true) + d.getUint16(lo + 28, true), raw = u.subarray(s, s + size);
    if (method === 0) out.push({ name, bytes: raw.slice(0, MAX) });
    else if (method === 8) out.push({ name, bytes: await inflate(raw) });
  }
  return out;
}
async function inflate(raw) {
  const r = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX) { r.cancel(); throw new Error('Subtitle file is too large'); } parts.push(value); }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
export function decode(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}
const ENT = { amp: '&', lt: '<', gt: '>', nbsp: ' ', lrm: '', rlm: '', quot: '"' };
export function parse(text) {
  const T = /(?:(\d+):)?(\d{1,2}):(\d{2})[,.](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[,.](\d{1,3})[^\n]*/, cues = [];
  const s = (h, m, x, f) => (+h || 0) * 3600 + +m * 60 + +x + +f.padEnd(3, '0') / 1000;
  for (const b of text.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/)) {
    const m = T.exec(b); if (!m) continue;
    const x = b.slice(m.index + m[0].length).replace(/<[^>]*>|\{\\[^}]*\}/g, '').replace(/&(\w+);/g, (a, k) => ENT[k] ?? a).trim();
    const a = s(m[1], m[2], m[3], m[4]), z = s(m[5], m[6], m[7], m[8]); if (x && z > a) cues.push([a, z, x]);
  }
  return cues.sort((a, b) => a[0] - b[0]);
}

export function isEpisode(name, s, e) { // true / false / null when the name says nothing
  const m = /s(\d{1,2})[ ._-]*e(\d{1,3})/i.exec(name) || /(?:^|\D)(\d{1,2})x(\d{1,3})(?:\D|$)/i.exec(name); return m ? +m[1] === s && +m[2] === e : null;
}
