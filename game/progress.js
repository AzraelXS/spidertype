// Spidertype · progress: what this player has done, kept in YS.store under one key.
(function (ST) {
  const KEY = 'spidertype.v1';
  const fresh = () => ({ stars: {}, wpm: {}, keys: {}, days: {}, fly: 0, last: null,
    opts: { size: 'small', hands: 'clear', caps: 'upper', sound: true, all: false } });
  let D = fresh(), timer = 0;
  try { const s = JSON.parse(YS.store.get(KEY)); if (s && typeof s === 'object') D = Object.assign(fresh(), s, { opts: Object.assign(fresh().opts, s.opts) }); } catch (e) { /* nothing saved, or unreadable */ }
  const save = () => { clearTimeout(timer); timer = 0; YS.store.set(KEY, JSON.stringify(D)); };
  const soon = () => { if (!timer) timer = setTimeout(save, 800); };
  addEventListener('pagehide', () => { if (timer) save(); });
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const P = ST.progress = {
    get data() { return D; }, get opts() { return D.opts; }, save, today,
    // one character typed: missed first, or not, and how long it took (ms)
    key(ch, missed, ms) {
      const k = D.keys[ch] || (D.keys[ch] = { n: 0, miss: 0, ms: 0 }), r = Math.max(0.05, 1 / (k.n + 1)); // recent tries count most
      k.n++; k.miss += ((missed ? 1 : 0) - k.miss) * r; k.ms += (Math.min(ms, 5000) - k.ms) * r; soon();
    },
    // how tricky a key is for this player, 0..1
    trouble(ch) { const k = D.keys[ch]; return !k || k.n < 4 ? 0.2 : Math.min(1, k.miss * 1.6 + Math.max(0, k.ms - 1200) / 8000); },
    tricky(n = 4) { return Object.keys(D.keys).filter(ch => /\S/.test(ch) && D.keys[ch].n >= 6 && P.trouble(ch) > 0.12).sort((a, b) => P.trouble(b) - P.trouble(a)).slice(0, n); },
    time(ms) { D.days[today()] = (D.days[today()] || 0) + ms / 1000; soon(); },
    total: () => Object.values(D.stars).reduce((a, b) => a + b, 0),
    open(i) { return D.opts.all || i === 0 || !!D.stars[ST.LESSONS[i - 1].id] || !!D.stars[ST.LESSONS[i].id]; },
    // the next lesson to do, and the furthest one reached
    next() { const i = ST.LESSONS.findIndex(L => !D.stars[L.id]); return i < 0 ? ST.LESSONS.length - 1 : i; },
    reached() { let r = -1; ST.LESSONS.forEach((L, i) => { if (D.stars[L.id]) r = i; }); return r; },
    finish(L, stars, wpm) { const old = D.wpm[L.id] || 0; D.stars[L.id] = Math.max(D.stars[L.id] || 0, stars); D.wpm[L.id] = Math.max(old, wpm); D.last = L.id; save(); return old; },
    wipe() { const o = D.opts; D = fresh(); D.opts = o; save(); },
  };
  const RANKS = [[0, 'Tiny egg'], [3, 'Hatchling'], [15, 'Apprentice'], [36, 'Spell spinner'], [60, 'Web witch'], [90, 'Wizard'], [120, 'Grand wizard'], [150, 'Code wizard']];
  P.rank = (n = P.total()) => { let r = RANKS[0]; for (const x of RANKS) if (n >= x[0]) r = x; return { name: r[1], next: RANKS[RANKS.indexOf(r) + 1] || null }; };
})(globalThis.ST);
