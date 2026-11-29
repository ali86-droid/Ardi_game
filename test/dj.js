// DJ الشلة mode + copyright gate.
process.env.FLOOR_TEST = '1';
process.env.PARTY_INTRO_MS = '60';
process.env.PARTY_DJ_INTRO_MS = '80';
process.env.PARTY_DJ_STAGE_MS = '120';
process.env.PARTY_ANSWER_HOST_MS = '300';
process.env.PARTY_REVEAL_MS = '60';
process.env.PORT = '3996';
process.env.DATA_DIR = require('os').tmpdir() + '/ardi-dj-test-' + Date.now();
const { io } = require('socket.io-client');
const assert = require('assert');
const { server } = require('../server/index');
const content = require('../server/content');

const URL = 'http://localhost:3996';
const call = (s, ev, p = {}) => new Promise((r) => s.emit(ev, p, r));
const connect = async () => { const s = io(URL, { transports: ['websocket'], forceNew: true }); await new Promise((r) => s.on('connect', r)); return s; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function dj() {
  const bots = [];
  for (let i = 0; i < 4; i++) bots.push({ s: await connect() });
  let state = null;
  bots[1].s.on('state', (g) => { state = g; });
  const c = await call(bots[0].s, 'create', { mode: 'party', name: 'DJ', settings: { dj: true, teams: 2, rounds: 6 } });
  assert(c.ok);
  for (const b of bots.slice(1)) assert((await call(b.s, 'join', { code: c.code, name: 'P' })).ok);
  await sleep(40);
  assert(state.dj, 'dj flag');
  assert(state.settings.categories.every((id) => id.startsWith('dj_')), 'dj categories only');
  assert((await call(bots[0].s, 'start')).ok);
  const seen = { hints: 0, judged: 0, secretsDenied: 0, djBuzzDenied: 0 };
  const t0 = Date.now();
  let lastRound = 0;
  while (state.phase !== 'finished') {
    if (Date.now() - t0 > 30000) throw new Error('timeout');
    const g = state;
    if (g.round !== lastRound && g.phase !== 'lobby') {
      lastRound = g.round;
      const sec = await call(bots[0].s, 'p:secret');
      assert(sec.ok && sec.answer && sec.answer[0], 'host sees the card');
      if ((await call(bots[2].s, 'p:secret')).error === 'host') seen.secretsDenied++;
    }
    if (g.phase === 'listen') {
      assert(!g.question.answer, 'answer hidden from players');
      if (!g.question.hint) assert(!g.question.clue, 'artist hidden until hint');
      if ((await call(bots[0].s, 'p:buzz')).error === 'dj') seen.djBuzzDenied++;
      if (!g.question.hint && Math.random() < .3) { if ((await call(bots[0].s, 'p:hint')).ok) seen.hints++; }
      else if (Math.random() < .5) {
        const r = await call(bots[1 + Math.floor(Math.random() * 3)].s, 'p:buzz');
        if (r.ok) {
          const typed = await call(bots[1].s, 'answer', { text: 'x' });
          assert(!typed.ok, 'aloud answers go through the DJ');
          const j = await call(bots[0].s, 'p:judge', { correct: Math.random() < .6 });
          assert(j.ok); seen.judged++;
        }
      }
    }
    await sleep(20);
  }
  const host = state.players.find((p) => p.id === c.playerId);
  assert.strictEqual(host.score, 0, 'DJ does not score');
  assert.strictEqual(state.players.reduce((n, p) => n + p.score, 0), state.history.reduce((n, h) => n + h.points, 0));
  assert(seen.secretsDenied > 0 && seen.djBuzzDenied > 0);
  console.log('OK dj', seen, state.players.map((p) => p.score));
  bots.forEach((b) => b.s.close());
}

function rights() {
  const base = { categoryId: 'a_artists', q: ['What is this?', 'ما هذا؟'], a: ['Oud', 'عود'], audio: '/uploads/x.mp3' };
  assert.throws(() => content.addQuestion({ ...base }), /license/, 'audio needs a license type');
  assert.throws(() => content.addQuestion({ ...base, status: 'approved', license: { licenseType: 'cc0' } }), /rights/, 'no publish without approval');
  assert.throws(() => content.addQuestion({ ...base, license: { licenseType: 'cc-by', rightsStatus: 'approved' } }), /attribution/, 'CC BY needs attribution');
  assert.throws(() => content.addQuestion({ ...base, modified: true, license: { licenseType: 'cc0' } }), /modification/, 'reversed needs modification rights');
  assert.throws(() => content.addQuestion({ ...base, license: { licenseType: 'artist-permission', isMusic: true, rightsComposition: true } }), /musicRights/);
  const ok = (i, extra = {}) => content.addQuestion({ ...base, a: ['Song ' + i, 'أغنية ' + i], status: 'approved', license: { licenseType: 'cc0', rightsStatus: 'approved', ...extra } });
  for (let i = 0; i < 4; i++) ok(i);
  assert.strictEqual(content.getCategory('a_artists').questions.length, 4, 'approved assets publish');
  const exp = ok(9, { expiresAt: '2030-01-01' });
  assert.strictEqual(content.getCategory('a_artists').questions.length, 5);
  assert.strictEqual(content.sweepExpired(Date.parse('2030-01-03')), 1, 'expired asset unpublished');
  assert.strictEqual(content.listQuestions({ status: 'draft' }).find((q) => q.id === exp.id).license.rightsStatus, 'expired');
  const geo = ok(10, { regions: ['sa'] });
  assert(!content.regionOk(geo, 'jo') && content.regionOk(geo, 'sa') && !content.regionOk(geo, null), 'geo restriction');
  console.log('OK rights');
}

(async () => {
  rights();
  await dj();
  server.close(); process.exit(0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
