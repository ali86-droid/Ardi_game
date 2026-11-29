// Reconnect window: a duelist who drops pauses the duel; back in time resumes it, too late forfeits.
process.env.FLOOR_SPIN_MS = '100';
process.env.FLOOR_READY_MS = '100';
process.env.FLOOR_RESULT_MS = '100';
process.env.FLOOR_RECONNECT_MS = '800';
process.env.PORT = '3998';
const { io } = require('socket.io-client');
const assert = require('assert');
const { server } = require('../server/index');

const URL = 'http://localhost:3998';
const call = (s, ev, p = {}) => new Promise((r) => s.emit(ev, p, r));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const connect = async () => { const s = io(URL, { transports: ['websocket'], forceNew: true }); await new Promise((r) => s.on('connect', r)); return s; };
const until = async (fn, ms = 5000) => { const end = Date.now() + ms; while (Date.now() < end) { if (fn()) return; await sleep(20); } throw new Error('timed out waiting'); };

async function main() {
  const a = await connect(), b = await connect();
  let state = null;
  a.on('state', (g) => { state = g; });
  b.on('state', (g) => { state = g; });
  const ca = await call(a, 'create', { name: 'A', region: 'jo', settings: { maxPlayers: 2, clockSeconds: 20 } });
  const cb = await call(b, 'join', { code: ca.code, name: 'B' });
  const tokens = { [ca.playerId]: ca, [cb.playerId]: cb };
  await call(a, 'category', { categoryId: 'math' });
  await call(b, 'category', { categoryId: 'capitals' });
  await call(a, 'start');
  await until(() => state?.phase === 'choosing');
  const sockets = { [ca.playerId]: a, [cb.playerId]: b };
  const chal = state.challengerId;
  await call(sockets[chal], 'attack', { tileIdx: state.targets[0] });
  await until(() => state?.phase === 'duel');

  // 1) Drop and come back within the window: duel resumes.
  const other = chal === ca.playerId ? cb.playerId : ca.playerId;
  const dropper = other; // keep socket `a` (the observer) alive when possible
  sockets[dropper].close();
  await until(() => state.duel.pause?.pid === dropper);
  const frozen = state.duel.clocks[chal];
  await sleep(300);
  assert.strictEqual((await call(sockets[chal], 'skip')).error, 'paused');
  const back = await connect();
  back.on('state', (g) => { state = g; });
  const r = await call(back, 'resume', { code: ca.code, playerId: dropper, token: tokens[dropper].token });
  assert(r.ok, 'resume');
  await until(() => state.duel && !state.duel.pause);
  assert(Math.abs(state.duel.clocks[chal] - frozen) < 150, 'clock stayed frozen during the pause');
  sockets[dropper] = back;

  // 2) Drop and stay away: forfeit after the window.
  sockets[dropper].close();
  await until(() => state.phase === 'finished', 4000);
  assert.strictEqual(state.winnerId, chal);
  assert(state.log.some((l) => l.type === 'forfeit' && l.who === dropper));
  console.log('OK reconnect: pause, resume and forfeit all work');
  server.close();
  process.exit(0);
}
main().catch((e) => { console.error('FAIL', e); process.exit(1); });
