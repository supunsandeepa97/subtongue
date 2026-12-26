import { SERVICES, origin } from './ai.js';
import { newer } from './live.js';
const $ = i => document.getElementById(i), { ai = {} } = await chrome.storage.local.get('ai'), all = { service: 'free', keys: {}, models: {}, ...ai };
$('t').textContent = document.title = chrome.runtime.getManifest().name; $('s').append(...Object.entries(SERVICES).map(([k, v]) => new Option(v.name, k))); $('s').value = all.service;
const draw = () => { const k = $('s').value, s = SERVICES[k]; $('own').hidden = k === 'free'; $('kb').hidden = !s.key; $('k').value = all.keys[k] || ''; $('d').value = all.models[k] || ''; $('m').textContent = '';
  $('about').textContent = k === 'free' ? 'Works straight away. It is shared, so it can be busy at times. Captions and titles go to Kilo and the AI companies behind it, which may keep them to improve their services.' : k === 'ollama' ? 'Runs on your own computer. Nothing leaves it. Ollama must allow browser extensions (OLLAMA_ORIGINS=chrome-extension://*,moz-extension://*).' : 'Uses your own account with this service. Your key stays in this browser and is sent only to that service.'; };
$('s').onchange = draw; draw();
$('b').onclick = async () => {
  const k = $('s').value, s = SERVICES[k], key = $('k').value.trim(), model = $('d').value.trim(); if (k !== 'free' && (!model || (s.key && !key))) return $('m').textContent = s.key ? 'Enter your key and a model name.' : 'Enter a model name.';
  if (k !== 'free' && !await chrome.permissions.request({ origins: [origin(k)] })) return $('m').textContent = 'Not saved: the browser needs your permission to contact this service.';
  $('b').disabled = true; $('m').textContent = 'Testing…'; const r = await chrome.runtime.sendMessage({ do: 'test', ai: { service: k, key, model } }); $('b').disabled = false; if (r.error) return $('m').textContent = 'Not saved. ' + r.error;
  all.service = k; if (k !== 'free') { all.keys[k] = key; all.models[k] = model; } await chrome.storage.local.set({ ai: { ...all, key, model } }); $('m').textContent = `It works, and is saved. “Good morning.” → “${r.text}”`;
};
{ const get = async () => (await chrome.storage.local.get('pref')).pref || {}, show = async () => { const on = !!(await get()).agreed; $('w').disabled = !on; $('ws').textContent = on ? 'You have agreed. Captions are sent while you watch.' : 'Off. Nothing is sent until you press “Agree and translate” on Netflix.'; };
  $('w').onclick = async () => { await chrome.storage.local.set({ pref: { ...await get(), agreed: false } }); show(); }; chrome.storage.onChanged.addListener(c => { if (c.pref) show(); }); show(); }
$('c').onclick = async () => { const k = Object.keys(await chrome.storage.local.get(null)).filter(x => /^[mfo]\d/.test(x)); await chrome.storage.local.remove(k); $('c').textContent = 'Deleted'; };

{ const have = chrome.runtime.getManifest().version, { live } = await chrome.storage.local.get('live'), up = !chrome.runtime.getManifest().browser_specific_settings && !chrome.runtime.getManifest().update_url && live && newer(live.version, have); $('v').textContent = `You have version ${have}${up ? `, version ${live.version} is ready.` : '.'}`; $('up').hidden = $('r').hidden = !up; $('r').onclick = () => chrome.runtime.reload(); }
