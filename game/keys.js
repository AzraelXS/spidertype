// Spidertype · keys: the US QWERTY keyboard (where each key is, in key widths) and which finger presses what.
// Fingers are numbered across both hands, left to right: 0 left pinky ... 4 left thumb, 5 right thumb ... 9 right pinky.
globalThis.ST = globalThis.ST || {};
(function (ST) {
  const F = ST.FINGERS = [
    { name: 'left pinky', col: '#ff7eb6' }, { name: 'left ring finger', col: '#ffb347' }, { name: 'left tall finger', col: '#7be07b' }, { name: 'left pointer', col: '#5cc3ff' }, { name: 'left thumb', col: '#e3d3b0' },
    { name: 'right thumb', col: '#e3d3b0' }, { name: 'right pointer', col: '#5cc3ff' }, { name: 'right tall finger', col: '#7be07b' }, { name: 'right ring finger', col: '#ffb347' }, { name: 'right pinky', col: '#ff7eb6' },
  ];
  const K = ST.KEYS = [], byChar = ST.byChar = {}, byCode = ST.byCode = {};
  const put = (code, x, y, w, lo, hi, finger, label) => {
    const k = { code, x, y, w, lo, hi, finger, label, cx: x + w / 2, cy: y + 0.5 };
    K.push(k); byCode[code] = k;
    if (lo) byChar[lo] = { key: k, shift: false };
    if (hi) byChar[hi] = { key: k, shift: true };
  };
  const row = (x, y, list) => list.forEach(([code, lo, hi, f], i) => put(code, x + i, y, 1, lo, hi, f));
  const L = (s, fingers) => [...s].map((c, i) => ['Key' + c, c.toLowerCase(), c, +fingers[i]]);
  row(0, 0, [['Backquote', '`', '~', 0], ...[...'1234567890'].map((d, i) => ['Digit' + d, d, '!@#$%^&*()'[i], +'0123366789'[i]]), ['Minus', '-', '_', 9], ['Equal', '=', '+', 9]]);
  put('Backspace', 13, 0, 2, null, null, 9, 'back');
  put('Tab', 0, 1, 1.5, null, null, 0, 'tab');
  row(1.5, 1, [...L('QWERTYUIOP', '0123366789'), ['BracketLeft', '[', '{', 9], ['BracketRight', ']', '}', 9]]);
  put('Backslash', 13.5, 1, 1.5, '\\', '|', 9);
  put('CapsLock', 0, 2, 1.75, null, null, 0, 'caps');
  row(1.75, 2, [...L('ASDFGHJKL', '012336678'), ['Semicolon', ';', ':', 9], ['Quote', "'", '"', 9]]);
  put('Enter', 12.75, 2, 2.25, '\n', null, 9, 'enter');
  put('ShiftLeft', 0, 3, 2.25, null, null, 0, 'shift');
  row(2.25, 3, [...L('ZXCVBNM', '0123366'), ['Comma', ',', '<', 7], ['Period', '.', '>', 8], ['Slash', '/', '?', 9]]);
  put('ShiftRight', 12.25, 3, 2.75, null, null, 9, 'shift');
  put('Space', 3.75, 4, 6.25, ' ', null, 5, 'space');
  ST.HOME = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'Space', 'Space', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'];

  // how to type a character: the key, its finger, and (for shifted ones) the other hand's shift key
  ST.howTo = ch => {
    const b = byChar[ch]; if (!b) return null;
    const left = b.key.finger < 5;
    return { key: b.key, finger: b.key.finger, shift: b.shift ? byCode[left ? 'ShiftRight' : 'ShiftLeft'] : null };
  };
  const NAMES = { ' ': 'space bar', '\n': 'Enter', ';': 'semicolon', ':': 'colon', ',': 'comma', '.': 'dot', '/': 'slash', '\\': 'backslash', "'": 'quote', '"': 'double quote', '(': 'open round bracket', ')': 'close round bracket',
    '[': 'open square bracket', ']': 'close square bracket', '{': 'open curly bracket', '}': 'close curly bracket', '<': 'less than', '>': 'greater than', '=': 'equals', '+': 'plus', '-': 'minus', '_': 'underscore', '#': 'hash', '@': 'at',
    '!': 'exclamation mark', '?': 'question mark', '*': 'star', '&': 'and', '%': 'percent', '$': 'dollar', '^': 'hat', '|': 'pipe', '~': 'wiggle', '`': 'backtick' };
  ST.nameOf = ch => NAMES[ch] || ch;
})(globalThis.ST);
