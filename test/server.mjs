import https from 'node:https'; import fs from 'node:fs'; import { cues } from './script.mjs';
const T = t => new Date(t * 1000).toISOString().slice(11, 23), vtt = 'WEBVTT\n\n' + cues.map((c, i) => `${i + 1}\n${T(c[0])} --> ${T(c[1])} position:50.00%\n<c.bg>${c[2]}</c.bg>\n`).join('\n'), D = f => fs.readFileSync(new URL('./' + f, import.meta.url));
const page = `<!doctype html><body style="margin:0;background:#234"><div id="w" style="position:fixed;inset:0"><video src="/v.webm" style="width:100%;height:100%" muted></video><div class="player-timedtext" style="position:absolute;bottom:12%;width:100%;text-align:center;color:#fff">ORIGINAL CAPTION</div><button id="fs" style="position:absolute;top:10px;left:10px" onclick="w.requestFullscreen()">full</button></div><script>
const id=+location.pathname.split('/').pop(); let cur='off'; const L=id===3?'es':'en';
const man=u=>JSON.parse(JSON.stringify({result:{movieId:id,textTracks:[{id:'t',language:L,rawTrackType:'closedcaptions',downloadables:u?{'webvtt-lssdh-ios8':{urls:[{url:'https://cdn.nflxvideo.net/t.vtt'}]}}:{}}]}})); man(false);
const p={getMovieId:()=>id,getTextTrackList:()=>[{trackId:'off'},{trackId:'t'}],getTextTrack:()=>({trackId:cur}),setTextTrack:t=>{cur=t.trackId;if(cur==='t')setTimeout(()=>man(true),200)}};
window.netflix={appContext:{state:{playerApp:{getAPI:()=>({videoPlayer:{getAllPlayerSessionIds:()=>['watch-1'],getVideoPlayerBySessionId:()=>p},getVideoMetadataByVideoId:()=>({getCurrentVideo:()=>({getTitle:()=>'Test Film '+id,isEpisodic:()=>false})})})}}}};</script>`;
const word = { Sinhala: 'පරිවර්තනය', Spanish: 'traducción', Arabic: 'ترجمة', Klingon: 'mugh', Japanese: '翻訳です' }; let mode = 'ok', log = [];
https.createServer({ key: D('run/k.pem'), cert: D('run/c.pem') }, async (q, r) => {
  const u = new URL(q.url, 'https://' + q.headers.host), h = u.hostname, send = (b, t, c = 200, x = {}) => { r.writeHead(c, { 'content-type': t, 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', ...x }); r.end(b); };
  if (q.method === 'OPTIONS') return send('', 'text/plain');
  if (u.pathname === '/mode') { mode = u.searchParams.get('m'); if (u.searchParams.has('clear')) log = []; return send('ok', 'text/plain'); } if (u.pathname === '/log') return send(JSON.stringify(log), 'application/json');
  if (u.pathname.endsWith('/chat/completions')) {
    let b = ''; for await (const c of q) b += c; b = JSON.parse(b); const sys = b.messages[0].content, usr = b.messages[1].content, guide = sys.startsWith('You prepare'); log.push({ host: h, model: b.model, auth: q.headers.authorization || '', cookie: q.headers.cookie || '', ref: q.headers.referer || '', guide, usr, live: sys.includes('LIVE-NOTE') });
    if (mode === 'busy') return send('{"error":"rate"}', 'application/json', 429, { 'retry-after': '6', 'access-control-expose-headers': 'retry-after' }); if (mode === 'limit') return send('{"error":{"code":"PROMOTION_MODEL_LIMIT_REACHED"}}', 'application/json', 429); if (mode === 'firstdown' && /small/.test(b.model)) return send('{}', 'application/json', 503); if (mode === 'badkey') return send('{"error":"bad key"}', 'application/json', 401);
    r.writeHead(200, { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }); const say = t => r.write('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\n\n'), nap = ms => new Promise(f => setTimeout(f, ms));
    if (guide) { await nap(2500); say('Anna=ඇනා\nMarco=මාකෝ\n---\nCHARACTER: Anna - woman, driver, blunt\nFORM: Anna > Marco = ඔයා\nFORM: everyone else = ඔයා'); }
    else { const w = word[/first language is (\w+)/.exec(sys)[1]] || 'x'; say('#1 what it really means\n'); for (const l of usr.split('Translate:\n')[1].split('\n')) { const n = +l.split('|')[0]; if (n === 12) continue; say(n === 20 ? '20|1945!\n' : n === 30 ? '30|हिन्दी\n' : `${n}|${w} ${n}\n`); await nap(40); } }
    r.write('data: [DONE]\n\n'); return r.end();
  }
  if (u.pathname.endsWith('/live.json')) return send(JSON.stringify({ version: '9.0.0', fast: ['kilo-auto/small', 'kilo-auto/free'], best: ['bad name!'], guides: { si: 'LIVE-NOTE' } }), 'application/json');
  if (h === 'cdn.nflxvideo.net') return send(vtt, 'text/vtt');
  if (u.pathname === '/v.webm') { const b = D('v.webm'), m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, z = m?.[2] ? +m[2] : b.length - 1; r.writeHead(m ? 206 : 200, { 'content-type': 'video/webm', 'accept-ranges': 'bytes', 'content-length': z - a + 1, ...(m ? { 'content-range': `bytes ${a}-${z}/${b.length}` } : {}) }); return r.end(b.subarray(a, z + 1)); }
  send(page, 'text/html');
}).listen(+process.argv[2], '127.0.0.1');
