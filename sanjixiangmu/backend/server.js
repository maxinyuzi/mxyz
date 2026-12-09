/**
 * backend/server.js — Express 接口服务（路径 A：真实后端 + SQLite）
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 * 统一响应格式：{ code: 0, message: 'ok', data: ... }，未登录返回 code: 401
 */
const express = require('express');
const path = require('node:path');
const crypto = require('node:crypto');
const { maInitDb, maMd5 } = require('./db');

const app = express();
const db = maInitDb();
const PORT = process.env.PORT || 5219; // 3000 端口常被占用，默认 5219

app.use(express.json({ limit: '1mb' }));
// 前后端分离：同源静态托管前台页面
app.use(express.static(path.join(__dirname, '..')));

/* ---------- 统一响应 ---------- */
const maOk = (res, data = null, message = 'ok') => res.json({ code: 0, message, data });
const maErr = (res, code, message) => res.json({ code, message, data: null });

/* ---------- 登录态校验（token 鉴权） ---------- */
function maAuth(req, res, next) {
  const token = (req.headers.authorization || req.headers.token || '').replace(/^Bearer\s+/i, '');
  const user = token ? db.prepare('SELECT * FROM ma_users WHERE u_token = ?').get(token) : null;
  if (!user) return maErr(res, 401, '未登录或登录已过期');
  req.user = user;
  next();
}
// 后台管理员校验：未登录/非管理员均拦截
function maAdmin(req, res, next) {
  maAuth(req, res, () => {
    if (!req.user.u_admin) return maErr(res, 403, '无管理员权限');
    next();
  });
}

/* ================= 前台接口 ================= */

// 1. 分类列表
app.get('/api/category/list', (req, res) => {
  const list = db.prepare('SELECT * FROM ma_categories ORDER BY c_order').all();
  maOk(res, list);
});

// 2. 视频分页列表（列表接口）
app.get('/api/videos/list', (req, res) => {
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(20, +req.query.size || 10);
  const cid = +req.query.cid || 0;
  const where = cid ? 'WHERE v_cid = ?' : '';
  const args = cid ? [cid] : [];
  const total = db.prepare(`SELECT COUNT(*) AS n FROM ma_videos ${where}`).get(...args).n;
  const list = db
    .prepare(`SELECT v.*, c.c_name FROM ma_videos v JOIN ma_categories c ON v.v_cid = c.c_id
              ${where} ORDER BY v_date DESC, v_id DESC LIMIT ? OFFSET ?`)
    .all(...args, size, (page - 1) * size);
  maOk(res, { total, page, size, list });
});

// 3. 视频详情（URL 传参 id）
app.get('/api/videos/detail', (req, res) => {
  const vid = +req.query.id || 0;
  const video = db
    .prepare('SELECT v.*, c.c_name FROM ma_videos v JOIN ma_categories c ON v.v_cid = c.c_id WHERE v_id = ?')
    .get(vid);
  if (!video) return maErr(res, 404, '视频不存在');
  // 相关推荐：同分区其他视频
  const related = db
    .prepare('SELECT v_id, v_title, v_cover, v_up, v_play FROM ma_videos WHERE v_cid = ? AND v_id != ? LIMIT 4')
    .all(video.v_cid, vid);
  maOk(res, { ...video, related });
});

// 4. 评论列表
app.get('/api/videos/comments', (req, res) => {
  const vid = +req.query.vid || 0;
  const list = db
    .prepare('SELECT * FROM ma_comments WHERE cm_vid = ? ORDER BY cm_likes DESC')
    .all(vid);
  maOk(res, list);
});

