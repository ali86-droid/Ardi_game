// Authoritative game logic. One Game instance per room. The server calls
// methods in response to socket events and broadcasts `publicState()`.
const crypto = require('crypto');
const { Deck, isMatch, getCategory, shuffle, regions } = require('./bank');

const T = {
  spin: Number(process.env.FLOOR_SPIN_MS || 2600),
  choose: Number(process.env.FLOOR_CHOOSE_MS || 30000),
  ready: Number(process.env.FLOOR_READY_MS || 3000),
  result: Number(process.env.FLOOR_RESULT_MS || 4500),
  // How long a player who drops out of a duel has to come back before forfeiting.
  reconnectGrace: Number(process.env.FLOOR_RECONNECT_MS || 30000),
  wrongPenalty: 2000,
  skipPenalty: 3000,
};

// Colorblind-considerate palette (Okabe-Ito first, then extended).
const COLORS = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#8E8E8E',
  '#7B3294', '#1B9E77', '#E7298A', '#66A61E', '#A6761D', '#4E79A7', '#B07AA1', '#59A14F'];

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 16;

const newId = () => crypto.randomBytes(8).toString('hex');

function gridFor(n) {
  let cols = Math.ceil(Math.sqrt(n));
  let rows = Math.ceil(n / cols);
  // Prefer a layout with the fewest empty cells.
  for (let c = cols; c <= Math.min(n, cols + 2); c++) {
    const r = Math.ceil(n / c);
    if (r * c - n < rows * cols - n && r >= 2) { cols = c; rows = r; }
  }
  return { rows, cols };
}

class Game {
  constructor({ code, region, settings, onChange }) {
    this.code = code;
    this.region = regions.some((r) => r.id === region) ? region : 'jo';
    this.settings = {
      maxPlayers: clamp(Number(settings?.maxPlayers) || 6, MIN_PLAYERS, MAX_PLAYERS),
      clockSeconds: clamp(Number(settings?.clockSeconds) || 45, 10, 120),
      answerMode: settings?.answerMode === 'typed' ? 'typed' : 'choices',
      uniqueCategories: settings?.uniqueCategories !== false,
    };
    this.players = new Map();
    this.order = []; // join order, used for host hand-over
    this.hostId = null;
    this.phase = 'lobby';
    this.grid = null;
    this.challengerId = null;
    this.duel = null;
    this.deadline = null; // ms timestamp of current phase deadline (spin/choose/result)
    this.winnerId = null;
    this.log = [];
    this.deck = new Deck();
    this.onChange = onChange || (() => {});
    this.timer = null;
    this.tick = null;
    this.createdAt = Date.now();
    this.lastActivity = Date.now();
  }

  // ---------- Lobby ----------
  allowedCategory(catId) {
    const c = getCategory(catId);
    return !!c && c.type !== 'audio' && c.type !== 'dj' && (c.region === null || c.region === this.region);
  }

  addPlayer(name) {
    if (this.phase !== 'lobby') throw err('started');
    if (this.players.size >= this.settings.maxPlayers) throw err('full');
    const clean = String(name || '').trim().slice(0, 20);
    if (!clean) throw err('name');
    const used = new Set([...this.players.values()].map((p) => p.color));
    const p = {
      id: newId(), token: newId(), name: clean,
      color: COLORS.find((c) => !used.has(c)) || COLORS[0],
      category: null, connected: true, alive: true, passUsed: false, wins: 0,
    };
    this.players.set(p.id, p);
    this.order.push(p.id);
    if (!this.hostId) this.hostId = p.id;
    this.changed();
    return p;
  }

  removePlayer(id) {
    if (!this.players.has(id)) return;
    if (this.phase === 'lobby') {
      this.players.delete(id);
      this.order = this.order.filter((x) => x !== id);
    }
    if (this.hostId === id) this.passHost();
    this.changed();
  }

  passHost() {
    const next = this.order.find((x) => x !== this.hostId && this.players.get(x)?.connected);
    if (next) this.hostId = next;
  }

  setConnected(id, connected) {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = connected;
    if (!connected && this.hostId === id) this.passHost();
    this.updatePause(id, connected);
    this.changed();
  }

