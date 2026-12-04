/**
 * auth.js — 密码校验、签名 token、图形验证码
 * 命名前缀：stu
 */
const crypto = require('node:crypto');
const { db } = require('./db');

const SECRET = process.env.STU_TOKEN_SECRET || 'stu-bili-project-demo-secret-2026';

function stuVerifyPassword(plain, stored) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const calc = crypto.scryptSync(plain, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(calc, 'hex'), Buffer.from(hash, 'hex'));
}

function stuCreateToken(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id, username: user.username, role: user.role,
    exp: Date.now() + 7 * 24 * 3600 * 1000
  })).toString('base64url');
  const sign = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return `${payload}.${sign}`;
}

function stuParseToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, sign] = token.split('.');
  if (!payload || !sign) return null;
  const expect = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (sign.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(sign), Buffer.from(expect))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

function stuGetUserFromRequest(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const data = stuParseToken(token);
  if (!data) return null;
  return db.prepare('SELECT id, username, nickname, avatar, role FROM stu_user WHERE id = ?').get(data.id) || null;
}

/* ---------- 图形验证码（内存保存，5 分钟有效） ---------- */
const captchaStore = new Map();

function stuCreateCaptcha() {
  const id = crypto.randomBytes(8).toString('hex');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let text = '';
  for (let i = 0; i < 4; i++) text += chars[crypto.randomInt(chars.length)];
  captchaStore.set(id, { text, exp: Date.now() + 5 * 60 * 1000 });

  const w = 120, h = 40;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
  svg += `<rect width="${w}" height="${h}" fill="#f6f7fb"/>`;
  for (let i = 0; i < 6; i++) {
    const x1 = crypto.randomInt(w), y1 = crypto.randomInt(h);
    svg += `<line x1="${x1}" y1="${y1}" x2="${crypto.randomInt(w)}" y2="${crypto.randomInt(h)}" stroke="#c9d0e0" stroke-width="1"/>`;
  }
  const colors = ['#fb7299', '#00aeec', '#f5a623', '#7c5cff'];
  [...text].forEach((ch, i) => {
    const x = 12 + i * 27;
    const y = 29 + crypto.randomInt(5);
    const rot = crypto.randomInt(-16, 16);
    svg += `<text x="${x}" y="${y}" fill="${colors[i % colors.length]}" font-size="24" font-family="Arial" font-weight="bold" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
  });
  svg += '</svg>';
  return { id, svg };
}

function stuVerifyCaptcha(id, value) {
  const item = captchaStore.get(id);
  if (!item || item.exp < Date.now()) return false;
  captchaStore.delete(id);
  return String(value || '').toUpperCase() === item.text;
}

module.exports = { stuVerifyPassword, stuCreateToken, stuParseToken, stuGetUserFromRequest, stuCreateCaptcha, stuVerifyCaptcha };