// 5. 搜索接口（关键词过滤 + 分页）
app.get('/api/videos/search', (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = Math.max(1, +req.query.page || 1);
  const size = Math.min(20, +req.query.size || 10);
  if (!kw) return maOk(res, { total: 0, page, size, list: [] });
  const like = `%${kw}%`;
  const total = db
    .prepare('SELECT COUNT(*) AS n FROM ma_videos WHERE v_title LIKE ? OR v_desc LIKE ? OR v_tags LIKE ?')
    .get(like, like, like).n;
  const list = db
    .prepare(`SELECT v.*, c.c_name FROM ma_videos v JOIN ma_categories c ON v.v_cid = c.c_id
              WHERE v_title LIKE ? OR v_desc LIKE ? OR v_tags LIKE ?
              ORDER BY v_play DESC LIMIT ? OFFSET ?`)
    .all(like, like, like, size, (page - 1) * size);
  maOk(res, { total, page, size, list, kw });
});

// 6. 排行榜（按播放量）
app.get('/api/videos/rank', (req, res) => {
  const cid = +req.query.cid || 0;
  const where = cid ? 'WHERE v_cid = ?' : '';
  const args = cid ? [cid] : [];
  const list = db
    .prepare(`SELECT v.*, c.c_name FROM ma_videos v JOIN ma_categories c ON v.v_cid = c.c_id
              ${where} ORDER BY v_play DESC LIMIT 20`)
    .all(...args);
  maOk(res, list);
});

/* ================= 用户接口 ================= */

