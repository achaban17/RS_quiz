// Ігрові кімнати Robot School Quiz (усе лише в пам'яті сервера — після гри видаляється).
// Режими зі спільним темпом: classic, towers. Індивідуальний темп: bug, race, crypto.
const crypto = require('crypto');

const MODES = ['classic', 'towers', 'race', 'bug', 'crypto'];
const PACED = new Set(['race', 'bug', 'crypto']);
const TEAMS = [
  { name: 'Сині Болти', color: '#2F6BFF', icon: 'gear' },
  { name: 'Жовті Шестерні', color: '#FFB020', icon: 'bolt' },
  { name: 'Зелені Чіпи', color: '#18B95C', icon: 'code' },
  { name: 'Червоні Лазери', color: '#FF4D5E', icon: 'target' },
];
const WAIT_TEXT = {
  classic: 'Дивись на екран — таблиця лідерів!',
  towers: 'Дивись на екран — як росте вежа твоєї команди!',
};
const AUTO_SPEED = { fast: [4500, 3000], normal: [7000, 5000], slow: [11000, 7000] };
const TRACK = 1000;
const PASSWORDS = ['ШЕСТЕРНЯ', 'ПІКСЕЛЬ', 'БЛЕНДЕР', 'АРДУЇНО', 'ПІТОН', 'РОБОКІТ', 'ЛАЗЕР', 'КУБИК', 'ЧІП', 'БАЙТ', 'ПРОЦЕСОР', 'ДАТЧИК', 'РАКЕТА', 'ГВИНТИК', 'СЕРВО', 'РЕНДЕР', 'ВЕРТЕКС', 'КОМЕТА', 'МАГНІТ', 'ТУРБО', 'НЕОН', 'КОД', 'ПЛАТА', 'АНТЕНА'];
const AVATAR_LIMITS = { body: 5, color: 12, eyes: 8, mouth: 7, antenna: 6, hat: 10, glasses: 7, neck: 7, hand: 6, bg: 10 };
const BAD_WORDS = ['хуй', 'хуя', 'пизд', 'бля', 'єба', 'еба', 'їба', 'сука', 'нахуй', 'fuck', 'shit', 'bitch', 'дебіл', 'дурак', 'дурень', 'лох', 'гівно', 'говно', 'жоп'];

