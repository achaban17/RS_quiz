// Екран ведучого (великий екран у класі): лобі, питання, статистика, лідери, живі сцени режимів, подіум.
(function (global) {
  const { $, $$, esc, ANSWER_STYLE, TF_ICON, TYPE_LABEL, toast, confetti } = FX;
  let socket = null, root = null, st = null, raf = null, clockOffset = 0, onExit = () => {}, panel = null;
  const HKEY = 'rs-host';
  let joinCounter = 0;
  const MUSIC = { classic: 'game', towers: 'game', bug: 'tense', race: 'space', crypto: 'hack' };

  function stop() {
    cancelAnimationFrame(raf);
    SFX.music(null);
    if (socket) { socket.disconnect(); socket = null; }
    st = null;
  }

  async function start(quizId, token, exitCb, opts = {}) {
    stop();
    onExit = exitCb || (() => {});
    root = $('#v-host');
    root.innerHTML = `<div class="center"><div class="spinner"></div></div>`;
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(HKEY) || 'null'); } catch (_) {}
    const autoPref = (() => { try { return JSON.parse(localStorage.getItem('rs-auto') || '{}'); } catch (_) { return {}; } })();
    st = { quizId, token, players: [], locked: false, mode: opts.mode || 'classic', teamCount: opts.teams || 2, minutes: opts.minutes || 7, teams: [], prev: {},
      auto: !!autoPref.on, speed: autoPref.speed || 'normal', live: null };
    st.joinBase = await joinBase();
    panel = FX.soundPanel({ auto: {
      get: () => ({ on: st.auto, speed: st.speed }),
      set: v => {
        if (v.on != null) st.auto = v.on; if (v.speed) st.speed = v.speed;
        try { localStorage.setItem('rs-auto', JSON.stringify({ on: st.auto, speed: st.speed })); } catch (_) {}
        socket && socket.emit('host:auto', { on: st.auto, speed: st.speed });
        const n = $('#h-next'); if (n && st.auto && (st.phase === 'reveal' || st.phase === 'leaderboard')) n.innerHTML = `${ic('auto')} Далі (авто)`;
      },
    } });
    socket = io({ transports: ['websocket', 'polling'] });
    bind();
    socket.on('connect', () => {
      if (st.pin) {
        socket.emit('host:resume', { token, pin: st.pin }, r => {
          if (!r || r.error) { if (st.phase !== 'end') gameGone(); return; }
          if ((r.state === 'reveal' || r.state === 'leaderboard') && (st.phase === 'question' || st.phase === 'ready')) waitingNext();
        });
        return;
      }
      if (saved && saved.quizId === quizId) {
        socket.emit('host:resume', { token, pin: saved.pin }, r => {
          if (r && !r.error) {
            Object.assign(st, { pin: r.pin, title: r.title, total: r.total, mode: r.mode || st.mode, teams: r.teams || [], paced: r.paced, minutes: r.minutes });
            if (r.state === 'lobby') lobby(); else if (r.state !== 'live') waitingNext();
          } else create();
        });
      } else create();
    });
  }

  function create() {
    socket.emit('host:create', { token: st.token, quizId: st.quizId, auto: st.auto, speed: st.speed, mode: st.mode, teams: st.teamCount, minutes: st.minutes }, r => {
      if (!r || r.error) { toast(r ? r.error : 'Помилка', 'bad'); onExit(); return; }
      Object.assign(st, { pin: r.pin, title: r.title, total: r.total, players: [], mode: r.mode, teams: r.teams || [], prev: {}, paced: r.paced, minutes: r.minutes });
      try { sessionStorage.setItem(HKEY, JSON.stringify({ pin: r.pin, quizId: st.quizId })); } catch (_) {}
      lobby();
    });
  }

  async function joinBase() {
    let base = location.origin;
    if (/^(localhost|127\.|\[::1\])/.test(location.hostname)) {
      try {
        const n = await (await fetch('/api/network')).json();
        if (n.addresses && n.addresses.length) base = `${location.protocol}//${n.addresses[0]}:${location.port || n.port}`;
      } catch (_) {}
    }
    return base;
  }

  const M = () => Art.MODES[st.mode] || Art.MODES.classic;
  function bar(extra = '') {
    return `<div class="host-bar"><a class="logo" href="#/">${Art.logoHTML()}</a>
      <div class="head" style="font-size:18px;opacity:.9">${esc(st.title || '')}</div><span class="mode-banner sm">${ic(M().icon)} ${esc(M().name)}</span><div class="spacer"></div>${extra}</div>`;
  }

  // ── Лобі ──
  function lobby() {
    st.phase = 'lobby';
    const url = `${st.joinBase}/?pin=${st.pin}`;
    const shown = st.joinBase.replace(/^https?:\/\//, '');
    root.innerHTML = `${bar(`<label class="toggle"><input type="checkbox" id="h-lock" ${st.locked ? 'checked' : ''}> ${ic('lock')} Закрити вхід</label>
        <button class="btn btn-sm btn-ghost" id="h-cancel">${ic('close')} Скасувати</button>`)}
      <div class="pin-box anim-up">
        <div class="pin-card"><div class="lbl2">1. Відкрийте сайт:</div><div class="url">${esc(shown)}</div>
          <div class="lbl2" style="margin-top:10px">2. Введіть код гри:</div><div class="pin">${st.pin.slice(0, 3)} ${st.pin.slice(3)}</div></div>
        <div class="pin-card qr"><img src="/api/qr?data=${encodeURIComponent(url)}" alt="QR-код для входу"><div class="lbl2 h-ic" style="font-size:13px">${ic('qr')} або скануйте</div></div>
      </div>
      <div class="lobby-info">
        <div class="count-pill">${ic('users')} <span id="h-count">0</span> гравців</div>
        <div class="white" style="font-weight:800;max-width:560px;text-align:center">${esc(M().desc)}${st.mode === 'crypto' ? ` Тривалість: ${st.minutes} хв.` : ''}</div>
        <button class="btn btn-lg" id="h-start" disabled>${ic('play')} Почати гру</button>
      </div>
      <div class="players-wall" id="h-wall"></div>`;
    $('#h-lock').onchange = e => { st.locked = e.target.checked; socket.emit('host:lock', st.locked); };
    $('#h-start').onclick = () => socket.emit('host:start');
    $('#h-cancel').onclick = () => { if (confirm('Скасувати гру? Учні повернуться на головну.')) { socket.emit('host:end'); clearSaved(); onExit(); } };
    $('#h-wall').onclick = e => {
      const p = e.target.closest('.pl'); if (!p || !p.dataset.id) return;
      if (confirm(`Прибрати гравця «${p.dataset.name}» з гри?`)) socket.emit('host:kick', p.dataset.id);
    };
    drawPlayers();
    SFX.music('lobby');
  }

  function drawPlayers() {
    const wall = $('#h-wall'); if (!wall) return;
    $('#h-count').textContent = st.players.length;
    $('#h-start').disabled = !st.players.length;
    if (!st.players.length) {
      wall.className = 'players-wall'; wall.style.gridTemplateColumns = '';
      wall.innerHTML = `<div class="waiting-robots"><div style="width:170px;margin:0 auto">${Art.mascot({ pose: 'wave' })}</div>Чекаємо на гравців<span class="dots"></span></div>`;
      return;
    }
    const existing = new Set($$('.pl', wall).map(x => x.dataset.id));
    const card = p => `<div class="pl ${p.connected ? '' : 'off'}" data-id="${esc(p.id)}" data-name="${esc(p.nickname)}" style="${existing.has(p.id) ? 'animation:none' : ''}">${Robot.svg(p.avatar)}<span>${esc(p.nickname)}</span></div>`;
    if (st.mode === 'towers' && st.teams.length) {
      wall.className = 'team-cols'; wall.style.gridTemplateColumns = `repeat(${st.teams.length}, 1fr)`;
      wall.innerHTML = st.teams.map((t, i) => {
        const ps = st.players.filter(p => p.team === i);
        return `<div class="team-col" style="border-color:${t.color}"><h3><span style="color:${t.color}">${ic(t.icon)}</span>${esc(t.name)} <span class="count-pill" style="font-size:14px;padding:4px 10px">${ps.length}</span></h3>
          <div style="display:flex;justify-content:center"><span style="width:64px;display:block">${Art.brick(t.color)}</span></div><div class="players-wall">${ps.map(card).join('')}</div></div>`;
      }).join('');
      return;
    }
    wall.className = 'players-wall'; wall.style.gridTemplateColumns = '';
    wall.innerHTML = st.players.map(card).join('');
  }

  // ── Події сервера ──
  function bind() {
    socket.on('host:players', list => {
      const before = st.players.length;
      st.players = list;
      if (st.phase === 'lobby') { drawPlayers(); if (list.length > before) SFX.join(); }
      if (st.live) list.forEach(p => { if (!st.live.players[p.id]) st.live.players[p.id] = { ...p, pos: 0, done: 0 }; else st.live.players[p.id].connected = p.connected; });
    });
    socket.on('host:question', q => { clockOffset = q.serverNow - Date.now(); st.q = q; st.answered = 0; getReady(q); });
    socket.on('host:answered', d => { st.answered = d.count; const el = $('#h-answered'); if (el) { el.textContent = d.count; el.classList.remove('anim-pop'); void el.offsetWidth; el.classList.add('anim-pop'); } });
    socket.on('host:reveal', reveal);
    socket.on('host:leaderboard', leaderboard);
    socket.on('host:end', end);
    socket.on('host:live-start', liveStart);
    socket.on('host:live', liveUpdate);
    socket.on('host:feed', feedAdd);
    socket.on('disconnect', () => { if (st && st.phase !== 'end') toast('Перепідключаюсь до сервера…'); });
  }
  function gameGone() { clearSaved(); toast('Гру завершено', 'bad'); onExit(); }
  function clearSaved() { try { sessionStorage.removeItem(HKEY); } catch (_) {} }
  function waitingNext() {
    st.phase = 'wait';
    root.innerHTML = bar() + `<div class="center"><div style="width:150px">${Art.mascot({ pose: 'wave' })}</div><h2 class="white">Зв'язок відновлено</h2><button class="btn btn-lg" id="h-next">Далі ${ic('next')}</button></div>`;
    $('#h-next').onclick = () => socket.emit('host:next');
  }
  const nextLabel = (t = 'Далі') => (st.auto ? `${ic('auto')} ${t} (авто)` : `${t} ${ic('next')}`);

  // ═════════════ СПІЛЬНИЙ ТЕМП ═════════════
  function getReady(q) {
    st.phase = 'ready';
    cancelAnimationFrame(raf);
    SFX.music(MUSIC[st.mode]);
    const t = TYPE_LABEL[q.type];
    root.innerHTML = bar(`<div class="count-pill" style="font-size:16px">${q.index + 1} / ${q.total}</div>`) + `
      <div class="center ready-host">
        <div class="ready-scene anim-zoom">${FX.questionPic({ id: q.qid, pic: q.pic, text: q.text, theme: q.theme })}</div>
        <div style="display:flex;flex-direction:column;gap:14px;align-items:center;max-width:900px;text-align:center">
          <div class="qtype-pill">${t.icon} ${t.name}</div>
          ${q.points === 'double' ? `<div class="double-badge">${ic('bolt')} ПОДВІЙНІ БАЛИ</div>` : ''}
          <div class="head anim-zoom" style="font-size:clamp(26px,3.4vw,48px)">${esc(q.text)}</div>
          <div class="countdown" id="h-cd" style="font-size:90px">3</div>
        </div>
      </div>`;
    const startsIn = q.startsAt - clockOffset - Date.now();
    let n = Math.max(1, Math.ceil(startsIn / 1000));
    const tick = () => {
      const el = $('#h-cd'); if (!el || st.phase !== 'ready') return;
      el.textContent = n; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      SFX.count(n); n--;
      if (n > 0) setTimeout(tick, 1000);
    };
    tick();
    setTimeout(() => { if (st.q === q && st.phase === 'ready') question(q); }, Math.max(0, startsIn));
  }

  function optionsHtml(q, rv) {
    if (q.type === 'order') {
      const order = rv ? rv.answer.order : q.options;
      return `<div class="order-show">${order.map((o, i) => `<div class="oi" style="animation-delay:${i * 120}ms"><b>${rv ? i + 1 : '?'}</b>${esc(o)}</div>`).join('')}</div>`;
    }
    if (q.type === 'input') {
      if (!rv) return `<div class="center"><span class="big-ic">${ic('keyboard')}</span><div class="head" style="font-size:28px">Учні вписують відповідь на своїх пристроях</div></div>`;
      return `<div class="center" style="gap:12px"><div class="head" style="font-size:22px;opacity:.85">Правильна відповідь:</div>
        <div class="pin-card"><div class="pin" style="font-size:54px;letter-spacing:0">${esc(rv.answer.answers[0] || '')}</div>${rv.answer.answers.length > 1 ? `<div class="lbl2">також: ${esc(rv.answer.answers.slice(1).join(', '))}</div>` : ''}</div>
        ${rv.stats.inputs.length ? `<div class="row wrap" style="justify-content:center">${rv.stats.inputs.map(([t, c]) => `<span class="count-pill" style="font-size:18px">«${esc(t)}» × ${c}</span>`).join('')}</div>` : ''}</div>`;
    }
    return `<div class="host-answers">${q.options.map((o, i) => {
      const s = q.type === 'truefalse' ? { cls: i ? 'tf-false' : 'tf-true', icon: TF_ICON[i] } : ANSWER_STYLE[i];
      const cls = rv ? (rv.answer.correct.includes(i) ? 'right' : 'wrong') : '';
      return `<div class="ans ${s.cls} ${cls}"><span class="ic-wrap">${s.icon}</span><span>${esc(o)}</span>${rv ? `<span class="cnt">${rv.stats.counts[i] || 0}</span>` : ''}</div>`;
    }).join('')}</div>`;
  }

  function question(q) {
    st.phase = 'question';
    const C = 2 * Math.PI * 64;
    root.innerHTML = bar(`<div class="count-pill" style="font-size:16px">${q.index + 1} / ${q.total}</div><button class="btn btn-sm btn-white" id="h-skip">${ic('skip')} Завершити питання</button>`) + `
      <div class="host-q">
        <div class="qcard anim-up"><span>${esc(q.text)}</span></div>
        <div class="mid">
          <div class="ring" id="h-ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="64" stroke="rgba(255,255,255,.2)" stroke-width="12" fill="none"/>
            <circle id="h-arc" cx="75" cy="75" r="64" stroke="#FFC93C" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><div class="num" id="h-sec">${q.time}</div></div>
          <div class="host-scene">${FX.questionPic({ id: q.qid, pic: q.pic, text: q.text, theme: q.theme })}</div>
          <div class="answered-box"><div class="n" id="h-answered">${st.answered || 0}</div><div class="head">відповідей<br>з ${st.players.length}</div></div>
        </div>
        ${optionsHtml(q)}
      </div>`;
    $('#h-skip').onclick = () => socket.emit('host:skip');
    const end = q.endsAt - clockOffset; const total = q.time * 1000; let last = -1;
    const step = () => {
      if (st.phase !== 'question') return;
      const left = Math.max(0, end - Date.now());
      const arc = $('#h-arc'); if (!arc) return;
      arc.setAttribute('stroke-dashoffset', String(C * (1 - left / total)));
      const s = Math.ceil(left / 1000);
      $('#h-sec').textContent = s;
      $('#h-ring').classList.toggle('hurry', s <= 5);
      if (s !== last && s <= 5 && s > 0) SFX.tick();
      last = s;
      if (left > 0) raf = requestAnimationFrame(step);
    };
    step();
  }

  function reveal(r) {
    st.phase = 'reveal';
    cancelAnimationFrame(raf);
    const q = st.q;
    SFX.reveal();
    const pct = r.total ? Math.round(r.stats.correct / r.total * 100) : 0;
    let bars = '';
    if (q.type === 'quiz' || q.type === 'multi' || q.type === 'truefalse') {
      const max = Math.max(1, ...r.stats.counts);
      bars = `<div class="bars">${q.options.map((o, i) => {
        const s = q.type === 'truefalse' ? { cls: i ? 'tf-false' : 'tf-true', icon: TF_ICON[i] } : ANSWER_STYLE[i];
        const ok = r.answer.correct.includes(i);
        return `<div class="b"><span>${r.stats.counts[i] || 0}</span><i class="${s.cls}" data-h="${(r.stats.counts[i] || 0) / max * 100}" style="height:0;${ok ? '' : 'opacity:.45'}"></i><span class="lab ${s.cls}-t">${s.icon}${ok ? ic('check', 'okmark') : ''}</span></div>`;
      }).join('')}</div>`;
    }
    root.innerHTML = bar(`<div class="count-pill" style="font-size:16px">${ic('check')} ${pct}% правильно</div><button class="btn" id="h-next">${nextLabel()}</button>`) + `
      <div class="host-q">
        <div class="qcard"><span>${esc(q.text)}</span></div>
        ${bars}
        ${optionsHtml(q, r)}
        ${r.fact ? `<div class="fact-box"><span class="fi">${ic('bulb')}</span><span>${esc(r.fact)}</span></div>` : ''}
      </div>`;
    requestAnimationFrame(() => $$('.bars i').forEach(i => { i.style.height = i.dataset.h + '%'; }));
    $('#h-next').onclick = () => socket.emit('host:next');
  }

  function leaderboard(d) {
    st.phase = 'leaderboard';
    if (d.mode === 'towers' && d.scene) return towersView(d, false);
    root.innerHTML = bar(`<div class="count-pill" style="font-size:16px">Після ${d.index + 1} з ${d.total}</div><button class="btn" id="h-next">${nextLabel('Наступне питання')}</button>`) + `
      <div class="center" style="justify-content:flex-start;padding-top:10px">
        <h1 class="h-ic white" style="font-size:44px">${ic('trophy')} Таблиця лідерів</h1>
        <div class="leader">${d.top.map((p, i) => `<div class="lrow ${i === 0 ? 'first' : ''}" style="animation-delay:${(d.top.length - i) * 150}ms">
          <span class="pos">${i + 1}</span>${Robot.svg(p.avatar)}<span class="nm">${esc(p.nickname)}</span>${p.streak >= 2 ? `<span class="st">${ic('fire')}${p.streak}</span>` : ''}<span>${p.score}</span></div>`).join('') || '<div class="waiting-robots">Поки ніхто не набрав балів</div>'}</div>
      </div>`;
    SFX.join();
    $('#h-next').onclick = () => socket.emit('host:next');
  }

  function towersView(d, final) {
    const sc = d.scene;
    const btns = final ? `<button class="btn btn-white" id="h-again">${ic('refresh')} Зіграти ще раз</button><button class="btn" id="h-home">${ic('home')} До квізів</button>`
      : `<div class="count-pill" style="font-size:16px">Після ${d.index + 1} з ${d.total}</div><button class="btn" id="h-next">${nextLabel('Наступне питання')}</button>`;
    const max = Math.max(1, ...sc.teams.map(t => Math.ceil(t.bricks / 2)));
    const rowH = Math.max(10, Math.min(56, 400 / max));
    const bw = Math.round(rowH * 60 / 32);
    const leader = [...sc.teams].sort((a, b) => b.avg - a.avg)[0];
    const towers = sc.teams.map(t => {
      const prev = st.prev['t' + t.id] || 0;
      let bricks = '';
      for (let r = 0; r < Math.ceil(t.bricks / 2); r++) {
        const inRow = Math.min(2, t.bricks - r * 2);
        bricks += `<div class="row">${Array.from({ length: inRow }, (_, j) => {
          const idx = r * 2 + j; const isNew = idx >= prev;
          return `<span style="width:${bw}px;display:block;${isNew ? `animation-delay:${(idx - prev) * 0.08}s` : ''}">${Art.brick(t.color).replace('class="tbrick ', `class="tbrick ${isNew ? 'new' : ''} `)}</span>`;
        }).join('')}</div>`;
      }
      const win = final && t.id === leader.id;
      return `<div class="tower">${win ? `<div class="crown" style="color:#FFC93C">${ic('crown')}</div>` : ''}<div class="flag" style="color:${t.color}">${ic('flag')}</div><div class="stack">${bricks}</div><div class="base" style="width:${bw * 2 + 30}px"></div>
        <div class="tname">${esc(t.name)}</div><div class="tscore">${ic('star')} ${t.avg} · ${ic('brick')} ${t.bricks}</div>
        <div class="mvp">${t.members} уч.${t.mvp ? ` · MVP: ${esc(t.mvp.nickname)}` : ''}</div></div>`;
    }).join('');
    root.innerHTML = bar(btns) + `<div class="scene"><h1 class="h-ic white" style="justify-content:center">${final ? `${ic('trophy')} Перемогла команда «${esc(leader.name)}»!` : `${ic('brick')} Битва веж`}</h1>
      <div class="white" style="text-align:center;font-weight:800">Висота вежі = середній бал команди, тож неважливо, скільки в ній учнів</div>
      <div class="towers">${towers}</div></div>`;
    sc.teams.forEach(t => { st.prev['t' + t.id] = t.bricks; });
    if (final) { SFX.music('victory'); SFX.fanfare(); setTimeout(() => confetti(6000), 1200); bindEndButtons(); }
    else { SFX.join(); $('#h-next').onclick = () => socket.emit('host:next'); }
  }

  // ═════════════ ЖИВІ СЦЕНИ (індивідуальний темп) ═════════════
  function liveStart(s) {
    clockOffset = s.serverNow - Date.now();
    st.phase = 'live';
    s.players.forEach((p, i) => { p.joinedOrder = i + 1; }); joinCounter = s.players.length;
    st.live = { ...s, players: Object.fromEntries(s.players.map(p => [p.id, p])), feed: s.feed || [] };
    SFX.music(MUSIC[st.mode]);
    if (st.mode === 'crypto') return cryptoView();
    trackView();
  }
  const sNow = () => Date.now() + clockOffset;

  // Доріжка для Бага й Космічної місії
  function trackView() {
    const L = st.live, isBug = st.mode === 'bug';
    const planets = isBug ? '' : [['Місяць', .25, '#E5E7EB', 46], ['Марс', .5, '#E2552C', 58], ['Юпітер', .75, '#F4B183', 74], ['Сатурн', 1, '#F5D08A', 86]].map(([n, p, c, s]) =>
      `<div class="planet-mark" style="left:calc(${(4 + p * 86).toFixed(1)}% - ${s / 2}px)"><div class="pl-ball ${n === 'Сатурн' ? 'ring' : ''}" style="width:${s}px;height:${s}px;--pc:${c}"></div><b>${n}</b></div>`).join('');
    root.innerHTML = bar(`<div class="count-pill live-timer" id="lv-timer">0:00</div><button class="btn btn-sm btn-white" id="h-stop">${ic('finish')} Завершити гру</button>`) + `
      <div class="live ${isBug ? 'live-bug' : 'live-race'}">
        <div class="live-stats" id="lv-stats"></div>
        <div class="track" id="lv-track">
          <div class="track-bg">${isBug ? '<div class="city"></div><div class="road"></div>' : '<div class="stars s1"></div><div class="stars s2"></div>'}</div>
          ${planets}
          ${isBug ? `<div class="shelter"><div class="shelter-house">${ic('home')}</div><b>Сховище</b></div><div class="bug-zone2" id="lv-zone"></div><div class="bug-runner" id="lv-bug">${Art.bugMonster()}</div>` : ''}
          <div class="lanes" id="lv-lanes"></div>
        </div>
      </div>`;
    $('#h-stop').onclick = () => { if (confirm('Завершити гру зараз? Переможці визначаться за поточними результатами.')) socket.emit('host:end'); };
    drawRunners(true);
    animateLive();
  }
  function laneLayout() {
    const ps = Object.values(st.live.players);
    const lanes = Math.max(1, Math.min(ps.length, 10));
    const h = $('#lv-lanes') ? $('#lv-lanes').clientHeight : 500;
    const size = Math.max(34, Math.min(70, h / lanes - 8));
    return { ps, lanes, size, laneH: h / lanes };
  }
  function xOf(pos) { return `calc(4% + ${(Math.max(-60, Math.min(1000, pos)) / 1000 * 86).toFixed(2)}%)`; }
  function drawRunners(full) {
    const box = $('#lv-lanes'); if (!box) return;
    const { ps, lanes, size, laneH } = laneLayout();
    const isBug = st.mode === 'bug';
    ps.sort((a, b) => a.joinedOrder - b.joinedOrder || 0);
    ps.forEach((p, i) => {
      let el = box.querySelector(`[data-pid="${CSS.escape(p.id)}"]`);
      if (!el || full) {
        if (el) el.remove();
        el = document.createElement('div');
        el.className = 'runner2'; el.dataset.pid = p.id;
        el.innerHTML = `${isBug ? '' : `<span class="rk">${Art.rocket(['#FF5A5F', '#FFB020', '#2ED3A0', '#9B6CFF', '#3EC5FF'][i % 5])}</span>`}<span class="av">${Robot.svg(p.avatar, { noBg: isBug })}</span><span class="tagn"><b>${esc(p.nickname)}</b><small></small></span><span class="fx"></span>`;
        box.appendChild(el);
      }
      const lane = i % lanes, row = Math.floor(i / lanes);
      el.style.setProperty('--sz', size + 'px');
      el.style.top = (lane * laneH + (laneH - size) / 2 + row * 6) + 'px';
      const pos = isBug && p.caught && st.live.bug ? bugX() : p.pos;
      el.style.left = xOf(pos);
      el.classList.toggle('caught', !!p.caught);
      el.classList.toggle('boost', !!p.boost && !p.finished);
      el.classList.toggle('finished', !!p.finished);
      el.classList.toggle('off', p.connected === false);
      el.querySelector('small').textContent = st.mode === 'race' ? `${p.done || 0}/${st.live.total}` : (p.caught ? 'у сітці!' : p.finished ? 'у сховищі' : `${p.done || 0}/${st.live.total}`);
    });
    drawStats();
  }
  function bugX() { const b = st.live.bug; return b ? b.startPos + Math.max(0, sNow() - b.start) / 1000 * b.speed : -9999; }
  function drawStats() {
    const ps = Object.values(st.live.players);
    const el = $('#lv-stats'); if (!el) return;
    if (st.mode === 'bug') {
      const caught = ps.filter(p => p.caught).length, safe = ps.filter(p => p.finished && !p.caught).length;
      el.innerHTML = `<span class="count-pill">${ic('run')} Тікають: ${ps.length - caught - safe}</span><span class="count-pill purple">${ic('net')} У Бага: ${caught}</span><span class="count-pill green">${ic('home')} У сховищі: ${safe}</span>`;
    } else {
      const arrived = ps.filter(p => p.pos >= 1000).sort((a, b) => (a.arrivedOrder || 0) - (b.arrivedOrder || 0));
      const lead = [...ps].sort((a, b) => b.pos - a.pos)[0];
      el.innerHTML = `<span class="count-pill">${ic('rocket')} У польоті: ${ps.filter(p => !p.finished).length}</span><span class="count-pill green">${ic('planet')} Долетіли: ${arrived.length}</span>${lead ? `<span class="count-pill gold">${ic('crown')} Лідер: ${esc(lead.nickname)}</span>` : ''}`;
    }
  }
  function animateLive() {
    cancelAnimationFrame(raf);
    let lastSec = -1;
    const step = () => {
      if (st.phase !== 'live' || !st.live) return;
      const now = sNow();
      const el = $('#lv-timer');
      if (el) {
        const s = st.mode === 'crypto' ? Math.max(0, Math.ceil((st.live.endsAt - now) / 1000)) : Math.floor((now - st.live.startedAt) / 1000);
        if (s !== lastSec) { el.innerHTML = `${ic(st.mode === 'crypto' ? 'hourglass' : 'clock')} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (st.mode === 'crypto' && s <= 10 && s > 0) SFX.tick(); lastSec = s; }
        el.classList.toggle('hurry', st.mode === 'crypto' && s <= 30);
      }
      if (st.mode === 'bug' && st.live.bug) {
        const bx = bugX();
        const b = $('#lv-bug'); if (b) { b.style.left = xOf(bx); b.classList.toggle('waiting', sNow() < st.live.bug.start); }
        const z = $('#lv-zone'); if (z) z.style.width = xOf(bx);
        $$('.runner2.caught').forEach(r => { r.style.left = xOf(bx - 15); });
      }
      raf = requestAnimationFrame(step);
    };
    step();
  }
  function liveUpdate({ p, event, ok }) {
    if (!st.live) return;
    const old = st.live.players[p.id];
    p.joinedOrder = old ? old.joinedOrder : ++joinCounter;
    if (event === 'arrived') p.arrivedOrder = ++joinCounter;
    else if (old && old.arrivedOrder) p.arrivedOrder = old.arrivedOrder;
    st.live.players[p.id] = p;
    if (st.mode === 'crypto') return cryptoUpdate(p, event);
    const full = !old || !$(`[data-pid="${CSS.escape(p.id)}"]`);
    drawRunners(full);
    const el = $(`[data-pid="${CSS.escape(p.id)}"]`);
    const LABEL = { boost: ['ПРИСКОРЕННЯ!', 'bolt', 'gold'], caught: ['Спіймано!', 'net', 'purple'], freed: ['Вирвався!', 'party', 'green'], stumble: ['Спіткнувся', 'warn', 'red'],
      asteroid: ['Астероїд!', 'asteroid', 'red'], arrived: ['Долетів!', 'planet', 'green'], safe: ['У сховищі!', 'home', 'green'], lost: ['Спіймано', 'bug', 'purple'] };
    const lb = LABEL[event];
    if (el && lb) {
      const fx = document.createElement('span');
      fx.className = 'fx-pop ' + lb[2]; fx.innerHTML = `${ic(lb[1])} ${lb[0]}`;
      el.appendChild(fx); setTimeout(() => fx.remove(), 1800);
      if (event === 'asteroid') { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
    }
    if (event === 'boost') SFX.boost(); else if (event === 'caught') SFX.alarm(); else if (event === 'freed' || event === 'arrived' || event === 'safe') SFX.correct(); else if (event === 'asteroid') SFX.hit(); else if (ok) SFX.pop();
  }

  // Кібер-злам
  function cryptoView() {
    root.innerHTML = bar(`<div class="count-pill live-timer" id="lv-timer">0:00</div><button class="btn btn-sm btn-white" id="h-stop">${ic('finish')} Завершити гру</button>`) + `
      <div class="live live-crypto"><div class="matrix-bg">${Array.from({ length: 22 }, (_, i) => `<span style="left:${(i * 4.6).toFixed(1)}%;animation-delay:${(-Math.random() * 6).toFixed(1)}s;animation-duration:${(5 + Math.random() * 5).toFixed(1)}s">${Array.from({ length: 14 }, () => (Math.random() < .5 ? 0 : 1)).join('<br>')}</span>`).join('')}</div>
        <div class="crypto-grid">
          <div class="crypto-board"><h2 class="h-ic">${ic('coin')} Найбагатші хакери</h2><div id="cb-list"></div></div>
          <div class="crypto-feed"><h2 class="h-ic">${ic('hacker')} Стрічка зламів</h2><div id="cf-list"></div><div class="crypto-mascot">${Art.mascot({ pose: 'idle', prop: 'laptop' })}</div></div>
        </div></div>`;
    $('#h-stop').onclick = () => { if (confirm('Завершити гру зараз?')) socket.emit('host:end'); };
    drawBoard();
    (st.live.feed || []).forEach(f => feedAdd(f, true));
    animateLive();
  }
  function drawBoard() {
    const list = $('#cb-list'); if (!list) return;
    const ps = Object.values(st.live.players).sort((a, b) => b.score - a.score).slice(0, 10);
    const max = Math.max(1, ...ps.map(p => p.score));
    const prevOrder = st.prevOrder || [];
    list.innerHTML = ps.map((p, i) => `<div class="cb-row ${i === 0 ? 'first' : ''} ${prevOrder.indexOf(p.id) > i ? 'up' : ''}" data-cid="${esc(p.id)}"><span class="pos">${i + 1}</span>${Robot.svg(p.avatar)}<span class="nm">${esc(p.nickname)}</span>
      <div class="cbar"><i style="width:${(p.score / max * 100).toFixed(1)}%"></i></div><span class="coins">${ic('coin')} ${p.score}</span></div>`).join('') || '<div class="waiting-robots">Робокоїнів поки немає</div>';
    st.prevOrder = ps.map(p => p.id);
  }
  function cryptoUpdate(p, event) {
    clearTimeout(st.boardT);
    st.boardT = setTimeout(drawBoard, 150);
    const row = $(`[data-cid="${CSS.escape(p.id)}"]`);
    if (row && (event === 'robbed' || event === 'lose')) { row.classList.remove('flash-bad'); void row.offsetWidth; row.classList.add('flash-bad'); }
  }
  function feedAdd(f, silent) {
    const list = $('#cf-list'); if (!list) return;
    const T = {
      hacked: [`<b>${esc(f.who)}</b> зламав <b>${esc(f.target)}</b> і забрав ${f.amount}`, 'hacker', 'red'],
      'hack-fail': [`<b>${esc(f.who)}</b> не вгадав пароль <b>${esc(f.target)}</b>`, 'shield', 'blue'],
      gain3: [`<b>${esc(f.who)}</b> знайшов скарб: +${f.amount}`, 'gift', 'purple'],
      x2: [`<b>${esc(f.who)}</b> подвоїв робокоїни!`, 'x2', 'green'],
      lose: [`<b>${esc(f.who)}</b> підхопив вірус: ${f.amount}`, 'bug', 'red'],
      gain2: [`<b>${esc(f.who)}</b> +${f.amount}`, 'coin', 'gold'], gain: [`<b>${esc(f.who)}</b> +${f.amount}`, 'coin', 'gold'],
    }[f.kind];
    if (!T) return;
    if ((f.kind === 'gain' || f.kind === 'gain2') && !silent && Math.random() < 0.6) return; // не засмічуємо стрічку дрібницями
    const el = document.createElement('div');
    el.className = 'cf-item ' + T[2]; el.innerHTML = `${ic(T[1])}<span>${T[0]}</span>`;
    list.prepend(el);
    while (list.children.length > 9) list.lastChild.remove();
    if (!silent && f.kind === 'hacked') SFX.hack();
  }

  // ═════════════ ФІНАЛ ═════════════
  function end(d) {
    st.phase = 'end';
    cancelAnimationFrame(raf);
    clearSaved();
    st.live = null;
    if (d.mode === 'towers' && d.scene) return towersView(d, true);
    const [p1, p2, p3] = d.podium;
    const unit = d.mode === 'crypto' ? 'робокоїнів' : 'балів';
    const pod = (p, n) => p ? `<div class="pod p${n}"><div class="who">${Robot.svg(p.avatar)}<div class="nm">${esc(p.nickname)}</div><div class="sc">${p.score} ${unit}</div></div><div class="step">${n}</div></div>` : `<div class="pod p${n}"><div class="step" style="opacity:.3">${n}</div></div>`;
    const extra = d.mode === 'bug' ? ` · Втекли від Бага: ${d.escaped} з ${d.players}` : d.mode === 'race' ? ' · Найдалі долетіли:' : d.mode === 'crypto' ? ' · Найкращі хакери:' : '';
    root.innerHTML = bar(`<button class="btn btn-white" id="h-again">${ic('refresh')} Зіграти ще раз</button><button class="btn" id="h-home">${ic('home')} До квізів</button>`) + `
      <div class="center" style="justify-content:flex-start;padding-top:0"><h1 style="font-size:46px" class="anim-zoom h-ic white">${ic('party')} Вітаємо переможців!</h1>
        <div class="white" style="font-weight:800">Грало: ${d.players}${extra} Дані гравців видалено із сервера.</div></div>
      <div class="podium">${pod(p2, 2)}${pod(p1, 1)}${pod(p3, 3)}</div>
      ${d.podium.length > 3 ? `<div class="row" style="justify-content:center;gap:12px;padding:14px">${d.podium.slice(3).map((p, i) => `<span class="count-pill" style="font-size:16px">${i + 4}. ${esc(p.nickname)} — ${p.score}</span>`).join('')}</div>` : ''}`;
    SFX.music('victory');
    SFX.fanfare();
    setTimeout(() => confetti(6000), 1500);
    setTimeout(() => { if (st && st.phase === 'end') SFX.music(null); }, 16000);
    bindEndButtons();
  }
  function bindEndButtons() {
    $('#h-home').onclick = () => onExit();
    $('#h-again').onclick = () => { st.pin = null; st.players = []; st.prev = {}; st.live = null; create(); };
  }

  global.Host = { start, stop };
})(window);
