// Spidertype · hands: the keyboard picture and the two see-through wizard gloves that show which finger goes where.
// One SVG, in key widths (15 x 7). From the bottom up: keys, gloves, the reaching finger, and the letters last, so a
// finger never hides the letter it is on. The gloves are drawn in the left hand's frame; the right hand is a mirror.
// ST.Hands(svg): aim(ch) shows the reach for a character, tap(code) dips a key, miss(code) shows a wrong one,
// ready() rests the pointers on F and J, frame(dt) moves everything.
(function (ST) {
  const NS = 'http://www.w3.org/2000/svg', W = 15, MID = 13.5; // F and J sit evenly about x = 6.75
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.append(e); return e; };
  const f2 = v => v.toFixed(3);

  // the left glove at rest: knuckles, and how thick each finger is (pinky, ring, tall, pointer, thumb), a small hand's
  const KNUCKLE = [[2.85, 4.72], [3.52, 4.4], [4.26, 4.3], [4.98, 4.46], [5.35, 5.72]];
  const THICK = [[0.27, 0.215], [0.3, 0.24], [0.31, 0.25], [0.31, 0.25], [0.36, 0.27]];
  const PALM = [[2.56, 4.75], [2.62, 5.6], [3.15, 6.6], [5.0, 6.6], [5.55, 5.95], [5.42, 5.2], [5.27, 4.5], [4.3, 4.1], [3.45, 4.2]].reverse(); // (clockwise, like the fingers, so they join up)
  const HOME = [[2.25, 2.55], [3.25, 2.45], [4.25, 2.42], [5.25, 2.55], [6.2, 4.5]];

  // the outline of two circles joined by their outer tangents (a tapering finger bone)
  function bone(a, ra, b, rb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, t = Math.atan2(dy, dx), k = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / d)));
    const p = (c, r, an) => `${f2(c[0] + r * Math.cos(an))} ${f2(c[1] + r * Math.sin(an))}`;
    return `M${p(a, ra, t + k)}A${ra} ${ra} 0 1 1 ${p(a, ra, t - k)}L${p(b, rb, t - k)}A${rb} ${rb} 0 0 1 ${p(b, rb, t + k)}Z`;
  }
  // a smooth closed curve through points
  function blob(P) {
    const n = P.length, q = i => P[(i + n) % n]; let d = `M${f2(P[0][0])} ${f2(P[0][1])}`;
    for (let i = 0; i < n; i++) {
      const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
      d += `C${f2(b[0] + (c[0] - a[0]) / 6)} ${f2(b[1] + (c[1] - a[1]) / 6)} ${f2(c[0] - (e[0] - b[0]) / 6)} ${f2(c[1] - (e[1] - b[1]) / 6)} ${f2(c[0])} ${f2(c[1])}`;
    }
    return d + 'Z';
  }

  ST.Hands = svg => {
    svg.setAttribute('viewBox', `-0.1 -0.1 ${W + 0.2} 7.1`);
    const gKeys = el('g', {}, svg), gHands = el('g', { class: 'hands' }, svg), gReach = el('g', { class: 'reach' }, svg), gText = el('g', { class: 'letters' }, svg);

    // ---- keys ----
    const caps = {};
    for (const k of ST.KEYS) {
      const g = el('g', { class: 'key' }, gKeys), t = el('g', { class: 'legend' }, gText);
      el('rect', { x: k.x + 0.04, y: k.y + 0.07, width: k.w - 0.08, height: 0.92, rx: 0.14, class: 'side' }, g);
      const top = el('rect', { x: k.x + 0.04, y: k.y + 0.04, width: k.w - 0.08, height: 0.86, rx: 0.14, class: 'top' }, g);
      g.style.setProperty('--f', ST.FINGERS[k.finger].col);
      if (k.code === 'KeyF' || k.code === 'KeyJ') el('rect', { x: k.cx - 0.17, y: k.y + 0.77, width: 0.34, height: 0.055, rx: 0.03, class: 'bump' }, t);
      const say = (s, x, y, cls) => { const e = el('text', { x, y, class: cls }, t); e.textContent = s; return e; };
      let main = null;
      if (k.label) say(k.label, k.cx, k.y + 0.57, 'small');
      else if (/^Key/.test(k.code)) main = say(k.hi, k.cx, k.y + 0.64, 'big');
      else { say(k.hi, k.cx, k.y + 0.4, 'hi'); say(k.lo, k.cx, k.y + 0.8, 'lo'); }
      caps[k.code] = { k, g, t, top, main };
    }

    // ---- gloves ----
    const sides = [0, 1].map(right => {
      const flip = right ? { transform: `translate(${MID} 0) scale(-1 1)` } : {};
      const g = el('g', { class: 'glove', ...flip }, gHands), edge = el('path', { class: 'edge' }, g), skin = el('path', { class: 'skin' }, g), cuff = el('path', { class: 'cuff' }, g), trim = el('path', { class: 'trim' }, g);
      const tips = [0, 1, 2, 3, 4].map(i => el('circle', { r: THICK[i][1] * 0.72, class: 'tip', style: `--f:${ST.FINGERS[i].col}` }, g));
      const creases = [0, 1, 2, 3].map(() => el('path', { class: 'crease' }, g));
      const r = el('g', flip, gReach), lit = [0, 1, 2, 3, 4].map(i => { const q = el('g', { class: 'lit', style: `--f:${ST.FINGERS[i].col}` }, r); return { q, a: el('path', { class: 'rim' }, q), b: el('path', { class: 'fill' }, q) }; });
      return { right, edge, skin, cuff, trim, tips, creases, lit, off: [0, 0], tip: HOME.map(p => p.slice()), press: [0, 0, 0, 0, 0] };
    });
    const ring = el('circle', { class: 'ring', r: 0.3 }, gReach);

    let want = null, idle = 0, t = 0, resting = false; // want: { finger: [x, y] } spots to reach, across both hands
    const local = (s, p) => s.right ? [MID - p[0], p[1]] : p;
    const spot = (k, f) => k.code === 'Space' ? [f === 5 ? 7.3 : 6.2, 4.45] : k.code === 'ShiftLeft' ? [1.45, k.cy] : k.code === 'ShiftRight' ? [12.8, k.cy] : k.code === 'Enter' ? [13.3, k.cy] : [k.cx, k.cy];
    let on = [];
    const light = codes => { on.forEach(c => { caps[c].g.classList.remove('on'); caps[c].t.classList.remove('on'); }); on = codes; on.forEach(c => { caps[c].g.classList.add('on'); caps[c].t.classList.add('on'); }); };

    const H = {
      // show the reach for a character (null: rest at home)
      aim(ch) {
        const how = ch == null ? null : ST.howTo(ch); idle = 0; resting = false; want = {};
        if (!how) { light([]); ring.style.display = 'none'; want = null; return; }
        want[how.finger] = spot(how.key, how.finger);
        if (how.shift) want[how.shift.finger] = spot(how.shift, how.shift.finger);
        light([how.key.code, ...(how.shift ? [how.shift.code] : [])]);
        ring.style.display = ''; ring.style.setProperty('--f', ST.FINGERS[how.finger].col);
        const p = want[how.finger]; ring.setAttribute('cx', p[0]); ring.setAttribute('cy', p[1]);
      },
      ready() { H.aim(null); resting = true; want = { 3: spot(ST.byCode.KeyF, 3), 6: spot(ST.byCode.KeyJ, 6) }; light(['KeyF', 'KeyJ']); },
      // which keys the lessons have reached: the rest stay dim, so a beginner sees only a few
      reach(chars) { for (const c in caps) { const k = caps[c].k, open = !chars || chars.has(k.lo) || chars.has(k.hi) || (k.label === 'shift' && [...chars].some(x => ST.byChar[x] && ST.byChar[x].shift)); for (const e of [caps[c].g, caps[c].t]) e.classList.toggle('dim', !open); } },
      tap(code) {
        const c = caps[code]; if (!c) return;
        const s = sides[c.k.finger < 5 ? 0 : 1], i = c.k.finger < 5 ? c.k.finger : 9 - c.k.finger; s.press[i] = 1;
        c.g.classList.remove('miss'); c.g.classList.add('down'); clearTimeout(c.h); c.h = setTimeout(() => c.g.classList.remove('down'), 130);
      },
      miss(code) { const c = caps[code]; if (!c) return; c.g.classList.add('miss'); clearTimeout(c.m); c.m = setTimeout(() => c.g.classList.remove('miss'), 380); idle = 3; },
      letters(lower) { for (const c in caps) if (caps[c].main) caps[c].main.textContent = lower ? caps[c].k.lo : caps[c].k.hi; },
      strength(v) { svg.dataset.hands = v; },
      small: true,
      frame(dt) {
        t += dt; idle += dt;
        // after a pause, the finger shows the trip again: back home, then out to the key
        const demo = want && !resting && idle > 2.6 && (idle - 2.6) % 2.2 < 0.7, k = 1 - Math.exp(-(demo ? 9 : 17) * dt);
        for (const s of sides) {
          const goals = [null, null, null, null, null];
          if (want && !demo) for (const f in want) if ((f >= 5) === !!s.right) goals[s.right ? 9 - f : +f] = local(s, want[f]);
          // the whole hand travels toward the key: more for a small hand, which can't stretch as far
          let ox = 0, oy = 0;
          goals.forEach((p, i) => { if (p) { const dx = p[0] - HOME[i][0], dy = p[1] - HOME[i][1], far = Math.hypot(dx, dy), m = far < 0.3 ? 0 : i === 4 ? 0.2 : H.small ? 0.55 : 0.22; ox += dx * m; oy += dy * m; } });
          s.off[0] += (ox - s.off[0]) * k; s.off[1] += (oy - s.off[1]) * k;
          let edge = '', skin = '';
          const [X, Y] = s.off, palm = blob(PALM.map(([x, y], i) => { const m = i >= 2 && i <= 3 ? 0.75 : 1; return [x + X * m, y + Y * m]; }));
          for (let i = 0; i < 5; i++) {
            const p = goals[i] || [HOME[i][0] + X, HOME[i][1] + Y], T = s.tip[i];
            T[0] += (p[0] - T[0]) * k; T[1] += (p[1] - T[1]) * k; s.press[i] = Math.max(0, s.press[i] - dt * 7);
            const a = [KNUCKLE[i][0] + X, KNUCKLE[i][1] + Y], dx = T[0] - a[0], dy = T[1] - a[1], l = Math.hypot(dx, dy) || 1;
            const bend = i === 4 ? 0.14 : (i - 1.6) * 0.055, m = [a[0] + dx * 0.52 - dy / l * -bend, a[1] + dy * 0.52 + dx / l * -bend];
            const [r0, r2] = THICK[i], r1 = (r0 + r2) / 2 + 0.01, tr = r2 * (1 - 0.14 * s.press[i]), d = bone(a, r0, m, r1) + bone(m, r1, T, tr);
            skin += d;
            s.tips[i].setAttribute('cx', f2(T[0])); s.tips[i].setAttribute('cy', f2(T[1]));
            if (i < 4) { const nx = -dy / l, ny = dx / l, w = r1 * 0.55; s.creases[i].setAttribute('d', `M${f2(m[0] + nx * w)} ${f2(m[1] + ny * w)}Q${f2(m[0] + dx / l * 0.09)} ${f2(m[1] + dy / l * 0.09)} ${f2(m[0] - nx * w)} ${f2(m[1] - ny * w)}`); }
            const active = want && Object.keys(want).some(f => (f >= 5) === !!s.right && (s.right ? 9 - f : +f) === i);
            const lit = s.lit[i]; lit.q.style.display = active ? '' : 'none'; if (active) { lit.a.setAttribute('d', d); lit.b.setAttribute('d', d); }
          }
          edge = skin + palm; s.edge.setAttribute('d', edge); s.skin.setAttribute('d', edge);
          const cx = X * 0.75, cy = Y * 0.75;
          s.cuff.setAttribute('d', `M${f2(2.95 + cx)} ${f2(6.35 + cy)}Q${f2(4.1 + cx)} ${f2(6.55 + cy)} ${f2(5.2 + cx)} ${f2(6.35 + cy)}L${f2(5.7 + cx * 0.6)} 9L${f2(2.4 + cx * 0.6)} 9Z`);
          s.trim.setAttribute('d', `M${f2(2.95 + cx)} ${f2(6.38 + cy)}Q${f2(4.1 + cx)} ${f2(6.58 + cy)} ${f2(5.2 + cx)} ${f2(6.38 + cy)}`);
        }
        ring.setAttribute('r', f2(0.3 + 0.09 * (0.5 + 0.5 * Math.sin(t * 5))));
      },
    };
    H.aim(null);
    return H;
  };
})(globalThis.ST);
