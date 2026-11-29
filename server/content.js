// Content store: built-in seed packs + admin-managed content (questions, categories, media).
// Admin content lives in DATA_DIR (default ./data). On hosts with ephemeral disks, point DATA_DIR
// at a persistent disk or the content will reset on every deploy.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { categories: seedText, regions } = require('./questions');
const { audioCategories } = require('./audio_questions');
const { musicCategories } = require('./music_questions');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const FILE = path.join(DATA_DIR, 'content.json');
const UPLOADS = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOADS, { recursive: true });

const seed = [...seedText, ...audioCategories, ...musicCategories];
let store = { categories: [], questions: [] };
try { store = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { /* first run */ }
let cache = null;

function save() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store, null, 1));
  fs.renameSync(tmp, FILE);
  cache = null;
}

// Merge seed + custom categories; only approved custom questions reach the game.
function allCategories() {
  if (cache) return cache;
  const map = new Map();
  for (const c of seed) map.set(c.id, { ...c, builtIn: true, questions: c.questions === 'generated' ? 'generated' : [...c.questions] });
  for (const c of store.categories) map.set(c.id, { ...c, builtIn: false, questions: [] });
  for (const q of store.questions) {
    if (q.status !== 'approved' || !rightsOk(q)) continue;
    const c = map.get(q.categoryId);
    if (c && Array.isArray(c.questions)) c.questions.push(q);
  }
  cache = [...map.values()];
  return cache;
}
const getCategory = (id) => allCategories().find((c) => c.id === id);

const id = () => crypto.randomBytes(6).toString('hex');
const fail = (code) => Object.assign(new Error(code), { code });

// ---------- copyright management ----------
const LICENSE_TYPES = ['original', 'cc0', 'public-domain', 'cc-by', 'cc-by-sa', 'artist-permission', 'commercial-license'];
const RIGHTS = ['pending', 'approved', 'rejected', 'expired'];
const str = (v, n = 300) => String(v ?? '').trim().slice(0, n);
function cleanLicense(L) {
  const licenseType = LICENSE_TYPES.includes(L.licenseType) ? L.licenseType : (L.license === 'original' ? 'original' : '');
  return {
    sourceUrl: str(L.sourceUrl || L.source), owner: str(L.owner), licenseType,
    commercialUse: !!L.commercialUse, modification: !!L.modification,
    attributionRequired: licenseType === 'cc-by' || licenseType === 'cc-by-sa' ? true : !!L.attributionRequired,
    attribution: str(L.attribution), regions: Array.isArray(L.regions) ? L.regions.map((r) => str(r, 4)).filter(Boolean) : [],
    expiresAt: L.expiresAt && !Number.isNaN(Date.parse(L.expiresAt)) ? new Date(L.expiresAt).toISOString().slice(0, 10) : '',
    proofUrl: str(L.proofUrl), isMusic: !!L.isMusic, rightsComposition: !!L.rightsComposition, rightsRecording: !!L.rightsRecording,
    artistName: str(L.artistName, 60), artistUrl: str(L.artistUrl), notes: str(L.notes, 1000),
    rightsStatus: RIGHTS.includes(L.rightsStatus) ? L.rightsStatus : 'pending',
  };
}
// Media questions reach the game only with approved, unexpired rights. Text-only questions need none.
function rightsOk(q, now = Date.now()) {
  if (!q.audio && !q.img) return true;
  const L = q.license || {};
  if (L.rightsStatus !== 'approved') return false;
  if (L.expiresAt && Date.parse(L.expiresAt) + 864e5 <= now) return false; // valid through the expiry day
  return true;
}
// Automatic unpublishing: expired assets go back to draft and are flagged, so admins see them.
function sweepExpired(now = Date.now()) {
  let n = 0;
  for (const q of store.questions) {
    const L = q.license || {};
    if ((q.audio || q.img) && L.expiresAt && Date.parse(L.expiresAt) + 864e5 <= now && L.rightsStatus !== 'expired') {
      L.rightsStatus = 'expired'; q.status = 'draft'; q.unpublishedAt = now; n++;
    }
  }
  if (n) { save(); console.log(`[content] unpublished ${n} expired asset(s)`); }
  return n;
}
const pair = (v) => (Array.isArray(v) ? [String(v[0] || '').trim(), String(v[1] || v[0] || '').trim()] : [String(v || '').trim(), String(v || '').trim()]);