  pickCategory(id, catId) {
    if (this.phase !== 'lobby') throw err('started');
    const p = this.players.get(id);
    if (!p) throw err('nope');
    if (!this.allowedCategory(catId)) throw err('category');
    if (this.settings.uniqueCategories && [...this.players.values()].some((o) => o.id !== id && o.category === catId)) {
      throw err('taken');
    }
    p.category = catId;
    this.changed();
  }

  updateSettings(id, patch) {
    if (id !== this.hostId) throw err('host');
    if (this.phase !== 'lobby') throw err('started');
    if (patch.region && regions.some((r) => r.id === patch.region)) {
      this.region = patch.region;
      for (const p of this.players.values()) if (p.category && !this.allowedCategory(p.category)) p.category = null;
    }
    if (patch.maxPlayers) this.settings.maxPlayers = clamp(Number(patch.maxPlayers), Math.max(MIN_PLAYERS, this.players.size), MAX_PLAYERS);
    if (patch.clockSeconds) this.settings.clockSeconds = clamp(Number(patch.clockSeconds), 10, 120);
    if (patch.answerMode) this.settings.answerMode = patch.answerMode === 'typed' ? 'typed' : 'choices';
    if (typeof patch.uniqueCategories === 'boolean') this.settings.uniqueCategories = patch.uniqueCategories;
    this.changed();
  }

  start(id) {
    if (id !== this.hostId) throw err('host');
    if (this.phase !== 'lobby') throw err('started');
    const ps = [...this.players.values()];
    if (ps.length < MIN_PLAYERS) throw err('few');
    if (ps.some((p) => !p.category)) throw err('unpicked');

    const { rows, cols } = gridFor(ps.length);
    const order = shuffle(ps);
    const tiles = [];
    for (let i = 0; i < rows * cols; i++) {
      const p = order[i];
      tiles.push(p ? { idx: i, r: Math.floor(i / cols), c: i % cols, owner: p.id, category: p.category, home: p.id } : null);
    }
    this.grid = { rows, cols, tiles };
    this.addLog('start', {});
    this.spin();
  }

  // ---------- Turn flow ----------
  alive() { return [...this.players.values()].filter((p) => p.alive); }

  spin(exclude) {
    let pool = this.alive();
    if (exclude && pool.length > 1) pool = pool.filter((p) => p.id !== exclude);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.phase = 'spinning';
    this.challengerId = pick.id;
    this.duel = null;
    this.schedule(T.spin, () => this.toChoosing());
    this.changed();
  }

  toChoosing() {
    this.phase = 'choosing';
    this.schedule(T.choose, () => {
      // Time ran out: pick a random neighbor for the challenger.
      const targets = this.targetsFor(this.challengerId);
      if (targets.length) this.attack(this.challengerId, targets[Math.floor(Math.random() * targets.length)], true);
    });
    this.changed();
  }

  neighbors(idx) {
    const { rows, cols, tiles } = this.grid;
    const r = Math.floor(idx / cols), c = idx % cols;
    return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
      .filter(([y, x]) => y >= 0 && x >= 0 && y < rows && x < cols)
      .map(([y, x]) => tiles[y * cols + x])
      .filter(Boolean);
  }

  targetsFor(pid) {
    const set = new Set();
    for (const t of this.grid.tiles) {
      if (!t || t.owner !== pid) continue;
      for (const n of this.neighbors(t.idx)) if (n.owner !== pid) set.add(n.idx);
    }
    return [...set];
  }

  pass(pid) {
    if (this.phase !== 'choosing' || pid !== this.challengerId) throw err('turn');
    const p = this.players.get(pid);
    if (p.passUsed) throw err('passUsed');
    p.passUsed = true;
    this.addLog('pass', { who: pid });
    this.spin(pid);
  }

  attack(pid, tileIdx, auto = false) {
    if (this.phase !== 'choosing' || pid !== this.challengerId) throw err('turn');
    if (!this.targetsFor(pid).includes(tileIdx)) throw err('target');
    const tile = this.grid.tiles[tileIdx];
    const ms = this.settings.clockSeconds * 1000;
    this.duel = {
      attackerId: pid,
      defenderId: tile.owner,
      tileIdx,
      category: tile.category,
      clocks: { [pid]: ms, [tile.owner]: ms },
      active: pid, // the challenger answers first
      turnStartedAt: null,
      question: null,
      wrong: [],
      flash: null,
      winnerId: null,
      loserId: null,
      qn: 0,
      auto,
    };
    this.phase = 'duel-ready';
    this.addLog('attack', { who: pid, target: tile.owner, category: tile.category });
    this.schedule(T.ready, () => this.goLive());
    this.changed();
  }

