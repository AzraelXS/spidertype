// Spidertype · sound: little synthesized chimes. Nothing plays before the first key or click (browsers' rule).
(function (ST) {
  let ac = null, out = null;
  const on = () => {
    if (!ST.progress.opts.sound) return null;
    try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.22; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
    return ac;
  };
  function note(f, t = 0, d = 0.18, type = 'triangle', v = 0.5, to = f) {
    if (!on()) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + 0.008); g.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.connect(g).connect(out); o.start(s); o.stop(s + d + 0.02);
  }
  const PENTA = [0, 2, 4, 7, 9], hz = n => 392 * Math.pow(2, (Math.floor(n / 5) * 12 + PENTA[n % 5]) / 12);
  ST.sound = {
    key: n => note(hz(n % 10), 0, 0.16, 'triangle', 0.35),       // climbs as the line goes well
    miss: () => note(170, 0, 0.14, 'sine', 0.4, 120),            // soft: a mistake is no big deal
    word: () => { note(hz(7), 0, 0.2); note(hz(9), 0.06, 0.25); },
    magic: () => [0, 2, 4, 7, 9, 12].forEach((n, i) => note(hz(n), i * 0.05, 0.3, 'sine', 0.35)),
    star: i => { note(hz(5 + i * 2), 0, 0.4, 'triangle', 0.5); note(hz(7 + i * 2), 0.08, 0.5, 'sine', 0.4); },
    boing: () => note(180, 0, 0.35, 'sine', 0.5, 520),
    zap: () => note(1200, 0, 0.18, 'sawtooth', 0.12, 260),
  };
  // read a tip aloud, for players still learning to read
  ST.speak = text => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 0.9; speechSynthesis.speak(u); } catch (e) { /* no voices here */ } };
})(globalThis.ST);
