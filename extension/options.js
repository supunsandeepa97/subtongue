import { SERVICES, origin } from './ai.js';
import { newer } from './live.js';
import { DEFAULT, about, GIVEN } from './edition.js';
const $ = i => document.getElementById(i), { ai = {} } = await chrome.storage.local.get('ai'), all = { service: DEFAULT, keys: {}, models: {}, ...ai };
$('t').textContent = document.title = chrome.runtime.getManifest().name; $('s').append(...Object.entries(SERVICES).map(([k, v]) => new Option(v.name, k))); $('s').value = all.service;
const draw = () => { const k = $('s').value, s = SERVICES[k]; $('own').hidden = k === DEFAULT; $('kb').hidden = !s.key; $('k').value = all.keys[k] || ''; $('d').value = all.models[k] || ''; $('m').textContent = '';
  $('about').textContent = about(k, s.key); };
$('s').onchange = draw; draw();
$('b').onclick = async () => {
  const k = $('s').value, s = SERVICES[k], key = $('k').value.trim(), model = $('d').value.trim(); if (k !== DEFAULT && (!model || (s.key && !key))) return $('m').textContent = s.key ? 'Enter your key and a model name.' : 'Enter a model name.';
  if (s.local) { all.service = k; await chrome.storage.local.set({ ai: { ...all, key: '', model: '' } }); return $('m').textContent = 'Saved.'; }
  if (k !== DEFAULT && !await chrome.permissions.request({ origins: [origin(k)] })) return $('m').textContent = 'Not saved: the browser needs your permission to contact this service.';
  $('b').disabled = true; $('m').textContent = 'Testing…'; const r = await chrome.runtime.sendMessage({ do: 'test', ai: { service: k, key, model } }); $('b').disabled = false; if (r.error) return $('m').textContent = 'Not saved. ' + r.error;
  all.service = k; if (k !== DEFAULT) { all.keys[k] = key; all.models[k] = model; } await chrome.storage.local.set({ ai: { ...all, key, model } }); $('m').textContent = `It works, and is saved. “Good morning.” → “${r.text}”`;
};
{ const get = async () => (await chrome.storage.local.get('pref')).pref || {}, show = async () => { const on = !!(await get()).agreed; $('w').disabled = !on; $('ws').textContent = on ? GIVEN[1] : GIVEN[0]; };
  $('w').onclick = async () => { await chrome.storage.local.set({ pref: { ...await get(), agreed: false } }); show(); }; chrome.storage.onChanged.addListener(c => { if (c.pref) show(); }); show(); }
$('c').onclick = async () => { const k = Object.keys(await chrome.storage.local.get(null)).filter(x => /^[mfo]\d/.test(x)); await chrome.storage.local.remove(k); $('c').textContent = 'Deleted'; };

{ const have = chrome.runtime.getManifest().version, { live } = await chrome.storage.local.get('live'), up = !chrome.runtime.getManifest().browser_specific_settings && !chrome.runtime.getManifest().update_url && live && newer(live.version, have); $('v').textContent = `You have version ${have}${up ? `, version ${live.version} is ready.` : '.'}`; $('up').hidden = $('r').hidden = !up; $('r').onclick = () => chrome.runtime.reload(); }
