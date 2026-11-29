// Serves question media under random, short-lived URLs so file names can't give the answer away.
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const content = require('./content');

const PUBLIC = path.join(__dirname, '..', 'public');
const map = new Map(); // token -> { file, exp }
const TTL = 2 * 3600 * 1000;

function resolve(url) {
  if (!url) return null;
  if (url.startsWith('/uploads/')) return path.join(content.UPLOADS, path.basename(url));
  if (url.startsWith('/audio/') || url.startsWith('/img/')) return path.join(PUBLIC, url);
  return null;
}
function register(url) {
  const file = resolve(url);
  if (!file) return url; // external URL: pass through
  const token = crypto.randomBytes(9).toString('base64url');
  map.set(token, { file, exp: Date.now() + TTL });
  return `/m/${token}${path.extname(file)}`;
}
function handler(req, res) {
  const token = String(req.params.token || '').replace(/\.[a-z0-9]+$/i, '');
  const hit = map.get(token);
  if (!hit || hit.exp < Date.now() || !fs.existsSync(hit.file)) return res.status(404).end();
  res.set('Cache-Control', 'private, max-age=3600');
  res.sendFile(hit.file);
}
setInterval(() => { const now = Date.now(); for (const [k, v] of map) if (v.exp < now) map.delete(k); }, 600000).unref();
module.exports = { register, handler };
