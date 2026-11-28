// Question selection, multiple-choice building and fuzzy answer matching.
const { categories, regions } = require('./questions');

const byId = Object.fromEntries(categories.map((c) => [c.id, c]));

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// ---------- Normalization (Arabic + English) ----------
function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // Latin accents
    .replace(/[ً-ٰٟـ]/g, '') // Arabic diacritics + tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/چ/g, 'ج')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\b(the|al|el)\b/g, ' ')
    .replace(/(^|\s)ال/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

function isMatch(input, accepted) {
  const x = normalize(input).replace(/\s/g, '');
  if (!x) return false;
  return accepted.some((ans) => {
    const y = normalize(ans).replace(/\s/g, '');
    if (!y) return false;
    if (x === y) return true;
    if (/^\d+$/.test(y)) return false; // numbers must be exact
    const tolerance = y.length <= 3 ? 0 : y.length <= 6 ? 1 : 2;
    return levenshtein(x, y) <= tolerance;
  });
}

// ---------- Question generation ----------
function mathQuestion() {
  const kind = Math.floor(Math.random() * 3);
  let a, b, ans, sym;
  if (kind === 0) { a = 10 + rnd(90); b = 10 + rnd(90); ans = a + b; sym = '+'; }
  else if (kind === 1) { a = 30 + rnd(90); b = 1 + rnd(a - 1); ans = a - b; sym = '−'; }
  else { a = 2 + rnd(11); b = 2 + rnd(11); ans = a * b; sym = '×'; }
  const wrong = new Set();
  while (wrong.size < 3) {
    const d = ans + (rnd(2) ? 1 : -1) * (1 + rnd(kind === 2 ? 12 : 10));
    if (d !== ans && d >= 0) wrong.add(d);
  }
  const text = `${a} ${sym} ${b} = ?`;
  return { q: [text, text], a: [String(ans), String(ans)], w: [...wrong].map((n) => [String(n), String(n)]) };
}
const rnd = (n) => Math.floor(Math.random() * n);

// A deck hands out a category's questions without repeats until it runs out.
class Deck {
  constructor() { this.used = {}; }
  draw(categoryId) {
    const cat = byId[categoryId];
    if (!cat) throw new Error('unknown category ' + categoryId);
    let raw;
    if (cat.questions === 'generated') raw = mathQuestion();
    else {
      const used = (this.used[categoryId] ||= new Set());
      if (used.size >= cat.questions.length) used.clear();
      const free = cat.questions.map((_, i) => i).filter((i) => !used.has(i));
      const idx = free[rnd(free.length)];
      used.add(idx);
      raw = cat.questions[idx];
    }
    return buildQuestion(cat, raw);
  }
}

function buildQuestion(cat, raw) {
  let wrong = raw.w;
  if (!wrong) {
    const pool = cat.questions.filter((x) => x.a[0] !== raw.a[0]).map((x) => x.a);
    wrong = shuffle(pool).slice(0, 3);
  }
  const choices = shuffle([raw.a, ...wrong.slice(0, 3)]);
  return {
    // public part, safe to send to clients
    pub: { text: raw.q, img: raw.img || null, emoji: raw.emoji || null, choices },
    // private part, stays on the server
    correctIndex: choices.indexOf(raw.a),
    accepted: [raw.a[0], raw.a[1], ...(raw.alt || [])],
    answer: raw.a,
  };
}

function catalog() {
  return {
    regions,
    categories: categories.map(({ id, icon, type, name, region, questions }) => ({
      id, icon, type, name, region, size: questions === 'generated' ? '∞' : questions.length,
    })),
  };
}

module.exports = { Deck, isMatch, normalize, catalog, byId, shuffle, regions };
