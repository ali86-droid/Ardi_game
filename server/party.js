// Party mode: points-based quiz for solo players or teams, with buzzers and progressive listening.
// One shared screen (TV/laptop "board") can show the question while phones act as buzzers.
const crypto = require('crypto');
const { Deck, isMatch, getCategory, shuffle } = require('./bank');
const content = require('./content');
const media = require('./media');

const env = (k, d) => Number(process.env[k] || d);
// Progressive listening: hear more, earn less.
const STAGES = [{ sec: 1, pts: 600 }, { sec: 3, pts: 400 }, { sec: 5, pts: 200 }, { sec: 10, pts: 100 }];
const T = {
  intro: env('PARTY_INTRO_MS', 2500),
  think: env('PARTY_THINK_MS', 5000), // after each clip plays, before the next, longer clip unlocks
  textQuestion: env('PARTY_TEXT_MS', 20000),
  answer: env('PARTY_ANSWER_MS', 10000),
  answerTyped: env('PARTY_ANSWER_TYPED_MS', 15000),
  reveal: env('PARTY_REVEAL_MS', 4500),
  minResume: 3000,
  djIntro: env('PARTY_DJ_INTRO_MS', 6000), // time for the DJ to read their private card
  djStage: env('PARTY_DJ_STAGE_MS', 10000), // each DJ stage; the last one is 1.5x
  answerHost: env('PARTY_ANSWER_HOST_MS', 15000),
};
const TEXT_POINTS = 300;
const STREAK_EVERY = 3, STREAK_BONUS = 100;
const TEAM_PRESETS = [
  { name: ['Falcons', 'الصقور'], color: '#19C2B0', icon: '🦅' },
  { name: ['Tigers', 'النمور'], color: '#8B5CF6', icon: '🐯' },
  { name: ['Camels', 'الجمال'], color: '#FFC83D', icon: '🐪' },
  { name: ['Wolves', 'الذئاب'], color: '#FF6B81', icon: '🐺' },
];
const COLORS = ['#E69F00', '#56B4E9', '#009E73', '#F0E442', '#0072B2', '#D55E00', '#CC79A7', '#8E8E8E',
  '#7B3294', '#1B9E77', '#E7298A', '#66A61E', '#A6761D', '#4E79A7', '#B07AA1', '#59A14F'];
const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🐵', '🐧', '🐢', '🦉', '🐝', '🐳', '🦩', '🐨', '🐯', '🐰'];
const MAX_PLAYERS = 24;

const newId = () => crypto.randomBytes(8).toString('hex');
const err = (code) => Object.assign(new Error(code), { code });
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(n)));

class Party {
  constructor({ code, settings, onChange }) {
    this.mode = 'party';
    this.code = code;
    const dj = !!settings?.dj;
    const defaults = content.allCategories().filter((c) => (dj ? c.type === 'dj' : c.type === 'audio') && this.playable(c)).map((c) => c.id);
    this.settings = {
      dj, // DJ الشلة: the host hums or plays the song; ARDI keeps score
      region: content.regions.some((r) => r.id === settings?.region) ? settings.region : null,
      teams: [0, 2, 3, 4].includes(Number(settings?.teams)) ? Number(settings.teams) : 0,
      rounds: clamp(Number(settings?.rounds) || 12, 3, 40),
      answerMode: this.cleanMode(settings?.answerMode, dj),
      categories: null,
    };
    this.settings.categories = this.validCats(settings?.categories) || defaults;
    this.teams = this.makeTeams(this.settings.teams);
    this.players = new Map();
    this.order = [];
    this.hostId = null;
    this.phase = 'lobby';
    this.round = 0;
    this.q = null; // current question (private)
    this.stage = 0;
    this.stageEndsAt = null; // when the current stage window closes
    this.pausedLeft = null; // remaining stage time while someone answers
    this.buzzer = null;
    this.locked = new Set();
    this.last = null; // last result for the reveal screen
    this.deadline = null;
    this.deck = new Deck();
    this.catCycle = [];
    this.history = [];
    this.timer = null;
    this.onChange = onChange || (() => {});
    this.createdAt = Date.now();
    this.lastActivity = Date.now();
  }

  cleanMode(m, dj) { return ['choices', 'typed'].includes(m) ? m : dj && m === 'host' ? 'host' : dj ? 'host' : 'choices'; }
  playable(c) { return c && (c.questions === 'generated' || c.questions.filter((q) => content.regionOk(q, this.settings?.region)).length >= 4); }
  validCats(list) {
    if (!Array.isArray(list)) return null;
    const dj = this.settings?.dj;
    const ok = list.filter((id) => { const c = getCategory(id); return this.playable(c) && (c.type === 'dj') === !!dj; });
    return ok.length ? [...new Set(ok)] : null;
  }
  makeTeams(n) { return TEAM_PRESETS.slice(0, n).map((t) => ({ ...t, score: 0 })); }

