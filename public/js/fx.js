// Звук (WebAudio, без файлів): окремі гучності музики й ефектів, музичні теми, панель керування.
// Також конфеті, тости та дрібні помічники.
(function (global) {
  const KEY = 'rs-audio-' + (location.pathname.startsWith('/admin') ? 'host' : 'player');
  const DEF = location.pathname.startsWith('/admin') ? { music: 0.45, sfx: 0.8, muted: false } : { music: 0, sfx: 0.8, muted: false };
  let cfg = Object.assign({}, DEF);
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {} };

  let ctx = null, sfxBus = null, musicBus = null;
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return null; }
      sfxBus = ctx.createGain(); musicBus = ctx.createGain();
      sfxBus.connect(ctx.destination); musicBus.connect(ctx.destination);
      applyVolumes();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function applyVolumes() {
    if (!ctx) return;
    const t = ctx.currentTime;
    sfxBus.gain.setTargetAtTime(cfg.muted ? 0 : cfg.sfx, t, 0.05);
    musicBus.gain.setTargetAtTime(cfg.muted ? 0 : cfg.music * 0.9, t, 0.08);
  }
  function tone(freq, dur = 0.12, type = 'sine', vol = 0.15, delay = 0, slide = 0, bus) {
    const c = ac(); if (!c) return;
    bus = bus || sfxBus;
    if (bus === sfxBus && (cfg.muted || !cfg.sfx)) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur = 0.05, vol = 0.05, delay = 0, bus, hp = 6000) {
    const c = ac(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(); s.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(bus || sfxBus);
    s.start(c.currentTime + delay);
  }

  // ── Музика: зациклені мелодії з music.js ──
  const MODE_TRACK = { lobby: 'robodisco', game: 'pixel', tense: 'chase', space: 'space', hack: 'hacker', victory: 'victory' };
  let wanted = null; // що просить сторінка (режим гри)
  function effectiveTrack() {
    if (!wanted) return null;
    if (wanted !== 'victory' && cfg.track && cfg.track !== 'auto' && global.Music && Music.has(cfg.track)) return cfg.track;
    return MODE_TRACK[wanted] || (global.Music && Music.has(wanted) ? wanted : null);
  }
  function startMusic(name) { wanted = name; syncMusic(); }
  function stopMusic() { wanted = null; global.Music && Music.stop(); }
  function syncMusic() {
    if (!global.Music) return;
    const id = effectiveTrack();
    if (!id) return Music.stop();
    const c = ac(); if (!c) return;
    Music.play(c, musicBus, id);
  }

  const SFX = {
    click: () => tone(660, 0.05, 'square', 0.05),
    pop: () => tone(520, 0.08, 'triangle', 0.15, 0, 1.8),
    whoosh: () => { tone(300, 0.25, 'sawtooth', 0.05, 0, 3); noise(0.2, 0.03, 0, null, 2000); },
    join: () => { tone(523, 0.1, 'triangle', 0.15); tone(784, 0.15, 'triangle', 0.15, 0.08); },
    tick: () => tone(1200, 0.03, 'square', 0.04),
    count: n => tone(n ? 440 : 880, n ? 0.15 : 0.35, 'triangle', 0.2),
    send: () => { tone(700, 0.08, 'sine', 0.15); tone(1050, 0.12, 'sine', 0.12, 0.06); },
    correct: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.18, i * 0.08)),
    wrong: () => { tone(300, 0.25, 'sawtooth', 0.08, 0, 0.6); tone(220, 0.35, 'sawtooth', 0.08, 0.18, 0.6); },
    fanfare: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i === 7 ? 0.6 : 0.16, 'triangle', 0.2, [0, .14, .28, .42, .62, .78, .92, 1.1][i])),
    reveal: () => { tone(392, 0.15, 'triangle', 0.15); tone(587, 0.3, 'triangle', 0.15, 0.12); },
    boost: () => { tone(220, 0.5, 'sawtooth', 0.08, 0, 4); [880, 1175, 1568].forEach((f, i) => tone(f, 0.12, 'square', 0.06, 0.25 + i * 0.07)); },
    hit: () => { noise(0.25, 0.25, 0, null, 400); tone(120, 0.3, 'square', 0.12, 0, 0.4); },
    coin: () => { tone(988, 0.08, 'square', 0.08); tone(1319, 0.25, 'square', 0.08, 0.08); },
    hack: () => [440, 330, 440, 330, 660].forEach((f, i) => tone(f, 0.07, 'square', 0.07, i * 0.07)),
    alarm: () => [880, 660, 880, 660].forEach((f, i) => tone(f, 0.12, 'sawtooth', 0.07, i * 0.14)),
    music: name => (name ? startMusic(name) : stopMusic()),
    lobbyStart: () => startMusic('lobby'),
    lobbyStop: () => { if (wanted === 'lobby') stopMusic(); },
    isMuted: () => cfg.muted,
    toggle() { cfg.muted = !cfg.muted; save(); applyVolumes(); return cfg.muted; },
    unlock: () => ac(),
    get cfg() { return Object.assign({}, cfg); },
    set(k, v) { cfg[k] = v; save(); applyVolumes(); if (k === 'track' || ((k === 'music' || k === 'muted') && v)) syncMusic(); },
    get wanted() { return wanted; },
  };

  // ── Панель звуку (і автопродовження для вчителя) ──
  let panelAuto = null;
  function soundPanel(opts = {}) {
    let box = document.querySelector('.sound-dock');
    if (opts.auto) panelAuto = opts.auto;
    if (!box) {
      box = document.createElement('div');
      box.className = 'sound-dock';
      document.body.appendChild(box);
      box.addEventListener('click', e => e.stopPropagation());
      document.addEventListener('click', () => box.classList.remove('open'));
    }
    const draw = () => {
      const a = panelAuto ? panelAuto.get() : null;
      box.innerHTML = `
        <div class="sd-panel" role="dialog" aria-label="Звук">
          <div class="sd-row sd-title">${ic('sliders')} Звук${a ? ' і гра' : ''}</div>
          <label class="sd-row"><span class="sd-ic">${ic('music')}</span><span class="sd-lbl">Музика</span>
            <input type="range" min="0" max="100" value="${Math.round(cfg.music * 100)}" data-k="music"></label>
          <label class="sd-row"><span class="sd-ic">${ic('sound')}</span><span class="sd-lbl">Звуки</span>
            <input type="range" min="0" max="100" value="${Math.round(cfg.sfx * 100)}" data-k="sfx"></label>
          <label class="sd-row sd-track"><span class="sd-ic">${ic('music')}</span><select data-k="track">
            <option value="auto">Авто (під режим гри)</option>${(global.Music ? Music.tracks : []).map(t => `<option value="${t.id}" ${cfg.track === t.id ? 'selected' : ''}>${t.name}</option>`).join('')}
          </select><button type="button" class="sd-prev" title="Послухати">${ic('play')}</button></label>
          <label class="sd-row toggle sd-tg"><input type="checkbox" data-k="muted" ${cfg.muted ? 'checked' : ''}> Вимкнути все</label>
          ${a ? `<div class="sd-sep"></div>
          <label class="sd-row toggle sd-tg"><input type="checkbox" data-auto="on" ${a.on ? 'checked' : ''}> ${ic('auto')} Автопродовження</label>
          <div class="sd-row sd-speed ${a.on ? '' : 'dim'}">${[['fast', 'Швидко'], ['normal', 'Звичайно'], ['slow', 'Повільно']].map(([k, n]) => `<button type="button" data-speed="${k}" class="${a.speed === k ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div class="sd-hint">Після відповіді показ результатів і лідерів перемикається сам</div>` : ''}
        </div>
        <button type="button" class="sd-btn ${cfg.muted ? 'muted' : ''} ${a && a.on ? 'auto-on' : ''}" title="Звук${a ? ' і автопродовження' : ''}">${ic(cfg.muted ? 'mute' : 'sliders')}${a && a.on ? `<span class="sd-badge">${ic('auto')}</span>` : ''}</button>`;
      box.querySelector('.sd-btn').onclick = () => { ac(); box.classList.toggle('open'); };
      box.querySelectorAll('input[type=range]').forEach(r => r.oninput = () => { SFX.set(r.dataset.k, r.value / 100); if (r.dataset.k === 'sfx') SFX.click(); });
      const sel = box.querySelector('select[data-k=track]');
      sel.value = cfg.track || 'auto';
      sel.onchange = () => { SFX.set('track', sel.value); if (!wanted) preview(); };
      box.querySelector('.sd-prev').onclick = () => preview(true);
      const m = box.querySelector('[data-k=muted]'); m.onchange = () => { SFX.set('muted', m.checked); draw(); box.classList.add('open'); };
      const au = box.querySelector('[data-auto]');
      if (au) au.onchange = () => { panelAuto.set({ on: au.checked }); draw(); box.classList.add('open'); };
      box.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { panelAuto.set({ speed: b.dataset.speed }); draw(); box.classList.add('open'); });
    };
    draw();
    return { refresh: () => { const open = box.classList.contains('open'); draw(); if (open) box.classList.add('open'); } };
  }

  // Прослуховування мелодії в панелі (коли гра ще не грає музику)
  let prevTimer = null;
  function preview(toggle) {
    if (!global.Music) return;
    const c = ac(); if (!c) return;
    if (toggle && Music.current && !wanted) { Music.stop(); clearTimeout(prevTimer); return; }
    if (cfg.muted) SFX.set('muted', false);
    if (!cfg.music) SFX.set('music', 0.4);
    const id = cfg.track && cfg.track !== 'auto' ? cfg.track : MODE_TRACK[wanted || 'lobby'];
    if (wanted) { syncMusic(); return; }
    Music.play(c, musicBus, id);
    clearTimeout(prevTimer);
    prevTimer = setTimeout(() => { if (!wanted) Music.stop(); }, 12000);
  }

  // ── Конфеті ──
  function confetti(duration = 3500) {
    const cv = document.createElement('canvas');
    cv.className = 'confetti-canvas';
    document.body.appendChild(cv);
    const c = cv.getContext('2d');
    const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
    resize(); addEventListener('resize', resize);
    const cols = ['#0A44DC', '#FFC93C', '#FF5A5F', '#2ED3A0', '#3EC5FF', '#FF7EC7', '#9B6CFF'];
    const parts = Array.from({ length: 180 }, () => ({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.6,
      w: 6 + Math.random() * 8, h: 8 + Math.random() * 10, vy: 2 + Math.random() * 4, vx: -2 + Math.random() * 4,
      r: Math.random() * 6, vr: -0.2 + Math.random() * 0.4, col: cols[Math.floor(Math.random() * cols.length)],
    }));
    const start = performance.now();
    (function frame(t) {
      c.clearRect(0, 0, cv.width, cv.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vy += 0.03;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
      });
      if (t - start < duration) requestAnimationFrame(frame);
      else { removeEventListener('resize', resize); cv.remove(); }
    })(start);
  }

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Фігури варіантів відповідей (векторні)
  const SHAPES = [
    '<svg viewBox="0 0 24 24" class="shp"><path d="M12 3.5l9 16H3z" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24" class="shp"><path d="M12 2.5l9.5 9.5L12 21.5 2.5 12z" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24" class="shp"><circle cx="12" cy="12" r="9" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24" class="shp"><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24" class="shp"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#fff"/></svg>',
    '<svg viewBox="0 0 24 24" class="shp"><path d="M12 2.5l9 6.5-3.5 11h-11L3 9z" fill="#fff"/></svg>',
  ];
  const ANSWER_STYLE = SHAPES.map((s, i) => ({ cls: 'a' + i, icon: s }));
  const TF_ICON = [ic('check', 'tf-ic'), ic('close', 'tf-ic')];
  const TYPE_LABEL = {
    quiz: { name: 'Обери відповідь', icon: ic('target') },
    truefalse: { name: 'Правда чи ні?', icon: ic('scale') },
    multi: { name: 'Обери ВСІ правильні', icon: ic('checks') },
    order: { name: 'Розстав по порядку', icon: ic('sort') },
    input: { name: 'Напиши відповідь', icon: ic('keyboard') },
  };

  function toast(msg, kind = '') {
    let box = $('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + kind; t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2800);
    setTimeout(() => t.remove(), 3300);
  }

  // Картинка питання: анімована сцена з Бріком
  function questionPic(q, cls = '') {
    if (!global.Scenes) return '';
    const id = q && q.pic && Scenes.has(q.pic) ? q.pic : Scenes.pick(q && (q.id || q.qid || q.text), q && q.theme);
    return Scenes.svg(id, { cls });
  }

  global.SFX = SFX;
  global.FX = { confetti, esc, $, $$, ANSWER_STYLE, TF_ICON, TYPE_LABEL, toast, soundPanel, muteButton: () => soundPanel(), questionPic };
})(window);
