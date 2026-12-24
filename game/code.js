// Spidertype · code: a tiny, safe Python. It understands just enough for one-line spells (calls, sums, names, lists,
// for, if, def) and never touches the page: ST.Code().run(text) returns the list of things the spider should do.
// Mistakes throw a message a seven year old can use.
(function (ST) {
  const oops = msg => { const e = new Error(msg); e.kid = true; throw e; };
  function lex(src) {
    const out = [], re = /\s*(?:(#.*)|(\d+(?:\.\d+)?)|("[^"]*"|'[^']*')|([A-Za-z_]\w*)|(==|!=|<=|>=|[-+*\/%()\[\]{}:;,=<>.]))/y;
    let i = 0;
    while (i < src.length) {
      if (!src.slice(i).trim()) break;
      re.lastIndex = i; const m = re.exec(src);
      if (!m) { const ch = src.slice(i).trim()[0]; oops(ch === '"' || ch === "'" ? 'A quote needs a partner at the other end.' : `I don't know what ${ch} means here.`); }
      i = re.lastIndex;
      if (m[1]) break;
      out.push(m[2] ? { t: 'num', v: +m[2] } : m[3] ? { t: 'str', v: m[3].slice(1, -1) } : m[4] ? { t: 'name', v: m[4] } : { t: 'op', v: m[5] });
    }
    return out;
  }
  function parse(src) {
    const T = lex(src); let i = 0;
    const at = v => T[i] && T[i].t !== 'str' && T[i].v === v, take = v => at(v) && (i++, true);
    const need = (v, msg) => take(v) || oops(msg || `I expected ${v} ${T[i] ? 'before ' + T[i].v : 'at the end'}.`);
    const name = () => T[i] && T[i].t === 'name' ? T[i++].v : oops('A name should go here.');
    function list(end) { const a = []; while (T[i] && !at(end)) { a.push(expr()); if (!take(',')) break; } need(end, `Don't forget to close it with ${end}`); return a; }
    function atom() {
      const k = T[i]; if (!k) oops('Something is missing at the end.');
      if (k.t === 'num' || k.t === 'str') { i++; return { op: 'val', v: k.v }; }
      if (take('-')) return { op: '-', a: { op: 'val', v: 0 }, b: atom() };
      if (take('(')) { const e = expr(); need(')', "Don't forget to close it with )"); return e; }
      if (take('[')) return { op: 'list', a: list(']') };
      if (take('{')) { const a = []; while (!at('}')) { const key = expr(); need(':'); a.push([key, expr()]); if (!take(',')) break; } need('}', "Don't forget to close it with }"); return { op: 'dict', a }; }
      if (k.t === 'name') { i++; return k.v === 'True' || k.v === 'False' ? { op: 'val', v: k.v === 'True' } : { op: 'name', v: k.v }; }
      return oops(`I got muddled at ${k.v}`);
    }
    function post() {
      let e = atom();
      for (;;) {
        if (take('(')) { if (e.op !== 'name') oops('Only a spell can have ( after it.'); e = { op: 'call', f: e.v, a: list(')') }; }
        else if (take('[')) { const b = expr(); need(']'); e = { op: 'get', a: e, b }; } else return e;
      }
    }
    const bin = (next, ops) => () => { let a = next(); while (T[i] && T[i].t === 'op' && ops.includes(T[i].v)) { const op = T[i++].v; a = { op, a, b: next() }; } return a; };
    const expr = bin(bin(bin(post, ['*', '/', '%']), ['+', '-']), ['==', '!=', '<', '>', '<=', '>=']);
    const suite = () => { const a = [simple()]; while (take(';')) if (T[i]) a.push(simple()); return a; };
    function simple() {
      const e = expr();
      if (take('=')) { if (e.op !== 'name') oops('Only a name can go before ='); return { do: 'set', name: e.v, e: expr() }; }
      return { do: 'expr', e };
    }
    let out;
    if (!T.length) return [];
    if (take('for')) { const v = name(); need('in', 'It goes: for i in range(3):'); const e = expr(); need(':', 'A for line needs a : before the spell.'); out = [{ do: 'for', v, e, body: suite() }]; }
    else if (take('if')) { const e = expr(); need(':', 'An if line needs a : before the spell.'); out = [{ do: 'if', e, body: suite() }]; }
    else if (take('def')) {
      const n = name(), a = []; need('(', 'A new spell needs () after its name.');
      while (!at(')')) { a.push(name()); if (!take(',')) break; } need(')'); need(':', 'A def line needs a : before the spell.');
      out = [{ do: 'def', name: n, a, body: suite() }];
    } else out = suite();
    if (T[i]) oops(`I got muddled at ${T[i].v}`);
    return out;
  }

  // spells: { name: how many things it takes at most }. Setting hat, color or size works like calling wear, paint, size.
  const SPELLS = ST.SPELLS = { hop: 1, spin: 1, flip: 1, wave: 0, dance: 0, grow: 1, shrink: 1, size: 1, hide: 0, nap: 0, flash: 0, glow: 0, stars: 0, snow: 0, moon: 0, hat: 1, wear: 1, paint: 1, say: 1 };
  const BOXES = { hat: 'wear', color: 'paint', size: 'size' };
  ST.Code = () => {
    const vars = { hat: 'wizard', color: 'purple', size: 1, legs: 8 }, defs = {};
    const show = v => Array.isArray(v) ? '[' + v.map(show).join(', ') + ']' : v === true ? 'True' : v === false ? 'False' : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => k + ': ' + show(x)).join(', ') + '}' : String(v ?? '');
    function run(src) {
      const out = []; let fuel = 400;
      const act = (name, args) => { if (out.length >= 24) oops('Phew! That is too many spells at once.'); out.push({ name, args }); };
      function ev(e, loc) {
        if (--fuel < 0) oops('That spell goes on forever! Try a smaller number.');
        switch (e.op) {
          case 'val': return e.v;
          case 'name': if (Object.hasOwn(loc, e.v)) return loc[e.v]; if (Object.hasOwn(vars, e.v)) return vars[e.v]; return oops(Object.hasOwn(SPELLS, e.v) || Object.hasOwn(defs, e.v) ? `${e.v} is a spell. Wake it up with ${e.v}()` : `I don't know ${e.v}. If it's a word, put quotes round it.`);
          case 'list': return e.a.map(x => ev(x, loc));
          case 'dict': return Object.assign(Object.create(null), Object.fromEntries(e.a.map(([k, v]) => [String(ev(k, loc)), ev(v, loc)])));
          case 'get': { const a = ev(e.a, loc), b = ev(e.b, loc); const v = Array.isArray(a) ? a[b < 0 ? a.length + b : b] : a && typeof a === 'object' && Object.hasOwn(a, b) ? a[b] : undefined; return v === undefined ? oops(`There is no ${show(b)} in there.`) : v; }
          case 'call': return call(e, loc);
        }
        const a = ev(e.a, loc), b = ev(e.b, loc), num = typeof a === 'number' && typeof b === 'number';
        if (e.op === '==') return show(a) === show(b); if (e.op === '!=') return show(a) !== show(b);
        if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return (a + b).slice(0, 200);
        if (!num) return oops(e.op === '+' ? "I can't add a word and a number." : `${e.op} only works with numbers.`);
        switch (e.op) {
          case '+': return a + b; case '-': return a - b; case '*': return a * b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
          case '%': return b ? ((a % b) + b) % b : oops("You can't share by zero."); default: return b ? a / b : oops("You can't share by zero.");
        }
      }
      let deep = 0;
      function call(e, loc) {
        const a = e.a.map(x => ev(x, loc));
        if (Object.hasOwn(defs, e.f)) {
          const d = defs[e.f]; if (a.length !== d.a.length) oops(`${e.f} needs ${d.a.length} thing${d.a.length === 1 ? '' : 's'} in its brackets.`);
          if (++deep > 20) oops('That spell keeps casting itself!');
          exec(d.body, Object.fromEntries(d.a.map((n, i) => [n, a[i]]))); deep--; return null;
        }
        if (e.f === 'range') { const n = a[0]; if (typeof n !== 'number') oops('range needs a number, like range(3)'); if (n > 100) oops('That is a very big number. Try a smaller one.'); return Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => i); }
        if (e.f === 'len') return a[0] && a[0].length !== undefined ? a[0].length : oops('len counts a list or a word.');
        if (e.f === 'print') { act('say', [show(a[0])]); return null; }
        if (!Object.hasOwn(SPELLS, e.f)) oops(`I don't know the spell ${e.f}. Yet!`);
        if (a.length > SPELLS[e.f]) oops(SPELLS[e.f] ? `${e.f} only needs one thing.` : `${e.f} doesn't need anything in its brackets.`);
        act(e.f, e.f === 'say' ? [show(a[0])] : a); return null;
      }
      function exec(body, loc) {
        for (const s of body) {
          if (s.do === 'expr') { if (s.e.op === 'name' && body.length === 1 && loc === top && Object.hasOwn(SPELLS, s.e.v) && !Object.hasOwn(vars, s.e.v)) act(s.e.v, []); else { const v = ev(s.e, loc); if (v !== null && loc === top) act('say', [show(v)]); } }
          else if (s.do === 'set') { const v = ev(s.e, loc); (loc === top ? vars : loc)[s.name] = v; if (loc === top && Object.hasOwn(BOXES, s.name)) act(BOXES[s.name], [v]); }
          else if (s.do === 'def') { if (s.name === 'range' || Object.hasOwn(SPELLS, s.name)) oops(`${s.name} is taken. Pick a new name!`); defs[s.name] = s; }
          else if (s.do === 'if') { if (ev(s.e, loc)) exec(s.body, loc); }
          else { const a = ev(s.e, loc); if (!Array.isArray(a)) oops('for needs a list, or range(3).'); for (const v of a) { if (loc === top) vars[s.v] = v; else loc[s.v] = v; exec(s.body, loc); } }
        }
      }
      const top = {};
      const prog = parse(src);
      exec(prog, top);
      return out;
    }
    return { run, vars, defs };
  };
})(globalThis.ST);