  goLive() {
    this.phase = 'duel';
    this.nextQuestion();
    this.duel.turnStartedAt = Date.now();
    this.clearTimer();
    const d = this.duel;
    for (const pid of [d.attackerId, d.defenderId]) if (!this.players.get(pid).connected) { this.updatePause(pid, false); break; }
    this.tick = setInterval(() => this.checkClock(), 100);
    this.changed();
  }

  nextQuestion() {
    this.duel.question = this.deck.draw(this.duel.category);
    this.duel.wrong = [];
    this.duel.qn += 1;
  }

  remaining(pid, now = Date.now()) {
    const d = this.duel;
    let ms = d.clocks[pid];
    if (this.phase === 'duel' && d.active === pid && d.turnStartedAt && !d.pause) ms -= now - d.turnStartedAt;
    return Math.max(0, ms);
  }

  // Charge the active player for time used and optionally switch turns.
  settle(switchTurn) {
    const d = this.duel, now = Date.now();
    d.clocks[d.active] = this.remaining(d.active, now);
    d.turnStartedAt = now;
    if (switchTurn) d.active = d.active === d.attackerId ? d.defenderId : d.attackerId;
  }

  // A duelist dropped out: freeze both clocks and give them T.reconnectGrace to return.
  updatePause(pid, connected) {
    const d = this.duel;
    if (this.phase !== 'duel' || !d || (pid !== d.attackerId && pid !== d.defenderId)) return;
    const now = Date.now();
    if (!connected && !d.pause) {
      this.settle(false);
      d.pause = { pid, until: now + T.reconnectGrace };
    } else if (connected && d.pause?.pid === pid) {
      const other = pid === d.attackerId ? d.defenderId : d.attackerId;
      d.pause = this.players.get(other).connected ? null : { pid: other, until: now + T.reconnectGrace };
      d.turnStartedAt = now;
    }
  }

  answer(pid, { choice, text }) {
    const d = this.duel;
    if (this.phase !== 'duel' || !d || pid !== d.active) throw err('turn');
    if (d.pause) throw err('paused');
    const q = d.question;
    let correct = false;
    if (typeof choice === 'number') {
      if (this.settings.answerMode !== 'choices' || d.wrong.includes(choice)) throw err('bad');
      correct = choice === q.correctIndex;
      if (!correct) d.wrong.push(choice);
    } else if (typeof text === 'string') {
      correct = isMatch(text, q.accepted);
    } else throw err('bad');

    if (correct) {
      d.flash = { kind: 'correct', by: pid, answer: q.answer, at: Date.now() };
      this.settle(true);
      this.nextQuestion();
    } else {
      d.flash = { kind: 'wrong', by: pid, at: Date.now(), guess: typeof text === 'string' ? text.slice(0, 40) : null };
      if (typeof choice === 'number') { this.settle(false); d.clocks[pid] = Math.max(0, d.clocks[pid] - T.wrongPenalty); }
    }
    if (!this.checkClock()) this.changed();
    return correct;
  }

  skip(pid) {
    const d = this.duel;
    if (this.phase !== 'duel' || !d || pid !== d.active) throw err('turn');
    if (d.pause) throw err('paused');
    d.flash = { kind: 'skip', by: pid, answer: d.question.answer, at: Date.now() };
    this.settle(false);
    d.clocks[pid] = Math.max(0, d.clocks[pid] - T.skipPenalty);
    this.nextQuestion();
    if (!this.checkClock()) this.changed();
  }

