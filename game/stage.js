// Spidertype · stage: the 3D wizard's attic. The spider stands in the middle with a wand; behind it a web gets woven,
// one thread for each right letter. stage.cast(name, args) makes a spell happen (they queue up and take turns).
// With no WebGL, ST.Stage returns a stand-in that does nothing, and the typing still works.
(function (ST) {
  const { add, sub, mul, lerp, norm, model, seg, ball, inFrame, boxM, clamp } = YS.math;
  ST.Stage = (canvas, tags) => {
    const g = YS.Gfx(canvas, { light: [-0.5, -1, -0.75], fog: [0.055, 0.085, 0.1], fogK: 0.012 });
    if (!g) return new Proxy({ ok: false, flies: [] }, { get: (o, k) => k in o ? o[k] : () => 0 });
    const M = g.M, L = YS.look, now = () => performance.now() / 1000;
    const COL = { wood: [0.42, 0.27, 0.16], dark: [0.27, 0.17, 0.11], stone: [0.17, 0.23, 0.25], gold: [1, 0.76, 0.3], wax: [0.95, 0.9, 0.78], flame: [1, 0.72, 0.25], green: [0.3, 0.95, 0.55], moon: [0.95, 0.93, 0.78], iron: [0.12, 0.13, 0.15] };

    // ---- the attic ----
    const FL = 34, world = YS.World();
    world.setBoxes([{ min: [-FL, -1, -5], max: [FL, 0, 6], kind: 'floor' }]);
    const tone = c => c.map(v => Math.round(v * 40) / 40); // (few enough colours that bake() can merge things)
    const box = (x0, y0, z0, x1, y1, z1, c, o = { spec: 0.1 }) => [M.box, boxM({ min: [x0, y0, z0], max: [x1, y1, z1] }), c, o];
    const cyl = (x, y, z, r, h, c, o = { spec: 0.2 }) => [M.ring, model([r, 0, 0], [0, h, 0], [0, 0, r], [x, y + h / 2, z]), c, o];
    const R = YS.math.rng(5), set = [];
    for (let i = 0; i < 11; i++) { const z = -5 + i, k = 0.88 + 0.2 * R(); set.push(box(-FL, -0.4, z + 0.02, FL, 0, z + 0.98, tone(mul(COL.wood, k)))); } // floorboards
    for (let r = 0; r < 9; r++) for (let i = -20; i < 20; i++) { // the stone wall
      const x = i * 1.9 + (r % 2) * 0.95, y = r * 1.05;
      set.push(box(x + 0.03, y + 0.03, -5.6, x + 1.87, y + 1.02, -5 + 0.12 * R(), mul(COL.stone, 0.8 + 0.1 * Math.floor(R() * 5))));
    }
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, b = (i + 1) / 20 * Math.PI * 2, p = q => [-6.6 + 1.75 * Math.cos(q), 4.6 + 1.75 * Math.sin(q), -4.85]; set.push([M.hex, seg(p(a), p(b), 0.16), COL.wood, { spec: 0.1 }]); }
    const disc = (x, y, z, r, c) => [M.ring, model([r, 0, 0], [0, 0, 0.02], [0, r, 0], [x, y, z]), c, { e: 1 }];
    const SKY = [disc(-6.6, 4.6, -4.84, 1.7, [0.09, 0.17, 0.27]), disc(-6.1, 5.0, -4.8, 0.55, COL.moon)];
    for (const [x, y] of [[-7.7, 4.2], [-7.3, 5.5], [-5.5, 3.9], [-6.8, 3.5], [-7.0, 4.7]]) SKY.push([M.ico0, ball([x, y, -4.8], 0.045), [1, 1, 1], { e: 1 }]);
    // the bookshelf, right
    for (const y of [1.5, 3.1, 4.7]) set.push(box(4.6, y, -5, 9.4, y + 0.14, -3.9, COL.dark));
    const SPINES = [[0.75, 0.25, 0.2], [0.2, 0.5, 0.48], [0.85, 0.62, 0.25], [0.32, 0.4, 0.62], [0.5, 0.62, 0.3], [0.62, 0.32, 0.45]];
    for (const y of [1.64, 3.24, 4.84]) for (let x = 4.75; x < 9; ) { if (R() < 0.14) { x += 0.5; continue; } const w = 0.16 + R() * 0.18, h = 0.75 + R() * 0.45; set.push(box(x, y, -4.8, x + w - 0.02, y + h, -4.05, SPINES[Math.floor(R() * 6)])); x += w; }
    // the cauldron, right front, and a pile of books with candles, left
    const CA = [5.4, 0, -1.2];
    set.push([M.ico1, model([1.05, 0, 0], [0, 0.85, 0], [0, 0, 1.05], [CA[0], 0.95, CA[2]]), COL.iron, { spec: 0.8 }], cyl(CA[0], 1.45, CA[2], 0.98, 0.2, COL.iron, { spec: 0.8 }), cyl(CA[0], 1.5, CA[2], 0.82, 0.17, COL.green, { e: 0.75 }));
    for (const a of [0.5, 2.6, 4.7]) set.push([M.hex, seg([CA[0] + Math.cos(a) * 0.7, 0.5, CA[2] + Math.sin(a) * 0.7], [CA[0] + Math.cos(a) * 0.95, 0, CA[2] + Math.sin(a) * 0.95], 0.1), COL.iron, { spec: 0.8 }]);
    let by = 0; [[-5.2, 1.5, 0], [-5.05, 1.3, 1], [-5.25, 1.4, 2], [-5.1, 1.1, 4]].forEach(([x, w, c], i) => { const h = 0.3 + (i % 2) * 0.08; set.push(box(x - w / 2 - 0.2, by, -1.9, x + w / 2 + 0.2, by + h, -0.6, SPINES[c]), box(x - w / 2 - 0.1, by + 0.05, -0.62, x + w / 2 + 0.22, by + h - 0.05, -0.56, COL.wax)); by += h; });
    const CANDLES = [[-5.2, by, -1.2, 0.5], [-6.9, 0, -0.4, 0.9], [-7.4, 0, -0.9, 0.55], [8.6, 0, -0.6, 0.8], [7.4, 4.84, -3.95, 0.0]].filter(c => c[3]);
    for (const [x, y, z, h] of CANDLES) set.push(cyl(x, y, z, 0.17, h, COL.wax));

    // the attic never moves: melt each colour's shapes into one mesh, a couple of dozen draws instead of four hundred
    const SHAPES = new Map([[M.box, YS.meshData.boxTris()], [M.hex, YS.meshData.prismTris(6)], [M.ring, YS.meshData.prismTris(16)], [M.ico1, YS.meshData.icoTris(1)]]);
    function bake(items) {
      const by = new Map();
      for (const [mesh, m, c, o] of items) {
        const key = c.join() + JSON.stringify(o), at = p => [0, 1, 2].map(k => m[k] * p[0] + m[4 + k] * p[1] + m[8 + k] * p[2] + m[12 + k]), mid = [m[12], m[13], m[14]];
        if (!by.has(key)) by.set(key, { tris: [], c, o });
        for (const [a, b, d] of SHAPES.get(mesh)) { const A = at(a), B = at(b), D = at(d), n = norm(YS.math.cross(sub(B, A), sub(D, A))); by.get(key).tris.push([A, B, D, YS.math.dot(n, sub(A, mid)) < 0 ? mul(n, -1) : n]); }
      }
      return [...by.values()].map(b => [g.mesh(b.tris), ball([0, 0, 0], 1), b.c, b.o]);
    }
    const attic = bake(set);

    // ---- the web: threads in the order a spider spins them, spokes first and then the spiral ----
    const WEB = { c: [0, 3.0, -3.6], r: 3.1 }, SP = 14, TURNS = 5;
    const on = (a, r) => [WEB.c[0] + Math.cos(a) * r * 1.25, WEB.c[1] + Math.sin(a) * r, WEB.c[2]];
    const threads = [];
    for (let i = 0; i < SP; i++) { const a = (i * 5 % SP) / SP * Math.PI * 2; threads.push([WEB.c, on(a, WEB.r)]); }
    for (let i = 0; i < SP * TURNS; i++) { const r = j => WEB.r * (0.16 + 0.78 * j / (SP * TURNS)); threads.push([on(i / SP * Math.PI * 2, r(i)), on((i + 1) / SP * Math.PI * 2, r(i + 1))]); }
    let webTo = 0, webAt = 0, webGlow = 0; const caught = [];

    // ---- the spider ----
    const spider = YS.Spider(world, { walk: false }), st = spider.st, FRONT = [0, 0, 9];
    spider.place([0, 1, 0]);
    const actor = { flick: 0, oops: 0, size: 1, sizeTo: 1, trick: null, tT: 0, glow: 0, hide: 0, nap: 0, dizzy: 0 };
    const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const bend = (tgt, rest, l, knee, ankle, foot, w) => { const G = spider.legs[l]; [[G.knee, knee], [G.ankle, ankle], [G.foot, foot]].forEach(([i, p]) => { tgt[i] = lerp(tgt[i], [p[0] * G.side, p[1], p[2]], w); }); };
    spider.poseHook = (tgt, rest) => {
      const T = actor.trick, u = actor.tT;
      if (T === 'dance') {
        const w = Math.min(smooth(u * 3), smooth((T3.dance - u) * 3)), sway = Math.sin(u * 10);
        spider.legs.forEach(G => { const up = 0.42 * w * Math.max(0, Math.sin(u * 20 + ((G.k + (G.side > 0 ? 0 : 1)) % 2) * Math.PI)), o = [-0.3 * sway * w, up, 0]; tgt[G.foot] = add(tgt[G.foot], o); tgt[G.ankle] = add(tgt[G.ankle], mul(o, 0.75)); tgt[G.knee] = add(tgt[G.knee], mul(o, 0.35)); });
      }
      if (T === 'nap') spider.legs.forEach((G, l) => { const z = rest[G.hip][2]; bend(tgt, rest, l, [0.95, 0.42, z * 1.3], [1.35, 0.1, z * 1.5], [1.3, -0.25, z * 1.5], smooth(u * 2)); });
      if (T === 'wave') { const s = Math.sin(u * 14), w = Math.min(smooth(u * 4), smooth((T3.wave - u) * 4)); bend(tgt, rest, 4, [0.75, 0.68, 0.95], [0.95 + 0.12 * s, 1.25, 1.2], [1.05 + 0.38 * s, 1.85, 1.3], w); }
      // the wand arm: always half raised, and flicked at each right letter
      if (T !== 'nap') { const f = actor.flick; bend(tgt, rest, 0, [0.85, 0.5, 0.9], [1.2, 0.75 + 0.35 * f, 1.25], [1.45 - 0.2 * f, 1.0 + 0.75 * f, 1.5 + 0.25 * f], 0.92); }
    };

    // ---- sparkles, bubbles and snow ----
    const bits = [];
    const spark = (p, n, o = {}) => { for (let i = 0; i < n && bits.length < 220; i++) { const s = o.s ?? 2.5; bits.push({ p: add(p, [(Math.random() - .5) * (o.w || 0.1), (Math.random() - .5) * (o.w || 0.1), (Math.random() - .5) * 0.2]), v: add(o.v || [0, 1, 0], [(Math.random() - .5) * s, (Math.random() - .5) * s, (Math.random() - .5) * s]), g: o.g ?? -3, life: 0, max: (o.t || 0.8) * (0.7 + Math.random() * 0.6), r: o.r || 0.07, c: o.c || L.hsv(Math.random(), 0.45, 1) }); } };
    let wandTip = [1.5, 2.5, 1.5], flash = 0, weather = null, weatherT = 0, zoomT = 0;

    // ---- spells ----
    const T3 = { hop: 0.95, spin: 1.3, flip: 1.6, wave: 1.6, dance: 2.6, nap: 3, moon: 3.2, hide: 2.6, flash: 0.7, grow: 0.9, shrink: 0.9, size: 0.9, glow: 0.8, stars: 1, snow: 0.8, hat: 0.7, wear: 0.7, paint: 0.7, say: 1.5 };
    const COLORS = { red: '#ff4f4f', orange: '#ff8a1f', yellow: '#ffd23f', green: '#5ee36a', blue: '#4aa8ff', purple: '#7b5cff', pink: '#ff4fa3', white: '#ffffff', silver: '#8a94a3', black: '#2a2d33', brown: '#8b5a2b', gold: '#ffd23f.metal', rainbow: 'rainbow', candy: 'candy' };
    const HATS = L.STYLES.hat.filter(h => h !== 'none');
    const num = (v, d, lo, hi) => clamp(typeof v === 'number' && isFinite(v) ? v : d, lo, hi);
    const queue = [], outfit = { hat: null, body: null }; // outfit: changed by spells, until dress-up changes it for good
    let saying = '', sayT = 0;
    const up = (v, W) => { if (st.air < 0.15) spider.launch([0, v, 0], W || [0, 0, 0]); };
    const DO = {
      hop: a => { up(5 + 2.6 * Math.sqrt(num(a, 1, 0, 9))); ST.sound.boing(); },
      spin: a => { up(8.5, [0, 5 * num(a, 2, 1, 5), 0]); ST.sound.boing(); },
      flip: () => { up(10.5, mul(spider.frame().x, -11)); ST.sound.boing(); },
      wave() {}, dance: () => [0, 2, 4, 2, 0, 2, 4, 7].forEach((n, i) => setTimeout(() => ST.sound.key(n), i * 300)),
      nap: () => { actor.nap = T3.nap; }, hide: () => { actor.hide = 2.4; spark(spider.centroid(), 24, { c: [0.6, 0.65, 0.75], r: 0.16, g: 0.5, w: 1.4 }); },
      grow: a => { actor.sizeTo = clamp(actor.sizeTo * (1 + 0.25 * num(a, 1, 0, 4)), 0.4, 1.9); }, shrink: a => { actor.sizeTo = clamp(actor.sizeTo / (1 + 0.25 * num(a, 1, 0, 4)), 0.4, 1.9); }, size: a => { actor.sizeTo = num(a, 1, 0.4, 1.9); },
      flash: () => { flash = 1; ST.sound.zap(); spark(wandTip, 26, { c: [1, 0.95, 0.6], s: 9, g: 0 }); },
      glow: () => { actor.glow = 6; ST.sound.magic(); }, moon: () => { world.gravity = -5; up(6); setTimeout(() => { world.gravity = -22; }, 3000); ST.sound.magic(); },
      stars: () => { spark([0, 4, 0], 60, { c: COL.gold, s: 8, r: 0.1, t: 1.6, w: 2 }); ST.sound.magic(); }, snow: () => { weather = 'snow'; weatherT = 6; ST.sound.magic(); },
      hat: a => DO.wear(a), wear: a => { const h = HATS.includes(a) ? a : a == null ? ST.pick(HATS.filter(x => x !== lookNow().hat.style)) : null; outfit.hat = h || outfit.hat; if (!h) DO.say(`No ${a} hat!`); spark(add(spider.centroid(), [0, 1.6 * actor.size, 0.4]), 16); ST.sound.word(); },
      paint: a => { const c = Object.hasOwn(COLORS, a) ? COLORS[a] : null; if (c) outfit.body = c; else DO.say(`I have no ${a} paint!`); spark(spider.centroid(), 24, { w: 1.5 }); ST.sound.word(); },
      say: a => { saying = String(a).slice(0, 60); sayT = 1.6 + saying.length * 0.06; ST.sound.word(); },
    };
    const lookNow = () => { const o = L.current; if (!outfit.hat && !outfit.body) return o; return { ...o, body: outfit.body || o.body, hat: outfit.hat ? { ...o.hat, style: outfit.hat } : o.hat }; };

    // ---- flies, for the fly hunt: { word, x, y, v, el, done } ----
    const flies = [], shots = [], cam = YS.Camera({ fov: 34 }), light = YS.Lighting(g, { fine: 4.5, wide: 13, depth: 26 });
    const S = {
      ok: true, flies, get wide() { return cam.aspect ? Math.min(9, 8.2 * Math.tan(cam.fov / 2) * cam.aspect) : 6; },
      // one right letter: the wand flicks and the web grows to `f` (0..1)
      letter(f) { actor.flick = 1; webTo = f; spark(wandTip, 4, { s: 1.6, t: 0.6 }); },
      miss() { actor.oops = 0.45; },
      web(f, glow = 0) { webTo = f; webGlow = Math.max(webGlow, glow); if (!f) { webAt = 0; caught.length = 0; } },
      cheer(n = 1) { webGlow = 2.5; spark([0, 3.4, -1], 30 + n * 14, { s: 8, t: 1.6, w: 3 }); queue.push({ name: n > 2 ? 'flip' : 'hop', args: [] }); },
      cast(name, args = []) { if (Object.hasOwn(DO, name) && queue.length < 40) { queue.push({ name, args }); spark(wandTip, 12, { s: 4 }); } },
      calm() { queue.length = 0; outfit.hat = outfit.body = null; actor.sizeTo = 1; },
      hats: HATS, colors: COLORS,
      addFly(f) { flies.push(f); f.el = document.createElement('div'); f.el.className = 'flytag'; tags.append(f.el); return f; },
      zapFly(f) { f.done = 0.001; actor.flick = 1; shots.push({ to: [f.x, f.y, 0.5], t: 0 }); ST.sound.zap(); caught.push([(Math.random() - .5) * 5, 1.4 + Math.random() * 3.2, WEB.c[2] + 0.15]); if (caught.length > 40) caught.shift(); f.home = caught[caught.length - 1]; },
      clearFlies() { flies.forEach(f => f.el.remove()); flies.length = 0; },
    };
    const bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.hidden = true; tags.append(bubble);
    if (L.current.t === 0) { const o = L.fresh(); o.hat = { style: 'wizard', col: '#7b5cff' }; o.name = 'Pip'; o.palps.col2 = '#ffd23f'; L.set(o); } // a new player's spider

    const scaleAbout = (items, k) => { if (Math.abs(k - 1) < 0.01) return items; const c = spider.centroid(world.renderPos()); for (const it of items) { const m = it[1]; for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) m[i] *= k; m[12] = c[0] + (m[12] - c[0]) * k; m[13] *= k; m[14] = c[2] + (m[14] - c[2]) * k; } return items; };
    S.frame = dt => {
      const t = now();
      // the spells take turns
      if (actor.trick) { actor.tT += dt; if (actor.tT >= T3[actor.trick]) actor.trick = null; }
      if (!actor.trick && queue.length && (st.air < 0.1 || queue[0].name === 'say')) { const q = queue.shift(); actor.trick = q.name; actor.tT = 0; DO[q.name](q.args[0]); }
      const c = spider.centroid(), off = Math.hypot(c[0], c[2]);
      if (c[1] < -5 || off > 8) spider.place([0, 2, 0]);
      else if (!actor.trick && st.air < 0.1) { if (off > 1 && !st.target) { spider.lookAt(null); spider.goTo(0, 0, null, 0.4); } else if (off <= 1 && !st.target && !st.look) spider.lookAt(FRONT); }
      else if (actor.trick === 'spin' || actor.trick === 'flip') { spider.lookAt(null); st.target = null; }
      world.step(dt);
      const Rp = world.renderPos();
      for (const k of ['flick', 'oops', 'glow', 'hide', 'nap']) actor[k] = Math.max(0, actor[k] - dt * (k === 'flick' ? 4 : 1));
      actor.size += (actor.sizeTo - actor.size) * YS.math.damp(6, dt);
      webAt += (webTo - webAt) * YS.math.damp(8, dt); webGlow = Math.max(0, webGlow - dt); flash = Math.max(0, flash - dt * 2.2);

      const aspect = g.resize();
      const near = aspect > 3.4; // a wide, short stage (typing): come closer
      cam.follow(near ? { e: [0, 2.5, 8.6], t: [0, 2.1, 0] } : { e: [0, 3.0, 11.5], t: [0, 2.25, 0] }, dt, 5); cam.update(aspect, dt);
      // the spider and its wand
      let parts = YS.spiderParts(g, spider, Rp, { squint: actor.trick === 'nap' ? 1 : actor.oops > 0 ? 0.8 : 0, look: actor.glow > 0 ? { ...lookNow(), body: 'rainbow.pearl', plate: 'candy', legs: Array(8).fill('rainbow') } : lookNow() });
      const G = spider.legs[0], ft = Rp[G.foot], dir = norm(add(norm(sub(ft, Rp[G.ankle])), [0, 0.7, 0.25])), tip = add(ft, mul(dir, 0.95));
      parts.push([M.hex, seg(sub(ft, mul(dir, 0.2)), tip, 0.045), COL.dark, { spec: 0.4 }], [M.ico0, model(mul([Math.cos(t * 2), 0, Math.sin(t * 2)], 0.15 + 0.08 * actor.flick), [0, 0.15 + 0.08 * actor.flick, 0], mul([-Math.sin(t * 2), 0, Math.cos(t * 2)], 0.15 + 0.08 * actor.flick), tip), COL.gold, { e: 0.9 }]);
      if (actor.hide > 0) parts = parts.filter(it => it[3] && it[3].e > 0.2); // only the eyes and the wand's star show
      scaleAbout(parts, actor.size);
      const m = parts[parts.length - 1][1]; wandTip = [m[12], m[13], m[14]];

      // things that glow and move
      const live = [];
      const n = webAt * threads.length, wc = L.webColour(0, t);
      for (let i = 0; i < n; i++) { const [a, b] = threads[i], f = Math.min(1, n - i), fresh = clamp(1 - (n - i) / 5, 0, 1), col = webGlow > 0 ? L.hsv(i / threads.length * 2 - t * 0.5, 0.5, 1) : wc ? wc.c : [0.75, 0.9, 0.95]; live.push([M.hex, seg(a, lerp(a, b, f), 0.022 + 0.02 * fresh), col, { e: Math.min(1, 0.45 + 0.55 * fresh + webGlow) }]); }
      for (const [x, y, z, h] of CANDLES) { const w = 0.03 * Math.sin(t * 9 + x), fl = 0.24 + 0.03 * Math.sin(t * 13 + x * 3); live.push([M.cone, model([0.085, 0, 0], [w, fl, 0], [0, 0, 0.085], [x, y + h + 0.14, z]), COL.flame, { e: 1 }]); }
      if (Math.random() < dt * 5) spark([CA[0], 1.75, CA[2]], 1, { c: COL.green, s: 0.7, g: 0.8, t: 1.5, r: 0.09, w: 1.1 });
      if (actor.glow > 0 && Math.random() < dt * 14) spark(spider.centroid(Rp), 1, { w: 2.4, g: 0.5 });
      if (weatherT > 0) { weatherT -= dt; if (Math.random() < dt * 40) spark([(Math.random() - .5) * 14, 6.5, Math.random() * 3 - 1], 1, { c: [1, 1, 1], s: 0.8, v: [0, -2, 0], g: 0, t: 3.2, r: 0.08 }); }
      if (actor.trick === 'nap' && Math.random() < dt * 2.5) spark(add(spider.centroid(Rp), [0.6, 1.4, 0.5]), 1, { c: [0.7, 0.85, 1], s: 0.3, g: 0.6, t: 1.6, r: 0.1 });
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life += dt; if (b.life > b.max) { bits.splice(i, 1); continue; } b.v[1] += b.g * dt; b.p = add(b.p, mul(b.v, dt)); const r = b.r * (1 - b.life / b.max * 0.8); live.push([M.ico0, ball(b.p, r), b.c, { e: 0.9 }]); }
      // flies
      const w = canvas.clientWidth, hh = canvas.clientHeight, bugs = [];
      for (let i = flies.length - 1; i >= 0; i--) {
        const f = flies[i];
        if (f.done) { f.done += dt * 2; const k = Math.min(1, f.done); if (k >= 1) { f.el.remove(); flies.splice(i, 1); continue; } const p = lerp([f.x, f.y, 0.5], f.home, k); f.el.hidden = true; bugs.push(...YS.flyParts(g, { o: p, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, 2.4 * (1 - 0.5 * k), { flap: 1 })); continue; }
        const s = Math.sign(f.v) || 1, p = [f.x, f.y + 0.16 * Math.sin(t * 4 + f.y * 9), 0.5];
        bugs.push(...YS.flyParts(g, { o: p, x: norm([0.5, 0, -s]), y: [0, 1, 0], z: norm([s, 0, 0.5]) }, 2.5, { flap: 0.5 + 0.6 * Math.sin(t * 60 + i), body: [0.2, 0.25, 0.32], eye: [1, 0.35, 0.3], eyeGlow: 0.6 }));
        const q = cam.project(add(p, [0, -0.45, 0]), w, hh); if (q) f.el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,0)`;
      }
      for (const p of caught) live.push([M.ico1, model([0.13, 0, 0], [0, 0.18, 0], [0, 0, 0.13], p), [0.92, 0.95, 1], { spec: 0.3, e: 0.15 }]);
      for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i]; s.t += dt; if (s.t > 0.28) { shots.splice(i, 1); continue; } live.push([M.hex, seg(wandTip, s.to, 0.05 * (1 - s.t / 0.28)), COL.gold, { e: 1 }]); }
      // speech
      sayT = Math.max(0, sayT - dt); bubble.hidden = sayT <= 0;
      if (sayT > 0) { if (bubble.textContent !== saying) bubble.textContent = saying; const q = cam.project(add(spider.centroid(Rp), [1.1 * actor.size, 1.9 * actor.size, 0]), w, hh); if (q) bubble.style.transform = `translate(${Math.min(q[0], w - 250)}px,${Math.max(46, q[1])}px) translate(0,-100%)`; }

      g.fill = 0.5 + flash * 0.5;
      const lit = light.frame(cam, spider.centroid(Rp), [...attic, ...parts, ...bugs]);
      g.begin(cam); g.drawAll(SKY); g.drawAll(attic); g.drawAll(live);
      if (!lit) g.shadows(parts);
      g.drawAll(parts); g.drawAll(bugs);
      canvas.style.filter = flash > 0.02 && !matchMedia('(prefers-reduced-motion:reduce)').matches ? `brightness(${(1 + flash * 0.7).toFixed(2)})` : '';
    };
    return S;
  };
})(globalThis.ST);
