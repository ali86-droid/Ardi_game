// End-to-end simulation: N bots play a full game over real sockets.
// Run: npm run simulate   (starts its own server with fast timers)
process.env.FLOOR_TEST = '1';
process.env.FLOOR_SPIN_MS = '150';
process.env.FLOOR_READY_MS = '150';
process.env.FLOOR_RESULT_MS = '150';
process.env.FLOOR_CHOOSE_MS = '2000';
process.env.PORT = process.env.PORT || '3999';

const { io } = require('socket.io-client');
const assert = require('assert');
const { server } = require('../server/index');

const N = Number(process.argv[2] || 5);
const MODE = process.argv[3] || 'choices';
const URL = `http://localhost:${process.env.PORT}`;
const call = (s, ev, p = {}) => new Promise((r) => s.emit(ev, p, r));

async function main() {
  const bots = [];
  for (let i = 0; i < N; i++) {
    const s = io(URL, { transports: ['websocket'], forceNew: true });
    await new Promise((r) => s.on('connect', r));
    bots.push({ s, name: 'Bot' + (i + 1), state: null });
    s.on('state', (g) => { bots[i].state = g; });
  }
  const host = bots[0];
  const created = await call(host.s, 'create', { name: host.name, region: 'sa', settings: { maxPlayers: N, clockSeconds: 10, answerMode: MODE } });
  assert(created.ok, 'create failed');
  host.id = created.playerId;
  for (const b of bots.slice(1)) {
    const r = await call(b.s, 'join', { code: created.code, name: b.name });
    assert(r.ok, 'join failed ' + r.error);
    b.id = r.playerId;
  }
  // Extra player beyond seat count is rejected.
  const extra = io(URL, { transports: ['websocket'], forceNew: true });
  await new Promise((r) => extra.on('connect', r));
  assert.strictEqual((await call(extra, 'join', { code: created.code, name: 'Late' })).error, 'full');
  extra.close();

  const cats = ['sa_places', 'sa_culture', 'capitals', 'flags', 'animals', 'science', 'football', 'arab', 'math'];
  assert.strictEqual((await call(host.s, 'start')).error, 'unpicked');
  for (let i = 0; i < N; i++) assert((await call(bots[i].s, 'category', { categoryId: cats[i % cats.length] })).ok);
  // Duplicate category is blocked by default.
  assert.strictEqual((await call(bots[1].s, 'category', { categoryId: cats[0] })).error, 'taken');
  // Other region's category is blocked.
  assert.strictEqual((await call(bots[1].s, 'category', { categoryId: 'jo_places' })).error, 'category');
  // Non-host cannot start.
  assert.strictEqual((await call(bots[1].s, 'start')).error, 'host');
  assert((await call(host.s, 'start')).ok);

  const stats = { duels: 0, passes: 0, correct: 0, wrong: 0, skips: 0 };
  let lastDuel = null;
  const start = Date.now();
  await new Promise((resolve, reject) => {
    const loop = setInterval(async () => {
      const g = host.state;
      if (!g) return;
      if (Date.now() - start > 120000) { clearInterval(loop); reject(new Error('timeout')); }
      if (g.phase === 'finished') { clearInterval(loop); resolve(); return; }
      if (g.phase === 'choosing') {
        const b = bots.find((x) => x.id === g.challengerId);
        if (b.busy) return; b.busy = true;
        const me = g.players.find((p) => p.id === b.id);
        if (!me.passUsed && Math.random() < 0.2) { if ((await call(b.s, 'pass')).ok) stats.passes++; }
        else await call(b.s, 'attack', { tileIdx: g.targets[Math.floor(Math.random() * g.targets.length)] });
        b.busy = false;
      }
      if (g.phase === 'duel' && g.duel.question) {
        const d = g.duel;
        const key = d.attackerId + d.tileIdx;
        if (key !== lastDuel) { lastDuel = key; stats.duels++; }
        const b = bots.find((x) => x.id === d.active);
        if (b.busy) return; b.busy = true;
        const roll = Math.random();
        if (roll < 0.1) { await call(b.s, 'skip'); stats.skips++; }
        else if (MODE === 'typed') {
          const ok = roll < 0.75;
          const text = ok ? d.question._answer[Math.random() < 0.5 ? 0 : 1] : 'zzz';
          const r = await call(b.s, 'answer', { text });
          if (r.ok) r.correct ? stats.correct++ : stats.wrong++;
        } else {
          const ok = roll < 0.75;
          const choice = ok ? d.question._correct : [0, 1, 2, 3].find((i) => i !== d.question._correct && !d.question.wrong.includes(i));
          const r = await call(b.s, 'answer', { choice });
          if (r.ok) r.correct ? stats.correct++ : stats.wrong++;
        }
        b.busy = false;
      }
    }, 60);
  });

  const g = host.state;
  const owners = new Set(g.grid.tiles.filter(Boolean).map((t) => t.owner));
  assert.strictEqual(owners.size, 1, 'one owner at the end');
  assert.strictEqual([...owners][0], g.winnerId, 'winner owns every tile');
  assert.strictEqual(g.players.filter((p) => p.alive).length, 1);
  assert.strictEqual(stats.duels, N - 1, 'every duel eliminates exactly one player');
  const winner = g.players.find((p) => p.id === g.winnerId);
  console.log(`OK ${MODE}: ${N} players, grid ${g.grid.rows}x${g.grid.cols}, winner ${winner.name} in ${((Date.now() - start) / 1000).toFixed(1)}s`, stats);

  // Rematch returns to the lobby with everyone still seated.
  assert((await call(host.s, 'rematch')).ok);
  await new Promise((r) => setTimeout(r, 100));
  assert.strictEqual(host.state.phase, 'lobby');
  assert.strictEqual(host.state.players.length, N);

  // Reconnect with token works; wrong token fails.
  const s2 = io(URL, { transports: ['websocket'], forceNew: true });
  await new Promise((r) => s2.on('connect', r));
  assert.strictEqual((await call(s2, 'resume', { code: created.code, playerId: bots[N - 1].id, token: 'nope' })).ok, false);
  s2.close();

  bots.forEach((b) => b.s.close());
  server.close();
  process.exit(0);
}
main().catch((e) => { console.error('FAIL', e); process.exit(1); });
