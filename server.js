// Robot School Quiz — сервер онлайн-вікторин.
// Запуск: npm install && npm start  →  http://localhost:3000
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const QRCode = require('qrcode');

// Підхоплюємо .env, якщо він є (без додаткових залежностей)
try {
  const fs = require('fs');
  const envFile = path.join(__dirname, '.env');
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
} catch (_) { /* ignore */ }

const store = require('./lib/store');
const ai = require('./lib/ai');

const PORT = parseInt(process.env.PORT, 10) || 3000;
// Фіксовані облікові дані адміністратора (за вимогою)
const ADMIN_LOGIN = 'robotschool';
const ADMIN_PASSWORD = 'bender2015';

const app = express();
app.set('trust proxy', 1); // коректні IP за проксі хостингу (Render тощо)
app.get('/healthz', (req, res) => res.json({ ok: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use('/fonts/montserrat', express.static(path.join(__dirname, 'node_modules/@fontsource/montserrat')));
app.use('/fonts/nunito', express.static(path.join(__dirname, 'node_modules/@fontsource/nunito')));

// ───────────── Авторизація адміністратора ─────────────
const tokens = new Map(); // token -> expiresAt
const TOKEN_TTL = 1000 * 60 * 60 * 12;
const loginAttempts = new Map(); // ip -> {count, until}

function isAdmin(token) {
  const exp = token && tokens.get(token);
  if (!exp) return false;
  if (exp < Date.now()) { tokens.delete(token); return false; }
  return true;
}
function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!isAdmin(token)) return res.status(401).json({ error: 'Потрібен вхід адміністратора' });
  next();
}
function safeEqual(a, b) {
  const ba = Buffer.from(String(a)); const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

app.post('/api/login', (req, res) => {
  const ip = req.ip;
  const att = loginAttempts.get(ip) || { count: 0, until: 0 };
  if (att.until > Date.now()) return res.status(429).json({ error: 'Забагато спроб. Зачекайте хвилину.' });
  const { login, password } = req.body || {};
  if (safeEqual(String(login || '').trim().toLowerCase(), ADMIN_LOGIN) && safeEqual(password || '', ADMIN_PASSWORD)) {
    loginAttempts.delete(ip);
    const token = crypto.randomBytes(24).toString('hex');
    tokens.set(token, Date.now() + TOKEN_TTL);
    return res.json({ token });
  }
  att.count += 1;
  if (att.count >= 5) { att.until = Date.now() + 60000; att.count = 0; }
  loginAttempts.set(ip, att);
  res.status(401).json({ error: 'Невірний логін або пароль' });
});
app.post('/api/logout', requireAdmin, (req, res) => {
  tokens.delete((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  res.json({ ok: true });
});
app.get('/api/me', requireAdmin, (req, res) => res.json({ ok: true, ai: ai.hasKey(), aiName: ai.providerName() }));

// ───────────── Квізи ─────────────
app.get('/api/quizzes', requireAdmin, (req, res) => {
  res.json(store.list().map(q => ({
    id: q.id, title: q.title, description: q.description, direction: q.direction, cover: q.cover,
    count: q.questions.length, ai: q.ai, updatedAt: q.updatedAt, createdAt: q.createdAt,
    course: q.course || '', courseOrder: q.courseOrder ?? 9999, quizOrder: q.quizOrder || 0, lessons: q.lessons || '', age: q.age || '',
  })));
});
app.get('/api/quizzes/:id', requireAdmin, (req, res) => {
  const q = store.get(req.params.id);
  if (!q) return res.status(404).json({ error: 'Квіз не знайдено' });
  res.json(q);
});
app.post('/api/quizzes', requireAdmin, (req, res) => res.json(store.save(req.body)));
app.put('/api/quizzes/:id', requireAdmin, (req, res) => res.json(store.save({ ...req.body, id: req.params.id })));
app.delete('/api/quizzes/:id', requireAdmin, (req, res) => res.json({ ok: store.remove(req.params.id) }));
app.post('/api/quizzes/:id/duplicate', requireAdmin, (req, res) => {
  const q = store.get(req.params.id);
  if (!q) return res.status(404).json({ error: 'Квіз не знайдено' });
  const copy = JSON.parse(JSON.stringify(q));
  copy.id = store.uid(); copy.title = q.title + ' (копія)'; copy.createdAt = null;
  copy.questions.forEach(x => { x.id = store.uid(); });
  res.json(store.save(copy));
});

// ───────────── ШІ-помічник ─────────────
app.post('/api/generate', requireAdmin, async (req, res) => {
  try { res.json(await ai.generateQuiz(req.body || {})); }
  catch (e) { console.error(e.message); res.status(502).json({ error: e.message, code: e.code || 'error' }); }
});
app.get('/api/ai-status', requireAdmin, async (req, res) => {
  try { res.json(await ai.status(req.query.force === '1')); }
  catch (e) { res.json({ ok: false, message: e.message }); }
});
app.post('/api/regenerate-question', requireAdmin, async (req, res) => {
  try { res.json(await ai.regenerateQuestion(req.body || {})); }
  catch (e) { console.error(e); res.status(500).json({ error: 'Не вдалося згенерувати питання: ' + e.message }); }
});

// ───────────── Допоміжне ─────────────
app.get('/api/qr', async (req, res) => {
  try {
    const svg = await QRCode.toString(String(req.query.data || '').slice(0, 300), {
      type: 'svg', margin: 1, color: { dark: '#0A2A8A', light: '#FFFFFF' },
    });
    res.type('image/svg+xml').send(svg);
  } catch (e) { res.status(400).end(); }
});
function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  }
  return out;
}
app.get('/api/network', (req, res) => res.json({ port: PORT, addresses: lanAddresses() }));
let rooms = new Map();
app.get('/api/game/:pin', (req, res) => {
  const room = rooms.get(String(req.params.pin));
  if (!room || room.state === 'ended') return res.status(404).json({ error: 'Гру з таким кодом не знайдено' });
  res.json({ ok: true, title: room.quiz.title, locked: room.locked, started: room.state !== 'lobby', mode: room.mode });
});

// ───────────── Ігрові кімнати (лише в пам'яті!) ─────────────
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false } });
const game = require('./lib/game')(io, { store, isAdmin });
rooms = game.rooms;

store.init().finally(() => server.listen(PORT, () => {
  const lan = lanAddresses();
  console.log('\nRobot School Quiz запущено!');
  console.log(`   На цьому комп'ютері:   http://localhost:${PORT}`);
  lan.forEach(a => console.log(`   Для учнів у мережі:    http://${a}:${PORT}`));
  console.log(`   Адмін-панель:          http://localhost:${PORT}/admin`);
  console.log(`   Сховище квізів: ${store.storageInfo()}`);
  console.log(`   ШІ-генерація: ${ai.hasKey() ? ai.providerName() + ' (OK)' : 'вбудована база (додайте GEMINI_API_KEY, щоб підключити безкоштовний ШІ)'}\n`);
}));
