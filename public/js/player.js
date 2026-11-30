// Сторінка учня: код → нікнейм → робот → гра. Нічого не зберігається після гри.
(() => {
  const { $, $$, esc, ANSWER_STYLE, TF_ICON, TYPE_LABEL, toast, confetti } = FX;
  const socket = io({ transports: ['websocket', 'polling'] });

  const me = { pin: null, playerId: null, nickname: '', avatar: Robot.random(), joined: false, score: 0, mode: 'classic', team: null, paced: false };
  let editor = null;
  let clockOffset = 0;
  let timerRaf = null;
  let current = null; // поточне питання
  let answered = false;
  let autoNext = null;

  // ── Перемикання екранів ──
  function show(id) {
    $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== id));
    window.scrollTo(0, 0);
  }
  Icons.hydrate();
  FX.soundPanel();
  Art.background();
  $('#pin-mascot').insertAdjacentHTML('beforeend', Art.mascot({ pose: 'wave' }));
  $('#pin-mascot-sm').innerHTML = Art.mascot({ pose: 'wave', light: true });
  $('#peek').innerHTML = [0, 1, 2, 3].map(i => `<div class="pr" style="animation-delay:${i * 1.4}s">${Robot.svg(Robot.random(), { noBg: true })}</div>`).join('');
  document.addEventListener('pointerdown', () => SFX.unlock(), { once: true });

  // Тимчасові дані для повернення після обриву зв'язку (лише в цій вкладці, видаляються після гри)
  const RJ = 'rs-rejoin';
  const saveRejoin = () => { try { sessionStorage.setItem(RJ, JSON.stringify({ pin: me.pin, playerId: me.playerId })); } catch (_) {} };
  const clearRejoin = () => { try { sessionStorage.removeItem(RJ); } catch (_) {} };

  // ── 1. Код гри ──
  const pinInput = $('#pin');
  const urlPin = new URLSearchParams(location.search).get('pin');
  if (urlPin) pinInput.value = urlPin.replace(/\D/g, '').slice(0, 6);
  pinInput.addEventListener('input', () => { pinInput.value = pinInput.value.replace(/\D/g, '').slice(0, 6); $('#pin-err').textContent = ''; });

  $('#f-pin').addEventListener('submit', async e => {
    e.preventDefault();
    const pin = pinInput.value.trim();
    if (pin.length !== 6) { $('#pin-err').textContent = 'Код складається з 6 цифр'; shake('#f-pin'); return; }
    try {
      const r = await fetch('/api/game/' + pin);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      if (d.locked) throw new Error('Учитель закрив вхід до цієї гри');
      me.pin = pin;
      const m = Art.MODES[d.mode] || Art.MODES.classic;
      $('.quiz-title-line').innerHTML = `Гра: <b>${esc(d.title)}</b><br><span class="mode-chip">${ic(m.icon)} ${esc(m.name)}</span>`;
      SFX.pop();
      show('s-nick');
      setTimeout(() => $('#nick').focus(), 200);
    } catch (err) {
      $('#pin-err').textContent = err.message || 'Гру не знайдено';
      shake('#f-pin'); SFX.wrong();
    }
  });
  function shake(sel) { const el = $(sel); el.style.animation = 'shake .45s'; setTimeout(() => el.style.animation = '', 500); }

  // ── 2. Нікнейм ──
  const ADJ = ['Швидкий', 'Хитрий', 'Веселий', 'Сміливий', 'Мудрий', 'Яскравий', 'Турбо', 'Мега', 'Кібер', 'Супер', 'Неон', 'Лазерний', 'Хмарний', 'Зірковий', 'Ніндзя'];
  const NOUN = ['Болтик', 'Піксель', 'Чіп', 'Гвинтик', 'Байт', 'Робокіт', 'Вертекс', 'Кубик', 'Датчик', 'Шуруп', 'Мікробот', 'Рендер', 'Курсор', 'Гаджет'];
  $('#nick-rand').addEventListener('click', () => {
    let n;
    do { n = ADJ[Math.floor(Math.random() * ADJ.length)] + ' ' + NOUN[Math.floor(Math.random() * NOUN.length)]; } while (n.length > 16);
    $('#nick').value = n; SFX.pop();
  });
  $('#f-nick').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#nick').value.trim();
    if (n.length < 2) { $('#nick-err').textContent = 'Напиши хоча б 2 символи'; shake('#f-nick'); return; }
    me.nickname = n;
    $('#nick-err').textContent = '';
    openEditor(false);
  });

  // ── 3. Конструктор ──
  function openEditor(inGame) {
    show('s-avatar');
    $('#av-cancel').classList.toggle('hidden', !inGame);
    $('#av-done').innerHTML = inGame ? `${ic('save')} Зберегти робота` : `${ic('rocket')} Готово! У гру`;
    $('#av-err').textContent = '';
    editor = Robot.mountEditor($('#av-editor'), me.avatar, a => { me.avatar = a; });
  }
  $('#av-cancel').addEventListener('click', () => show('s-lobby'));
  $('#av-done').addEventListener('click', () => {
    me.avatar = editor.get();
    if (me.joined) { socket.emit('player:avatar', me.avatar); renderLobby(); show('s-lobby'); SFX.pop(); return; }
    const btn = $('#av-done'); btn.disabled = true;
    socket.emit('player:join', { pin: me.pin, nickname: me.nickname, avatar: me.avatar }, res => {
      btn.disabled = false;
      if (!res || res.error) {
        $('#av-err').textContent = res ? res.error : 'Немає зв\'язку із сервером';
        SFX.wrong();
        if (res && /нікнейм/i.test(res.error)) setTimeout(() => { show('s-nick'); $('#nick-err').textContent = res.error; }, 1200);
        if (res && /не знайдено|закрив/i.test(res.error)) setTimeout(resetAll, 1800);
        return;
      }
      Object.assign(me, { joined: true, playerId: res.playerId, score: 0, mode: res.mode || 'classic', team: res.team || null, paced: !!res.paced });
      saveRejoin();
      SFX.join();
      if (res.state === 'lobby') { renderLobby(); show('s-lobby'); SFX.music('lobby'); }
    });
  });

  function robotInto(sel) { $(sel).innerHTML = Robot.svg(me.avatar); }
  function renderLobby() {
    robotInto('#lobby-robot'); $('#lobby-name').textContent = me.nickname;
    const m = Art.MODES[me.mode] || Art.MODES.classic;
    $('#lobby-mode').innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:10px">
      <span class="mode-banner">${ic(m.icon)} Режим: ${esc(m.name)}</span>
      ${me.team ? `<span class="team-badge" style="background:${me.team.color}">${ic(me.team.icon)} Твоя команда: ${esc(me.team.name)}</span>` : ''}
      <div class="white" style="max-width:420px;text-align:center;font-weight:700;opacity:.9">${esc(m.kid)}</div></div>`;
  }
  $('#change-robot').addEventListener('click', () => openEditor(true));

  // ── Повернення після обриву зв'язку ──
  socket.on('connect', () => {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(RJ) || 'null'); } catch (_) {}
    const ref = me.joined ? { pin: me.pin, playerId: me.playerId } : saved;
    if (!ref || !ref.playerId) return;
    socket.emit('player:rejoin', ref, res => {
      if (res && res.ok) {
        Object.assign(me, { pin: ref.pin, playerId: ref.playerId, nickname: res.nickname, avatar: res.avatar, score: res.score, joined: true, mode: res.mode || 'classic', team: res.team || null, paced: !!res.paced });
        if (res.state === 'lobby') { renderLobby(); show('s-lobby'); }
      } else if (me.joined) { toast('Гра вже завершилась', 'bad'); resetAll(); }
      else clearRejoin();
    });
  });

  // ── Пароль (Кібер-злам) ──
  socket.on('game:password', ({ options }) => {
    show('s-password');
    $('#pw-grid').innerHTML = options.map((w, i) => `<button class="pw-btn a${i}" data-w="${esc(w)}">${ic('key')}<span>${esc(w)}</span></button>`).join('');
    SFX.hack();
  });
  $('#pw-grid').addEventListener('click', e => {
    const b = e.target.closest('.pw-btn'); if (!b) return;
    socket.emit('player:password', b.dataset.w, r => {
      if (r && r.ok) { $$('.pw-btn').forEach(x => x.classList.toggle('dim', x !== b)); b.classList.add('sel'); me.password = b.dataset.w; SFX.correct(); toast('Пароль встановлено! Не кажи його нікому', 'ok'); }
    });
  });

  // ── 5–6. Питання ──
  const MODE_MUSIC = { classic: 'game', towers: 'game', bug: 'tense', race: 'space', crypto: 'hack' };
  socket.on('game:question', q => {
    SFX.music(MODE_MUSIC[me.mode] || 'game');
    clockOffset = q.serverNow - Date.now();
    current = q; answered = false;
    clearTimeout(autoNext);
    cancelAnimationFrame(timerRaf);
    const startIn = (q.startsAt - clockOffset) - Date.now();
    if (startIn > 400) {
      show('s-ready');
      $('#ready-pic').innerHTML = FX.questionPic({ id: q.qid, pic: q.pic, text: q.text, theme: q.theme });
      $('#ready-n').textContent = q.total ? `Питання ${q.index + 1} з ${q.total}` : `Питання ${q.index + 1}`;
      const t = TYPE_LABEL[q.type];
      $('#ready-type').innerHTML = `${t.icon} ${t.name}`;
      $('#ready-double').classList.toggle('hidden', q.points !== 'double');
      let n = Math.ceil(startIn / 1000);
      const el = $('#ready-count');
      el.classList.toggle('hidden', startIn < 1800);
      const tick = () => {
        if (current !== q) return;
        el.textContent = n; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
        if (startIn >= 1800) SFX.count(n);
        n--; if (n > 0) setTimeout(tick, 1000);
      };
      tick();
      setTimeout(() => renderQuestion(q), startIn);
    } else renderQuestion(q);
  });

  function renderQuestion(q) {
    if (current !== q || answered) return;
    show('s-question');
    $('#q-num').textContent = q.total ? `${q.index + 1}/${q.total}` : `Питання ${q.index + 1}`;
    $('#q-pic').innerHTML = FX.questionPic({ id: q.qid, pic: q.pic, text: q.text, theme: q.theme });
    $('#q-text').textContent = q.text;
    $('#q-hint').innerHTML = q.type === 'multi' ? `Обери всі правильні (їх ${q.needed}) і натисни «Відповісти»` : (q.points === 'double' ? `${ic('bolt')} Подвійні бали!` : '');
    drawStrip();
    const body = $('#q-body');
    body.innerHTML = '';

    if (q.type === 'quiz' || q.type === 'truefalse') {
      const grid = document.createElement('div');
      grid.className = 'answers' + (q.options.length === 2 ? ' n2' : '');
      grid.innerHTML = q.options.map((o, i) => {
        if (q.type === 'truefalse') return `<button class="ans tf ${i === 0 ? 'tf-true' : 'tf-false'}" data-i="${i}"><span class="ic-wrap">${TF_ICON[i]}</span>${esc(o)}</button>`;
        const s = ANSWER_STYLE[i]; return `<button class="ans ${s.cls}" data-i="${i}"><span class="ic-wrap">${s.icon}</span><span>${esc(o)}</span></button>`;
      }).join('');
      grid.addEventListener('click', e => {
        const b = e.target.closest('.ans'); if (!b || answered) return;
        $$('.ans', grid).forEach(x => x.classList.toggle('dim', x !== b));
        b.classList.add('sel');
        send(+b.dataset.i);
      });
      body.appendChild(grid);
    } else if (q.type === 'multi') {
      const grid = document.createElement('div');
      grid.className = 'answers';
      grid.innerHTML = q.options.map((o, i) => { const s = ANSWER_STYLE[i]; return `<button class="ans ${s.cls}" data-i="${i}"><span class="ic-wrap">${s.icon}</span><span>${esc(o)}</span></button>`; }).join('');
      grid.addEventListener('click', e => { const b = e.target.closest('.ans'); if (!b || answered) return; b.classList.toggle('sel'); SFX.click(); });
      body.appendChild(grid);
      const w = document.createElement('div'); w.className = 'submit-wrap';
      w.innerHTML = `<button class="btn btn-lg btn-block">Відповісти ${ic('check')}</button>`;
      w.firstChild.onclick = () => {
        const sel = $$('.ans.sel', grid).map(b => +b.dataset.i);
        if (!sel.length) { toast('Обери хоча б один варіант'); return; }
        send(sel);
      };
      body.appendChild(w);
    } else if (q.type === 'order') {
      let order = q.options.map((_, i) => i);
      const ul = document.createElement('ul'); ul.className = 'order-list';
      const draw = flash => {
        ul.innerHTML = order.map((oi, pos) => `<li class="order-item ${flash === pos ? 'flash' : ''}" data-pos="${pos}"><span class="n">${pos + 1}</span><span class="t">${esc(q.options[oi])}</span>
          <button class="mv" data-d="-1" ${pos === 0 ? 'disabled style="opacity:.3"' : ''} aria-label="Вгору">${ic('up')}</button>
          <button class="mv" data-d="1" ${pos === order.length - 1 ? 'disabled style="opacity:.3"' : ''} aria-label="Вниз">${ic('down')}</button></li>`).join('');
      };
      ul.addEventListener('click', e => {
        const b = e.target.closest('.mv'); if (!b || answered) return;
        const pos = +b.closest('li').dataset.pos; const to = pos + +b.dataset.d;
        if (to < 0 || to >= order.length) return;
        [order[pos], order[to]] = [order[to], order[pos]]; draw(to); SFX.click();
      });
      draw();
      body.appendChild(ul);
      const w = document.createElement('div'); w.className = 'submit-wrap';
      w.innerHTML = `<button class="btn btn-lg btn-block">Готово ${ic('check')}</button>`;
      w.firstChild.onclick = () => send(order.slice());
      body.appendChild(w);
    } else if (q.type === 'input') {
      const box = document.createElement('form'); box.className = 'input-answer';
      box.innerHTML = `<input class="input input-big" style="letter-spacing:0" maxlength="60" placeholder="Твоя відповідь…" autocomplete="off"><button class="btn btn-lg btn-block">Відповісти ${ic('check')}</button>`;
      box.addEventListener('submit', e => {
        e.preventDefault();
        const v = box.querySelector('input').value.trim();
        if (!v) { toast('Напиши відповідь'); return; }
        send(v);
      });
      body.appendChild(box);
      setTimeout(() => box.querySelector('input').focus(), 100);
    }
    runTimer(q);
  }

  // Смужка прогресу режиму (на екрані питання)
  const st = { pos: 0, coins: 0, caught: false, streak: 0 };
  function drawStrip() {
    const el = $('#q-strip');
    if (!me.paced) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    if (me.mode === 'crypto') el.innerHTML = `<span class="ms-coins">${ic('coin')} ${st.coins}</span><span class="ms-streak">${ic('fire')} ${st.streak}</span>`;
    else {
      const pct = Math.round(st.pos * 100);
      el.innerHTML = `<span class="ms-ic">${ic(me.mode === 'bug' ? 'run' : 'rocket')}</span><div class="ms-bar ${st.caught ? 'caught' : ''}"><i style="width:${pct}%"></i></div><span class="ms-ic">${ic(me.mode === 'bug' ? 'home' : 'planet')}</span>
        <span class="ms-streak" title="3 правильні поспіль = прискорення">${[0, 1, 2].map(i => `<b class="${i < st.streak % 3 ? 'on' : ''}"></b>`).join('')}</span>`;
    }
  }

  function runTimer(q) {
    const end = q.endsAt - clockOffset;
    const total = q.time * 1000;
    let lastSec = -1;
    const step = () => {
      const left = Math.max(0, end - Date.now());
      $('#q-bar').style.transform = `scaleX(${left / total})`;
      const sec = Math.ceil(left / 1000);
      $('#q-timer').textContent = sec;
      if (sec !== lastSec && sec <= 5 && sec > 0) SFX.tick();
      lastSec = sec;
      if (left > 0 && !answered) timerRaf = requestAnimationFrame(step);
    };
    step();
  }

  const QUIPS = ['Мій процесор аж гріється від нетерпіння…', 'Біп-буп! Чекаємо інших гравців', 'Сподіваюсь, ти не забув змастити шестерні', 'Рахую бали зі швидкістю світла…', 'Тримай антену рівно — зараз буде результат!'];
  function send(answer) {
    if (answered) return;
    answered = true;
    cancelAnimationFrame(timerRaf);
    SFX.send();
    socket.emit('player:answer', { answer }, res => { if (res && res.error === 'late') toast('Ой, час вийшов', 'bad'); });
    if (me.paced) return; // у власному темпі результат приходить одразу
    setTimeout(() => {
      $('#sent-pic').innerHTML = FX.questionPic({ pic: Scenes.list[Math.floor(Math.random() * Scenes.list.length)].id });
      $('#sent-quip').textContent = QUIPS[Math.floor(Math.random() * QUIPS.length)];
      show('s-sent');
    }, 450);
  }

  // ── 8. Результат ──
  socket.on('game:result', r => {
    cancelAnimationFrame(timerRaf);
    answered = true;
    me.score = r.score;
    const mi = r.modeInfo || {};
    if (r.paced) Object.assign(st, { pos: mi.pos || 0, coins: mi.coins || 0, caught: !!mi.caught, streak: r.streak });
    if (r.paced && me.mode === 'crypto' && r.ok) return showChests(r);
    const sc = $('#s-result');
    sc.classList.remove('ok', 'bad', 'none', 'boost');
    sc.classList.add(r.ok ? (r.boost ? 'boost' : 'ok') : r.answered ? 'bad' : 'none');
    $('#r-icon').innerHTML = r.ok ? ic(r.boost ? 'bolt' : 'check') : r.answered ? ic('close') : ic('hourglass');
    const okWords = ['Правильно!', 'Супер!', 'Так тримати!', 'Геніально!', 'Бінго!'];
    const badWords = ['Не цього разу', 'Майже!', 'Ой-ой!', 'Наступне — твоє!'];
    let title = r.ok ? okWords[Math.floor(Math.random() * okWords.length)] : r.answered ? badWords[Math.floor(Math.random() * badWords.length)] : 'Час вийшов!';
    if (r.boost) title = me.mode === 'race' ? 'ТУРБО-РЕЖИМ!' : 'ПРИСКОРЕННЯ!';
    $('#r-title').textContent = title;
    $('#r-points').textContent = me.mode === 'crypto' ? `${ic('coin')} ${mi.coins}` : (r.ok ? `+${r.gained} балів` : `Разом: ${r.score}`);
    if (me.mode === 'crypto') $('#r-points').innerHTML = `${ic('coin')} ${mi.coins}`;
    const stEl = $('#r-streak');
    stEl.classList.toggle('hidden', r.streak < 2);
    stEl.innerHTML = `${ic('fire')} Серія правильних: ${r.streak}`;
    let info = '';
    if (!r.paced) {
      info += `<div><b>Ти на ${r.rank} місці</b> з ${r.players} · ${r.score} балів</div>`;
      if (r.behind) info += `<div class="small">До «${esc(r.behind.nickname)}» лишилось ${r.behind.diff} балів — наздоганяй!</div>`;
      else if (r.rank === 1) info += `<div class="small">Ти лідер! Не здавай позиції!</div>`;
    }
    info += modeStatus(r);
    if (!r.ok) info += `<div style="margin-top:8px">Правильна відповідь: <b>${esc(answerText(r))}</b></div>`;
    if (r.fact) info += `<div class="small" style="margin-top:8px">${ic('bulb')} ${esc(r.fact)}</div>`;
    $('#r-info').innerHTML = info;
    $('#r-next').classList.toggle('hidden', !r.paced);
    show('s-result');
    if (r.ok) { r.boost ? SFX.boost() : SFX.correct(); if (r.streak >= 3 && !r.paced) confetti(1800); } else { r.event === 'asteroid' ? SFX.hit() : SFX.wrong(); }
    $('#r-icon').classList.remove('anim-zoom'); void $('#r-icon').offsetWidth; $('#r-icon').classList.add('anim-zoom');
    if (r.paced) { clearTimeout(autoNext); autoNext = setTimeout(next, r.ok ? 2600 : 3800); }
  });
  function next() { clearTimeout(autoNext); socket.emit('player:next'); }
  $('#r-next').addEventListener('click', next);

  function modeStatus(r) {
    const mi = r.modeInfo || {};
    if (r.mode === 'race') {
      const pct = Math.round((mi.pos || 0) * 100);
      const ev = r.event === 'asteroid' ? `${ic('asteroid')} Астероїд! Ракета трохи відлетіла назад` : r.event === 'arrived' ? `${ic('planet')} Ти долетів до Сатурна!` : r.boost ? `${ic('bolt')} Турбо: ракета летить на 60% далі!` : `${ic('rocket')} Летимо далі!`;
      return `<div class="mode-status" style="background:#EEF2FF">${ev}</div><div class="mode-status" style="background:#EEF2FF">${ic('rocket')}<div class="mini-rocket"><i style="width:${pct}%"></i></div>${ic('planet')} <span>${pct}%</span></div>`;
    }
    if (r.mode === 'bug') {
      if (r.event === 'freed') return `<div class="mode-status" style="background:#DCFCE7;color:#065F46">${ic('party')} Ти вирвався від Бага! Біжи!</div>`;
      if (mi.caught) return `<div class="mode-status" style="background:#EDE9FE;color:#5B21B6">${ic('net')} Ти в сітці Бага. Правильна відповідь звільнить!</div>`;
      if (r.boost) return `<div class="mode-status" style="background:#FEF3C7;color:#92400E">${ic('bolt')} 3 правильні поспіль — прискорення! Ти відірвався від Бага</div>`;
      if (r.event === 'stumble') return `<div class="mode-status" style="background:#FFE4E6;color:#9F1239">${ic('warn')} Ти спіткнувся — Баг наближається!</div>`;
      return `<div class="mode-status" style="background:#DCFCE7;color:#065F46">${ic('run')} Біжиш далі! Ще ${3 - (r.streak % 3)} до прискорення</div>`;
    }
    if (r.mode === 'towers' && mi.team) {
      return `<div class="mode-status" style="background:${mi.team.color};color:#fff">${ic(mi.team.icon)} ${esc(mi.team.name)}: ${mi.teamRank} місце з ${mi.teams}${mi.bricks ? ` · ти додав ${mi.bricks} цегл.` : ''}</div>`;
    }
    return '';
  }
  function answerText(r) {
    const a = r.answer || {};
    if (r.type === 'input') return (a.answers || []).join(' / ');
    if (r.type === 'order') return (a.order || []).join(' → ');
    return (a.correct || []).map(i => (a.options || [])[i]).join(', ');
  }

  // ── Кібер-злам: скриньки й злам ──
  const REWARD = {
    gain: { t: 'Робокоїни!', ic: 'coin', c: '#FFB020' }, gain2: { t: 'Багато робокоїнів!', ic: 'coin', c: '#FF8A3D' }, gain3: { t: 'Скарб!', ic: 'gift', c: '#9B6CFF' },
    x2: { t: 'Подвоєння!', ic: 'x2', c: '#18B95C' }, hack: { t: 'ЗЛАМ!', ic: 'hacker', c: '#0B1640' }, nothing: { t: 'Порожньо', ic: 'sad', c: '#94A3B8' }, lose: { t: 'Вірус! −25%', ic: 'bug', c: '#FF4D5E' },
  };
  function showChests(r) {
    show('s-chest');
    SFX.correct();
    $('#chest-coins').innerHTML = `${ic('coin')} У тебе ${r.modeInfo.coins} робокоїнів`;
    $('#chest-res').classList.add('hidden');
    $('#hack-box').classList.add('hidden');
    $('#chest-next').classList.add('hidden');
    $('#chests').innerHTML = [0, 1, 2].map(i => `<button class="chest" data-i="${i}" style="animation-delay:${i * 0.1}s">${ic('chest')}</button>`).join('');
  }
  $('#chests').addEventListener('click', e => {
    const b = e.target.closest('.chest'); if (!b || b.disabled) return;
    $$('.chest').forEach(x => { x.disabled = true; });
    SFX.pop();
    socket.emit('player:chest', +b.dataset.i, res => { if (res && !res.error) showReward(res); });
  });
  socket.on('game:reward', res => { if (!$('#s-chest').classList.contains('hidden')) showReward(res); });
  function showReward(res) {
    $$('.chest').forEach((x, j) => {
      const k = res.reveal[j]; const R = REWARD[k];
      x.classList.add('open', j === res.pick ? 'picked' : 'other');
      x.style.setProperty('--c', R.c);
      x.innerHTML = `${ic(R.ic)}<small>${R.t}</small>`;
    });
    const R = REWARD[res.kind];
    st.coins = res.coins;
    $('#chest-coins').innerHTML = `${ic('coin')} У тебе ${res.coins} робокоїнів`;
    const box = $('#chest-res');
    box.classList.remove('hidden');
    box.innerHTML = `<b>${R.t}</b> ${res.amount > 0 ? `+${res.amount}` : res.amount < 0 ? res.amount : ''}`;
    if (res.kind === 'hack') { SFX.hack(); showTargets(res.targets); return; }
    res.amount > 0 ? SFX.coin() : res.kind === 'lose' ? SFX.wrong() : SFX.click();
    $('#chest-next').classList.remove('hidden');
    clearTimeout(autoNext); autoNext = setTimeout(next, 3500);
  }
  function showTargets(targets) {
    const box = $('#hack-box');
    box.classList.remove('hidden');
    if (!targets || !targets.length) { box.innerHTML = '<div class="info-card">Ніхто ще не має робокоїнів — зламувати нікого.</div>'; $('#chest-next').classList.remove('hidden'); return; }
    box.innerHTML = `<div class="white head" style="font-size:20px">Кого зламуємо?</div><div class="targets">${targets.map(t => `<button class="target-btn" data-id="${esc(t.id)}">${Robot.svg(t.avatar)}<b>${esc(t.nickname)}</b><span>${ic('coin')} ${t.coins}</span></button>`).join('')}</div>`;
  }
  $('#hack-box').addEventListener('click', e => {
    const t = e.target.closest('.target-btn');
    if (t) {
      SFX.click();
      socket.emit('player:hack-target', t.dataset.id, h => {
        if (!h || h.error) return;
        $('#hack-box').innerHTML = `<div class="white head" style="font-size:20px">${ic('key')} Вгадай пароль гравця «${esc(h.nickname)}»</div>
          <div class="pw-grid">${h.options.map((w, i) => `<button class="pw-btn a${i}" data-guess="${esc(w)}">${ic('lock')}<span>${esc(w)}</span></button>`).join('')}</div>`;
      });
      return;
    }
    const g = e.target.closest('[data-guess]');
    if (g) {
      $$('[data-guess]').forEach(x => { x.disabled = true; });
      socket.emit('player:hack-guess', g.dataset.guess, r => {
        st.coins = r.coins;
        $('#chest-coins').innerHTML = `${ic('coin')} У тебе ${r.coins} робокоїнів`;
        g.classList.add(r.ok ? 'right' : 'wrong');
        $('#chest-res').innerHTML = r.ok ? `<b>Злам вдався!</b> Ти забрав ${r.stolen} робокоїнів у «${esc(r.nickname)}»` : `<b>Пароль не підійшов!</b> «${esc(r.nickname)}» захищений`;
        r.ok ? (SFX.coin(), confetti(1500)) : SFX.wrong();
        $('#chest-next').classList.remove('hidden');
        clearTimeout(autoNext); autoNext = setTimeout(next, 3500);
      });
    }
  });
  $('#chest-next').addEventListener('click', next);

  // ── Сповіщення в реальному часі ──
  function pop(html, cls = '') {
    const el = $('#alert-pop');
    el.className = 'alert-pop ' + cls; el.innerHTML = html;
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }
  socket.on('game:caught', () => { st.caught = true; drawStrip(); SFX.alarm(); pop(`${ic('bug')}<b>Баг тебе спіймав!</b><span>Відповідай правильно, щоб вирватися</span>`, 'bugpop'); });
  socket.on('game:hacked', h => { st.coins = h.coins; drawStrip(); SFX.alarm(); pop(`${ic('hacker')}<b>Тебе зламав «${esc(h.by)}»!</b><span>Забрано ${h.amount} робокоїнів</span>`, 'hackpop'); });
  socket.on('game:defended', h => pop(`${ic('shield')}<b>«${esc(h.by)}» не вгадав твій пароль!</b><span>Твої робокоїни в безпеці</span>`, 'okpop'));

  socket.on('game:finished', f => {
    clearTimeout(autoNext);
    robotInto('#wait-robot');
    $('#wait-text').textContent = me.mode === 'bug' ? (f.caught ? 'Баг тебе спіймав…' : 'Ти добіг до сховища!') : me.mode === 'race' ? (f.pos >= 1 ? 'Ти долетів до Сатурна!' : 'Політ завершено!') : 'Готово!';
    $('#wait-info').classList.remove('hidden');
    $('#wait-info').innerHTML = `<b>Зараз ти на ${f.rank} місці з ${f.players}</b><div class="small">Чекаємо, поки фінішують інші. Дивись на великий екран!</div>`;
    show('s-wait');
    f.caught ? SFX.wrong() : SFX.fanfare();
  });

  socket.on('game:wait', ({ text }) => {
    robotInto('#wait-robot');
    $('#wait-text').textContent = text;
    $('#wait-info').classList.add('hidden');
    show('s-wait');
  });

  // ── 10. Фінал ──
  socket.on('game:end', r => {
    SFX.music(r.rank <= 3 ? 'victory' : null);
    setTimeout(() => SFX.music(null), 14000);
    clearRejoin();
    clearTimeout(autoNext);
    const medalColor = { 1: '#FFC93C', 2: '#C9D2E3', 3: '#E8975A' };
    $('#end-medal').innerHTML = r.rank <= 3 ? `<span class="medal-ic" style="color:${medalColor[r.rank]}">${ic('medal')}</span>` : `<div style="width:130px">${Art.mascot({ pose: 'wave' })}</div>`;
    $('#end-title').textContent = r.rank <= 3 ? `${r.rank} місце! Ти зірка!` : `${r.rank} місце з ${r.players}`;
    $('#end-score').innerHTML = r.mode === 'crypto' ? `${ic('coin')} ${r.score} робокоїнів` : `${r.score} балів`;
    $('#end-mode').innerHTML = r.team ? `<span class="team-badge" style="background:${r.team.color}">${ic(r.team.icon)} ${esc(r.team.name)}: ${r.team.rank === 1 ? 'ПЕРЕМОГА!' : r.team.rank + ' місце'}</span>`
      : r.mode === 'bug' ? `<span class="mode-banner">${r.caught ? `${ic('bug')} Цього разу Баг тебе спіймав — наступного разу втечеш!` : `${ic('party')} Ти втік від Бага!`}</span>` : '';
    if (r.team && r.team.rank === 1) confetti(4000);
    $('#end-podium').innerHTML = (r.podium || []).map((p, i) => `<div class="pm">${Robot.svg(p.avatar)}<div>${i + 1}. ${esc(p.nickname)}</div></div>`).join('');
    show('s-end');
    if (r.rank <= 3) { SFX.fanfare(); confetti(5000); } else SFX.correct();
    me.joined = false; me.playerId = null; me.pin = null;
  });

  socket.on('game:kicked', () => { toast('Учитель прибрав тебе з гри', 'bad'); resetAll(); });
  socket.on('game:closed', () => { toast('Гру завершено вчителем', 'bad'); resetAll(); });

  function resetAll() {
    SFX.music(null);
    clearRejoin(); clearTimeout(autoNext);
    Object.assign(me, { pin: null, playerId: null, nickname: '', avatar: Robot.random(), joined: false, score: 0, mode: 'classic', team: null, paced: false });
    Object.assign(st, { pos: 0, coins: 0, caught: false, streak: 0 });
    $('#pin').value = ''; $('#nick').value = '';
    show('s-pin');
  }
  $('#play-again').addEventListener('click', () => { resetAll(); history.replaceState(null, '', '/'); });
})();
