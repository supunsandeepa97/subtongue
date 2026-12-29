import { consent, GIVEN } from './edition.js';
const $ = i => document.getElementById(i); $('t').textContent = document.title = chrome.runtime.getManifest().name; $('about').textContent = consent(); $('v').textContent = `Version ${chrome.runtime.getManifest().version}`;
{ const get = async () => (await chrome.storage.local.get('pref')).pref || {}, show = async () => { const on = !!(await get()).agreed; $('w').disabled = !on; $('ws').textContent = on ? GIVEN[1] : GIVEN[0]; };
  $('w').onclick = async () => { await chrome.storage.local.set({ pref: { ...await get(), agreed: false } }); show(); }; chrome.storage.onChanged.addListener(c => { if (c.pref) show(); }); show(); }
$('c').onclick = async () => { const k = Object.keys(await chrome.storage.local.get(null)).filter(x => /^[mfo]\d/.test(x)); await chrome.storage.local.remove(k); $('c').textContent = 'Deleted'; };
