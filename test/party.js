// Party mode simulation: bots play a full team game over real sockets.
process.env.FLOOR_TEST = '1';
process.env.PARTY_INTRO_MS = '60';
process.env.PARTY_THINK_MS = '150';
process.env.PARTY_TEXT_MS = '400';
process.env.PARTY_ANSWER_MS = '300';
process.env.PARTY_REVEAL_MS = '60';
process.env.PORT = '3997';
process.env.DATA_DIR = require('os').tmpdir() + '/ardi-party-test';
const { io } = require('socket.io-client');
const assert = require('assert');
const { server } = require('../server/index');

const URL = 'http://localhost:3997';
const call = (s, ev, p = {}) => new Promise((r) => s.emit(ev, p, r));
const connect = async () => { const s = io(URL, { transports: ['websocket'], forceNew: true }); await new Promise((r) => s.on('connect', r)); return s; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function run(teams, mode) {
  const bots = [];
  for (let i = 0; i < 4; i++) bots.push({ s: await connect(), name: 'P' + i });
  let state = null;
  const board = await connect();
  const created = await call(bots[0].s, 'create', { mode: 'party', name: 'P0', settings: { teams, rounds: 8, answerMode: mode, categories: ['a_instruments', 'a_retro', 'a_life', 'capitals'] } });
  assert(created.ok, 'create');
  bots[0].id = created.playerId;
  for (const b of bots.slice(1)) { const r = await call(b.s, 'join', { code: created.code, name: b.name }); assert(r.ok, 'join'); b.id = r.playerId; }
  const peek = await call(board, 'peek', { code: created.code });
  assert.strictEqual(peek.mode, 'party');
  board.on('state', (g) => { state = g; });
  assert((await call(board, 'watch', { code: created.code })).ok);
  await sleep(50);
  if (teams) assert.deepStrictEqual(new Set(state.players.map((p) => p.team)).size, teams, 'players spread over teams');
  assert.strictEqual((await call(bots[1].s, 'start')).error, 'host');
  assert((await call(bots[0].s, 'start')).ok);

  const seen = { buzz: 0, correct: 0, wrong: 0, lockedRejected: 0, audio: 0, stagesUsed: new Set() };
  const start = Date.now();
  while (state.phase !== 'finished') {
    if (Date.now() - start > 60000) throw new Error('timeout');
    const g = state;
    if (g.phase === 'listen') {
      if (g.question.audio) {
        seen.audio++;
        // The audio URL must not reveal the answer.
        assert(!/tune_|inst_|retro_|life_|phone_/.test(g.question.audio), 'obfuscated media url');
      }
      if (Math.random() < 0.35) {
        const b = bots[Math.floor(Math.random() * bots.length)];
        const r = await call(b.s, 'p:buzz');
        if (r.ok) {
          seen.buzz++; seen.stagesUsed.add(g.stage);
          const q = state.question;
          const good = Math.random() < 0.55;
          const payload = mode === 'typed' ? { text: good ? q._answer[0] : 'nope' } : { choice: good ? q._correct : (q._correct + 1) % 4 };
          const a = await call(b.s, 'answer', payload);
          assert(a.ok, 'answer ok');
          a.correct ? seen.correct++ : seen.wrong++;
          if (!a.correct) {
            const again = await call(b.s, 'p:buzz');
            if (again.error === 'locked') seen.lockedRejected++;
          }
        }
      }
    }
    await sleep(25);
  }
  const g = state;
  assert.strictEqual(g.history.length, 8, 'all rounds played');
  const sumPlayers = g.players.reduce((n, p) => n + p.score, 0);
  const sumHistory = g.history.reduce((n, h) => n + h.points, 0);
  assert.strictEqual(sumPlayers, sumHistory, 'scores add up');
  if (teams) g.teams.forEach((t, i) => assert.strictEqual(t.score, g.players.filter((p) => p.team === i).reduce((n, p) => n + p.score, 0), 'team score = members'));
  for (const h of g.history) if (h.winner) assert([600, 400, 200, 100, 300, 700, 500, 300, 200, 400].includes(h.points), 'points match a stage (+streak bonus)');
  console.log(`OK party teams=${teams} mode=${mode}:`, { ...seen, stagesUsed: [...seen.stagesUsed] }, 'scores', g.players.map((p) => p.score));
  // rematch back to lobby
  assert((await call(bots[0].s, 'rematch')).ok);
  [...bots.map((b) => b.s), board].forEach((s) => s.close());
}

(async () => {
  await run(2, 'choices');
  await run(0, 'typed');
  server.close();
  process.exit(0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
