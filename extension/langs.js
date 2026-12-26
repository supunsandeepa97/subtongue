// Every target language, and a check that a translation is really written in that language's script.
// code | English name | own name | script. Kept here because browsers do not know every name.
const DATA = new Map(`af|Afrikaans|Afrikaans|Latn
ak|Akan|Akan|Latn
am|Amharic|አማርኛ|Ethi
ar|Arabic|العربية|Arab
as|Assamese|অসমীয়া|Beng
ay|Aymara|Aymara|Latn
az|Azerbaijani|azərbaycan|Latn
ba|Bashkir|башҡорт|Cyrl
be|Belarusian|беларуская|Cyrl
bg|Bulgarian|български|Cyrl
bho|Bhojpuri|भोजपुरी|Deva
bm|Bambara|bamanakan|Latn
bn|Bangla|বাংলা|Beng
bo|Tibetan|བོད་སྐད་|Tibt
br|Breton|brezhoneg|Latn
bs|Bosnian|bosanski|Latn
ca|Catalan|català|Latn
ceb|Cebuano|Cebuano|Latn
ckb|Central Kurdish|کوردیی ناوەندی|Arab
co|Corsican|Corsican|Latn
cs|Czech|čeština|Latn
cy|Welsh|Cymraeg|Latn
da|Danish|dansk|Latn
de|German|Deutsch|Latn
dv|Divehi|Divehi|Thaa
ee|Ewe|eʋegbe|Latn
el|Greek|Ελληνικά|Grek
en|English|English|Latn
eo|Esperanto|Esperanto|Latn
es|Spanish|español|Latn
et|Estonian|eesti|Latn
eu|Basque|euskara|Latn
fa|Persian|فارسی|Arab
ff|Fula|Pulaar|Latn
fi|Finnish|suomi|Latn
fil|Filipino|Filipino|Latn
fo|Faroese|føroyskt|Latn
fr|French|français|Latn
fy|Western Frisian|Frysk|Latn
ga|Irish|Gaeilge|Latn
gd|Scottish Gaelic|Gàidhlig|Latn
gl|Galician|galego|Latn
gn|Guarani|Guarani|Latn
gu|Gujarati|ગુજરાતી|Gujr
ha|Hausa|Hausa|Latn
haw|Hawaiian|ʻŌlelo Hawaiʻi|Latn
he|Hebrew|עברית|Hebr
hi|Hindi|हिन्दी|Deva
hmn|Hmong|Hmong|Latn
hr|Croatian|hrvatski|Latn
ht|Haitian Creole|Haitian Creole|Latn
hu|Hungarian|magyar|Latn
hy|Armenian|հայերեն|Armn
id|Indonesian|Indonesia|Latn
ig|Igbo|Igbo|Latn
ilo|Iloko|Iloko|Latn
is|Icelandic|íslenska|Latn
it|Italian|italiano|Latn
ja|Japanese|日本語|Jpan
jv|Javanese|Jawa|Latn
ka|Georgian|ქართული|Geor
kk|Kazakh|қазақ тілі|Cyrl
km|Khmer|ខ្មែរ|Khmr
kn|Kannada|ಕನ್ನಡ|Knda
ko|Korean|한국어|Kore
kri|Krio|Krio|Latn
ku|Kurdish|kurdî (kurmancî)|Latn
ky|Kyrgyz|кыргызча|Cyrl
la|Latin|Latin|Latn
lb|Luxembourgish|Lëtzebuergesch|Latn
lg|Ganda|Luganda|Latn
ln|Lingala|lingála|Latn
lo|Lao|ລາວ|Laoo
lt|Lithuanian|lietuvių|Latn
lus|Mizo|Mizo|Latn
lv|Latvian|latviešu|Latn
mai|Maithili|मैथिली|Deva
mg|Malagasy|Malagasy|Latn
mi|Māori|Māori|Latn
mk|Macedonian|македонски|Cyrl
ml|Malayalam|മലയാളം|Mlym
mn|Mongolian|монгол|Cyrl
mr|Marathi|मराठी|Deva
ms|Malay|Melayu|Latn
mt|Maltese|Malti|Latn
my|Burmese|မြန်မာ|Mymr
ne|Nepali|नेपाली|Deva
nl|Dutch|Nederlands|Latn
no|Norwegian|norsk|Latn
nso|Northern Sotho|Sesotho sa Leboa|Latn
ny|Nyanja|Nyanja|Latn
om|Oromo|Oromoo|Latn
or|Odia|ଓଡ଼ିଆ|Orya
pa|Punjabi|ਪੰਜਾਬੀ|Guru
pap|Papiamento|Papiamento|Latn
pl|Polish|polski|Latn
ps|Pashto|پښتو|Arab
pt|Portuguese|português|Latn
pt-BR|Brazilian Portuguese|português (Brasil)|Latn
qu|Quechua|Runasimi|Latn
rn|Rundi|Ikirundi|Latn
ro|Romanian|română|Latn
ru|Russian|русский|Cyrl
rw|Kinyarwanda|Ikinyarwanda|Latn
sa|Sanskrit|संस्कृत भाषा|Deva
sd|Sindhi|سنڌي|Arab
si|Sinhala|සිංහල|Sinh
sk|Slovak|slovenčina|Latn
sl|Slovenian|slovenščina|Latn
sm|Samoan|Samoan|Latn
sn|Shona|chiShona|Latn
so|Somali|Soomaali|Latn
sq|Albanian|shqip|Latn
sr|Serbian|српски|Cyrl
st|Southern Sotho|Sesotho|Latn
su|Sundanese|Basa Sunda|Latn
sv|Swedish|svenska|Latn
sw|Swahili|Kiswahili|Latn
ta|Tamil|தமிழ்|Taml
te|Telugu|తెలుగు|Telu
tg|Tajik|тоҷикӣ|Cyrl
th|Thai|ไทย|Thai
ti|Tigrinya|ትግርኛ|Ethi
tk|Turkmen|türkmen dili|Latn
tn|Tswana|Setswana|Latn
to|Tongan|lea fakatonga|Latn
tr|Turkish|Türkçe|Latn
ts|Tsonga|Tsonga|Latn
tt|Tatar|татар|Cyrl
ug|Uyghur|ئۇيغۇرچە|Arab
uk|Ukrainian|українська|Cyrl
ur|Urdu|اردو|Arab
uz|Uzbek|o‘zbek|Latn
vi|Vietnamese|Tiếng Việt|Latn
wo|Wolof|Wolof|Latn
xh|Xhosa|IsiXhosa|Latn
yi|Yiddish|ייִדיש|Hebr
yo|Yoruba|Èdè Yorùbá|Latn
yue|Cantonese|粵語|Hant
zh-Hans|Simplified Chinese|简体中文|Hans
zh-Hant|Traditional Chinese|繁體中文|Hant
zu|Zulu|isiZulu|Latn`.split('\n').map(r => { const [code, en, own, script] = r.split('|'); return [code, { code, en, own, script }]; }));
export const nameOf = c => DATA.get(c)?.en || c, ownName = c => DATA.get(c)?.own || c;
export const list = () => [...DATA.values()].map(x => ({ ...x, label: x.own.toLowerCase() !== x.en.toLowerCase() ? `${x.en} · ${x.own}` : x.en })).sort((a, b) => a.en.localeCompare(b.en));
export const base = c => String(c || '').toLowerCase().split('-')[0].replace(/^(nb|nn)$/, 'no').replace(/^tl$/, 'fil').replace(/^iw$/, 'he');
const PARTS = { Jpan: ['Hira', 'Kana', 'Han'], Kore: ['Hang', 'Han'], Hans: ['Han'], Hant: ['Han', 'Bopo'] };
export function scriptTest(code) {
  const s = DATA.get(code)?.script; if (!s) return () => true; // a language typed by hand: nothing to check against
  try {
    const cls = (PARTS[s] || [s]).map(x => `\\p{sc=${x}}`).join(''), has = new RegExp(`[${cls}]`, 'u'), other = new RegExp(`(?![${cls}\\p{sc=Latn}\\p{sc=Zyyy}\\p{sc=Zinh}])\\p{L}`, 'u');
    return (out, src) => !other.test(out) && (has.test(out) || !/\p{Ll}{2}|\p{Lo}/u.test(src)); // "1945!" or "FBI" may stay as it is
  } catch { return () => true; }
}
// Reads "number|translation" lines. Stops at the first number that is skipped, because everything after a skipped line may sit on the wrong line.
export function accept(text, lines, code, final) {
  const want = new Map(lines), got = new Map(), t = final ? text : text.slice(0, text.lastIndexOf('\n') + 1), good = scriptTest(code);
  for (const l of t.split('\n')) { const m = /^\s*(\d+)\s*\|\s*(.+?)\s*$/.exec(l); if (m && want.has(+m[1]) && !got.has(+m[1])) got.set(+m[1], m[2]); }
  // A model that merges two lines and counts on ends early, so its later lines may be shifted: stop at the gap. If the last line is there, the numbers were kept and only the skipped line is missing.
  const kept = final && got.has(lines[lines.length - 1][0]), out = {}; for (const [n, src] of lines) { const x = got.get(n); if (x === undefined) { if (kept) continue; break; } if (x.length < 400 && good(x, src)) out[n] = x; } return out;
}
