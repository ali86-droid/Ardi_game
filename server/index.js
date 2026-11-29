// HTTP + Socket.IO server. Rooms live in memory (MVP); see README for scaling.
const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const { Game, T } = require('./game');
const { catalog } = require('./bank');

const PORT = Number(process.env.PORT || 3000);
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: false } });

app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('/api/catalog', (_req, res) => res.json(catalog()));
app.get('/healthz', (_req, res) => res.json({ ok: true, games: games.size }));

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

  const bind = (g, p) => {
    game = g;
    playerId = p.id;
    socket.join(g.code);
  };
  const me = () => {
    if (!game || !playerId) throw Object.assign(new Error('nogame'), { code: 'nogame' });
    return playerId;
  };

  socket.on('create', safe(socket, ({ name, region, settings }) => {
    const code = makeCode();
    const g = new Game({ code, region, settings, onChange: broadcast });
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
    return { region: g.region, players: g.players.size, maxPlayers: g.settings.maxPlayers, phase: g.phase };
  }));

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
    io.to(game.code).emit('reaction', { from: me(), emoji });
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
