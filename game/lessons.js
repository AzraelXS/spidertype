// Spidertype · lessons: the road from F and J to real code, and the lines each exercise deals out.
// A lesson: { id, title, tip, keys (new ones), kind }. Every lesson is three or four short lines, 1 to 3 minutes.
(function (ST) {
  const C = (name, sub, lessons) => ({ name, sub, lessons });
  const k = (id, keys, title, tip) => ({ id, kind: 'keys', keys, title, tip });
  const w = (id, title, tip, o = {}) => ({ id, kind: 'words', keys: '', title, tip, ...o });
  const l = (id, bank, title, tip, keys = '') => ({ id, kind: 'lines', keys, bank, title, tip });
  const s = (id, keys, title, tip, lines) => ({ id, kind: 'symbols', keys, title, tip, lines });
  const c = (id, title, tip, lines) => ({ id, kind: 'code', keys: '', title, tip, lines });

  ST.CHAPTERS = [
    C('Home row', 'Where your fingers live', [
      k('h1', 'fj', 'F and J', 'Feel the little bumps on F and J? Your two pointer fingers live there.'),
      k('h2', ' ', 'Space bar', 'Your thumbs float over the long bar at the bottom. Tap it with a thumb.'),
      k('h3', 'dk', 'D and K', 'Tall fingers next! Keep your pointers resting on the bumps.'),
      k('h4', 'sl', 'S and L', 'Ring fingers are a bit sleepy. Go slowly and they wake up.'),
      k('h5', 'a;', 'A and ;', 'Now the pinkies. Little fingers, little taps.'),
      w('h6', 'First words', 'Real words! Look at the screen, not at your fingers.'),
      k('h7', 'gh', 'G and H', 'Pointers hop sideways to G and H, then hop back to their bumps.'),
      w('h8', 'Home row magic', 'One of these is a magic word. Watch your spider when you type flash!', { must: ['flash'] }),
    ]),
    C('Top row', 'Fingers climb up', [
      k('t1', 'ei', 'E and I', 'Tall fingers climb up one step, then slide back home.'),
      k('t2', 'ru', 'R and U', 'Pointers climb up. Let your whole hand glide if it is a long way.'),
      k('t3', 'ty', 'T and Y', 'A pointer stretch, up and in. Move your hand a little; that is fine!'),
      k('t4', 'wo', 'W and O', 'Ring fingers climb up now.'),
      k('t5', 'qp', 'Q and P', 'Pinkies up! Let your hand travel with them, then come home.'),
      w('t6', 'Top row magic', 'New magic words: hop and grow. Type them and see!', { must: ['hop', 'grow'] }),
    ]),
    C('Bottom row', 'Fingers tuck down', [
      k('b1', 'vm', 'V and M', 'Pointers curl down, then back to their bumps.'),
      k('b2', 'bn', 'B and N', 'Curl down and in. B is for the left pointer, N for the right.'),
      k('b3', 'cx', 'C and X', 'Both on the left hand: tall finger for C, ring finger for X.'),
      k('b4', 'z', 'Z', 'Left pinky tucks underneath. That is the whole alphabet!'),
      w('b5', 'Bottom row magic', 'More magic words: spin, dance and moon.', { must: ['spin', 'dance', 'moon'] }),
    ]),
    C('Words', 'Fast little spells', [
      w('w1', 'Quick words', 'Short words you will use every day. Smooth beats fast.', { max: 4 }),
      w('w2', 'Magic words', 'Every word here does something. Cast them all!', { magic: true }),
      w('w3', 'Longer words', 'Break long words into chunks: but-ter-fly.', { min: 6, n: 3 }),
      l('w4', 'silly', 'Silly spells', 'Whole lines now. Tap space with a thumb and keep your rhythm.'),
      l('w5', 'silly', 'Sillier spells', 'Try not to peek at your fingers. The hands on the screen will help.'),
    ]),
    C('Shift and dots', 'Big letters and sentences', [
      { id: 'p1', kind: 'caps', keys: 'JKLHUIOPNMY', title: 'Big letters, right hand', tip: 'Left pinky holds Shift while your right hand taps the letter.' },
      { id: 'p2', kind: 'caps', keys: 'FDSAGRTEWVCB', title: 'Big letters, left hand', tip: 'Now swap: right pinky holds Shift, left hand taps.' },
      l('p3', 'dots', 'Dots and commas', 'Comma is a tall finger, dot is a ring finger, both tucked down.', '.,'),
      l('p4', 'ask', 'Ask and shout', '? is Shift and the slash key. ! is Shift and 1, a big stretch for a pinky.', '?!'),
      l('p5', 'quote', 'Quotes', 'The quote key is right beside your right pinky. Add Shift for a double one.', '\'"'),
      l('p6', 'story', 'A little story', 'Type a story, one line at a time.'),
    ]),
    C('Numbers', 'The very top row', [
      k('n1', '47', '4 and 7', 'A long way up! Lift your whole hand, tap, and find your bumps again.'),
      k('n2', '56', '5 and 6', 'Pointers again, reaching in toward the middle.'),
      k('n3', '38', '3 and 8', 'Tall fingers go right to the top.'),
      k('n4', '29', '2 and 9', 'Ring fingers go up.'),
      k('n5', '10', '1 and 0', 'Pinkies! Let your hand travel up with them.'),
      l('n6', 'count', 'Counting', 'Numbers and words together.'),
    ]),
    C('Symbols', 'Secret wizard marks', [
      s('s1', '()', 'Round brackets', 'Shift and 9, Shift and 0. These wake up a spell in code.', ['() () ()', 'hop() spin()', '(8) (legs) (a)', 'wave() (hi) nap()']),
      s('s2', '-=', 'Minus and equals', 'Right pinky goes up. In code, = puts a thing in a box.', ['- = - = -', 'a = 1 b = 2', '9 - 4 = 5', 'size = 3 - 1']),
      s('s3', '_+', 'Underscore and plus', 'The same two keys, with Shift.', ['_ + _ + _', '1 + 2 = 3', 'my_hat = 1', 'big_web = 4 + 4']),
      s('s4', ':;', 'Colon', 'Shift and the semicolon under your right pinky. It means: here it comes!', [': ; : ; :', 'if big: hop', 'hop; spin; hop', 'time: 7:30']),
      s('s5', '[]', 'Square brackets', 'Right pinky, up and across. They hold a list.', ['[] [] []', '[1, 2, 3]', '[red, blue]', 'bugs = [4, 5]']),
      s('s6', '{}', 'Curly brackets', 'Square brackets, with Shift.', ['{} {} {}', '{a: 1, b: 2}', '{legs: 8}', '{hat: "top"}']),
      s('s7', '<>', 'Less and greater', 'Shift with comma and dot. The hungry mouth eats the bigger number.', ['< > < > <', '3 < 7 8 > 2', '1 < 2 < 3', 'if size > 2:']),
      s('s8', '/\\*', 'Slashes and star', '/ is down by the right pinky, \\ is up high. * is Shift and 8.', ['/ \\ / \\ *', '2 * 3 = 6', '8 / 2 = 4', '* / * \\ *']),
      s('s9', '#@%&$', 'Shouty number keys', 'All Shift and a number. You nearly know them all!', ['# @ % & $', '# a note', 'me@web', '50% & $3']),
    ]),
    C('Code wizard', 'Your spider obeys', [
      c('c1', 'Wake a spell', 'This is real code, called Python. Finish each line with Enter to cast it!', ['hop()', 'wave()', 'spin()', 'dance()']),
      c('c2', 'How many?', 'A number in the brackets tells the spell how much.', ['hop(2)', 'grow(2)', 'spin(3)', 'shrink(2)']),
      c('c3', 'Make it talk', 'Words for people go inside quotes.', ['say("hi")', 'say("I am a wizard")', 'say(4 + 4)', 'say("boo!")']),
      c('c4', 'Put it in a box', 'The equals sign puts a thing in a box with a name.', ['hat = "crown"', 'color = "pink"', 'name = "Pip"', 'say("I am " + name)']),
      c('c5', 'Again, again!', 'A loop does something over and over, so you do not have to.', ['for i in range(3): hop()', 'for i in range(2): spin()', 'for i in range(4): say(i)']),
      c('c6', 'What if?', 'The spider checks first, and only does it if it is true.', ['legs = 8', 'if legs > 6: say("spider!")', 'if legs < 6: say("beetle?")', 'if legs == 8: dance()']),
      c('c7', 'Lists', 'Square brackets hold lots of things in a row.', ['colors = ["pink", "blue"]', 'for c in colors: paint(c)', 'hats = ["party", "crown"]', 'for h in hats: wear(h)']),
      c('c8', 'Invent a spell', 'def makes a brand new spell. Now you are a real wizard.', ['def party(): glow(); dance()', 'party()', 'def zap(n): flash(); hop(n)', 'zap(3)']),
    ]),
  ];
  ST.LESSONS = ST.CHAPTERS.flatMap((ch, i) => ch.lessons.map(L => Object.assign(L, { chapter: i })));
  ST.LESSONS.forEach((L, i) => { L.i = i; });

  // every character taught by the end of lesson i
  ST.known = i => {
    const S = new Set();
    for (const L of ST.LESSONS.slice(0, i + 1)) {
      for (const ch of L.keys) S.add(ch);
      if (L.kind === 'caps') for (const ch of L.keys) S.add(ch);
      if (L.kind === 'code') S.add('\n');
    }
    return S;
  };
  // words that do something, once the lessons reach words (stage.js makes them happen)
  ST.MAGIC = ['flash', 'hop', 'grow', 'spin', 'dance', 'moon', 'wave', 'flip', 'shrink', 'hide', 'nap', 'stars', 'snow', 'glow', 'hat'];

  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  ST.pick = pick; ST.shuffle = shuffle;
  // the words that use only these keys
  ST.wordsFor = known => ST.WORDS.filter(v => v.length > 1 && [...v].every(ch => known.has(ch)));

  // a random clump of keys, leaning on `want`, and on the ones this player finds tricky
  function clump(want, rest, n) {
    for (let tries = 0; tries < 40; tries++) {
      let out = '';
      for (let i = 0; i < n; i++) {
        const from = rest.length && Math.random() < 0.35 ? rest : want, wt = from.map(ch => 1 + 5 * ST.progress.trouble(ch));
        let r = Math.random() * wt.reduce((a, b) => a + b, 0), j = 0; while (j < from.length - 1 && (r -= wt[j]) > 0) j++;
        out += from[j];
      }
      if (!ST.rude(out) && !/(.)\1\1/.test(out)) return out;
    }
    return want.slice(0, 2).join('');
  }
  // join bits into a line without rude words appearing
  function line(make, count, sep = ' ') {
    const out = []; let last = '';
    for (let i = 0; i < count; i++) { let b = make(i); for (let t = 0; t < 6 && b === last; t++) b = make(i); out.push(b); last = b; }
    return out.join(sep);
  }
  const deal = (bank, n) => { const a = shuffle(bank); return Array.from({ length: n }, (_, i) => a[i % a.length]); };

  // the lines to type for a lesson, fresh every time
  ST.deal = L => {
    const known = ST.known(L.i), keys = [...L.keys];
    const old = [...ST.known(L.i - 1)].filter(ch => ch !== ' ' && /[a-z;]/.test(ch));
    if (L.kind === 'practice') return [0, 1, 2].map(i => line(() => clump(keys, L.rest, 2 + (i > 0)), 6));
    if (L.id === 'h1') return ['ffffjjjj', 'ffjjffjj', 'fjfjfjfj', 'jffjjfjf'];
    if (L.id === 'h2') return ['f j f j', 'ff jj ff jj', 'fj fj jf jf', 'jj f jj f'];
    if (L.kind === 'keys') {
      const [a, b] = keys, digit = /\d/.test(a), near = digit ? [...known].filter(ch => /\d/.test(ch) && !keys.includes(ch)) : old;
      const first = b ? `${a}${a} ${b}${b} ${a}${a} ${b}${b} ${a}${b} ${b}${a} ${a}${b}${a}` : `${a}${a}${a} a${a}a ${a}a${a} ${a}${a}`;
      const words = ST.wordsFor(known).filter(v => keys.some(ch => v.includes(ch)));
      const mix = line(() => clump(keys, near, 3), 5);
      const third = words.length >= 5 ? deal(words, 5).join(' ') : line(() => clump(keys, near, 3), 5);
      const fourth = words.length >= 5 ? deal(words, 5).join(' ') : line(() => clump(keys, near, 2), 6);
      return [first, mix, third, fourth];
    }
    if (L.kind === 'words') {
      let bank = L.magic ? ST.MAGIC : ST.wordsFor(known);
      if (L.min) bank = bank.filter(v => v.length >= L.min);
      if (L.max) bank = bank.filter(v => v.length <= L.max);
      const newest = ST.CHAPTERS[L.chapter].lessons.map(x => x.keys).join('');
      if (L.must) { const own = bank.filter(v => [...v].some(ch => newest.includes(ch))); if (own.length > 15) bank = own; }
      const n = L.n || 5, a = deal(bank, n * 4), must = L.must || [];
      return [0, 1, 2, 3].map(i => { const r = a.slice(i * n, i * n + n); if (must.length) r[r.length - 1] = must[i % must.length]; return r.join(' '); });
    }
    if (L.kind === 'caps') {
      const set = [...L.keys], names = ['Ada', 'Ben', 'Cat', 'Dot', 'Eve', 'Fay', 'Gus', 'Rex', 'Sam', 'Tim', 'Viv', 'Wes', 'Bob', 'Hal', 'Ivy', 'Jo', 'Kit', 'Leo', 'Max', 'Nia', 'Oz', 'Pip', 'Una', 'Yan', 'Jess', 'Luna'].filter(v => set.includes(v[0]));
      const p = shuffle(set);
      return [p.slice(0, 5).join(' '), p.slice(5, 9).map(ch => ch + ch.toLowerCase()).join(' '), deal(names, 4).join(' '), deal(names, 4).join(' ')];
    }
    if (L.kind === 'lines') return deal(ST.LINES[L.bank], L.bank === 'story' ? 4 : 3 + (L.bank !== 'silly'));
    return L.lines; // symbols and code: written out, since order matters
  };
})(globalThis.ST);
