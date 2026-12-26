import test from 'node:test'; import assert from 'node:assert/strict'; import { list, accept, scriptTest, base } from '../extension/langs.js'; import { readGuide } from '../extension/prompts.js'; import { units } from '../extension/units.js'; import { cues } from './script.mjs'; import { align } from '../extension/align.js';
test('languages have names and a script check', () => { const l = list(); assert.ok(l.length > 120); for (const x of l) { assert.ok(x.en && x.en !== x.code, x.code); assert.equal(typeof scriptTest(x.code)('1945!', '1945!'), 'boolean'); } });
test('script check', () => { for (const [c, t] of [['si', 'ඔයා කොහෙද'], ['ar', 'إلى أين'], ['ja', '待って！'], ['ko', '기다려'], ['zh-Hans', '等等'], ['zh-Hant', '等等'], ['ru', 'Подожди'], ['es', '¡Espérame!'], ['hi', 'रुको'], ['ur', 'انتظار کرو'], ['th', 'รอฉันด้วย'], ['yue', '等等'], ['sr', 'Чекај']]) { assert.ok(scriptTest(c)(t, 'Wait for me'), c); } assert.ok(!scriptTest('si')('Wait for me', 'Wait for me')); assert.ok(!scriptTest('si')('ඔයා रुको', 'Wait')); assert.ok(!scriptTest('es')('Подожди', 'Wait')); assert.ok(scriptTest('si')('FBI!', 'FBI!')); });
test('a skipped line stops everything after it', () => assert.deepEqual(accept('1|uno\n3|tres\n', [[1, 'one'], [2, 'two'], [3, 'three']], 'es', true), { 1: 'uno' }));
test('an unfinished line is not used while streaming', () => assert.deepEqual(accept('1|uno\n2|do', [[1, 'one'], [2, 'two']], 'es', false), { 1: 'uno' }));
test('guide needs its format', () => { assert.equal(readGuide('hello'), null); assert.equal(readGuide('A=B\n---\nFORM: A > B = tú').names.A, 'B'); });
test('sentences and speakers', () => { const u = units(cues); assert.ok(u.length > 550); assert.equal(u[0][3], 'ANNA'); assert.ok(!u[0][2].includes('ANNA')); assert.equal(base('nb-NO'), 'no'); });
test('a late file with other line breaks is moved to the right time', () => {
  let x = 7; const rnd = () => (x = x * 16807 % 2147483647) / 2147483647, ref = []; let t = 5; for (let i = 0; i < 500; i++) { const d = 1 + rnd() * 3; ref.push([t, t + d, 'line ' + i]); t += d + 0.1 + rnd() ** 3 * 12; }
  const file = ref.filter(() => rnd() > 0.15).map(([a, b, s]) => [a + 3.2 + (rnd() - 0.5) * 0.3, b + 3.2, s]), r = align(file, ref), when = new Map(ref.map(c => [c[2], c[0]]));
  assert.ok(r.confidence > 0.7, 'confidence ' + r.confidence); const good = r.cues.filter(c => Math.abs(c[0] - when.get(c[2])) < 0.5).length; assert.ok(good > file.length * 0.9, `${good} of ${file.length}`);
});
test('language guides', async () => {
  const { guideFor } = await import('../extension/guides.js'), { rules } = await import('../extension/prompts.js'), fs = await import('node:fs');
  const codes = [...fs.readFileSync(new URL('../extension/guides.js', import.meta.url), 'utf8').matchAll(/^ {2}'?([\w-]+)'?: `/gm)].map(m => m[1]), known = new Set(list().map(x => x.code)); assert.ok(codes.length > 70); for (const c of codes) assert.ok(known.has(c), c);
  assert.ok(rules('Sinhala', 'si').includes(guideFor('si'))); assert.ok(!rules('Klingon', '').includes('About Klingon')); assert.deepEqual(accept('#1 very attractive\n1|uno\n', [[1, 'one']], 'es', true), { 1: 'uno' });
});