  checkClock() {
    const d = this.duel;
    if (this.phase !== 'duel' || !d) return false;
    if (d.pause) {
      if (Date.now() < d.pause.until) return false;
      const gone = d.pause.pid;
      d.pause = null;
      this.addLog('forfeit', { who: gone });
      this.endDuel(gone === d.attackerId ? d.defenderId : d.attackerId, gone);
      return true;
    }
    if (this.remaining(d.active) > 0) return false;
    this.settle(false);
    this.endDuel(d.active === d.attackerId ? d.defenderId : d.attackerId, d.active);
    return true;
  }

  endDuel(winnerId, loserId) {
    this.clearTimer();
    const d = this.duel;
    d.winnerId = winnerId;
    d.loserId = loserId;
    d.revealed = d.question?.answer || null;
    let captured = 0;
    for (const t of this.grid.tiles) if (t && t.owner === loserId) { t.owner = winnerId; captured++; }
    const loser = this.players.get(loserId);
    loser.alive = false;
    this.players.get(winnerId).wins += 1;
    this.addLog('duel', { winner: winnerId, loser: loserId, captured });
    if (this.alive().length <= 1) {
      this.phase = 'finished';
      this.winnerId = winnerId;
      this.addLog('end', { winner: winnerId });
      this.changed();
      return;
    }
    this.phase = 'duel-result';
    this.schedule(T.result, () => this.spin());
    this.changed();
  }

  // Host can reset a finished game back to the lobby with the same players.
  rematch(id) {
    if (id !== this.hostId) throw err('host');
    if (this.phase !== 'finished') throw err('notFinished');
    for (const [pid, p] of this.players) {
      if (!p.connected) { this.players.delete(pid); this.order = this.order.filter((x) => x !== pid); continue; }
      p.alive = true; p.passUsed = false; p.wins = 0;
    }
    Object.assign(this, { phase: 'lobby', grid: null, duel: null, challengerId: null, winnerId: null, log: [], deck: new Deck() });
    this.changed();
  }

  // ---------- Helpers ----------
  schedule(ms, fn) {
    this.clearTimer();
    this.deadline = Date.now() + ms;
    this.timer = setTimeout(() => { this.timer = null; try { fn(); } catch (e) { console.error(e); } }, ms);
  }
  clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    if (this.tick) clearInterval(this.tick);
    this.timer = this.tick = null;
    this.deadline = null;
  }
  addLog(type, data) { this.log.push({ type, ...data, at: Date.now() }); if (this.log.length > 50) this.log.shift(); }
  changed() { this.lastActivity = Date.now(); this.onChange(this); }
  destroy() { this.clearTimer(); }

  publicState() {
    const d = this.duel;
    const test = process.env.FLOOR_TEST === '1';
    return {
      code: this.code,
      region: this.region,
      settings: this.settings,
      hostId: this.hostId,
      phase: this.phase,
      serverNow: Date.now(),
      deadline: this.deadline,
      players: this.order.filter((id) => this.players.has(id)).map((id) => {
        const p = this.players.get(id);
        return { id, name: p.name, color: p.color, category: p.category, connected: p.connected, alive: p.alive, passUsed: p.passUsed, wins: p.wins };
      }),
      grid: this.grid,
      challengerId: this.challengerId,
      targets: this.phase === 'choosing' ? this.targetsFor(this.challengerId) : [],
      duel: d && {
        attackerId: d.attackerId, defenderId: d.defenderId, tileIdx: d.tileIdx, category: d.category,
        active: d.active, qn: d.qn,
        pause: d.pause ? { pid: d.pause.pid, remaining: Math.max(0, d.pause.until - Date.now()) } : null, flash: d.flash, winnerId: d.winnerId, loserId: d.loserId, revealed: d.revealed || null,
        clocks: { [d.attackerId]: this.remaining(d.attackerId), [d.defenderId]: this.remaining(d.defenderId) },
        question: d.question && this.phase === 'duel' ? {
          ...d.question.pub,
          choices: this.settings.answerMode === 'choices' ? d.question.pub.choices : null,
          wrong: d.wrong,
          ...(test ? { _correct: d.question.correctIndex, _answer: d.question.answer } : {}),
        } : null,
      },
      winnerId: this.winnerId,
      log: this.log.slice(-12),
    };
  }
}

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(n)));
const err = (code) => Object.assign(new Error(code), { code });

module.exports = { Game, T, gridFor, MIN_PLAYERS, MAX_PLAYERS };
