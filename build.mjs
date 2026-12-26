// Makes both packages from the one source: node build.mjs
// dist/subtongue-<version>.zip for Chrome, Brave, Edge, Opera and Vivaldi; dist/subtongue-<version>-firefox.zip and dist/firefox/ for Firefox.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const X = 'extension', files = fs.readdirSync(X, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => fs.statSync(path.join(X, f)).isFile()).sort();
const man = JSON.parse(fs.readFileSync(X + '/manifest.json', 'utf8')), { minimum_chrome_version, background, ...rest } = man;
const firefox = { ...rest, background: { scripts: [background.service_worker], type: 'module' }, browser_specific_settings: { gecko: { id: '{1cd4c494-fb57-43c0-9575-248a391157d7}', strict_min_version: '140.0', update_url: 'https://raw.githubusercontent.com/supunsandeepa97/subtongue/main/updates.json', data_collection_permissions: { required: ['websiteContent'] } } } };
function zip(list) { // plain zip with fixed dates, so the same source always gives the same file
  const parts = [], dir = []; let at = 0;
  for (const [name, data] of list) {
    const n = Buffer.from(name), z = zlib.deflateRawSync(data, { level: 9 }), h = Buffer.alloc(26); h.writeUInt16LE(20, 0); h.writeUInt16LE(0x800, 2); h.writeUInt16LE(8, 4); h.writeUInt16LE(0, 6); h.writeUInt16LE(0x5a21, 8); h.writeUInt32LE(zlib.crc32(data), 10); h.writeUInt32LE(z.length, 14); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 22);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6); c.writeUInt32LE(at, 42);
    parts.push(Buffer.from('PK\x03\x04'), h, n, z); dir.push(c, n); at += 30 + n.length + z.length;
  }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(list.length, 8); e.writeUInt16LE(list.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...parts, d, e]);
}
const make = m => files.map(f => [f, f === 'manifest.json' ? Buffer.from(JSON.stringify(m, null, 2) + '\n') : fs.readFileSync(path.join(X, f))]).concat(['LICENSE', 'NOTICE'].map(f => [f, fs.readFileSync(f)])), v = man.version;
for (const [f, data] of make(firefox)) { const p = path.join('dist/firefox', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); }
fs.writeFileSync(`dist/subtongue-${v}.zip`, zip(make(man))); fs.writeFileSync(`dist/subtongue-${v}-firefox.zip`, zip(make(firefox))); console.log('made', fs.readdirSync('dist').join(', '));
const { allGuides } = await import('./extension/guides.js'), { SERVICES } = await import('./extension/ai.js'); // live.json: what every installed copy picks up by itself once it is on the main branch
fs.writeFileSync('live.json', JSON.stringify({ version: v, fast: SERVICES.free.fast, best: SERVICES.free.best, guides: allGuides() }, null, 1) + '\n');
// updates.json: Firefox looks here for new versions. Give the signed file from Mozilla to announce it: node build.mjs path/to/signed.xpi
const signed = process.argv[2], id = firefox.browser_specific_settings.gecko.id;
if (signed) {
  const { createHash } = await import('node:crypto'), name = `subtongue-${v}.xpi`, data = fs.readFileSync(signed); fs.writeFileSync('dist/' + name, data); fs.writeFileSync('dist/subtongue-firefox.xpi', data); // the second name is the fixed install link
  fs.writeFileSync('updates.json', JSON.stringify({ addons: { [id]: { updates: [{ version: v, update_link: `https://github.com/supunsandeepa97/subtongue/releases/download/v${v}/${name}`, update_hash: 'sha256:' + createHash('sha256').update(data).digest('hex') }] } } }, null, 2) + '\n');
} else if (!fs.existsSync('updates.json')) fs.writeFileSync('updates.json', JSON.stringify({ addons: { [id]: { updates: [] } } }, null, 2) + '\n');