  // ---------- lobby ----------
  addPlayer(name) {
    if (this.phase !== 'lobby') throw err('started');
    if (this.players.size >= MAX_PLAYERS) throw err('full');
    const clean = String(name || '').trim().slice(0, 20);
    if (!clean) throw err('name');
    const n = this.players.size;
    const p = {
      id: newId(), token: newId(), name: clean, color: COLORS[n % COLORS.length], avatar: AVATARS[n % AVATARS.length],
      team: this.teams.length ? this.smallestTeam() : null, score: 0, streak: 0, best: 0, correct: 0, connected: true,
    };
    this.players.set(p.id, p);
    this.order.push(p.id);
    if (!this.hostId) this.hostId = p.id;
    this.changed();
    return p;
  }
  smallestTeam() {
    const counts = this.teams.map((_, i) => [...this.players.values()].filter((p) => p.team === i).length);
    return counts.indexOf(Math.min(...counts));
  }
  removePlayer(id) {
    if (!this.players.has(id)) return;
    if (this.phase === 'lobby') { this.players.delete(id); this.order = this.order.filter((x) => x !== id); }
    if (this.hostId === id) this.passHost();
    this.changed();
  }
  passHost() {
    const next = this.order.find((x) => x !== this.hostId && this.players.get(x)?.connected);
    if (next) this.hostId = next;
  }
  setConnected(id, on) {
    const p = this.players.get(id);
    if (!p) return;
    p.connected = on;
    if (!on && this.hostId === id) this.passHost();
    // If the person answering drops, don't stall the room: their answer time runs out normally.
    this.changed();
  }
  setTeam(id, team) {
    if (this.phase !== 'lobby') throw err('started');
    const p = this.players.get(id);
    if (!p || !this.teams[team]) throw err('bad');
    p.team = team;
    this.changed();
  }
  setAvatar(id, avatar) {
    const p = this.players.get(id);
    if (!p || !AVATARS.includes(avatar)) throw err('bad');
    p.avatar = avatar;
    this.changed();
  }
  updateSettings(id, patch) {
    if (id !== this.hostId) throw err('host');
    if (this.phase !== 'lobby') throw err('started');
    if (patch.teams !== undefined && [0, 2, 3, 4].includes(Number(patch.teams)) && Number(patch.teams) !== this.teams.length) {
      this.settings.teams = Number(patch.teams);
      this.teams = this.makeTeams(this.settings.teams);
      const ps = shuffle([...this.players.values()]);
      ps.forEach((p, i) => { p.team = this.teams.length ? i % this.teams.length : null; });
    }
    if (patch.rounds) this.settings.rounds = clamp(Number(patch.rounds), 3, 40);
    if (patch.answerMode) this.settings.answerMode = this.cleanMode(patch.answerMode, this.settings.dj);
    if (patch.categories) this.settings.categories = this.validCats(patch.categories) || this.settings.categories;
    if (Array.isArray(patch.teamNames)) patch.teamNames.forEach((n, i) => {
      const clean = String(n || '').trim().slice(0, 16);
      if (this.teams[i] && clean) this.teams[i].name = [clean, clean];
    });
    this.changed();
  }
  start(id) {
    if (id !== this.hostId) throw err('host');
    if (this.phase !== 'lobby') throw err('started');
    if (!this.players.size) throw err('few');
    if (this.settings.dj && this.players.size < 2) throw err('few'); // the DJ needs someone to play against
    if (this.settings.dj) { const h = this.players.get(this.hostId); if (h) h.team = null; }
    this.round = 0;
    this.nextQuestion();
  }

  // ---------- question flow ----------
  nextCategory() {
    if (!this.catCycle.length) this.catCycle = shuffle(this.settings.categories);
    return this.catCycle.pop();
  }
  nextQuestion() {
    if (this.round >= this.settings.rounds) return this.finish();
    this.round += 1;
    let categoryId, drawn = null;
    const region = this.settings.region;
    for (let tries = 0; !drawn && tries < this.settings.categories.length * 2 + 2; tries++) {
      categoryId = this.nextCategory();
      drawn = this.deck.draw(categoryId, (x) => content.regionOk(x, region));
    }
    if (!drawn) return this.finish();
    this.q = { categoryId, ...drawn };
    this.hint = false;
    this.q.audioUrl = media.register(this.q.pub.audio);
    this.q.imgUrl = media.register(this.q.pub.img);
    this.stage = 0;
    this.locked = new Set();
    this.buzzer = null;
    this.last = null;
    this.pausedLeft = null;
    this.phase = 'intro';
    this.schedule(this.settings.dj ? T.djIntro : T.intro, () => this.openStage(0));
    this.changed();
  }
  isAudio() { return !!this.q?.pub.audio; }
  isDj() { return this.settings.dj && !!this.q?.raw.dj; }
  staged() { return this.isAudio() || this.isDj(); }
  stageWindow(s) {
    if (this.isAudio()) return STAGES[s].sec * 1000 + T.think;
    if (this.isDj()) return s === STAGES.length - 1 ? T.djStage * 1.5 : T.djStage;
    return T.textQuestion;
  }
  points() { return this.staged() ? STAGES[this.stage].pts : TEXT_POINTS; }