const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const baseOf = q => (q.points === 'double' ? 2000 : q.points === 'none' ? 0 : 1000);
const norm = s => String(s || '').toLowerCase().replace(/[’'`ʼ"«»().,!?]/g, '').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();

function cleanAvatar(a) {
  const out = {};
  for (const [k, max] of Object.entries(AVATAR_LIMITS)) {
    const n = parseInt(a && a[k], 10);
    out[k] = Number.isInteger(n) && n >= 0 && n < max ? n : 0;
  }
  return out;
}
const cleanNick = n => String(n || '').replace(/[\u0000-\u001F<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
const isBadNick = n => { const low = n.toLowerCase().replace(/[^a-zа-яіїєґ]/g, ''); return BAD_WORDS.some(w => low.includes(w)); };
function shuffledPerm(n) {
  if (n < 2) return [0];
  let p;
  do { p = shuffle([...Array(n).keys()]); } while (p.every((v, i) => v === i));
  return p;
}
function checkAnswer(q, perm, answer) {
  if (q.type === 'quiz' || q.type === 'truefalse') return Number(answer) === q.correct[0];
  if (q.type === 'multi') {
    const sel = Array.isArray(answer) ? [...new Set(answer.map(Number))].sort() : [];
    const cor = [...q.correct].sort();
    return sel.length === cor.length && sel.every((v, i) => v === cor[i]);
  }
  if (q.type === 'order') {
    if (!Array.isArray(answer) || answer.length !== q.options.length) return false;
    return answer.every((displayIdx, pos) => perm[Number(displayIdx)] === pos);
  }
  if (q.type === 'input') { const a = norm(answer); return !!a && q.answers.some(x => norm(x) === a); }
  return false;
}
function correctAnswerView(q) {
  if (q.type === 'input') return { answers: q.answers };
  if (q.type === 'order') return { order: q.options };
  return { correct: q.correct, options: q.options };
}
function questionPayload(q, perm, extra) {
  const base = { qid: q.id, type: q.type, text: q.text, pic: q.pic || '', theme: q.theme || 'auto', time: q.time, points: q.points, serverNow: Date.now(), ...extra };
  if (q.type === 'order') base.options = perm.map(i => q.options[i]);
  else if (q.type !== 'input') base.options = q.options;
  if (q.type === 'multi') base.needed = q.correct.length;
  return base;
}
function sanitizeAnswer(q, answer) {
  if (answer == null) return null;
  if (q.type === 'input') return String(answer).slice(0, 80);
  if (Array.isArray(answer)) return answer.slice(0, 8).map(Number);
  return Number(answer);
}

module.exports = function attachGame(io, { store, isAdmin }) {
  const rooms = new Map();
  const makePin = () => { let pin; do { pin = String(Math.floor(100000 + Math.random() * 900000)); } while (rooms.has(pin)); return pin; };

  function publicPlayer(p) {
    return { id: p.id, nickname: p.nickname, avatar: p.avatar, score: p.score, streak: p.streak, connected: !!p.socketId, team: p.team ?? null };
  }
  function livePlayer(room, p) {
    return { ...publicPlayer(p), pos: Math.round(p.pos || 0), done: p.qi || 0, caught: !!p.caught, finished: !!p.finished, boost: (p.boostUntil || 0) > Date.now(), correct: p.correct || 0 };
  }
  function ranking(room) {
    const list = [...room.players.values()];
    if (room.mode === 'race') return list.sort((a, b) => (b.pos - a.pos) || ((a.finishedAt || 9e15) - (b.finishedAt || 9e15)) || b.score - a.score);
    if (room.mode === 'bug') return list.sort((a, b) => (Number(!!a.caught) - Number(!!b.caught)) || b.score - a.score || b.pos - a.pos);
    return list.sort((a, b) => b.score - a.score || a.joinedAt - b.joinedAt);
  }
  function teamStats(room) {
    const teams = TEAMS.slice(0, room.teamCount).map((t, i) => ({ ...t, id: i, members: 0, total: 0, avg: 0, bricks: 0, mvp: null }));
    for (const p of room.players.values()) {
      const t = teams[p.team]; if (!t) continue;
      t.members += 1; t.total += p.score;
      if (!t.mvp || p.score > t.mvp.score) t.mvp = { nickname: p.nickname, score: p.score, avatar: p.avatar };
    }
    teams.forEach(t => { t.avg = t.members ? Math.round(t.total / t.members) : 0; t.bricks = Math.floor(t.avg / 200); });
    [...teams].sort((a, b) => b.avg - a.avg).forEach((t, i) => { t.rank = i + 1; });
    return teams;
  }
  function pickTeam(room) {
    const counts = TEAMS.slice(0, room.teamCount).map(() => 0);
    for (const p of room.players.values()) if (counts[p.team] != null) counts[p.team] += 1;
    const min = Math.min(...counts);
    const opts = counts.map((c, i) => (c === min ? i : -1)).filter(i => i >= 0);
    return opts[Math.floor(Math.random() * opts.length)];
  }
  const teamPublic = (room, idx) => (room.mode === 'towers' && TEAMS[idx] ? { id: idx, ...TEAMS[idx] } : null);
  const emitLobby = room => io.to(room.hostRoom).emit('host:players', [...room.players.values()].map(publicPlayer));
  const toPlayer = (p, ev, data) => { if (p.socketId) io.to(p.socketId).emit(ev, data); };

  // ═════════════ СПІЛЬНИЙ ТЕМП (classic, towers) ═════════════
  function questionForClients(room) {
    const q = room.quiz.questions[room.qIndex];
    return questionPayload(q, room.perm, { index: room.qIndex, total: room.quiz.questions.length, endsAt: room.qEndsAt, startsAt: room.qStartedAt });
  }
  function startQuestion(room) {
    clearTimeout(room.timer);
    const q = room.quiz.questions[room.qIndex];
    room.state = 'question';
    room.answers = new Map();
    room.perm = q.type === 'order' ? shuffledPerm(q.options.length) : null;
    room.qStartedAt = Date.now() + 3000;
    room.qEndsAt = room.qStartedAt + q.time * 1000;
    const payload = questionForClients(room);
    io.to(room.hostRoom).emit('host:question', payload);
    io.to(room.playersRoom).emit('game:question', payload);
    room.timer = setTimeout(() => revealQuestion(room), room.qEndsAt - Date.now() + 400);
  }
  function revealQuestion(room) {
    if (room.state !== 'question') return;
    clearTimeout(room.timer);
    room.state = 'reveal';
    const q = room.quiz.questions[room.qIndex];
    const base = baseOf(q), total = q.time * 1000;
    const stats = { counts: q.type === 'input' || q.type === 'order' ? [0, 0] : q.options.map(() => 0), correct: 0, answered: 0, inputs: {} };
    for (const p of room.players.values()) {
      const a = room.answers.get(p.id);
      let ok = false, gained = 0;
      if (a) {
        stats.answered += 1;
        ok = checkAnswer(q, room.perm, a.answer);
        if (q.type === 'quiz' || q.type === 'truefalse') { const i = Number(a.answer); if (stats.counts[i] != null) stats.counts[i] += 1; }
        else if (q.type === 'multi') (Array.isArray(a.answer) ? a.answer : []).forEach(i => { if (stats.counts[i] != null) stats.counts[i] += 1; });
        else stats.counts[ok ? 0 : 1] += 1;
        if (q.type === 'input') { const k = String(a.answer).trim().slice(0, 30); if (k) stats.inputs[k] = (stats.inputs[k] || 0) + 1; }
        if (ok) {
          const t = Math.min(Math.max(a.at - room.qStartedAt, 0), total);
          gained = Math.round(base * (1 - 0.5 * (t / total)));
          p.streak += 1;
          if (p.streak >= 2 && base > 0) gained += Math.min(100 * (p.streak - 1), 500);
          stats.correct += 1;
        } else p.streak = 0;
      } else p.streak = 0;
      p.score += gained;
      p.last = { ok, gained, answered: !!a };
    }
    const teams = room.mode === 'towers' ? teamStats(room) : null;
    const rank = ranking(room);
    rank.forEach((p, i) => { p.rank = i + 1; });
    const view = correctAnswerView(q);
    stats.inputs = Object.entries(stats.inputs).sort((a, b) => b[1] - a[1]).slice(0, 6);
    io.to(room.hostRoom).emit('host:reveal', { index: room.qIndex, stats, answer: view, fact: q.fact, total: room.players.size });
    for (const p of room.players.values()) {
      const ahead = p.rank > 1 ? rank[p.rank - 2] : null;
      const mi = {};
      if (teams) { const t = teams[p.team]; if (t) Object.assign(mi, { team: { id: t.id, name: t.name, color: t.color, icon: t.icon }, teamRank: t.rank, teams: teams.length, bricks: Math.round(p.last.gained / 200) }); }
      toPlayer(p, 'game:result', {
        ok: p.last.ok, answered: p.last.answered, gained: p.last.gained, score: p.score, streak: p.streak, rank: p.rank,
        players: room.players.size, behind: ahead ? { nickname: ahead.nickname, diff: ahead.score - p.score } : null,
        answer: view, fact: q.fact, type: q.type, mode: room.mode, modeInfo: mi,
      });
    }
    if (room.auto) room.timer = setTimeout(() => showLeaderboard(room), AUTO_SPEED[room.autoSpeed][0]);
  }
  function showLeaderboard(room) {
    clearTimeout(room.timer);
    if (room.qIndex >= room.quiz.questions.length - 1) return finishGame(room);
    room.state = 'leaderboard';
    const scene = room.mode === 'towers' ? { teams: teamStats(room) } : null;
    io.to(room.hostRoom).emit('host:leaderboard', { top: ranking(room).slice(0, 5).map(publicPlayer), index: room.qIndex, total: room.quiz.questions.length, mode: room.mode, scene });
    io.to(room.playersRoom).emit('game:wait', { text: WAIT_TEXT[room.mode] || WAIT_TEXT.classic });
    if (room.auto) room.timer = setTimeout(() => { room.qIndex += 1; startQuestion(room); }, AUTO_SPEED[room.autoSpeed][1]);
  }

  // ═════════════ ІНДИВІДУАЛЬНИЙ ТЕМП (bug, race, crypto) ═════════════
  function bugPos(room, now = Date.now()) {
    const b = room.bug; if (!b) return -9999;
    return b.startPos + Math.max(0, now - b.start) / 1000 * b.speed;
  }
  function startPaced(room) {
    const N = room.quiz.questions.length;
    room.state = 'live';
    room.startedAt = Date.now();
    room.step = room.mode === 'race' ? TRACK / (N * 0.8) : TRACK / N;
    const perQ = room.quiz.questions.reduce((s, q) => s + 0.5 * q.time + 3.4, 0); // очікуваний час середнього гравця
    if (room.mode === 'bug') room.bug = { start: room.startedAt + 9000, startPos: -140, speed: (TRACK + 140) / (perQ * 1.1) };
    if (room.mode === 'crypto') room.endsAt = room.startedAt + room.minutes * 60000;
    else room.endsAt = room.startedAt + Math.round(perQ * 2.2 + 60) * 1000; // страховка, щоб гра не тривала вічно
    room.feed = [];
    for (const p of room.players.values()) initPacedPlayer(room, p, true);
    io.to(room.hostRoom).emit('host:live-start', liveSnapshot(room));
    room.tick = setInterval(() => pacedTick(room), 250);
  }
  function initPacedPlayer(room, p, atStart) {
    Object.assign(p, { qi: 0, correct: 0, pos: 0, streak: 0, caught: false, finished: false, order: shuffle(room.quiz.questions.map((_, i) => i)), cur: null, awaiting: false });
    if (room.mode === 'bug' && !atStart) p.pos = Math.max(0, bugPos(room) + room.step * 1.5);
    if (room.mode === 'crypto') {
      p.score = 0; p.password = null; p.pwOptions = shuffle(PASSWORDS).slice(0, 3);
      toPlayer(p, 'game:password', { options: p.pwOptions, minutes: room.minutes });
      clearTimeout(p.pwTimer);
      p.pwTimer = setTimeout(() => { if (!p.password) setPassword(room, p, p.pwOptions[0]); }, 20000);
    } else sendNext(room, p, atStart ? 3000 : 1200);
  }
  function setPassword(room, p, word) {
    if (p.password || !p.pwOptions || !p.pwOptions.includes(word)) return false;
    p.password = word; clearTimeout(p.pwTimer);
    sendNext(room, p, 1500);
    return true;
  }
  function sendNext(room, p, delay = 700) {
    clearTimeout(p.timer); clearTimeout(p.nextTimer);
    p.awaiting = false; p.pendingChest = false; p.hack = null;
    if (room.state !== 'live') return;
    const N = room.quiz.questions.length;
    if (room.mode !== 'crypto' && p.qi >= N) return finishPlayer(room, p);
    if (room.mode === 'crypto' && p.qi > 0 && p.qi % N === 0 && p.order.length <= p.qi) p.order = p.order.concat(shuffle(room.quiz.questions.map((_, i) => i)));
    const qIdx = p.order[p.qi % p.order.length] ?? 0;
    const q = room.quiz.questions[qIdx];
    const startsAt = Date.now() + delay;
    p.cur = { qIdx, perm: q.type === 'order' ? shuffledPerm(q.options.length) : null, startsAt, endsAt: startsAt + q.time * 1000, answered: false };
    toPlayer(p, 'game:question', questionPayload(q, p.cur.perm, { index: p.qi, total: room.mode === 'crypto' ? 0 : N, startsAt, endsAt: p.cur.endsAt, paced: true }));
    p.timer = setTimeout(() => pacedAnswer(room, p, null, true), p.cur.endsAt - Date.now() + 700);
  }
  function pacedAnswer(room, p, answer, timeout) {
    if (room.state !== 'live' || !p.cur || p.cur.answered) return;
    clearTimeout(p.timer);
    p.cur.answered = true;
    const q = room.quiz.questions[p.cur.qIdx];
    const now = Date.now();
    const ok = !timeout && checkAnswer(q, p.cur.perm, sanitizeAnswer(q, answer));
    const base = baseOf(q), total = q.time * 1000;
    let gained = 0, event = '', boost = false;
    p.qi += 1;
    if (ok) {
      p.correct += 1; p.streak += 1;
      boost = p.streak % 3 === 0;
      if (room.mode !== 'crypto') {
        const t = Math.min(Math.max(now - p.cur.startsAt, 0), total);
        gained = Math.round(base * (1 - 0.5 * t / total)) + (p.streak >= 2 && base ? Math.min(100 * (p.streak - 1), 500) : 0);
        p.score += gained;
      }
    } else p.streak = 0;

    if (room.mode === 'bug') {
      const bp = bugPos(room, now);
      if (ok) {
        let move = room.step * (boost ? 1.6 : 1);
        if (p.caught) { p.caught = false; p.pos = Math.max(p.pos, bp) + move; event = 'freed'; }
        else { p.pos += move; event = boost ? 'boost' : 'run'; }
      } else if (!p.caught) { p.pos += room.step * 0.3; event = 'stumble'; }
      else event = 'stuck';
      p.pos = Math.min(p.pos, TRACK);
    } else if (room.mode === 'race') {
      if (ok) { p.pos = Math.min(TRACK, p.pos + room.step * (boost ? 1.6 : 1)); event = boost ? 'boost' : 'fly'; }
      else { p.pos = Math.max(0, p.pos - room.step * 0.2); event = 'asteroid'; }
      if (p.pos >= TRACK && !p.arrivedAt) { p.arrivedAt = now; p.finishedAt = now; event = 'arrived'; }
    } else if (room.mode === 'crypto') {
      event = ok ? 'chest' : 'miss';
      if (ok) p.pendingChest = true;
    }
    if (boost) p.boostUntil = now + 2600;

    const N = room.quiz.questions.length;
    const last = room.mode !== 'crypto' && (p.qi >= N || (room.mode === 'race' && p.pos >= TRACK));
    toPlayer(p, 'game:result', {
      paced: true, ok, answered: !timeout, gained, score: p.score, streak: p.streak, boost, event, type: q.type, mode: room.mode,
      answer: correctAnswerView(q), fact: q.fact, last, done: p.qi, total: room.mode === 'crypto' ? 0 : N,
      modeInfo: { pos: p.pos / TRACK, caught: !!p.caught, coins: p.score, chest: !!p.pendingChest },
    });
    io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, p), event, ok });
    // якщо учень не натисне «Далі» — продовжуємо самі
    clearTimeout(p.nextTimer);
    p.awaiting = true;
    p.nextTimer = setTimeout(() => {
      if (!p.awaiting) return;
      if (room.mode === 'crypto' && p.pendingChest) openChest(room, p, Math.floor(Math.random() * 3), true);
      if (last) finishPlayer(room, p); else sendNext(room, p);
    }, room.mode === 'crypto' ? 20000 : 7000);
    if (last && room.mode === 'race') p.finished = true;
  }
  function finishPlayer(room, p) {
    clearTimeout(p.timer); clearTimeout(p.nextTimer);
    if (p.finishedDone) return;
    p.finished = true; p.finishedDone = true; p.awaiting = false;
    p.finishedAt = p.finishedAt || Date.now();
    if (room.mode === 'bug' && !p.caught) p.pos = TRACK;
    const rank = ranking(room);
    toPlayer(p, 'game:finished', { mode: room.mode, caught: !!p.caught, score: p.score, rank: rank.indexOf(p) + 1, players: rank.length, pos: p.pos / TRACK });
    io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, p), event: room.mode === 'bug' ? (p.caught ? 'lost' : 'safe') : 'landed' });
    checkPacedEnd(room);
  }
  function checkPacedEnd(room) {
    if (room.mode === 'crypto') return;
    const active = [...room.players.values()].filter(x => !x.finished && x.socketId);
    if (!active.length && !room.ending) { room.ending = true; setTimeout(() => finishGame(room), 3500); }
  }
  function pacedTick(room) {
    if (room.state !== 'live') return;
    const now = Date.now();
    if (now >= room.endsAt) return finishGame(room);
    if (room.mode === 'bug') {
      const bp = bugPos(room, now);
      for (const p of room.players.values()) {
        if (p.finished || p.caught || bp < p.pos) continue;
        p.caught = true; p.streak = 0;
        toPlayer(p, 'game:caught', {});
        io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, p), event: 'caught' });
      }
      if (bp > TRACK + 60 && !room.ending) { room.ending = true; setTimeout(() => finishGame(room), 2500); }
    }
  }
  function liveSnapshot(room) {
    return {
      mode: room.mode, serverNow: Date.now(), startedAt: room.startedAt, endsAt: room.endsAt, track: TRACK, total: room.quiz.questions.length,
      bug: room.bug || null, minutes: room.minutes, feed: (room.feed || []).slice(-8),
      players: [...room.players.values()].map(p => livePlayer(room, p)),
    };
  }

  // ── Кібер-злам: скриньки та злам паролів ──
  function openChest(room, p, i, auto) {
    if (!p.pendingChest) return null;
    p.pendingChest = false;
    const base = 15 + 5 * Math.min(p.correct, 20);
    const others = [...room.players.values()].filter(x => x !== p && x.score > 0 && x.password);
    const table = [['gain', 30], ['gain2', 18], ['gain3', 7], ['x2', 6], ['hack', others.length ? 24 : 0], ['nothing', 9], ['lose', 6]];
    let r = Math.random() * table.reduce((s, x) => s + x[1], 0), kind = 'gain';
    for (const [k, w] of table) { if ((r -= w) < 0) { kind = k; break; } }
    let amount = 0;
    if (kind === 'gain') amount = base;
    if (kind === 'gain2') amount = base * 2;
    if (kind === 'gain3') amount = base * 3;
    if (kind === 'x2') { amount = Math.max(p.score, base); }
    if (kind === 'lose') amount = -Math.floor(p.score * 0.25);
    p.score = Math.max(0, p.score + amount);
    const rewards = shuffle(['gain', 'gain2', 'gain3', 'x2', 'hack', 'nothing', 'lose'].filter(k => k !== kind)).slice(0, 2);
    const reveal = [0, 1, 2].map(j => (j === i ? kind : rewards.pop()));
    const res = { kind, amount, coins: p.score, reveal, pick: i };
    if (kind === 'hack') {
      p.hack = { stage: 'target' };
      res.targets = others.sort((a, b) => b.score - a.score).slice(0, 8).map(x => ({ id: x.id, nickname: x.nickname, avatar: x.avatar, coins: x.score }));
    }
    if (kind !== 'nothing' && kind !== 'hack') feedPush(room, { kind, who: p.nickname, amount });
    io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, p), event: kind });
    if (auto) toPlayer(p, 'game:reward', res);
    return res;
  }
  function feedPush(room, item) {
    item.at = Date.now();
    room.feed.push(item); if (room.feed.length > 40) room.feed.shift();
    io.to(room.hostRoom).emit('host:feed', item);
  }

  // ═════════════ КІНЕЦЬ ГРИ ═════════════
  function finishGame(room) {
    if (room.state === 'ended') return;
    clearTimeout(room.timer); clearInterval(room.tick);
    room.state = 'ended';
    for (const p of room.players.values()) { clearTimeout(p.timer); clearTimeout(p.nextTimer); clearTimeout(p.pwTimer); }
    const rank = ranking(room);
    const podium = rank.slice(0, 5).map(p => ({ ...publicPlayer(p), caught: !!p.caught, pos: p.pos }));
    const teams = room.mode === 'towers' ? teamStats(room) : null;
    const extraHost = room.mode === 'bug' ? { escaped: rank.filter(p => !p.caught).length } : {};
    io.to(room.hostRoom).emit('host:end', { podium, players: room.players.size, mode: room.mode, scene: teams ? { teams } : null, ...extraHost, live: PACED.has(room.mode) ? liveSnapshot(room) : null });
    rank.forEach((p, i) => {
      const extra = {};
      if (teams) { const t = teams[p.team]; if (t) extra.team = { name: t.name, color: t.color, icon: t.icon, rank: t.rank, teams: teams.length, avg: t.avg }; }
      if (room.mode === 'bug') extra.caught = !!p.caught;
      toPlayer(p, 'game:end', { rank: i + 1, score: p.score, players: rank.length, podium: podium.slice(0, 3), mode: room.mode, ...extra });
    });
    destroyRoom(room, 1500);
  }
  function destroyRoom(room, delay = 0) {
    setTimeout(() => {
      clearTimeout(room.timer); clearTimeout(room.hostGone); clearInterval(room.tick);
      for (const p of room.players.values()) { clearTimeout(p.timer); clearTimeout(p.nextTimer); clearTimeout(p.pwTimer); }
      io.in(room.playersRoom).socketsLeave(room.playersRoom);
      io.in(room.hostRoom).socketsLeave(room.hostRoom);
      room.players.clear();
      rooms.delete(room.pin);
    }, delay);
  }

  // ═════════════ ПОДІЇ ═════════════
  io.on('connection', socket => {
    socket.on('host:create', ({ token, quizId, auto, speed, mode, teams, minutes } = {}, ack = () => {}) => {
      if (!isAdmin(token)) return ack({ error: 'Потрібен вхід адміністратора' });
      const quiz = store.get(quizId);
      if (!quiz) return ack({ error: 'Квіз не знайдено' });
      const playable = quiz.questions.filter(q => q.text.trim());
      if (!playable.length) return ack({ error: 'У квізі немає жодного питання' });
      const pin = makePin();
      const room = {
        pin, quiz: { ...quiz, questions: playable.map(x => ({ ...x, theme: quiz.theme || 'auto' })) }, players: new Map(), state: 'lobby', qIndex: 0,
        auto: !!auto, autoSpeed: AUTO_SPEED[speed] ? speed : 'normal',
        locked: false, hostSocket: socket.id, hostRoom: 'h:' + pin, playersRoom: 'p:' + pin, createdAt: Date.now(),
        mode: MODES.includes(mode) ? mode : 'classic', teamCount: Math.max(2, Math.min(4, parseInt(teams, 10) || 2)),
        minutes: Math.max(2, Math.min(20, parseInt(minutes, 10) || 7)),
      };
      rooms.set(pin, room);
      socket.join(room.hostRoom);
      socket.data.hostPin = pin;
      ack({ pin, title: quiz.title, total: playable.length, mode: room.mode, teams: TEAMS.slice(0, room.teamCount), paced: PACED.has(room.mode), minutes: room.minutes });
    });

    socket.on('host:resume', ({ token, pin } = {}, ack = () => {}) => {
      const room = rooms.get(String(pin));
      if (!room || !isAdmin(token)) return ack({ error: 'Гру не знайдено' });
      clearTimeout(room.hostGone);
      room.hostSocket = socket.id; socket.join(room.hostRoom); socket.data.hostPin = room.pin;
      ack({ pin: room.pin, title: room.quiz.title, total: room.quiz.questions.length, state: room.state, mode: room.mode, teams: TEAMS.slice(0, room.teamCount), paced: PACED.has(room.mode), minutes: room.minutes, auto: room.auto, speed: room.autoSpeed });
      emitLobby(room);
      if (room.state === 'question') {
        socket.emit('host:question', questionForClients(room));
        socket.emit('host:answered', { count: room.answers.size, total: room.players.size });
      }
      if (room.state === 'live') socket.emit('host:live-start', liveSnapshot(room));
    });

    const hostRoomOf = () => { const room = rooms.get(socket.data.hostPin); return room && room.hostSocket === socket.id ? room : null; };

    socket.on('host:start', () => {
      const room = hostRoomOf();
      if (!room || room.state !== 'lobby' || !room.players.size) return;
      if (PACED.has(room.mode)) startPaced(room);
      else { room.qIndex = 0; startQuestion(room); }
    });
    socket.on('host:skip', () => { const room = hostRoomOf(); if (room) revealQuestion(room); });
    socket.on('host:next', () => {
      const room = hostRoomOf(); if (!room) return;
      if (room.state === 'reveal') showLeaderboard(room);
      else if (room.state === 'leaderboard') { room.qIndex += 1; startQuestion(room); }
    });
    socket.on('host:auto', v => {
      const room = hostRoomOf(); if (!room) return;
      const o = typeof v === 'object' && v ? v : { on: !!v };
      if (o.on != null) room.auto = !!o.on;
      if (AUTO_SPEED[o.speed]) room.autoSpeed = o.speed;
      // якщо ввімкнули під час показу результатів — одразу плануємо перехід
      if (room.auto && (room.state === 'reveal' || room.state === 'leaderboard')) {
        clearTimeout(room.timer);
        room.timer = setTimeout(() => (room.state === 'reveal' ? showLeaderboard(room) : (room.qIndex += 1, startQuestion(room))), 2500);
      } else if (!room.auto && (room.state === 'reveal' || room.state === 'leaderboard')) clearTimeout(room.timer);
    });
    socket.on('host:lock', v => { const room = hostRoomOf(); if (room) room.locked = !!v; });
    socket.on('host:kick', playerId => {
      const room = hostRoomOf(); if (!room) return;
      const p = room.players.get(playerId); if (!p) return;
      clearTimeout(p.timer); clearTimeout(p.nextTimer); clearTimeout(p.pwTimer);
      if (p.socketId) { io.to(p.socketId).emit('game:kicked'); io.sockets.sockets.get(p.socketId)?.leave(room.playersRoom); }
      room.players.delete(playerId);
      emitLobby(room);
    });
    socket.on('host:end', () => {
      const room = hostRoomOf(); if (!room) return;
      if (room.state === 'lobby') { io.to(room.playersRoom).emit('game:closed'); destroyRoom(room); }
      else finishGame(room);
    });

    // ── Учень ──
    socket.on('player:join', ({ pin, nickname, avatar } = {}, ack = () => {}) => {
      const room = rooms.get(String(pin || '').trim());
      if (!room || room.state === 'ended') return ack({ error: 'Гру з таким кодом не знайдено' });
      if (room.locked) return ack({ error: 'Учитель закрив вхід до гри' });
      const nick = cleanNick(nickname);
      if (nick.length < 2) return ack({ error: 'Нікнейм має містити хоча б 2 символи' });
      if (isBadNick(nick)) return ack({ error: 'Обери, будь ласка, інший нікнейм' });
      if ([...room.players.values()].some(p => p.nickname.toLowerCase() === nick.toLowerCase())) return ack({ error: 'Такий нікнейм уже є в грі — додай до нього щось своє!' });
      if (room.players.size >= 200) return ack({ error: 'У грі вже забагато гравців' });
      const id = crypto.randomBytes(8).toString('hex');
      const player = { id, nickname: nick, avatar: cleanAvatar(avatar), score: 0, streak: 0, pos: 0, joinedAt: Date.now(), socketId: socket.id };
      if (room.mode === 'towers') player.team = pickTeam(room);
      room.players.set(id, player);
      socket.join(room.playersRoom);
      socket.data.pin = room.pin; socket.data.playerId = id;
      ack({ ok: true, playerId: id, title: room.quiz.title, state: room.state, mode: room.mode, team: teamPublic(room, player.team), paced: PACED.has(room.mode) });
      emitLobby(room);
      if (room.state === 'question') socket.emit('game:question', questionForClients(room));
      else if (room.state === 'live') { initPacedPlayer(room, player, false); io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, player), event: 'join' }); }
      else if (room.state !== 'lobby') socket.emit('game:wait', { text: 'Ти в грі! Наступне питання вже скоро…' });
    });

    socket.on('player:rejoin', ({ pin, playerId } = {}, ack = () => {}) => {
      const room = rooms.get(String(pin));
      const p = room && room.players.get(playerId);
      if (!p || room.state === 'ended') return ack({ error: 'gone' });
      p.socketId = socket.id;
      socket.join(room.playersRoom);
      socket.data.pin = room.pin; socket.data.playerId = p.id;
      ack({ ok: true, nickname: p.nickname, avatar: p.avatar, score: p.score, title: room.quiz.title, state: room.state, mode: room.mode, team: teamPublic(room, p.team), paced: PACED.has(room.mode) });
      emitLobby(room);
      if (room.state === 'question' && !room.answers.has(p.id)) socket.emit('game:question', questionForClients(room));
      else if (room.state === 'live') {
        if (p.finished) socket.emit('game:finished', { mode: room.mode, caught: !!p.caught, score: p.score, rank: ranking(room).indexOf(p) + 1, players: room.players.size, pos: p.pos / TRACK });
        else if (room.mode === 'crypto' && !p.password) socket.emit('game:password', { options: p.pwOptions, minutes: room.minutes });
        else if (p.cur && !p.cur.answered) {
          const q = room.quiz.questions[p.cur.qIdx];
          socket.emit('game:question', questionPayload(q, p.cur.perm, { index: p.qi, total: room.mode === 'crypto' ? 0 : room.quiz.questions.length, startsAt: p.cur.startsAt, endsAt: p.cur.endsAt, paced: true }));
        } else sendNext(room, p, 800);
      } else if (room.state !== 'lobby') socket.emit('game:wait', { text: 'З поверненням! Чекаємо наступне питання…' });
    });

    socket.on('player:avatar', avatar => {
      const room = rooms.get(socket.data.pin);
      const p = room && room.players.get(socket.data.playerId);
      if (!p) return;
      p.avatar = cleanAvatar(avatar);
      emitLobby(room);
    });

    const me = () => { const room = rooms.get(socket.data.pin); const p = room && room.players.get(socket.data.playerId); return p ? { room, p } : {}; };

    socket.on('player:answer', ({ answer } = {}, ack = () => {}) => {
      const { room, p } = me();
      if (!room) return ack({ error: 'late' });
      if (room.state === 'live') {
        if (!p.cur || p.cur.answered) return ack({ error: 'dup' });
        if (Date.now() > p.cur.endsAt + 800) return ack({ error: 'late' });
        ack({ ok: true });
        return pacedAnswer(room, p, answer, false);
      }
      if (room.state !== 'question') return ack({ error: 'late' });
      if (room.answers.has(p.id)) return ack({ error: 'dup' });
      const now = Date.now();
      if (now > room.qEndsAt + 500) return ack({ error: 'late' });
      const q = room.quiz.questions[room.qIndex];
      room.answers.set(p.id, { answer: sanitizeAnswer(q, answer), at: now });
      ack({ ok: true });
      io.to(room.hostRoom).emit('host:answered', { count: room.answers.size, total: room.players.size });
      const connected = [...room.players.values()].filter(x => x.socketId).length;
      if (room.answers.size >= connected) setTimeout(() => revealQuestion(room), 600);
    });

    socket.on('player:next', () => {
      const { room, p } = me();
      if (!room || room.state !== 'live' || !p.awaiting) return;
      if (room.mode === 'crypto' && p.pendingChest) return;
      const N = room.quiz.questions.length;
      if (room.mode !== 'crypto' && (p.qi >= N || (room.mode === 'race' && p.pos >= TRACK))) finishPlayer(room, p);
      else sendNext(room, p);
    });

    socket.on('player:password', (word, ack = () => {}) => {
      const { room, p } = me();
      if (!room || room.mode !== 'crypto') return ack({ ok: false });
      ack({ ok: setPassword(room, p, String(word || '')) });
    });
    socket.on('player:chest', (i, ack = () => {}) => {
      const { room, p } = me();
      if (!room || room.state !== 'live' || room.mode !== 'crypto') return ack({ error: 'no' });
      const res = openChest(room, p, Math.max(0, Math.min(2, parseInt(i, 10) || 0)), false);
      ack(res || { error: 'no' });
    });
    socket.on('player:hack-target', (targetId, ack = () => {}) => {
      const { room, p } = me();
      if (!room || !p.hack || p.hack.stage !== 'target') return ack({ error: 'no' });
      const t = room.players.get(targetId);
      if (!t || t === p || !t.password) return ack({ error: 'no' });
      p.hack = { stage: 'guess', target: t.id };
      const options = shuffle([t.password, ...shuffle(PASSWORDS.filter(w => w !== t.password)).slice(0, 3)]);
      ack({ options, nickname: t.nickname });
    });
    socket.on('player:hack-guess', (word, ack = () => {}) => {
      const { room, p } = me();
      if (!room || !p.hack || p.hack.stage !== 'guess') return ack({ error: 'no' });
      const t = room.players.get(p.hack.target);
      p.hack = { stage: 'done' };
      if (!t) return ack({ ok: false, coins: p.score });
      if (String(word) === t.password) {
        const stolen = t.score > 0 ? Math.max(1, Math.round(t.score * rand(0.1, 0.3))) : 0;
        t.score -= stolen; p.score += stolen;
        toPlayer(t, 'game:hacked', { by: p.nickname, amount: stolen, coins: t.score });
        feedPush(room, { kind: 'hacked', who: p.nickname, target: t.nickname, amount: stolen });
        io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, t), event: 'robbed' });
        io.to(room.hostRoom).emit('host:live', { p: livePlayer(room, p), event: 'hack-ok' });
        return ack({ ok: true, stolen, coins: p.score, nickname: t.nickname });
      }
      feedPush(room, { kind: 'hack-fail', who: p.nickname, target: t.nickname });
      toPlayer(t, 'game:defended', { by: p.nickname });
      ack({ ok: false, coins: p.score, nickname: t.nickname, right: null });
    });

    socket.on('player:leave', () => leavePlayer(true));
    socket.on('disconnect', () => {
      leavePlayer(false);
      const room = rooms.get(socket.data.hostPin);
      if (room && room.hostSocket === socket.id) {
        room.hostGone = setTimeout(() => { io.to(room.playersRoom).emit('game:closed'); destroyRoom(room); }, 120000);
      }
    });
    function leavePlayer(forever) {
      const { room, p } = me();
      if (!p || p.socketId !== socket.id) return;
      if (forever || room.state === 'lobby') { clearTimeout(p.timer); clearTimeout(p.nextTimer); clearTimeout(p.pwTimer); room.players.delete(p.id); }
      else p.socketId = null;
      socket.data.pin = null;
      emitLobby(room);
      if (room.state === 'live') checkPacedEnd(room);
    }
  });

  setInterval(() => { for (const room of rooms.values()) if (Date.now() - room.createdAt > 4 * 3600 * 1000) destroyRoom(room); }, 10 * 60 * 1000);
  return { rooms };
};
