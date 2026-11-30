// Музичний рушій Robot School: зациклені мелодії, що синтезуються в браузері (без аудіофайлів).
// Барабани, бас, акорди-пади, арпеджіо й мелодія; ноти плануються наперед, тож ритм рівний.
(function (global) {
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const midi = n => { const m = /^([A-G][b#]?)(-?\d)$/.exec(n); return m ? 12 * (+m[2] + 1) + NOTE[m[1]] : null; };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7], dim: [0, 3, 6], add9: [0, 4, 7, 14], m9: [0, 3, 7, 14] };
  function chord(name, base = 48) {
    const m = /^([A-G][b#]?)(.*)$/.exec(name);
    const root = base + NOTE[m[1]] - (NOTE[m[1]] > 7 ? 12 : 0);
    return (QUAL[m[2]] || QUAL['']).map(i => root + i);
  }

  // ── Треки ──
  // bars: акорди по тактах; lead: мелодія (16 або 12 токенів на такт: нота, '.' пауза, '-' тягнути)
  // bass: шаблон на такт ('o' корінь, 'O' октава вище, '5' квінта, '.' пауза); drums: k/s/h/oh шаблони
  const TRACKS = {
    robodisco: { name: 'Робо-диско', bpm: 118, bars: ['C', 'Am', 'F', 'G'], bass: 'o.O.o.O.o.O.o.O.', bassWave: 'square',
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', oh: '..............x.' }, pad: 'chord', padWave: 'sawtooth', leadWave: 'square',
      lead: ['E5 . G5 . A5 . G5 E5 . . C5 . D5 . E5 .', 'C5 . E5 . A4 . C5 . E5 - - . D5 . C5 .', 'F5 . E5 . C5 . A4 . C5 - - . D5 . F5 .', 'G5 - - . F5 . E5 . D5 . . . B4 . D5 .'] },
    pixel: { name: 'Пікселі', bpm: 140, bars: ['G', 'D', 'Em', 'C'], bass: 'o.o.o.o.o.o.o.o.', bassWave: 'triangle',
      drums: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, arp: { pat: '0 1 2 3 2 1 0 1 2 3 2 1 0 1 2 3', wave: 'square', oct: 72, vol: .035 }, leadWave: 'square',
      lead: ['B5 . . . D6 . B5 . A5 . G5 . A5 - - .', 'A5 . . . F#5 . A5 . D6 . C6 . B5 - - .', 'G5 . B5 . E6 . D6 . B5 . G5 . E5 - - .', 'C6 . B5 . A5 . G5 . A5 - - - - . . .'] },
    space: { name: 'Космічна мандрівка', bpm: 88, bars: ['Dm7', 'Bbmaj7', 'Fmaj7', 'C'], bass: 'o.......o.......', bassWave: 'sine',
      drums: { k: 'x.........x.....', s: '........x.......', h: '....x.......x...' }, pad: 'chord', padWave: 'triangle', padVol: .07, arp: { pat: '0 . 2 . 1 . 3 . 2 . 0 . 3 . 1 .', wave: 'sine', oct: 72, vol: .06 }, leadWave: 'sine',
      lead: ['A5 - - - . . G5 . F5 - - - . . . .', 'D5 - - - . . F5 . A5 - - - - - . .', 'C6 - - - . . A5 . G5 - - - . . F5 .', 'E5 - - - - - - - G5 - - - - - - .'] },
    chase: { name: 'Погоня', bpm: 156, bars: ['Am', 'F', 'G', 'E'], bass: 'o.o.o.o.o.o.o.o.', bassWave: 'sawtooth',
      drums: { k: 'x...x...x...x...', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' }, leadWave: 'square',
      lead: ['A5 . A5 . C6 . A5 . G5 . E5 . G5 . A5 .', 'F5 . F5 . A5 . F5 . E5 . C5 . E5 . F5 .', 'G5 . G5 . B5 . G5 . D6 . B5 . G5 . B5 .', 'E5 . G#5 . B5 . E6 . D6 . B5 . G#5 . E5 .'] },
    hacker: { name: 'Кібер-злам', bpm: 124, bars: ['Dm', 'Dm', 'Bb', 'C'], bass: 'o..o..o.o..o..o.', bassWave: 'sawtooth',
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', oh: '......x.......x.' }, arp: { pat: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1', wave: 'sawtooth', oct: 60, vol: .03 }, leadWave: 'square',
      lead: ['D5 . . . . . F5 . . . E5 . . . C5 .', 'D5 . . . . . A5 . . . G5 . F5 . E5 .', 'D5 . . . . . F5 . . . Bb5 . A5 . F5 .', 'G5 . . . E5 . . . C5 . . . E5 - - .'] },
    lofi: { name: 'Лоу-фай урок', bpm: 80, swing: .22, bars: ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'], bass: 'o.......o.....o.', bassWave: 'triangle',
      drums: { k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, pad: 'stab', padWave: 'triangle', padVol: .08, leadWave: 'sine',
      lead: ['A5 - - . G5 . E5 - - - . . C5 . D5 .', 'G5 - - . E5 . D5 - - - . . B4 . C5 .', 'F5 - - . E5 . C5 - - - . . A4 . C5 .', 'E5 - - - - - . . G5 - - - - - . .'] },
    sunny: { name: 'Сонячний ранок', bpm: 112, bars: ['F', 'C', 'Dm', 'Bb'], bass: 'o...5...o...5...', bassWave: 'triangle',
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' }, arp: { pat: '0 . 1 . 2 . 1 . 3 . 1 . 2 . 1 .', wave: 'triangle', oct: 60, vol: .07, pluck: true }, leadWave: 'sine',
      lead: ['A5 . C6 . A5 . F5 . G5 - - . A5 . . .', 'G5 . E5 . C5 . E5 . G5 - - - - . . .', 'F5 . A5 . D6 . C6 . A5 - - . F5 . . .', 'D5 . F5 . Bb5 . A5 . G5 - - - - . . .'] },
    rock: { name: 'Робо-рок', bpm: 138, bars: ['Em', 'C', 'D', 'B'], bass: 'o.o.o.o.o.o.o.o.', bassWave: 'square',
      drums: { k: 'x.x...x.x.x...x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', oh: '..............x.' }, pad: 'power', padWave: 'square', padVol: .05, leadWave: 'sawtooth',
      lead: ['E5 . G5 . A5 . B5 . . . A5 . G5 . A5 .', 'G5 . . . E5 . . . G5 . A5 . G5 . E5 .', 'F#5 . A5 . B5 . D6 . . . B5 . A5 . F#5 .', 'B5 - - - A5 - - - F#5 - - - D#5 - - .'] },
    winter: { name: 'Зимова: «Щедрик»', bpm: 100, steps: 12, bars: ['Gm', 'F', 'Eb', 'D', 'Gm', 'F', 'Eb', 'D'], bass: 'o...........', bassWave: 'triangle',
      drums: { k: 'x.....x.....', h: 'x.x.x.x.x.x.', bell: true }, pad: 'chord', padWave: 'triangle', padVol: .05, leadWave: 'bell',
      lead: ['Bb5 - - - A5 - Bb5 - G5 - - -', 'Bb5 - - - A5 - Bb5 - G5 - - -', 'Bb5 - - - A5 - Bb5 - G5 - - -', 'Bb5 - - - A5 - Bb5 - G5 - - -', 'D6 - - - C6 - D6 - Bb5 - - -', 'D6 - - - C6 - D6 - Bb5 - - -', 'G6 - - - F6 - Eb6 - D6 - C6 -', 'Bb5 - - - A5 - Bb5 - G5 - - -'] },
    spooky: { name: 'Моторошна (Хелловін)', bpm: 92, steps: 12, bars: ['Am', 'Am', 'F', 'E'], bass: 'o.....o.....', bassWave: 'sine',
      drums: { k: 'x.....x.....', h: '..x..x..x..x' }, pad: 'chord', padWave: 'organ', padVol: .05, leadWave: 'theremin',
      lead: ['A5 - - - - - C6 - - B5 - -', 'A5 - - E5 - - F5 - - E5 - -', 'F5 - - A5 - - C6 - - D6 - -', 'B5 - - - - - G#5 - - - - -'] },
    victory: { name: 'Перемога', bpm: 120, bars: ['C', 'F', 'G', 'C'], bass: 'o.o.O.o.o.o.O.o.', bassWave: 'triangle', hidden: true,
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, pad: 'chord', padWave: 'sawtooth', leadWave: 'square',
      lead: ['C5 . E5 . G5 . C6 . G5 . C6 . E6 - - .', 'F5 . A5 . C6 . F6 . C6 . A5 . F5 - - .', 'G5 . B5 . D6 . G6 . F6 . D6 . B5 - - .', 'C6 - - . G5 . E5 . C6 - - - - . . .'] },
  };
  // готуємо ноти заздалегідь
  for (const t of Object.values(TRACKS)) {
    t.steps = t.steps || 16;
    t.leadParsed = t.lead.map(bar => {
      const tok = bar.split(/\s+/); const ev = [];
      tok.forEach((x, i) => { if (x !== '.' && x !== '-') { let len = 1; while (tok[i + len] === '-') len++; ev.push({ i, m: midi(x), len }); } });
      return ev;
    });
    t.chords = t.bars.map(c => chord(c));
  }

  let ctx = null, out = null, timer = null, cur = null, nextT = 0, step = 0, noiseBuf = null;
  function voice(type, f, t, dur, vol, opts = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    let dest = g;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(f * opts.slide, t + dur);
    if (opts.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = opts.vib; lg.gain.value = f * 0.012; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + .1); }
    if (opts.lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = opts.lp; fl.Q.value = opts.q || 1; o.connect(fl).connect(g); } else o.connect(g);
    if (opts.detune) o.detune.value = opts.detune;
    const a = opts.a ?? 0.008, r = opts.r ?? dur;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    if (opts.sustain) { g.gain.setValueAtTime(vol, t + Math.max(a, dur - .04)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .08); }
    else g.gain.exponentialRampToValueAtTime(0.0001, t + r);
    dest.connect(out);
    o.start(t); o.stop(t + Math.max(dur, r) + .15);
  }
  function noise(t, dur, vol, type, freq, q = 1) {
    if (!noiseBuf) { const len = ctx.sampleRate; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  const DRUM = {
    k: t => { voice('sine', 150, t, .16, .55, { slide: .3, r: .2 }); },
    s: t => { noise(t, .14, .22, 'bandpass', 1900, .8); voice('triangle', 190, t, .07, .12, { r: .08 }); },
    h: t => noise(t, .035, .07, 'highpass', 8000),
    oh: t => noise(t, .16, .06, 'highpass', 7000),
  };
  function lead(tr, m, t, dur) {
    const f = hz(m);
    switch (tr.leadWave) {
      case 'bell': voice('sine', f, t, dur, .11, { r: Math.max(.8, dur) }); voice('sine', f * 3.01, t, .3, .03, { r: .4 }); voice('sine', f * 2, t, .5, .03, { r: .6 }); break;
      case 'theremin': voice('sine', f, t, dur, .08, { vib: 6, a: .08, sustain: true }); break;
      case 'sine': voice('sine', f, t, dur, .09, { a: .02, sustain: true }); voice('triangle', f * 2, t, dur, .015, { sustain: true }); break;
      case 'sawtooth': voice('sawtooth', f, t, dur, .045, { lp: 2400, sustain: true }); voice('sawtooth', f, t, dur, .03, { lp: 2400, detune: 9, sustain: true }); break;
      default: voice(tr.leadWave || 'square', f, t, dur, .04, { lp: 3200, sustain: true });
    }
  }
  function pad(tr, ch, t, dur, i) {
    const vol = tr.padVol || .045;
    if (tr.pad === 'stab') { if (i === 0 || i === 10) ch.forEach(m => voice('triangle', hz(m + 12), t, dur * .45, vol, { r: dur * .5 })); return; }
    if (tr.pad === 'power') { if (i % 2 === 0) [ch[0] + 12, ch[0] + 19, ch[0] + 24].forEach(m => voice('square', hz(m), t, dur * .14, vol * .8, { lp: 1600, r: dur * .12 })); return; }
    if (i !== 0) return;
    if (tr.padWave === 'organ') ch.forEach(m => { voice('sine', hz(m + 12), t, dur, vol, { a: .2, sustain: true }); voice('sine', hz(m + 24), t, dur, vol * .4, { a: .2, sustain: true }); });
    else ch.forEach((m, k) => voice(tr.padWave || 'sawtooth', hz(m + 12), t, dur, vol * (tr.padWave === 'sawtooth' ? .5 : 1), { lp: 1300, a: .25, sustain: true, detune: k * 4 - 4 }));
  }
  function schedule(tr, st, t) {
    const S = tr.steps, bar = Math.floor(st / S) % tr.bars.length, i = st % S;
    const stepDur = 60 / tr.bpm / 4;
    const ch = tr.chords[bar];
    for (const [k, pat] of Object.entries(tr.drums || {})) if (DRUM[k] && pat[i] === 'x') DRUM[k](t);
    if (tr.drums && tr.drums.bell && i % 3 === 0) noise(t, .08, .03, 'highpass', 9000);
    const b = tr.bass[i];
    if (b && b !== '.') {
      const m = ch[0] - 12 + (b === 'O' ? 12 : b === '5' ? 7 : 0);
      voice(tr.bassWave || 'triangle', hz(m), t, stepDur * 1.8, tr.bassWave === 'sawtooth' ? .07 : .15, { lp: tr.bassWave === 'sawtooth' ? 700 : 1200, r: stepDur * 2 });
    }
    if (tr.pad) pad(tr, ch, t, stepDur * S, i);
    if (tr.arp) {
      const tok = tr.arp.pat.split(' ')[i % 16];
      if (tok && tok !== '.') { const m = (ch[+tok % ch.length] - 48) + tr.arp.oct; voice(tr.arp.wave, hz(m), t, stepDur * .9, tr.arp.vol, tr.arp.pluck ? { r: .25 } : { lp: 2500, r: stepDur * .9 }); }
    }
    const lb = tr.leadParsed[bar % tr.leadParsed.length];
    for (const e of lb) if (e.i === i && e.m) lead(tr, e.m, t, e.len * stepDur);
  }
  function tick() {
    if (!cur || !ctx) return;
    const tr = TRACKS[cur];
    const base = 60 / tr.bpm / 4;
    while (nextT < ctx.currentTime + 0.18) {
      schedule(tr, step, nextT);
      const sw = tr.swing ? (step % 2 === 0 ? 1 + tr.swing : 1 - tr.swing) : 1;
      nextT += base * sw;
      step++;
    }
  }

  const Music = {
    tracks: Object.entries(TRACKS).filter(([, t]) => !t.hidden).map(([id, t]) => ({ id, name: t.name })),
    has: id => !!TRACKS[id],
    play(c, dest, id) {
      if (!TRACKS[id]) return Music.stop();
      ctx = c; out = dest;
      if (cur === id && timer) return;
      Music.stop();
      cur = id; step = 0; nextT = ctx.currentTime + 0.06;
      timer = setInterval(tick, 25);
      tick();
    },
    stop() { clearInterval(timer); timer = null; cur = null; },
    get current() { return cur; },
    // для перевірки: рендер треку офлайн (повертає AudioBuffer)
    async render(id, seconds = 8) {
      const tr = TRACKS[id]; const oc = new OfflineAudioContext(1, 44100 * seconds, 44100);
      const saved = [ctx, out, noiseBuf]; ctx = oc; out = oc.createGain(); out.gain.value = 0.6 * 0.45; out.connect(oc.destination); noiseBuf = null;
      let t = 0.05, st = 0; const base = 60 / tr.bpm / 4;
      while (t < seconds - 0.5) { schedule(tr, st, t); t += base * (tr.swing ? (st % 2 === 0 ? 1 + tr.swing : 1 - tr.swing) : 1); st++; }
      const buf = await oc.startRendering(); [ctx, out, noiseBuf] = saved; return buf;
    },
  };
  global.Music = Music;
})(window);