  openStage(s, ms) {
    this.stage = s;
    this.phase = 'listen';
    this.buzzer = null;
    const win = ms ?? this.stageWindow(s);
    this.stageEndsAt = Date.now() + win;
    this.stagePlayId = (this.stagePlayId || 0) + (ms === undefined ? 1 : 0); // replay cue for clients
    this.schedule(win, () => {
      if (this.staged() && s < STAGES.length - 1) this.openStage(s + 1);
      else this.reveal(null);
    });
    this.changed();
  }

  // An entity is a player in solo mode, or a team in team mode.
  entityOf(p) { return this.teams.length && p.team !== null ? 't' + p.team : 'p' + p.id; }
  isDjHost(pid) { return this.settings.dj && pid === this.hostId; }
  eligible() {
    const ents = new Set([...this.players.values()].filter((p) => p.connected && !this.isDjHost(p.id)).map((p) => this.entityOf(p)));
    return [...ents].filter((e) => !this.locked.has(e));
  }

  buzz(pid) {
    if (this.phase !== 'listen') throw err('notnow');
    const p = this.players.get(pid);
    if (!p) throw err('nope');
    if (this.isDjHost(pid)) throw err('dj');
    if (this.locked.has(this.entityOf(p))) throw err('locked');
    this.pausedLeft = Math.max(T.minResume, this.stageEndsAt - Date.now());
    this.phase = 'answer';
    this.buzzer = pid;
    const mode = this.answerModeNow();
    const ms = mode === 'typed' ? T.answerTyped : mode === 'host' ? T.answerHost : T.answer;
    this.schedule(ms, () => this.wrong(pid, 'timeout'));
    this.changed();
  }

  // "Name five songs" cards are always judged by the DJ; otherwise the room's answer mode applies.
  answerModeNow() { return this.q?.raw.judge ? 'host' : this.settings.answerMode; }

  answer(pid, { choice, text }) {
    if (this.phase !== 'answer' || this.buzzer !== pid) throw err('turn');
    if (this.answerModeNow() === 'host') throw err('aloud');
    let correct;
    if (typeof choice === 'number' && this.settings.answerMode === 'choices') correct = choice === this.q.correctIndex;
    else if (typeof text === 'string') correct = isMatch(text, this.q.accepted);
    else throw err('bad');
    content.recordResult(this.q.raw, correct);
    if (correct) this.reveal(pid);
    else this.wrong(pid, typeof text === 'string' ? text.slice(0, 40) : choice);
    return correct;
  }

  wrong(pid, guess) {
    const p = this.players.get(pid);
    if (p) { p.streak = 0; this.locked.add(this.entityOf(p)); }
    this.last = { kind: 'wrong', by: pid, guess, at: Date.now() };
    if (!this.eligible().length) return this.reveal(null);
    this.openStage(this.stage, this.pausedLeft);
  }

  // DJ mode: the buzzing player answers out loud and the DJ rules on it.
  judge(pid, correct) {
    if (!this.isDjHost(pid)) throw err('host');
    if (this.phase !== 'answer' || !this.buzzer) throw err('notnow');
    const by = this.buzzer;
    content.recordResult(this.q.raw, !!correct);
    if (correct) this.reveal(by); else this.wrong(by, 'host');
    return !!correct;
  }
  // DJ mode: give the artist as a hint; the round drops to the next (cheaper) stage.
  giveHint(pid) {
    if (!this.isDjHost(pid)) throw err('host');
    if (this.phase !== 'listen' || this.hint) throw err('notnow');
    this.hint = true;
    if (this.stage < STAGES.length - 1) this.openStage(this.stage + 1); else this.changed();
  }
  // DJ mode: only the host's phone gets the song card.
  secret(pid) {
    if (!this.isDjHost(pid) || !this.q || this.phase === 'finished') throw err('host');
    return { round: this.round, categoryId: this.q.categoryId, text: this.q.pub.text, answer: this.q.answer, clue: this.q.pub.clue, judge: !!this.q.raw.judge };
  }

  // Host can skip a question nobody is getting.
  skip(pid) {
    if (pid !== this.hostId) throw err('host');
    if (!['listen', 'answer', 'intro'].includes(this.phase)) throw err('notnow');
    this.reveal(null, true);
  }

