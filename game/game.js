// Spidertype · game: the screens and the typing. One keydown handler feeds whichever screen is open.
(function (ST) {
  const $ = id => document.getElementById(id), app = $('app'), P = ST.progress, O = P.opts;
  const stage = ST.Stage($('c'), $('tags')), hands = ST.Hands($('kb'));
  const h = (tag, at = {}, ...kids) => { const e = document.createElement(tag); for (const k in at) k.startsWith('on') ? e[k] = at[k] : k === 'text' ? e.textContent = at[k] : at[k] != null && at[k] !== false && e.setAttribute(k, at[k] === true ? '' : at[k]); e.append(...kids.filter(k => k != null)); return e; };
  const put = (id, ...kids) => $(id).replaceChildren(...kids.filter(k => k != null));
  let screen = null; // { key(ch, e), frame(dt), leave() }: whatever is open now
  let chapter = 0, sinceBreak = 0;

  function open(name, view, s = {}) {
    if (screen && screen.leave) screen.leave();
    screen = s; app.dataset.view = view; app.dataset.mode = name;
    document.querySelectorAll('nav [data-go]').forEach(b => b.dataset.go === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    if (document.activeElement) document.activeElement.blur(); // so the space bar types, instead of pressing a button
    put('hud'); hands.aim(null); hands.reach(null);
    showRank();
    document.querySelector('[data-go=fly]').disabled = !O.all && P.reached() < 2;
    document.querySelector('[data-go=spells]').disabled = !magicWords().length;
  }
  const showRank = () => { $('rank').textContent = `${P.rank().name} · ${P.total()} ★`; };
  const upTo = () => ST.known(O.all ? ST.LESSONS.length - 1 : Math.max(P.reached(), 0));
  const magicWords = () => { const k = upTo(); return ST.MAGIC.filter(w => [...w].every(c => k.has(c))); };
  const starRow = n => [h('span', {}, '★'.repeat(n), h('i', { text: '★'.repeat(3 - n) }))];

  // ---- the lesson map ----
  function map() {
    const next = P.next(); chapter = Math.min(chapter, ST.CHAPTERS.length - 1);
    open('map', 'panel'); stage.web(0); stage.calm();
    const draw = () => {
      const C = ST.CHAPTERS[chapter], N = ST.LESSONS[next], tricky = P.tricky();
      put('panel', h('div', { class: 'wrap' },
        h('div', { class: 'chaps' }, ...ST.CHAPTERS.map((c, i) => h('button', { 'aria-pressed': String(i === chapter), onclick: () => { chapter = i; draw(); } }, c.name, h('small', { text: `${c.lessons.reduce((a, L) => a + (P.data.stars[L.id] || 0), 0)} / ${c.lessons.length * 3} ★` })))),
        h('div', { class: 'sub' }, h('div', {}, h('h2', { text: C.name }), h('p', { text: C.sub })),
          h('div', { class: 'opts' }, tricky.length >= 2 ? h('button', { onclick: () => practice(tricky) }, 'My tricky keys') : null, h('button', { class: 'go', onclick: () => lesson(N) }, `Play: ${N.title}`))),
        h('div', { class: 'tiles' }, ...C.lessons.map(L => h('button', { class: L.i === next ? 'next' : null, disabled: !P.open(L.i), onclick: () => lesson(L) }, L.title, ...starRow(P.data.stars[L.id] || 0)))),
      ));
    };
    draw();
    screen.key = (ch, e) => { if (ch === '\n' && document.activeElement === document.body) lesson(ST.LESSONS[next]); };
  }

  // ---- drawing the line to type ----
  function drawLine(text, pos, slips, col) {
    const kids = []; let w = null;
    [...text].forEach((ch, i) => {
      const c = h('span', { class: `c${i < pos ? (slips.has(i) ? ' done slip' : ' done') : i === pos ? ' now' : ''}${ch === ' ' ? ' sp' : ''}`, style: i === pos ? `--f:${col}` : null }, ch === ' ' ? '' : ch === '\n' ? '⏎' : ch);
      if (ch === ' ') { w = null; kids.push(c, document.createElement('wbr')); } else { if (!w) kids.push(w = h('span', { class: 'w' })); w.append(c); }
    });
    put('line', ...kids);
  }
  // "f: left pointer", with the finger's colour
  function fingerTip(ch) {
    const how = ST.howTo(ch); if (!how) return h('span');
    const F = ST.FINGERS[how.finger], dot = f => h('i', { style: `--f:${f.col}` });
    const thing = /[a-z]/i.test(ch) ? ch : ST.nameOf(ch);
    if (how.shift) { const S = ST.FINGERS[how.shift.finger]; return h('span', { class: 'finger' }, dot(S), `Hold Shift with your ${S.name},`, dot(F), `then ${F.name}`); }
    return h('span', { class: 'finger' }, dot(F), how.finger === 5 ? 'Either thumb: space bar' : `${F.name[0].toUpperCase()}${F.name.slice(1)}: ${thing}`);
  }
  const shake = () => { const l = $('line'); l.classList.remove('shake'); void l.offsetWidth; l.classList.add('shake'); };
  // why a wrong key might be wrong, when it's easy to say
  function why(want, ch, e) {
    if (e.getModifierState && e.getModifierState('CapsLock') && /[a-z]/i.test(want) && ch.toLowerCase() === want.toLowerCase()) return 'Caps Lock is on. Tap the caps key once to turn it off.';
    const a = ST.howTo(want), b = ST.howTo(ch);
    if (a && b && a.key === b.key) return a.shift ? 'Right key! It needs Shift as well.' : 'Right key, but let go of Shift.';
    return null;
  }

  // ---- a lesson ----
  function practice(keys) { lesson({ id: 'practice', kind: 'practice', keys: keys.join(''), rest: ['f', 'j', 'd', 'k'].filter(k => !keys.includes(k)), i: Math.max(P.reached(), 0), title: 'My tricky keys', tip: 'These keys need a little extra love. Go slowly.', chapter }); }
  function lesson(L) {
    chapter = L.chapter;
    const code = L.kind === 'code' ? ST.Code() : null, lines = ST.deal(L).map(s => code ? s + '\n' : s), total = lines.reduce((a, s) => a + s.length, 0);
    let row = 0, pos = 0, slips = new Set(), missed = false, done = 0, misses = 0, ms = 0, timed = 0, last = 0, streak = 0, waiting = 0, busy = false;
    open('map', 'type'); stage.calm(); stage.web(0);
    hands.reach(ST.known(L.i));
    const held = new Set();
    const hud = () => put('hud', h('span', { text: `Line ${Math.min(row + 1, lines.length)} of ${lines.length}` }));
    const tip = () => put('tip', L.tip, 'speechSynthesis' in window ? h('button', { onclick: e => { e.currentTarget.blur(); ST.speak(L.tip); } }, 'Read to me') : null);
    function show(note) {
      const ch = lines[row][pos]; if (ch === undefined) return;
      drawLine(lines[row], pos, slips, ST.FINGERS[ST.howTo(ch).finger].col); hands.aim(ch);
      put('foot', note ? h('span', { class: 'warn', text: note }) : fingerTip(ch)); hud();
    }
    // first, find home: both pointers down on the bumps
    function ready() {
      tip(); hands.ready();
      put('line', h('h2', { text: L.title }));
      put('foot', h('span', { text: 'Feel for the bumps. Press F and J together to start!' }), h('button', { onclick: begin }, 'Start'));
    }
    let going = false;
    const begin = () => { if (going) return; going = true; if (document.activeElement) document.activeElement.blur(); setTimeout(show, 250); };
    const blur = () => held.clear(); addEventListener('blur', blur);
    screen.leave = () => { removeEventListener('blur', blur); clearTimeout(waiting); try { speechSynthesis.cancel(); } catch (e) { /* no voices */ } };
    screen.up = e => held.delete(e.code);
    screen.key = (ch, e) => {
      if (!going) { held.add(e.code); hands.tap(e.code); if (held.has('KeyF') && held.has('KeyJ')) { ST.sound.word(); begin(); } return; }
      if (busy || !ch) return;
      const want = lines[row][pos], t = performance.now();
      if (want === undefined) return;
      const took = last ? Math.min(t - last, 4000) : 0;
      if (ch !== want) {
        hands.miss(e.code); ST.sound.miss(); stage.miss(); streak = 0;
        if (!missed) { missed = true; misses++; slips.add(pos); }
        shake(); show(why(want, ch, e)); return;
      }
      if (took) { ms += took; timed++; P.time(took); sinceBreak += took; }
      P.key(ch, missed, took || 800);
      last = t; missed = false; pos++; done++; hands.tap(e.code); stage.letter(done / total); ST.sound.key(streak++);
      if (pos === lines[row].length || lines[row][pos] === ' ') { // a word is finished: maybe a magic one
        const w = lines[row].slice(0, pos).split(' ').pop();
        if (L.kind !== 'code' && L.kind !== 'symbols' && ST.MAGIC.includes(w)) stage.cast(w); else if (w.length > 1) ST.sound.word();
      }
      if (pos < lines[row].length) return show();
      // the line is finished
      if (code) try { code.run(lines[row]).forEach(a => stage.cast(a.name, a.args)); } catch (err) { stage.cast('say', [err.message]); }
      drawLine(lines[row], pos, slips, ''); hands.aim(null); busy = true; last = 0;
      waiting = setTimeout(() => { busy = false; row++; pos = 0; slips = new Set(); if (row < lines.length) show(); else finish(); }, code ? 900 : 550);
    };
    function finish() {
      const acc = 1 - misses / total, wpm = timed ? timed / 5 / (ms / 60000) : 0, stars = acc >= 0.95 ? 3 : acc >= 0.85 ? 2 : 1;
      const real = L.id !== 'practice', was = P.rank().name, old = real ? P.finish(L, stars, Math.round(wpm * 10) / 10) : 0, now = P.rank().name;
      stage.web(1, 3); stage.cheer(stars); for (let i = 0; i < stars; i++) setTimeout(() => ST.sound.star(i), i * 260);
      showRank();
      const next = ST.LESSONS[L.i + (real ? 1 : 0)], go = () => real && next ? lesson(next) : map();
      hands.aim(null); put('hud');
      const speed = `${Math.round(wpm)} words a minute`, tricky = P.tricky(3);
      put('tip', now !== was ? `New rank: ${now}!` : sinceBreak > 6e5 ? 'Your hands have worked hard. Shake them out like a wet spider, and have a rest!' : stars === 3 ? 'Every thread in place. What a web!' : stars === 2 ? 'Lovely weaving! Go a little slower to earn three stars.' : 'You finished it! Try again slowly: right keys first, fast later.');
      if (sinceBreak > 6e5) { sinceBreak = 0; stage.cast('nap'); }
      put('line', h('div', { class: 'stars', 'aria-label': `${stars} of 3 stars` }, ...[0, 1, 2].map(i => i < stars ? h('b', { style: `animation-delay:${i * 0.26}s`, text: '★' }) : '★')));
      put('foot', h('span', { text: `${Math.round(acc * 100)}% right keys, ${speed}${old && wpm > old + 0.5 ? '. Faster than ever!' : ''}` }), stars < 2 && tricky.length > 1 ? h('span', { text: `Tricky today: ${tricky.join(' ')}` }) : null,
        h('button', { onclick: () => lesson(L) }, 'Again'), h('button', { onclick: map }, 'All lessons'), h('button', { class: 'go', onclick: go }, real && next ? 'Next (Enter)' : 'Done (Enter)'));
      const t0 = performance.now();
      screen.key = ch => { if (ch === '\n' && performance.now() - t0 > 700) go(); };
    }
    ready();
  }

  // ---- the fly hunt: type a fly's word to catch it. Nobody loses; the flies get quicker as you do ----
  function fly() {
    const known = upTo(), letters = [...known].filter(c => /[a-z]/.test(c)), words = ST.wordsFor(known);
    const short = words.filter(w => w.length <= 5), pool = short.length >= 12 ? short : letters.flatMap(a => [a, a, ...letters.map(b => a + b)]).filter(w => !ST.rude(w));
    let left = 60, score = 0, lock = null, at = 0, spawn = 0.5, life = 13, going = false, over = false, lane = 0, t0 = 0;
    open('fly', 'type', { leave: () => stage.clearFlies() }); hands.reach(known); stage.calm(); stage.web(0); stage.web(1); hands.ready();
    put('tip', 'Type a fly\'s letters and your spider webs it. Flies that get away just fly home.');
    put('line', h('h2', { text: 'Fly hunt' }));
    const held = new Set(), begin = () => { going = true; if (document.activeElement) document.activeElement.blur(); put('tip'); aim(); };
    put('foot', h('span', { text: 'Press F and J together to start!' }), h('button', { onclick: begin }, 'Start'));
    const alive = () => stage.flies.filter(f => !f.done), soonest = a => a.sort((p, q) => p.left - q.left)[0];
    const hud = () => put('hud', h('span', { text: `${score} caught` }), h('span', { text: `${Math.ceil(left)} s` }), h('span', { text: `Best ${P.data.fly}` }));
    function aim(note) {
      const f = lock || soonest(alive()); stage.flies.forEach(x => { x.el.classList.toggle('lock', x === lock); x.el.replaceChildren(h('i', { text: x === lock ? x.word.slice(0, at) : '' }), x === lock ? x.word.slice(at) : x.word); });
      if (!f) { put('line', '…'); put('foot', h('span', { text: 'Here they come!' })); hands.aim(null); return; }
      const p = lock ? at : 0, ch = f.word[p]; drawLine(f.word, p, new Set(), ST.FINGERS[ST.howTo(ch).finger].col); hands.aim(ch); put('foot', note ? h('span', { class: 'warn', text: note }) : fingerTip(ch));
    }
    screen.up = e => held.delete(e.code);
    screen.key = (ch, e) => {
      if (over) { if (ch === '\n' && performance.now() - t0 > 900) fly(); return; }
      if (!going) { held.add(e.code); hands.tap(e.code); if (held.has('KeyF') && held.has('KeyJ')) begin(); return; }
      if (!ch || ch === ' ' || ch === '\n') return;
      if (!lock) { lock = soonest(alive().filter(f => f.word[0] === ch)) || null; at = 0; }
      if (!lock || lock.word[at] !== ch) { hands.miss(e.code); ST.sound.miss(); stage.miss(); const f = lock || soonest(alive()); if (f) aim(why(f.word[lock ? at : 0], ch, e)); return; }
      hands.tap(e.code); at++; ST.sound.key(at + 2);
      if (at === lock.word.length) { stage.zapFly(lock); lock = null; at = 0; score++; life = Math.max(4.5, life * 0.95); spawn = Math.min(spawn, 0.6); }
      hud(); aim();
    };
    screen.frame = dt => {
      if (!going || over) return;
      left -= dt; P.time(dt * 1000);
      if ((spawn -= dt) <= 0 && alive().length < (life < 8 ? 4 : 3) && left > 2) {
        const used = alive().map(f => f.word[0]), free = pool.filter(w => !used.includes(w[0])), word = ST.pick(free.length ? free : pool), dir = Math.random() < 0.5 ? 1 : -1, w = stage.wide;
        const f = stage.addFly({ word, x: -dir * (w + 0.5), y: [3.0, 3.9, 3.45][lane++ % 3], v: dir * (2 * w + 1) / life, left: life }); f.el.textContent = word; spawn = life / 4.5; if (!lock) aim(); // aim follows the fly nearest to leaving
      }
      for (const f of alive()) { f.x += f.v * dt; f.left -= dt; if (f.left <= 0) { f.el.remove(); stage.flies.splice(stage.flies.indexOf(f), 1); if (lock === f) { lock = null; at = 0; } life = Math.min(18, life * 1.12); aim(); } }
      hud();
      if (left <= 0) {
        over = true; t0 = performance.now(); stage.clearFlies(); hands.aim(null); const best = score > P.data.fly; if (best) { P.data.fly = score; P.save(); }
        hud(); stage.cheer(best ? 3 : 1); ST.sound.star(best ? 2 : 0);
        put('tip', best ? 'A new best!' : `Your best is ${P.data.fly}.`); put('line', h('h2', { text: `${score} ${score === 1 ? 'fly' : 'flies'} in the web` }));
        put('foot', h('button', { onclick: map }, 'All lessons'), h('button', { class: 'go', onclick: fly }, 'Again (Enter)'));
      }
    };
    hud();
  }

  // ---- the spell room: type any spell, or a line of code, and the spider does it ----
  const code = ST.Code(), past = [];
  function spells() {
    open('spells', 'type'); stage.calm(); stage.web(1);
    let buf = '', ghost = '', back = past.length, note = '';
    const known = upTo(), wizard = O.all || P.reached() >= ST.LESSONS.findIndex(L => L.id === 'c1');
    const lines = wizard ? ['say("hi")', 'hat = "crown"', 'color = "pink"', 'for i in range(3): hop()', 'def party(): glow(); dance()'] : [];
    const draw = () => {
      const on = ghost.startsWith(buf) ? ghost.slice(buf.length) : '', want = ghost && ghost.startsWith(buf) ? (on ? on[0] : '\n') : null;
      put('tip', note || (wizard ? 'Type a spell or a line of Python, then Enter.' : 'Type a magic word, then press Enter with your right pinky.'));
      put('line', h('span', { class: 'prompt', text: '> ' }), h('span', { style: 'white-space:pre-wrap', text: buf }), h('span', { class: 'caret' }), h('span', { class: 'ghost', text: on }));
      if (want) hands.aim(want); else hands.aim(null);
    };
    put('foot', ...[...magicWords(), ...lines].map(w => h('button', { class: 'chip', onclick: e => { e.currentTarget.blur(); ghost = w; buf = ''; note = ''; draw(); } }, w)));
    screen.key = (ch, e) => {
      if (e.code === 'Backspace') { hands.tap(e.code); buf = buf.slice(0, -1); return draw(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { back = Math.max(0, Math.min(past.length, back + (e.key === 'ArrowUp' ? -1 : 1))); buf = past[back] || ''; ghost = ''; return draw(); }
      if (!ch) return;
      hands.tap(e.code); note = '';
      if (ch !== '\n') { if (buf.length < 90) buf += ch; ST.sound.key(buf.length); stage.letter(1); return draw(); }
      if (!buf.trim()) return;
      try { const acts = code.run(buf.trim()); acts.forEach(a => stage.cast(a.name, a.args)); if (!acts.length) note = 'The spider will remember that.'; past.push(buf); if (past.length > 50) past.shift(); buf = ''; ghost = ''; }
      catch (err) { if (!err.kid) console.error(err); note = err.kid ? err.message : 'That spell fizzled. Check it and try again.'; ST.sound.miss(); stage.miss(); }
      back = past.length; draw();
    };
    hands.reach(wizard ? null : known); draw();
  }

  // ---- dress up ----
  const HAT_AT = { wizard: 0, party: 0, beanie: 6, bow: 12, top: 21, cowboy: 33, propeller: 48, crown: 75 };
  function dress() {
    open('dress', 'panel'); stage.calm(); stage.web(0.6); const L = YS.look, n = P.total();
    const set = fn => { const o = structuredClone(L.current); fn(o); L.set(o); draw(); };
    const sw = (get, put2) => h('div', { class: 'opts' }, ...L.SWATCHES.map(c => h('button', { class: 'sw', style: `--s:${c === 'rainbow' ? 'linear-gradient(90deg,#ff4f4f,#ffd23f,#5ee36a,#4aa8ff,#7b5cff)' : c === 'candy' ? 'linear-gradient(90deg,#ff9edb,#ccadff,#99d1ff)' : c}`, 'aria-label': L.NAMES[c] || c, 'aria-pressed': String(get(L.current) === c), onclick: () => set(o => put2(o, c)) })));
    function draw() {
      const name = h('input', { type: 'text', maxlength: 14, 'aria-label': 'Your spider\'s name', value: L.current.name || '' });
      name.onchange = () => { const o = structuredClone(L.current); o.name = name.value.trim(); L.set(o); stage.cast('say', [`I am ${o.name || 'a spider'}!`]); };
      put('panel', h('div', { class: 'wrap set' }, h('b', { text: 'Name' }), h('div', {}, name),
        h('b', { text: 'Hat' }), h('div', { class: 'opts' }, ...Object.entries(HAT_AT).map(([k, at]) => h('button', { disabled: !O.all && n < at, 'aria-pressed': String(L.current.hat.style === k), onclick: () => set(o => { o.hat.style = k; }) }, k[0].toUpperCase() + k.slice(1) + (!O.all && n < at ? ` (${at} ★)` : '')))),
        h('b', { text: 'Hat colour' }), sw(o => o.hat.col, (o, c) => { o.hat.col = c; }),
        h('b', { text: 'Body' }), sw(o => o.body, (o, c) => { o.body = c; }),
        h('b', { text: 'Stripes' }), sw(o => o.plate, (o, c) => { o.plate = c; }),
        h('b', { text: 'Web' }), sw(o => o.web, (o, c) => { o.web = c; })));
    }
    draw();
  }

  // ---- grown-ups: settings, and how it's going ----
  function grown() {
    open('grown', 'panel'); let sure = false;
    const pick = (label, k, list) => [h('b', { text: label }), h('div', { class: 'opts' }, ...list.map(([v, t]) => h('button', { 'aria-pressed': String(O[k] === v), onclick: () => { O[k] = v; P.save(); apply(); draw(); } }, t)))];
    const draw = () => {
      const D = P.data, mins = Math.round((D.days[P.today()] || 0) / 60), days = Object.keys(D.days).length, tricky = P.tricky(6), speeds = ST.LESSONS.filter(L => D.wpm[L.id]).slice(-5).map(L => `${L.title} ${Math.round(D.wpm[L.id])}`);
      put('panel', h('div', { class: 'wrap' },
        h('p', { class: 'note', text: `${mins} minute${mins === 1 ? '' : 's'} of typing today, ${days} day${days === 1 ? '' : 's'} so far. ${speeds.length ? `Best speeds lately (words a minute): ${speeds.join(', ')}. ` : ''}${tricky.length ? `Tricky keys: ${tricky.join(' ')}.` : ''}` }),
        h('p', { class: 'note', text: 'Ten minutes a day beats an hour on Sunday. Right keys matter more than speed at first. The game can\'t see which finger was used, so an occasional glance at the real hands helps.' }),
        h('div', { class: 'set' },
          ...pick('Hand size', 'size', [['small', 'Small: hand glides to far keys'], ['big', 'Big: fingers stretch']]),
          ...pick('Guide hands', 'hands', [['clear', 'Clear'], ['light', 'Faint'], ['off', 'Off']]),
          ...pick('Letters on the keys', 'caps', [['upper', 'ABC'], ['lower', 'abc']]),
          ...pick('Sound', 'sound', [[true, 'On'], [false, 'Off']]),
          ...pick('Lessons', 'all', [[false, 'Open one by one'], [true, 'All open']]),
          h('b', { text: 'Picture' }), h('div', { class: 'opts' }, ...[['best', 1, 'Best'], ['soft', 0.75, 'Faster'], ['simple', 0.5, 'Fastest']].map(([s, r, t]) => h('button', { 'aria-pressed': String(YS.picture.shadows === s), onclick: () => { YS.picture.set({ shadows: s, res: r }); draw(); } }, t))),
          h('b', { text: 'Start over' }), h('div', { class: 'opts' }, h('button', { onclick: () => { if (!sure) { sure = true; return draw(); } P.wipe(); chapter = 0; map(); } }, sure ? 'Yes, erase every star' : 'Erase progress'), sure ? h('button', { onclick: () => { sure = false; draw(); } }, 'Keep it') : null))));
    };
    draw();
  }
  function apply() { hands.small = O.size === 'small'; hands.strength(O.hands); hands.letters(O.caps === 'lower'); }

  // ---- keys and the clock ----
  const GO = { map, fly, spells, dress, grown };
  document.querySelectorAll('nav [data-go]').forEach(b => { b.onclick = () => GO[b.dataset.go](); });
  addEventListener('keydown', e => {
    if (e.ctrlKey && !e.altKey || e.metaKey || e.target.matches && e.target.matches('input')) return;
    if (e.key === 'Escape') { e.preventDefault(); return map(); }
    const typing = app.dataset.view === 'type', ch = e.key === 'Enter' ? '\n' : e.key.length === 1 ? e.key : null;
    // a button chosen with Tab still works with Enter and space
    if (e.target.matches && e.target.matches('button') && (ch === '\n' || ch === ' ')) return;
    if (typing && (ch || e.code === 'Backspace' || /^Arrow/.test(e.key))) e.preventDefault(); // or ' and / open Firefox's find bar, and space scrolls
    if (e.repeat && e.code !== 'Backspace') return;
    if (typing && /^Shift/.test(e.code)) hands.tap(e.code);
    if (screen && screen.key && (ch || typing)) screen.key(ch, e);
  });
  addEventListener('keyup', e => { if (screen && screen.up) screen.up(e); });
  apply();
  chapter = ST.LESSONS[P.next()].chapter;
  map();
  const step = dt => { dt = Math.max(0, dt); /* (the first frame's can be a hair under 0) */ if (screen.frame) screen.frame(dt); stage.frame(dt); if (app.dataset.view === 'type') hands.frame(dt); };
  YS.loop(step);
  Object.assign(ST, { stage, hands, step, go: { ...GO, lesson } }); // for trying things from the console
})(globalThis.ST);
