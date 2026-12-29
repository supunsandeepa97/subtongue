// Runs inside the Netflix page. Reads the title and the caption track the player already offers.
// The JSON hook approach follows Subadub (MIT, github.com/rsimmons/subadub).
(() => {
  const VTT = 'webvtt-lssdh-ios8', KNOWN = new Set(['dfxp-ls-sdh', 'simplesdh', 'nflx-cmisc', 'imsc1.1', 'BIF240', 'BIF320', 'heaac-2-dash', 'heaac-2hq-dash']);
  const tracks = new Map(), sent = new Set(), asked = new Set(); let restore = null, lastMeta = '', allowed = false; // the captions are not fetched before the person has agreed
  const str = JSON.stringify, prs = JSON.parse;
  const addVtt = (o, seen, depth) => {
    if (!o || typeof o !== 'object' || depth > 8 || seen.has(o)) return false; seen.add(o);
    for (const k in o) { const v = o[k]; if (Array.isArray(v) && v.some(x => typeof x === 'string' && KNOWN.has(x))) { if (!v.includes(VTT)) v.unshift(VTT); return true; } if (addVtt(v, seen, depth + 1)) return true; }
    return false;
  };
  JSON.stringify = function (v) { try { addVtt(v, new WeakSet(), 0); } catch {} return str.apply(this, arguments); };
  JSON.parse = function () {
    const v = prs.apply(this, arguments);
    try { const r = v?.result; if (r?.movieId && Array.isArray(r.textTracks)) {
      const old = tracks.get(+r.movieId) || [];
      tracks.set(+r.movieId, r.textTracks.filter(t => !t.isForcedNarrative && !t.isNoneTrack).map(t => ({ id: t.id, lang: t.language || '', cc: t.rawTrackType === 'closedcaptions', url: t.downloadables?.[VTT]?.urls?.[0]?.url || old.find(x => x.id === t.id)?.url || null })));
    } } catch {}
    return v;
  };
  const api = () => window.netflix?.appContext?.state?.playerApp?.getAPI?.();
  const player = () => { const v = api()?.videoPlayer, ids = v?.getAllPlayerSessionIds?.() || [], id = ids.find(x => x.startsWith('watch')); return id ? v.getVideoPlayerBySessionId(id) : null; };
  const post = m => window.postMessage({ osubs: 1, ...m }, location.origin);
  const pick = l => l.find(t => /^en/.test(t.lang) && t.cc) || l.find(t => /^en/.test(t.lang)) || l.find(t => t.cc) || l[0];
  setInterval(async () => {
    try {
      const w = /^\/watch\/(\d+)/.exec(location.pathname); if (!w) { if (lastMeta) { lastMeta = ''; post({ type: 'left' }); } return; }
      const p = player(); if (!p) return; const id = +(p.getMovieId?.() || w[1]);
      const v = api().getVideoMetadataByVideoId?.(String(id))?.getCurrentVideo?.(); if (!v) return;
      const ep = !!v.isEpisodic?.(), meta = { id, title: v.getTitle(), season: ep ? +(v.getSeason?.()?._season?.seq || 1) : 0, episode: ep ? +v.getEpisodeNumber() : 0, year: +(v._video?.year || 0) };
      const s = str(meta); if (s !== lastMeta) { lastMeta = s; sent.delete(id); post({ type: 'title', meta }); }
      if (!allowed || sent.has(id)) return; const list = tracks.get(id); if (!list?.length) return; const t = pick(list);
      if (t.url) {
        sent.add(id); if (restore) { const r = p.getTextTrackList().find(x => x.trackId === restore); if (r) p.setTextTrack(r); restore = null; }
        try { const r = await fetch(t.url); if (!r.ok) throw 0; post({ type: 'ref', id, lang: t.lang, vtt: await r.text() }); } catch { post({ type: 'noref', id }); }
      } else if (!asked.has(id)) { // Netflix gives the address only after its player selects the track once.
        asked.add(id); const n = p.getTextTrackList?.().find(x => x.trackId === t.id); if (n) { restore = p.getTextTrack?.()?.trackId; p.setTextTrack(n); }
        setTimeout(() => { if (!sent.has(id)) { if (restore) { const r = p.getTextTrackList().find(x => x.trackId === restore); if (r) p.setTextTrack(r); restore = null; } post({ type: 'noref', id }); } }, 12000);
      }
    } catch {}
  }, 700);
  window.addEventListener('message', e => { if (e.source !== window) return; if (e.data?.osubs_ask) lastMeta = ''; if (typeof e.data?.osubs_allowed === 'boolean') allowed = e.data.osubs_allowed; });
})();