function cleanQuestion(input, existing = {}) {
  const q = {
    ...existing,
    categoryId: String(input.categoryId || existing.categoryId || ''),
    q: pair(input.q ?? existing.q),
    a: pair(input.a ?? existing.a),
    w: Array.isArray(input.w) ? input.w.filter((x) => x && (x[0] || x[1])).slice(0, 3).map(pair) : existing.w,
    alt: Array.isArray(input.alt) ? input.alt.map(String).map((s) => s.trim()).filter(Boolean) : existing.alt || [],
    audio: input.audio !== undefined ? (input.audio || null) : existing.audio || null,
    img: input.img !== undefined ? (input.img || null) : existing.img || null,
    clue: input.clue ? pair(input.clue) : existing.clue || null,
    difficulty: [1, 2, 3].includes(Number(input.difficulty)) ? Number(input.difficulty) : existing.difficulty || 2,
    region: input.region !== undefined ? (input.region || null) : existing.region || null,
    license: cleanLicense({ ...(existing.license || {}), ...(input.license || {}) }),
    modified: input.modified !== undefined ? !!input.modified : !!existing.modified, // reversed, sped up, mashed up…
    status: ['draft', 'approved'].includes(input.status) ? input.status : existing.status || 'draft',
  };
  if (!q.w || !q.w.length) delete q.w;
  if (!getCategory(q.categoryId)) throw Object.assign(new Error('category'), { code: 'category' });
  if (!q.q[0] && !q.q[1]) throw Object.assign(new Error('question'), { code: 'question' });
  if (!q.a[0] && !q.a[1]) throw Object.assign(new Error('answer'), { code: 'answer' });
  const L = q.license;
  if (q.audio || q.img) {
    if (!L.licenseType) throw fail('license');
    if (q.status === 'approved' && L.rightsStatus !== 'approved') throw fail('rights'); // no publishing without copyright approval
    if (q.status === 'approved' && L.expiresAt && Date.parse(L.expiresAt) + 864e5 <= Date.now()) throw fail('expired');
    if (q.modified && !L.modification) throw fail('modification');
    if (L.attributionRequired && !L.attribution) throw fail('attribution');
    // Music needs both the composition and the sound recording cleared.
    if (q.audio && L.isMusic && L.licenseType !== 'original' && !(L.rightsComposition && L.rightsRecording)) throw fail('musicRights');
  }
  return q;
}

const api = {
  DATA_DIR, UPLOADS, regions, allCategories, getCategory, LICENSE_TYPES, rightsOk, sweepExpired,
  // Region-restricted media only plays in games set to an allowed region.
  regionOk(q, region) { const r = q?.license?.regions; return !r || !r.length || (region && r.includes(region)); },
  listQuestions({ categoryId, status } = {}) {
    const custom = store.questions.filter((q) => (!categoryId || q.categoryId === categoryId) && (!status || q.status === status));
    const builtIn = seed.filter((c) => (!categoryId || c.id === categoryId) && Array.isArray(c.questions))
      .flatMap((c) => c.questions.map((q, i) => ({ ...q, id: `seed:${c.id}:${i}`, categoryId: c.id, status: 'approved', builtIn: true })));
    return status === 'draft' ? custom : [...custom, ...builtIn];
  },
  addQuestion(input) {
    const q = { id: id(), createdAt: Date.now(), ...cleanQuestion(input) };
    store.questions.push(q); save(); return q;
  },
  updateQuestion(qid, input) {
    const i = store.questions.findIndex((q) => q.id === qid);
    if (i < 0) throw Object.assign(new Error('notfound'), { code: 'notfound' });
    store.questions[i] = { ...cleanQuestion(input, store.questions[i]), id: qid, updatedAt: Date.now() };
    save(); return store.questions[i];
  },
  deleteQuestion(qid) { store.questions = store.questions.filter((q) => q.id !== qid); save(); },
  importQuestions(list) {
    const added = [], errors = [];
    list.forEach((item, row) => {
      try { added.push({ id: id(), createdAt: Date.now(), ...cleanQuestion({ status: 'draft', ...item }) }); }
      catch (e) { errors.push({ row: row + 1, error: e.code || e.message }); }
    });
    store.questions.push(...added); if (added.length) save();
    return { added: added.length, errors };
  },
  addCategory({ id: cid, icon, type, name, region }) {
    const clean = String(cid || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30);
    if (!clean || getCategory(clean)) throw Object.assign(new Error('catid'), { code: 'catid' });
    const c = { id: clean, icon: String(icon || '❓').slice(0, 4), type: ['text', 'image', 'audio', 'music', 'dj'].includes(type) ? type : 'text', name: pair(name), region: region || null };
    store.categories.push(c); save(); return c;
  },
  stats() {
    return {
      custom: store.questions.length,
      drafts: store.questions.filter((q) => q.status === 'draft').length,
      approved: store.questions.filter((q) => q.status === 'approved').length,
      builtIn: seed.reduce((n, c) => n + (Array.isArray(c.questions) ? c.questions.length : 0), 0),
      persistent: !!process.env.DATA_DIR,
      rightsPending: store.questions.filter((q) => (q.audio || q.img) && q.license?.rightsStatus === 'pending').length,
      expired: store.questions.filter((q) => q.license?.rightsStatus === 'expired').length,
      expiringSoon: store.questions.filter((q) => q.license?.expiresAt && q.license.rightsStatus === 'approved' && Date.parse(q.license.expiresAt) - Date.now() < 30 * 864e5).length,
    };
  },
  recordResult(q, correct) {
    // Per-question performance analytics for admin content (in-memory counters persisted lazily).
    if (!q?.id || String(q.id).startsWith('seed:')) return;
    const s = store.questions.find((x) => x.id === q.id);
    if (!s) return;
    s.stats = s.stats || { shown: 0, correct: 0 };
    s.stats.shown++; if (correct) s.stats.correct++;
    clearTimeout(api._t); api._t = setTimeout(save, 5000);
  },
};
sweepExpired();
setInterval(() => sweepExpired(), 3600 * 1000).unref();
module.exports = api;