  reveal(winnerId, skipped = false) {
    const p = winnerId && this.players.get(winnerId);
    let gained = 0, bonus = 0;
    if (p) {
      gained = this.points();
      p.streak += 1; p.correct += 1; p.best = Math.max(p.best, p.streak);
      if (p.streak % STREAK_EVERY === 0) bonus = STREAK_BONUS;
      p.score += gained + bonus;
      if (this.teams.length) this.teams[p.team].score += gained + bonus;
    }
    const L = this.q.raw.license;
    const credit = L && typeof L === 'object' && L.attributionRequired && L.attribution ? L.attribution : null;
    this.history.push({ round: this.round, categoryId: this.q.categoryId, winner: winnerId || null, points: gained + bonus, stage: this.stage, credit, skipped });
    this.last = { kind: p ? 'correct' : 'nobody', by: winnerId || null, gained, bonus, streak: p?.streak || 0, at: Date.now() };
    this.phase = 'reveal';
    this.buzzer = null;
    this.schedule(T.reveal, () => this.nextQuestion());
    this.changed();
  }

  finish() {
    this.clear();
    this.phase = 'finished';
    this.q = null;
    this.changed();
  }

  rematch(id) {
    if (id !== this.hostId) throw err('host');
    if (this.phase !== 'finished') throw err('notFinished');
    for (const [pid, p] of this.players) {
      if (!p.connected) { this.players.delete(pid); this.order = this.order.filter((x) => x !== pid); continue; }
      Object.assign(p, { score: 0, streak: 0, best: 0, correct: 0 });
    }
    this.teams.forEach((t) => { t.score = 0; });
    Object.assign(this, { phase: 'lobby', round: 0, q: null, history: [], last: null, locked: new Set() });
    if (this.settings.dj && this.teams.length) { const h = this.players.get(this.hostId); if (h) h.team = this.smallestTeam(); }
    this.changed();
  }

  // ---------- helpers ----------
  schedule(ms, fn) {
    this.clear();
    this.deadline = Date.now() + ms;
    this.timer = setTimeout(() => { this.timer = null; try { fn(); } catch (e) { console.error(e); } }, ms);
  }
  clear() { if (this.timer) clearTimeout(this.timer); this.timer = null; this.deadline = null; }
  changed() { this.lastActivity = Date.now(); this.onChange(this); }
  destroy() { this.clear(); }

  publicState() {
    const q = this.q;
    const showAnswer = this.phase === 'reveal';
    const test = process.env.FLOOR_TEST === '1';
    return {
      mode: 'party',
      code: this.code,
      settings: this.settings,
      hostId: this.hostId,
      phase: this.phase,
      serverNow: Date.now(),
      deadline: this.deadline,
      round: this.round,
      rounds: this.settings.rounds,
      stages: STAGES,
      textPoints: TEXT_POINTS,
      stage: this.stage,
      stagePlayId: this.stagePlayId || 0,
      stageEndsAt: this.phase === 'listen' ? this.stageEndsAt : null,
      points: q ? this.points() : 0,
      teams: this.teams,
      players: this.order.filter((id) => this.players.has(id)).map((id) => {
        const p = this.players.get(id);
        return { id, name: p.name, color: p.color, avatar: p.avatar, team: p.team, score: p.score, streak: p.streak, best: p.best, correct: p.correct, connected: p.connected };
      }),
      buzzer: this.buzzer,
      locked: [...this.locked],
      dj: this.settings.dj,
      boards: this.boards || 0,
      answerMode: q ? this.answerModeNow() : this.settings.answerMode,
      question: q && this.phase !== 'intro' ? {
        categoryId: q.categoryId, dj: !!q.raw.dj, judge: !!q.raw.judge,
        // In DJ mode the clue is the artist, so it stays hidden until the DJ gives it as a hint.
        text: q.pub.text, img: q.imgUrl, emoji: q.pub.emoji, audio: q.audioUrl, clue: q.raw.dj && !this.hint && !showAnswer ? null : q.pub.clue,
        hint: !!this.hint,
        credit: showAnswer ? this.history[this.history.length - 1]?.credit || null : null,
        choices: this.answerModeNow() === 'choices' ? q.pub.choices : null,
        answer: showAnswer ? q.answer : null,
        correctIndex: showAnswer ? q.correctIndex : null,
        ...(test ? { _correct: q.correctIndex, _answer: q.answer } : {}),
      } : q ? { categoryId: q.categoryId, audio: q.audioUrl, img: q.imgUrl } : null,
      last: this.last,
      history: this.phase === 'finished' ? this.history : [],
    };
  }
}

module.exports = { Party, STAGES, T: T, AVATARS };
