/**
 * db.js — SQLite 数据库初始化与种子数据
 * 作者：学生作业（姓名留空）  时间：2026-12-02
 * 命名前缀：stu
 */
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'stu_bili.db'));

/** 加盐 scrypt 哈希，返回 salt:hash */
function stuHashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function stuInit() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS stu_category (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL DEFAULT '',
      sort INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS stu_video (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      cover TEXT NOT NULL,
      category_id INTEGER NOT NULL,
      author TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      likes INTEGER NOT NULL DEFAULT 0,
      duration TEXT NOT NULL DEFAULT '00:00',
      description TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES stu_category(id)
    );

    CREATE TABLE IF NOT EXISTS stu_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT '',
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS stu_comment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (video_id) REFERENCES stu_video(id),
      FOREIGN KEY (user_id) REFERENCES stu_user(id)
    );

    CREATE TABLE IF NOT EXISTS stu_favorite (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      video_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (user_id, video_id)
    );
  `);

  const categoryCount = db.prepare('SELECT COUNT(*) AS n FROM stu_category').get().n;
  if (categoryCount === 0) {
    const cats = [
      ['动画', 'sparkles', 1], ['番剧', 'tv', 2], ['国创', 'flag', 3],
      ['音乐', 'music', 4], ['舞蹈', 'dance', 5], ['游戏', 'game', 6],
      ['知识', 'book', 7], ['科技', 'cpu', 8], ['生活', 'heart', 9], ['影视', 'film', 10]
    ];
    const stmt = db.prepare('INSERT INTO stu_category (name, icon, sort) VALUES (?, ?, ?)');
    cats.forEach(c => stmt.run(...c));
  }

  const videoCount = db.prepare('SELECT COUNT(*) AS n FROM stu_video').get().n;
  if (videoCount === 0) {
    const titles = [
      ['用 3 分钟带你看懂前端工程化', 7, '前端小课堂', '128000', '8:41', '从目录规范到构建工具，系统梳理前端工程化的核心思路。', '前端,工程化,教程'],
      ['全网最详细的 CSS Grid 布局入门', 7, '码上开花', '96500', '15:20', 'Grid 是二维布局利器，这期视频从容器属性讲到实战案例。', 'CSS,布局,Grid'],
      ['JavaScript 闭包到底怎么用？', 7, '码上开花', '78200', '11:05', '用三个真实场景解释闭包的作用域与内存管理。', 'JavaScript,闭包'],
      ['手把手实现一个轮播图组件', 8, '前端小课堂', '65400', '18:32', '原生 JS 实现自动播放、指示点、无缝切换。', 'JavaScript,组件'],
      ['我如何用 AI 辅助完成一个网站', 8, '数码研究所', '152300', '12:48', '从提示词编写到代码验证，记录完整的 AI 辅助开发流程。', 'AI,开发效率'],
      ['用 Canvas 做一个粒子背景', 8, '创意实验室', '43200', '9:16', 'requestAnimationFrame 与粒子系统的入门实践。', 'Canvas,动画'],
      ['一天做出自己的第一个网站', 7, '前端小课堂', '211000', '20:15', '零基础也能跟做的网站开发全流程。', '建站,入门'],
      ['前端面试高频手写题合集', 7, '码上开花', '88700', '24:03', '防抖节流、深拷贝、Promise 封装一次讲透。', '面试,JavaScript'],
      ['这届年轻人的桌面改造计划', 9, '生活观察员', '56300', '7:28', '低预算桌面升级，兼顾颜值与效率。', '桌面,数码'],
      ['城市夜景延时摄影合集', 10, '光影记录者', '134500', '6:12', '用延时摄影记录城市从黄昏到深夜。', '摄影,延时'],
      ['经典动画片段混剪', 1, '次元剪辑室', '198200', '4:36', '那些年让我们热泪盈眶的动画名场面。', '动画,混剪'],
      ['新番导视：本季度必看榜单', 2, '次元剪辑室', '76500', '10:40', '本季度新番质量盘点与追番建议。', '番剧,推荐'],
      ['国创动画的这十年', 3, '国创观察', '91200', '16:55', '从技术到叙事，国产动画的进步与突破。', '国创,动画'],
      ['独立音乐人翻唱合集', 4, '声波研究所', '68400', '13:27', '耳机党福利，十首高质量翻唱。', '音乐,翻唱'],
      ['街舞入门教学第一弹', 5, '舞动空间', '39800', '14:10', '零基础也能学会的基础律动。', '舞蹈,教学'],
      ['开放世界游戏地图设计赏析', 6, '游戏拆解室', '108600', '19:44', '从关卡设计看开放世界的乐趣来源。', '游戏,设计'],
      ['数据库索引原理通俗讲解', 8, '数码研究所', '54200', '17:38', '用图书馆类比讲清楚索引为什么快。', '数据库,后端'],
      ['我的周末 vlog：去海边看书', 9, '生活观察员', '32100', '5:52', '慢节奏周末记录，一起去看海。', 'vlog,生活']
    ];
    const stmt = db.prepare(`INSERT INTO stu_video
      (title, cover, category_id, author, views, likes, duration, description, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    titles.forEach((v, i) => {
      stmt.run(v[0], `/assets/cover${(i % 9) + 1}.svg`, v[1], v[2], Number(v[3]),
        Math.floor(Number(v[3]) * 0.08), v[4], v[5], v[6]);
    });
  }

  const userCount = db.prepare('SELECT COUNT(*) AS n FROM stu_user').get().n;
  if (userCount === 0) {
    const stmt = db.prepare('INSERT INTO stu_user (username, password_hash, nickname, avatar, role) VALUES (?, ?, ?, ?, ?)');
    stmt.run('admin', stuHashPassword('admin123'), '站长', '/assets/avatar.svg', 'admin');
    stmt.run('demo', stuHashPassword('demo123'), '演示用户', '/assets/avatar.svg', 'user');
  }

  const commentCount = db.prepare('SELECT COUNT(*) AS n FROM stu_comment').get().n;
  if (commentCount === 0) {
    const stmt = db.prepare('INSERT INTO stu_comment (video_id, user_id, content) VALUES (?, ?, ?)');
    [['这个教程讲得很清楚，收藏了！', 1, 2], ['期待下一期内容～', 2, 2], ['学到了，马上实践一下', 5, 1]].forEach(c => {
      stmt.run(c[1], c[2], c[0]);
    });
  }
}

stuInit();

module.exports = { db, stuHashPassword };