// 图形验证码（高阶功能 2：返回 SVG 图形验证码）
const maCaptchas = new Map(); // capId -> { code, expire }
app.get('/api/user/captcha', (req, res) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = Array.from({ length: 4 }, () => chars[crypto.randomInt(chars.length)]).join('');
  const capId = crypto.randomUUID();
  maCaptchas.set(capId, { code, expire: Date.now() + 5 * 60 * 1000 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">
    <rect width="120" height="44" fill="#f4f4f4"/>
    ${[...code].map((ch, i) => {
      const x = 15 + i * 26;
      const y = 30 + crypto.randomInt(-6, 7);
      const rot = crypto.randomInt(-25, 26);
      const color = ['#fb7299', '#23ade5', '#6bc30d', '#ff9800'][crypto.randomInt(4)];
      return `<text x="${x}" y="${y}" font-size="26" font-family="Arial" font-weight="bold" fill="${color}" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
    }).join('')}
    <line x1="${crypto.randomInt(0, 30)}" y1="${crypto.randomInt(5, 40)}" x2="${crypto.randomInt(90, 120)}" y2="${crypto.randomInt(5, 40)}" stroke="#ccc"/>
  </svg>`;
  maOk(res, { capId, svg });
});

// 7. 注册（校验用户名唯一 + 图形验证码）
app.post('/api/user/register', (req, res) => {
  const { name, pwd, capId, capCode } = req.body || {};
  if (!name || !pwd) return maErr(res, 400, '用户名和密码不能为空');
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(name)) return maErr(res, 400, '用户名须为4-16位字母开头');
  if (pwd.length < 6 || pwd.length > 20) return maErr(res, 400, '密码长度须为6-20位');
  const cap = maCaptchas.get(capId);
  if (!cap || cap.expire < Date.now()) return maErr(res, 400, '验证码已过期');
  maCaptchas.delete(capId);
  if ((capCode || '').toUpperCase() !== cap.code) return maErr(res, 400, '验证码错误');
  const exist = db.prepare('SELECT u_id FROM ma_users WHERE u_name = ?').get(name);
  if (exist) return maErr(res, 400, '用户名已存在');
  const info = db
    .prepare("INSERT INTO ma_users(u_name, u_pwd, u_created) VALUES (?, ?, datetime('now','localtime'))")
    .run(name, maMd5(pwd)); // 密码 md5 加密存储（高阶功能 1）
  maOk(res, { id: info.lastInsertRowid }, '注册成功');
});

// 8. 登录（返回 token，登录态保持）
app.post('/api/user/login', (req, res) => {
  const { name, pwd } = req.body || {};
  const user = db.prepare('SELECT * FROM ma_users WHERE u_name = ?').get(name || '');
  if (!user || user.u_pwd !== maMd5(pwd || '')) return maErr(res, 400, '用户名或密码错误');
  const token = maMd5(name + Date.now());
  db.prepare('UPDATE ma_users SET u_token = ? WHERE u_id = ?').run(token, user.u_id);
  maOk(res, { token, user: { id: user.u_id, name: user.u_name, avatar: user.u_avatar, sign: user.u_sign, admin: !!user.u_admin } }, '登录成功');
});

// 9. 个人信息（需登录）
app.get('/api/user/profile', maAuth, (req, res) => {
  const { u_id, u_name, u_avatar, u_sign, u_admin, u_created } = req.user;
  maOk(res, { id: u_id, name: u_name, avatar: u_avatar, sign: u_sign, admin: !!u_admin, created: u_created });
});

/* ================= 后台管理接口（需登录 + 管理员） ================= */

// 通用实体 CRUD 工厂：videos / categories / users
function maCrudRoutes(base, table, cols, searchCols, orderBy) {
  const colSet = new Set(cols);

  // 新增前钩子：补默认值 / 加密处理
  const beforeCreate = {
    videos: (b) => ({
      ...b,
      v_cover: b.v_cover || '/images/cover1.jpg',
      v_date: b.v_date || new Date().toISOString().slice(0, 10),
      v_play: b.v_play || 0, v_danmaku: b.v_danmaku || 0,
      v_likes: b.v_likes || 0, v_coins: b.v_coins || 0, v_stars: b.v_stars || 0,
      v_recomm: b.v_recomm || 0,
    }),
    users: (b) => ({ ...b, u_pwd: b.u_pwd ? maMd5(b.u_pwd) : maMd5('123456'), u_admin: b.u_admin || 0 }),
    categories: (b) => ({ ...b, c_order: b.c_order || 0 }),
  };
  // 编辑前钩子：密码加密
  const beforeUpdate = {
    users: (b) => (b.u_pwd ? { ...b, u_pwd: maMd5(b.u_pwd) } : b),
  };

  app.get(`/api/admin/${base}`, maAdmin, (req, res) => {
    const page = Math.max(1, +req.query.page || 1);
    const size = Math.min(50, +req.query.size || 10);
    const kw = (req.query.kw || '').trim();
    const where = kw ? `WHERE ${searchCols.map((c) => `${c} LIKE '%${kw.replace(/'/g, "''")}%'`).join(' OR ')}` : '';
    const total = db.prepare(`SELECT COUNT(*) AS n FROM ${table} ${where}`).get().n;
    const list = db.prepare(`SELECT * FROM ${table} ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`).all(size, (page - 1) * size);
    maOk(res, { total, page, size, list });
  });

  app.post(`/api/admin/${base}`, maAdmin, (req, res) => {
    let body = req.body || {};
    if (beforeCreate[base]) body = beforeCreate[base](body);
    const keys = cols.filter((c) => body[c] !== undefined && body[c] !== '');
    if (!keys.length) return maErr(res, 400, '缺少必填字段');
    const info = db
      .prepare(`INSERT INTO ${table}(${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`)
      .run(...keys.map((k) => body[k]));
    maOk(res, { id: info.lastInsertRowid }, '新增成功');
  });

  app.put(`/api/admin/${base}/:id`, maAdmin, (req, res) => {
    let body = req.body || {};
    if (beforeUpdate[base]) body = beforeUpdate[base](body);
    const keys = cols.filter((c) => body[c] !== undefined);
    if (!keys.length) return maErr(res, 400, '没有需要更新的字段');
    const invalid = keys.find((k) => !colSet.has(k));
    if (invalid) return maErr(res, 400, '非法字段');
    db.prepare(`UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE rowid IN
      (SELECT rowid FROM ${table} WHERE ${cols[0].split('_')[0]}_id = ?)`)
      .run(...keys.map((k) => body[k]), +req.params.id);
    maOk(res, null, '修改成功');
  });

  app.delete(`/api/admin/${base}/:id`, maAdmin, (req, res) => {
    db.prepare(`DELETE FROM ${table} WHERE ${cols[0].split('_')[0]}_id = ?`).run(+req.params.id);
    maOk(res, null, '删除成功');
  });
}

maCrudRoutes('videos', 'ma_videos',
  ['v_title', 'v_cover', 'v_cid', 'v_up', 'v_avatar', 'v_play', 'v_danmaku', 'v_likes', 'v_coins', 'v_stars', 'v_duration', 'v_desc', 'v_tags', 'v_date', 'v_recomm'],
  ['v_title', 'v_up', 'v_tags'], 'v_id DESC');
maCrudRoutes('categories', 'ma_categories',
  ['c_name', 'c_desc', 'c_order'], ['c_name'], 'c_order');
maCrudRoutes('users', 'ma_users',
  ['u_name', 'u_pwd', 'u_avatar', 'u_sign', 'u_admin'], ['u_name'], 'u_id');

// 10. 统计接口（仪表盘图表数据，全部来自数据库真实数据）
app.get('/api/admin/stats/overview', maAdmin, (req, res) => {
  const videoTotal = db.prepare('SELECT COUNT(*) AS n FROM ma_videos').get().n;
  const userTotal = db.prepare('SELECT COUNT(*) AS n FROM ma_users').get().n;
  const commentTotal = db.prepare('SELECT COUNT(*) AS n FROM ma_comments').get().n;
  const playTotal = db.prepare('SELECT SUM(v_play) AS n FROM ma_videos').get().n || 0;
  const byCategory = db
    .prepare(`SELECT c.c_name AS name, COUNT(v.v_id) AS value FROM ma_categories c
              LEFT JOIN ma_videos v ON v.v_cid = c.c_id GROUP BY c.c_id ORDER BY c.c_order`)
    .all();
  // 近 7 天新增视频
  const byDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const n = db.prepare('SELECT COUNT(*) AS n FROM ma_videos WHERE v_date = ?').get(d).n;
    byDay.push({ date: d.slice(5), count: n });
  }
  const topPlay = db
    .prepare('SELECT v_title AS title, v_play AS play FROM ma_videos ORDER BY v_play DESC LIMIT 5')
    .all();
  maOk(res, { videoTotal, userTotal, commentTotal, playTotal, byCategory, byDay, topPlay });
});

