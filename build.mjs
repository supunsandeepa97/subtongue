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
// Package for the Chrome Web Store, and nothing else: CHROME=1.2.0 node build.mjs . Same program, but the browser's own translator instead of the free online AI (store/chrome/).
if (process.env.CHROME) {
  if (!/^\d+\.\d+\.\d+$/.test(process.env.CHROME)) throw new Error('CHROME must be a version like 1.2.0'); const S = 'store/chrome/', read = f => fs.readFileSync(f, 'utf8');
  const { host_permissions, ...m } = man; Object.assign(m, { version: process.env.CHROME, minimum_chrome_version: '138', description: 'Watch Netflix in your own language. Your browser translates the captions on your computer. Free, open source, no account.' }); m.web_accessible_resources[0].resources.push('local.js');
  const drop = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return t.slice(0, i) + t.slice(j); };
  const out = new Map(make(m).filter(([f]) => f !== 'live.js')); out.set('edition.js', fs.readFileSync(S + 'edition.js')); out.set('local.js', fs.readFileSync(S + 'local.js'));
  out.set('live.js', Buffer.from('// Browser stores update this package. It downloads nothing by itself.\nexport const newer = () => false, loaded = Promise.resolve(), check = () => {};\n'));
  out.set('ai.js', Buffer.from(drop(read(X + '/ai.js'), '  free: {', '  gemini: {').replace("The default needs no account and no key: Kilo's gateway allows anonymous use of its free models.", 'Used only when the person chooses a service in Settings.')));
  let o = read(X + '/options.html'); o = drop(o, '<h2>Updates</h2>', '<h2>Saved translations</h2>'); o = drop(o, '<p><a href="https://kilo.ai/terms"', '<p>Not made by').replace('Netflix or Kilo.', 'Netflix.').replace('<h2>Sending captions</h2>', '<h2>Your permission</h2>').replace('Stop sending captions', 'Stop translating'); out.set('options.html', Buffer.from(o));
  let j = read(X + '/options.js'); j = drop(j + '\n//end', '{ const have = chrome.runtime', '//end'); out.set('options.js', Buffer.from(j));
  const list = [...out].sort(([a], [b]) => a < b ? -1 : 1); for (const [f, d] of list) if (/kilo/i.test(d.toString('latin1')) && !/\.png$/.test(f)) throw new Error('Kilo is still named in ' + f);
  for (const [f, d] of list) { const p = path.join('dist/chrome-store', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); }
  fs.writeFileSync(`dist/subtongue-${m.version}-chrome-store.zip`, zip(list)); console.log(`made dist/subtongue-${m.version}-chrome-store.zip`); process.exit(0);
}
// Package for Microsoft Edge Add-ons, and nothing else: EDGE=1.2.0 node build.mjs . Only Edge's own translator; no other service, no keys, no optional hosts (store/edge/).
if (process.env.EDGE) {
  if (!/^\d+\.\d+\.\d+$/.test(process.env.EDGE)) throw new Error('EDGE must be a version like 1.2.0');
  const { host_permissions, optional_host_permissions, ...m } = man; Object.assign(m, { version: process.env.EDGE, minimum_chrome_version: '148', description: 'Watch Netflix in your own language. Edge translates the captions on your computer. Free, open source, no account.' }); m.web_accessible_resources[0].resources.push('local.js');
  const out = new Map(make(m).filter(([f]) => !['ai.js', 'live.js', 'prompts.js', 'guides.js'].includes(f))); out.set('local.js', fs.readFileSync('store/chrome/local.js')); for (const f of fs.readdirSync('store/edge').filter(f => /\.(js|html)$/.test(f))) out.set(f, fs.readFileSync('store/edge/' + f));
  const list = [...out].sort(([a], [b]) => a < b ? -1 : 1); for (const [f, d] of list) if (/kilo|google|firefox|api key/i.test(d.toString('latin1')) && !/\.png$|LICENSE|NOTICE/.test(f)) throw new Error('another browser or service is named in ' + f);
  for (const [f, d] of list) { const p = path.join('dist/edge-store', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); }
  fs.writeFileSync(`dist/subtongue-${m.version}-edge-store.zip`, zip(list)); console.log(`made dist/subtongue-${m.version}-edge-store.zip`); process.exit(0);
}
for (const [f, data] of make(firefox)) { const p = path.join('dist/firefox', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); }
fs.writeFileSync(`dist/subtongue-${v}.zip`, zip(make(man))); fs.writeFileSync(`dist/subtongue-${v}-firefox.zip`, zip(make(firefox))); console.log('made', fs.readdirSync('dist').join(', '));
// Package for Mozilla's own store: STORE=1.1.1.1 node build.mjs . No update address (the store updates it). The fourth number makes it new for Mozilla, while live.js, which compares three, still takes the daily text file.
if (process.env.STORE) {
  if (!new RegExp('^' + v.replaceAll('.', '\\.') + '\\.[1-9]\\d*$').test(process.env.STORE)) throw new Error(`STORE must be ${v} plus a fourth number, like ${v}.1`);
  const { update_url, ...gecko } = firefox.browser_specific_settings.gecko, store = { ...firefox, version: process.env.STORE, browser_specific_settings: { gecko } };
  for (const [f, data] of make(store)) { const p = path.join('dist/firefox-store', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); }
  fs.writeFileSync(`dist/subtongue-${process.env.STORE}-firefox-store.zip`, zip(make(store)));
}
const { allGuides } = await import('./extension/guides.js'), { SERVICES } = await import('./extension/ai.js'); // live.json: what every installed copy picks up by itself once it is on the main branch
fs.writeFileSync('live.json', JSON.stringify({ version: v, fast: SERVICES.free.fast, best: SERVICES.free.best, guides: allGuides() }, null, 1) + '\n');
// updates.json: Firefox looks here for new versions. Give the signed file from Mozilla to announce it: node build.mjs path/to/signed.xpi
const signed = process.argv[2], id = firefox.browser_specific_settings.gecko.id;
if (signed) {
  const { createHash } = await import('node:crypto'), name = `subtongue-${v}.xpi`, data = fs.readFileSync(signed); fs.writeFileSync('dist/' + name, data); fs.writeFileSync('dist/subtongue-firefox.xpi', data); // the second name is the fixed install link
  fs.writeFileSync('updates.json', JSON.stringify({ addons: { [id]: { updates: [{ version: v, update_link: `https://github.com/supunsandeepa97/subtongue/releases/download/v${v}/${name}`, update_hash: 'sha256:' + createHash('sha256').update(data).digest('hex') }] } } }, null, 2) + '\n');
} else if (!fs.existsSync('updates.json')) fs.writeFileSync('updates.json', JSON.stringify({ addons: { [id]: { updates: [] } } }, null, 2) + '\n');
