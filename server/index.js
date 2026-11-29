// HTTP + Socket.IO server. Rooms live in memory (MVP); see README for scaling.
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { Game, T } = require('./game');
const { catalog } = require('./bank');
const { Party } = require('./party');
const media = require('./media');
const content = require('./content');
const QRCode = require('qrcode');

const PORT = Number(process.env.PORT || 3000);
const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false } });

app.use(express.static(path.join(__dirname, '..', 'public'), { setHeaders: (res, file) => {
  // Always revalidate the app shell so new deploys show up without a hard refresh.
  if (/\.(html|js|css)$/.test(file)) res.setHeader('Cache-Control', 'no-cache');
} }));
app.use('/uploads', express.static(content.UPLOADS, { maxAge: '1h' }));
app.get('/m/:token', media.handler);
app.get('/api/catalog', (_req, res) => res.json(catalog()));
app.get('/healthz', (_req, res) => res.json({ ok: true, games: games.size }));
app.get('/qr/:code.svg', async (req, res) => {
  const code = String(req.params.code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const host = `${req.protocol}://${req.get('host')}`;
  const svg = await QRCode.toString(`${host}/?code=${code}`, { type: 'svg', margin: 1, color: { dark: '#050b2eff', light: '#ffffffff' } });
  res.type('image/svg+xml').set('Cache-Control', 'public, max-age=3600').send(svg);
});
require('./admin')(app);

const games = new Map();
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => {
  let c;
  do c = Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
  while (games.has(c));
  return c;
};

const broadcast = (game) => io.to(game.code).emit('state', game.publicState());

function safe(socket, handler) {
  return async (payload, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    try {
      reply({ ok: true, ...(await handler(payload || {})) });
    } catch (e) {
      if (!e.code) console.error(e);
      reply({ ok: false, error: e.code || 'server' });
    }
  };
}

io.on('connection', (socket) => {
  let game = null;
  let playerId = null;
  let watching = null;

  const bind = (g, p) => {
    game = g;
    playerId = p.id;
    socket.join(g.code);
  };
  const me = () => {
    if (!game || !playerId) throw Object.assign(new Error('nogame'), { code: 'nogame' });
    return playerId;
  };

  socket.on('create', safe(socket, ({ name, region, settings, mode }) => {
    const code = makeCode();
    const g = mode === 'party'
      ? new Party({ code, settings, onChange: broadcast })
      : new Game({ code, region, settings, onChange: broadcast });
    games.set(code, g);
    const p = g.addPlayer(name);
    bind(g, p);
    broadcast(g);
    return { code, playerId: p.id, token: p.token };
  }));

  socket.on('join', safe(socket, ({ code, name }) => {
    const g = games.get(String(code || '').toUpperCase().trim());
    if (!g) throw Object.assign(new Error('nogame'), { code: 'nogame' });
    const p = g.addPlayer(name);
    bind(g, p);
    broadcast(g);
    return { code: g.code, playerId: p.id, token: p.token };
  }));

  // Reconnect with the token saved in the browser.
  socket.on('resume', safe(socket, ({ code, playerId: pid, token }) => {
    const g = games.get(String(code || '').toUpperCase());
    const p = g?.players.get(pid);
    if (!g || !p || p.token !== token) throw Object.assign(new Error('nogame'), { code: 'nogame' });
    bind(g, p);
    g.setConnected(p.id, true);
    return { code: g.code, playerId: p.id };
  }));

  // Look up a game before joining (shows region and seats on the join screen).
  socket.on('peek', safe(socket, ({ code }) => {
    const g = games.get(String(code || '').toUpperCase().trim());
    if (!g) throw Object.assign(new Error('nogame'), { code: 'nogame' });
    return { mode: g.mode || 'floor', dj: !!g.settings.dj, region: g.region || null, players: g.players.size, maxPlayers: g.settings.maxPlayers || 24, phase: g.phase };
  }));

  // A TV or laptop showing the shared board: watches the room without being a player.
  socket.on('watch', safe(socket, ({ code }) => {
    const g = games.get(String(code || '').toUpperCase().trim());
    if (!g) throw Object.assign(new Error('nogame'), { code: 'nogame' });
    if (watching) watching.boards = Math.max(0, (watching.boards || 1) - 1);
    game = g; playerId = null; watching = g;
    g.boards = (g.boards || 0) + 1; // phones stay quiet by default while a shared screen plays the sound
    socket.join(g.code);
    g.onChange?.(g);
    socket.emit('state', g.publicState());
    return { code: g.code, mode: g.mode || 'floor' };
  }));
  socket.on('p:buzz', safe(socket, () => { game.buzz(me()); }));
  socket.on('p:team', safe(socket, ({ team }) => { game.setTeam(me(), Number(team)); }));
  socket.on('p:avatar', safe(socket, ({ avatar }) => { game.setAvatar(me(), avatar); }));
  socket.on('p:skip', safe(socket, () => { game.skip(me()); }));
  socket.on('p:judge', safe(socket, ({ correct }) => ({ correct: game.judge(me(), !!correct) })));
  socket.on('p:hint', safe(socket, () => { game.giveHint(me()); }));
  socket.on('p:secret', safe(socket, () => game.secret(me())));

  socket.on('category', safe(socket, ({ categoryId }) => { game.pickCategory(me(), categoryId); }));
  socket.on('settings', safe(socket, (patch) => { game.updateSettings(me(), patch); }));
  socket.on('start', safe(socket, () => { game.start(me()); }));
  socket.on('attack', safe(socket, ({ tileIdx }) => { game.attack(me(), Number(tileIdx)); }));
  socket.on('pass', safe(socket, () => { game.pass(me()); }));
  socket.on('answer', safe(socket, (a) => ({ correct: game.answer(me(), a) })));
  socket.on('skip', safe(socket, () => { game.skip(me()); }));
  socket.on('rematch', safe(socket, () => { game.rematch(me()); }));
  socket.on('react', safe(socket, ({ emoji }) => {
    const allowed = ['👏', '🔥', '😮', '😂', '💪', '🎉'];
    if (!allowed.includes(emoji)) return {};
    if (!game) return {};
    io.to(game.code).emit('reaction', { from: playerId, emoji });
  }));
  socket.on('leave', safe(socket, () => {
    if (game && playerId) {
      socket.leave(game.code);
      game.removePlayer(playerId);
      if (game.phase !== 'lobby') game.setConnected(playerId, false);
    }
    game = null; playerId = null;
  }));

  socket.on('disconnect', () => {
    if (watching) { watching.boards = Math.max(0, (watching.boards || 1) - 1); if (games.has(watching.code)) broadcast(watching); watching = null; }
    if (!game || !playerId) return;
    const g = game, pid = playerId;
    g.setConnected(pid, false);
    // In the lobby, free the seat if they don't come back soon.
    if (g.phase === 'lobby') {
      setTimeout(() => { const p = g.players.get(pid); if (p && !p.connected && g.phase === 'lobby') g.removePlayer(pid); }, T.reconnectGrace);
    }
  });
});

// Clean up abandoned rooms.
setInterval(() => {
  const now = Date.now();
  for (const [code, g] of games) {
    const anyone = [...g.players.values()].some((p) => p.connected);
    if ((!anyone && now - g.lastActivity > 10 * 60 * 1000) || now - g.createdAt > 6 * 3600 * 1000) {
      g.destroy();
      games.delete(code);
    }
  }
}, 60 * 1000).unref();

server.listen(PORT, () => console.log(`Floor game running on http://localhost:${PORT}`));
module.exports = { server, games };