/* ================= LLM 接口（AI 视频总结） ================= */
// 预留大模型调用：配置环境变量 DASHSCOPE_API_KEY 后即真实调用通义千问；
// 未配置时返回演示摘要（密钥保存在服务端，不暴露在前端）。
app.post('/api/ai/summary', maAuth, async (req, res) => {
  const vid = +req.body.vid || 0;
  const video = db.prepare('SELECT v_id, v_title, v_desc, v_tags FROM ma_videos WHERE v_id = ?').get(vid);
  if (!video) return maErr(res, 404, '视频不存在');
  const apiKey = process.env.DASHSCOPE_API_KEY;
  const prompt = `请用不超过120字，为一个视频平台生成这条视频的内容总结，直接输出总结正文。\n标题：${video.v_title}\n简介：${video.v_desc}\n标签：${video.v_tags}`;
  try {
    if (apiKey) {
      const r = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'qwen-turbo',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const j = await r.json();
      const summary = j?.choices?.[0]?.message?.content?.trim();
      if (summary) return maOk(res, { summary, mocked: false });
      return maErr(res, 502, '大模型调用失败');
    }
    // 演示模式：基于视频简介本地生成总结
    const summary = `《${video.v_title}》：本视频围绕“${video.v_tags.split(',').join('、')}”等主题展开，${video.v_desc.slice(0, 60)}……适合对相关内容感兴趣的观众观看。`;
    maOk(res, { summary, mocked: true });
  } catch (e) {
    maErr(res, 502, '大模型调用失败：' + e.message);
  }
});

/* ---------- 启动 ---------- */
app.listen(PORT, () => {
  console.log(`maBili server running at http://localhost:${PORT}`);
});
