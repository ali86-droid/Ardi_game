// Admin / CMS API. Enabled only when ADMIN_PASSWORD is set. Clients send it in the x-admin-key header.
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const content = require('./content');

const ALLOWED = { 'audio/mpeg': '.mp3', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/ogg': '.ogg', 'audio/wav': '.wav', 'audio/x-wav': '.wav',
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif' };
const MAX_BYTES = 8 * 1024 * 1024;
// Proof-of-permission files (contracts, emails) stay private: never under /uploads.
const PROOF_TYPES = { 'application/pdf': '.pdf', 'image/png': '.png', 'image/jpeg': '.jpg', 'text/plain': '.txt' };
const PROOFS = path.join(content.DATA_DIR, 'proofs');
fs.mkdirSync(PROOFS, { recursive: true });

module.exports = function admin(app) {
  const router = express.Router();
  router.use(express.json({ limit: '12mb' }));
  router.use((req, res, next) => {
    const pass = process.env.ADMIN_PASSWORD;
    if (!pass) return res.status(503).json({ error: 'disabled' });
    const given = String(req.get('x-admin-key') || '');
    const ok = given.length === pass.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(pass));
    if (!ok) return res.status(401).json({ error: 'auth' });
    next();
  });
  const wrap = (fn) => (req, res) => {
    try { res.json(fn(req) ?? { ok: true }); }
    catch (e) { res.status(400).json({ error: e.code || 'bad' }); }
  };

  router.get('/overview', wrap(() => ({
    stats: content.stats(),
    regions: content.regions,
    categories: content.allCategories().map(({ id, icon, type, name, region, builtIn, questions }) =>
      ({ id, icon, type, name, region, builtIn, count: questions === 'generated' ? '∞' : questions.length })),
  })));
  router.get('/questions', wrap((req) => content.listQuestions({ categoryId: req.query.categoryId, status: req.query.status })));
  router.post('/questions', wrap((req) => content.addQuestion(req.body)));
  router.put('/questions/:id', wrap((req) => content.updateQuestion(req.params.id, req.body)));
  router.delete('/questions/:id', wrap((req) => { content.deleteQuestion(req.params.id); }));
  router.post('/import', wrap((req) => content.importQuestions(Array.isArray(req.body) ? req.body : req.body.questions || [])));
  router.post('/categories', wrap((req) => content.addCategory(req.body)));
  // Upload as JSON { type, data (base64) } to avoid extra dependencies.
  router.post('/upload', wrap((req) => {
    const proof = req.body.kind === 'proof';
    const ext = (proof ? PROOF_TYPES : ALLOWED)[req.body.type];
    if (!ext) throw Object.assign(new Error('type'), { code: 'type' });
    const buf = Buffer.from(String(req.body.data || ''), 'base64');
    if (!buf.length || buf.length > MAX_BYTES) throw Object.assign(new Error('size'), { code: 'size' });
    const name = crypto.randomBytes(10).toString('hex') + ext;
    fs.writeFileSync(path.join(proof ? PROOFS : content.UPLOADS, name), buf);
    return { url: (proof ? '/api/admin/proof/' : '/uploads/') + name, bytes: buf.length };
  }));
  router.get('/proof/:name', (req, res) => {
    const name = path.basename(req.params.name);
    const file = path.join(PROOFS, name);
    if (!/^[a-f0-9]{20}\.[a-z]{3}$/.test(name) || !fs.existsSync(file)) return res.status(404).json({ error: 'notfound' });
    res.sendFile(file);
  });
  router.get('/licenses', wrap(() => ({ types: content.LICENSE_TYPES })));
  router.post('/sweep', wrap(() => ({ unpublished: content.sweepExpired() })));
  app.use('/api/admin', router);
};
