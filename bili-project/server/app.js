/**
 * app.js — 三级项目后端入口（Node.js 原生 http + node:sqlite）
 * 命名前缀：stu   时间：2026-12-02
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');
const { db, stuHashPassword } = require('./db');
const {
  stuVerifyPassword, stuCreateToken, stuGetUserFromRequest,
  stuCreateCaptcha, stuVerifyCaptcha
} = require('./auth');
const { stuLlmRecommend } = require('./llm');

const PORT = Number(process.env.PORT || 3000);
const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4'
};

function stuJson(res, code, data = null, message = 'ok', status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify({ code, message, data }));
}

function stuReadBody(req) {
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', chunk => {
      buf += chunk;
      if (buf.length > 1024 * 1024) reject(new Error('请求体过大'));
    });
    req.on('end', () => {
      try { resolve(buf ? JSON.parse(buf) : {}); } catch { reject(new Error('JSON 格式错误')); }
    });
    req.on('error', reject);
  });
}

function stuServeStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  let filePath;
  if (rel.startsWith('/assets/') || rel.startsWith('/css/') || rel.startsWith('/js/')) {
    filePath = path.join(PUBLIC, rel);
  } else {
    filePath = path.join(ROOT, rel);
  }
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('404 Not Found');
  }
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache'
  });
  fs.createReadStream(filePath).pipe(res);
}

function stuNeedAuth(req, res, admin = false) {
  const user = stuGetUserFromRequest(req);
  if (!user) { stuJson(res, 401, null, '未登录', 401); return null; }
  if (admin && user.role !== 'admin') { stuJson(res, 403, null, '无管理员权限', 403); return null; }
  return user;
}

function stuEscapeLike(s) {
  return String(s || '').replace(/[%_]/g, '\\$&');
}

/* ---------------- 路由 ---------------- */
async function stuHandleApi(req, res, url) {
  const p = url.pathname;
  const m = req.method;
  const q = url.searchParams;

  if (p === '/api/health' && m === 'GET') return stuJson(res, 0, { ok: true, time: new Date().toISOString() });

  /* 验证码 */
  if (p === '/api/captcha' && m === 'GET') {
    const c = stuCreateCaptcha();
    return stuJson(res, 0, { id: c.id, svg: c.svg });
  }

  /* 分类列表 */
  if (p === '/api/category/list' && m === 'GET') {
    const rows = db.prepare('SELECT id, name, icon, sort FROM stu_category ORDER BY sort').all();
    return stuJson(res, 0, { list: rows });
  }

  /* 视频列表（分页 / 分类 / 排序） */
  if (p === '/api/video/list' && m === 'GET') {
    const page = Math.max(1, Number(q.get('page') || 1));
    const size = Math.min(50, Math.max(1, Number(q.get('size') || 8)));
    const categoryId = Number(q.get('categoryId') || 0);
    const sort = q.get('sort') === 'new' ? 'v.created_at DESC' : 'v.views DESC';
    const where = categoryId ? 'WHERE v.category_id = ?' : '';
    const args = categoryId ? [categoryId] : [];
    const total = db.prepare(`SELECT COUNT(*) AS n FROM stu_video v ${where}`).get(...args).n;
    const rows = db.prepare(`SELECT v.*, c.name AS category_name FROM stu_video v
      LEFT JOIN stu_category c ON c.id = v.category_id ${where}
      ORDER BY ${sort} LIMIT ? OFFSET ?`).all(...args, size, (page - 1) * size);
    return stuJson(res, 0, { list: rows, total, page, size });
  }

  /* 视频详情 */
  if (p === '/api/video/detail' && m === 'GET') {
    const id = Number(q.get('id'));
    if (!id) return stuJson(res, 400, null, '缺少 id', 400);
    const row = db.prepare(`SELECT v.*, c.name AS category_name FROM stu_video v
      LEFT JOIN stu_category c ON c.id = v.category_id WHERE v.id = ?`).get(id);
    if (!row) return stuJson(res, 404, null, '视频不存在', 404);
    db.prepare('UPDATE stu_video SET views = views + 1 WHERE id = ?').run(id);
    const related = db.prepare('SELECT id, title, cover, author, views FROM stu_video WHERE category_id = ? AND id != ? LIMIT 4').all(row.category_id, id);
    return stuJson(res, 0, { detail: row, related });
  }

  /* 搜索 */
  if (p === '/api/video/search' && m === 'GET') {
    const kw = (q.get('kw') || '').trim();
    const page = Math.max(1, Number(q.get('page') || 1));
    const size = Math.min(50, Math.max(1, Number(q.get('size') || 8)));
    if (!kw) return stuJson(res, 0, { list: [], total: 0, page, size });
    const like = `%${stuEscapeLike(kw)}%`;
    const total = db.prepare(`SELECT COUNT(*) AS n FROM stu_video v
      LEFT JOIN stu_category c ON c.id = v.category_id
      WHERE v.title LIKE ? ESCAPE '\\' OR v.tags LIKE ? ESCAPE '\\' OR v.author LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\'`)
      .get(like, like, like, like).n;
    const rows = db.prepare(`SELECT v.*, c.name AS category_name FROM stu_video v
      LEFT JOIN stu_category c ON c.id = v.category_id
      WHERE v.title LIKE ? ESCAPE '\\' OR v.tags LIKE ? ESCAPE '\\' OR v.author LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\'
      ORDER BY v.views DESC LIMIT ? OFFSET ?`).all(like, like, like, like, size, (page - 1) * size);
    return stuJson(res, 0, { list: rows, total, page, size, kw });
  }

  /* 评论 */
  if (p === '/api/comment/list' && m === 'GET') {
    const videoId = Number(q.get('videoId'));
    const rows = db.prepare(`SELECT cm.id, cm.content, cm.created_at, u.nickname, u.avatar
      FROM stu_comment cm LEFT JOIN stu_user u ON u.id = cm.user_id
      WHERE cm.video_id = ? ORDER BY cm.id DESC`).all(videoId);
    return stuJson(res, 0, { list: rows });
  }

  if (p === '/api/comment/add' && m === 'POST') {
    const user = stuNeedAuth(req, res); if (!user) return;
    const body = await stuReadBody(req);
    const content = String(body.content || '').trim();
    const videoId = Number(body.videoId);
    if (!content || !videoId) return stuJson(res, 400, null, '参数不完整', 400);
    db.prepare('INSERT INTO stu_comment (video_id, user_id, content) VALUES (?, ?, ?)').run(videoId, user.id, content);
    return stuJson(res, 0, { ok: true });
  }

  /* 注册 */
  if (p === '/api/user/register' && m === 'POST') {
    const body = await stuReadBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const nickname = String(body.nickname || username).trim();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return stuJson(res, 400, null, '用户名需为 3-20 位字母数字下划线', 400);
    if (password.length < 6) return stuJson(res, 400, null, '密码至少 6 位', 400);
    if (db.prepare('SELECT id FROM stu_user WHERE username = ?').get(username)) return stuJson(res, 400, null, '用户名已存在', 400);
    db.prepare('INSERT INTO stu_user (username, password_hash, nickname, avatar) VALUES (?, ?, ?, ?)')
      .run(username, stuHashPassword(password), nickname, '/assets/avatar.svg');
    return stuJson(res, 0, { ok: true });
  }

  /* 登录（密码 scrypt 加盐 + 图形验证码） */
  if (p === '/api/user/login' && m === 'POST') {
    const body = await stuReadBody(req);
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const user = db.prepare('SELECT * FROM stu_user WHERE username = ?').get(username);
    if (!user || !stuVerifyPassword(password, user.password_hash)) return stuJson(res, 400, null, '用户名或密码错误', 400);
    if (body.captchaId && body.captcha && !stuVerifyCaptcha(body.captchaId, body.captcha)) {
      return stuJson(res, 400, null, '验证码错误', 400);
    }
    return stuJson(res, 0, { token: stuCreateToken(user), user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role, avatar: user.avatar } });
  }

  /* 个人信息 / 收藏 */
  if (p === '/api/user/profile' && m === 'GET') {
    const user = stuNeedAuth(req, res); if (!user) return;
    const favorites = db.prepare(`SELECT v.id, v.title, v.cover, v.author FROM stu_favorite f
      JOIN stu_video v ON v.id = f.video_id WHERE f.user_id = ? ORDER BY f.id DESC`).all(user.id);
    return stuJson(res, 0, { user, favorites });
  }

  if (p === '/api/user/favorite' && m === 'POST') {
    const user = stuNeedAuth(req, res); if (!user) return;
    const body = await stuReadBody(req);
    const videoId = Number(body.videoId);
    const exists = db.prepare('SELECT id FROM stu_favorite WHERE user_id = ? AND video_id = ?').get(user.id, videoId);
    if (exists) db.prepare('DELETE FROM stu_favorite WHERE id = ?').run(exists.id);
    else db.prepare('INSERT INTO stu_favorite (user_id, video_id) VALUES (?, ?)').run(user.id, videoId);
    return stuJson(res, 0, { favorited: !exists });
  }

  /* LLM 智能推荐 */
  if (p === '/api/llm/recommend' && m === 'POST') {
    const body = await stuReadBody(req);
    try {
      const result = await stuLlmRecommend(body);
      return stuJson(res, 0, result);
    } catch (e) {
      return stuJson(res, 500, null, '大模型调用失败：' + e.message, 500);
    }
  }

  /* ---------------- 后台管理 ---------------- */
  if (p.startsWith('/api/admin/')) {
    const user = stuNeedAuth(req, res, true); if (!user) return;

    if (p === '/api/admin/stat/overview' && m === 'GET') {
      const totalVideo = db.prepare('SELECT COUNT(*) AS n FROM stu_video').get().n;
      const totalUser = db.prepare('SELECT COUNT(*) AS n FROM stu_user').get().n;
      const totalComment = db.prepare('SELECT COUNT(*) AS n FROM stu_comment').get().n;
      const byCategory = db.prepare(`SELECT c.name AS name, COUNT(v.id) AS value FROM stu_category c
        LEFT JOIN stu_video v ON v.category_id = c.id GROUP BY c.id ORDER BY c.sort`).all();
      const recent = db.prepare(`SELECT date(created_at) AS day, COUNT(*) AS value FROM stu_video
        GROUP BY date(created_at) ORDER BY day DESC LIMIT 7`).all().reverse();
      return stuJson(res, 0, { totalVideo, totalUser, totalComment, byCategory, recent });
    }

    const entityMatch = p.match(/^\/api\/admin\/(video|category|user)\/(list|detail|add|update|delete)$/);
    if (entityMatch) {
      const entity = entityMatch[1];
      const action = entityMatch[2];
      const table = `stu_${entity}`;
      const editable = entity === 'video'
        ? ['title', 'cover', 'category_id', 'author', 'views', 'likes', 'duration', 'description', 'tags']
        : entity === 'category' ? ['name', 'icon', 'sort'] : ['username', 'nickname', 'avatar', 'role'];

      if (action === 'list' && m === 'GET') {
        const page = Math.max(1, Number(q.get('page') || 1));
        const size = Math.min(50, Math.max(1, Number(q.get('size') || 8)));
        const kw = (q.get('kw') || '').trim();
        const searchCols = entity === 'video' ? 'title, author, tags' : entity === 'category' ? 'name' : 'username, nickname';
        const where = kw ? `WHERE ${searchCols.split(', ').map(c => `${c} LIKE ? ESCAPE '\\'`).join(' OR ')}` : '';
        const like = `%${stuEscapeLike(kw)}%`;
        const args = kw ? searchCols.split(', ').map(() => like) : [];
        const total = db.prepare(`SELECT COUNT(*) AS n FROM ${table} ${where}`).get(...args).n;
        const rows = db.prepare(`SELECT * FROM ${table} ${where} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, (page - 1) * size);
        return stuJson(res, 0, { list: rows, total, page, size });
      }

      if (action === 'detail' && m === 'GET') {
        const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(Number(q.get('id')));
        return row ? stuJson(res, 0, { detail: row }) : stuJson(res, 404, null, '记录不存在', 404);
      }

      if (action === 'add' && m === 'POST') {
        const body = await stuReadBody(req);
        const fields = editable.filter(f => body[f] !== undefined);
        if (!fields.length) return stuJson(res, 400, null, '没有可写入字段', 400);
        if (entity === 'user') {
          if (!/^[a-zA-Z0-9_]{3,20}$/.test(String(body.username || ''))) return stuJson(res, 400, null, '用户名不合法', 400);
          if (db.prepare('SELECT id FROM stu_user WHERE username = ?').get(body.username)) return stuJson(res, 400, null, '用户名已存在', 400);
          fields.push('password_hash');
          body.password_hash = stuHashPassword(String(body.password || '123456'));
        }
        const sql = `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${fields.map(() => '?').join(', ')})`;
        const info = db.prepare(sql).run(...fields.map(f => body[f]));
        return stuJson(res, 0, { id: Number(info.lastInsertRowid) });
      }

      if (action === 'update' && m === 'POST') {
        const body = await stuReadBody(req);
        const id = Number(body.id);
        const fields = editable.filter(f => body[f] !== undefined);
        if (!id || !fields.length) return stuJson(res, 400, null, '参数不完整', 400);
        if (entity === 'user' && body.password) {
          fields.push('password_hash');
          body.password_hash = stuHashPassword(String(body.password));
        }
        const sql = `UPDATE ${table} SET ${fields.map(f => `${f} = ?`).join(', ')} WHERE id = ?`;
        db.prepare(sql).run(...fields.map(f => body[f]), id);
        return stuJson(res, 0, { ok: true });
      }

      if (action === 'delete' && m === 'POST') {
        const body = await stuReadBody(req);
        const id = Number(body.id);
        if (!id) return stuJson(res, 400, null, '缺少 id', 400);
        if (entity === 'category' && db.prepare('SELECT COUNT(*) AS n FROM stu_video WHERE category_id = ?').get(id).n > 0) {
          return stuJson(res, 400, null, '该分类下仍有视频，无法删除', 400);
        }
        db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
        return stuJson(res, 0, { ok: true });
      }
    }
  }

  return stuJson(res, 404, null, '接口不存在', 404);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
    if (url.pathname.startsWith('/api/')) return await stuHandleApi(req, res, url);
    return stuServeStatic(req, res, url.pathname);
  } catch (err) {
    console.error(err);
    return stuJson(res, 500, null, '服务器内部错误：' + err.message, 500);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`stu-bili server running at http://127.0.0.1:${PORT}/index.html`);
});
