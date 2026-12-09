-- ma_bili 数据库导出（建表 + 种子数据）
-- 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04

CREATE TABLE ma_categories (
      c_id    INTEGER PRIMARY KEY AUTOINCREMENT,
      c_name  TEXT NOT NULL,
      c_desc  TEXT DEFAULT '',
      c_order INTEGER DEFAULT 0
    );

CREATE TABLE ma_comments (
      cm_id      INTEGER PRIMARY KEY AUTOINCREMENT,
      cm_vid     INTEGER NOT NULL REFERENCES ma_videos(v_id),
      cm_user    TEXT NOT NULL,
      cm_avatar  TEXT DEFAULT '/images/avatar1.png',
      cm_content TEXT NOT NULL,
      cm_likes   INTEGER DEFAULT 0,
      cm_date    TEXT DEFAULT (datetime('now', 'localtime'))
    );

CREATE TABLE ma_users (
      u_id      INTEGER PRIMARY KEY AUTOINCREMENT,
      u_name    TEXT NOT NULL UNIQUE,
      u_pwd     TEXT NOT NULL,               -- md5 加密存储
      u_avatar  TEXT DEFAULT '/images/avatar1.png',
      u_sign    TEXT DEFAULT '这个人很懒，什么都没有留下',
      u_admin   INTEGER DEFAULT 0,           -- 1 管理员
      u_token   TEXT DEFAULT '',             -- 登录态 token
      u_created TEXT DEFAULT (datetime('now', 'localtime'))
    );

CREATE TABLE ma_videos (
      v_id       INTEGER PRIMARY KEY AUTOINCREMENT,
      v_title    TEXT NOT NULL,
      v_cover    TEXT NOT NULL,
      v_cid      INTEGER NOT NULL REFERENCES ma_categories(c_id),
      v_up       TEXT NOT NULL,             -- UP 主名称
      v_avatar   TEXT DEFAULT '/images/avatar1.png',
      v_play     INTEGER DEFAULT 0,         -- 播放量
      v_danmaku  INTEGER DEFAULT 0,         -- 弹幕数
      v_likes    INTEGER DEFAULT 0,
      v_coins    INTEGER DEFAULT 0,
      v_stars    INTEGER DEFAULT 0,         -- 收藏数
      v_duration TEXT DEFAULT '05:00',
      v_desc     TEXT DEFAULT '',
      v_tags     TEXT DEFAULT '',
      v_date     TEXT NOT NULL,             -- 发布日期 YYYY-MM-DD
      v_recomm   INTEGER DEFAULT 0          -- 1 首页推荐/轮播
    );

INSERT INTO ma_categories (c_id, c_name, c_desc, c_order) VALUES (1, '番剧', '最新最热的番剧动态', 1);
INSERT INTO ma_categories (c_id, c_name, c_desc, c_order) VALUES (2, '音乐', '音乐综合区', 2);
INSERT INTO ma_categories (c_id, c_name, c_desc, c_order) VALUES (3, '知识', '科技·知识·科普', 3);
INSERT INTO ma_categories (c_id, c_name, c_desc, c_order) VALUES (4, '美食', '记录美味瞬间', 4);
INSERT INTO ma_categories (c_id, c_name, c_desc, c_order) VALUES (5, '游戏', '游戏实况与攻略', 5);
INSERT INTO ma_categories (c_id, c_name, c_desc, c_order) VALUES (6, '舞蹈', '舞蹈·宅舞·翻跳', 6);

INSERT INTO ma_users (u_id, u_name, u_pwd, u_avatar, u_sign, u_admin, u_token, u_created) VALUES (1, 'maxinyuzi', 'e10adc3949ba59abbe56e057f20f883e', '/images/avatar1.png', '会敲代码的干饭人', 1, '1c8fb48d29c8189376518faa7356f582', '2026-11-20');
INSERT INTO ma_users (u_id, u_name, u_pwd, u_avatar, u_sign, u_admin, u_token, u_created) VALUES (2, 'mashanshi', 'e10adc3949ba59abbe56e057f20f883e', '/images/avatar2.png', '技术区UP主', 0, '', '2026-11-22');
INSERT INTO ma_users (u_id, u_name, u_pwd, u_avatar, u_sign, u_admin, u_token, u_created) VALUES (3, 'mawanmei', 'e10adc3949ba59abbe56e057f20f883e', '/images/avatar3.png', '美食旅行记录者', 0, '', '2026-11-24');

INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (1, '【4K修复】仙逆第12集：王林踏入筑基期', '/images/cover1.png', 1, '番剧搬运姬', '/images/avatar2.png', 986421, 12450, 52100, 32100, 87600, '24:15', '经典国漫4K修复重制，本集王林突破筑基期，弹幕护体！', '仙逆,国漫,4K修复', '2026-12-04', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (2, '当古典乐遇上电子音乐：混音实验室 Vol.7', '/images/cover2.png', 2, '音乐实验室', '/images/avatar3.png', 452310, 8230, 31500, 19800, 41200, '15:40', '本期用德彪西的月光混搭赛博朋克电子乐，效果炸裂！', '音乐,混音,电子乐', '2026-12-03', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (3, '10分钟看懂大模型是怎么"思考"的', '/images/cover3.png', 3, '硬核科技君', '/images/avatar2.png', 1287450, 21030, 98400, 67500, 156000, '10:02', '用动画拆解 Transformer 注意力机制，小白也能听懂的大模型原理。', '大模型,AI,科普', '2026-12-03', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (4, '深夜食堂 EP.21：三分钟学会广式煲仔饭', '/images/cover4.png', 4, '干饭小厨', '/images/avatar3.png', 663210, 9840, 47800, 28900, 65400, '08:33', '腊味双拼煲仔饭，锅巴金黄酥脆，附超详细火候讲解。', '美食,煲仔饭,教程', '2026-12-02', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (5, '【黑神话】隐藏boss无伤速通全流程', '/images/cover5.png', 5, '游戏速通王', '/images/avatar2.png', 2340110, 45200, 187000, 120300, 320400, '32:18', '全章节隐藏BOSS无伤打法合集，附出招表与配装推荐。', '黑神话,速通,攻略', '2026-12-02', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (6, '宅舞翻跳：恋爱循环 full ver.', '/images/cover6.png', 6, '舞蹈区小仙女', '/images/avatar3.png', 887650, 15600, 76500, 45200, 98000, '04:26', '练习了三个月的宅舞翻跳，感谢一路支持的小伙伴！', '宅舞,翻跳,恋爱循环', '2026-12-01', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (7, '鬼灭之刃剧场版：无限城篇预告解析', '/images/cover7.png', 1, '番剧解说员', '/images/avatar2.png', 1732100, 32400, 145000, 88700, 230100, '12:50', '逐帧解析无限城篇新预告，作画细节拉满！', '鬼灭之刃,剧场版,解析', '2026-12-01', 1);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (8, '宇宙的尺度：从地球到可观测宇宙边界', '/images/cover8.png', 3, '天文观察员', '/images/avatar2.png', 542890, 6540, 42300, 26700, 58300, '18:20', '从地球出发一路放大到可观测宇宙边界，感受宇宙之大。', '天文,宇宙,科普', '2026-11-30', 0);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (9, '挑战一天只吃河南菜：胡辣汤配水煎包', '/images/cover4.png', 4, '美食旅行家', '/images/avatar3.png', 356780, 4300, 25400, 15600, 32100, '14:05', '从早到晚连吃八顿河南特色，最后被胡辣汤彻底征服。', '美食,探店,河南', '2026-11-30', 0);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (10, '原神5.8版本新角色强度测评与配队思路', '/images/cover5.png', 5, '提瓦特研究所', '/images/avatar2.png', 921340, 18700, 76800, 51200, 110200, '21:37', '新角色输出手法详解，三套平民配队推荐。', '原神,测评,攻略', '2026-11-29', 0);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (11, '街舞大赛冠军作品慢放拆解', '/images/cover6.png', 6, '街舞频道', '/images/avatar3.png', 265430, 3210, 18900, 11200, 20400, '06:44', '0.5倍速慢放拆解冠军作品的地板动作与连接技巧。', '街舞,拆解,大赛', '2026-11-28', 0);
INSERT INTO ma_videos (v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm) VALUES (12, '用 SQL 重建一个"B站"数据库：从设计到查询', '/images/cover3.png', 3, '硬核科技君', '/images/avatar2.png', 187650, 2450, 15400, 9800, 17300, '25:12', '从ER图设计到建表、种子数据、复杂查询，手把手带你写 SQL。', 'SQL,数据库,教程', '2026-11-28', 0);

INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (1, 1, 'mashanshi', '/images/avatar2.png', '4K修复效果太顶了，画质党狂喜！', 320, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (2, 1, 'mawanmei', '/images/avatar3.png', '每周追更，王林终于筑基了！', 156, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (3, 2, 'maxinyuzi', '/images/avatar1.png', '月光混电子乐竟然意外地和谐，收藏了', 88, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (4, 3, 'mawanmei', '/images/avatar3.png', '终于看懂注意力机制了，感谢up！', 521, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (5, 4, 'maxinyuzi', '/images/avatar1.png', '照着做了一次，锅巴绝了', 97, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (6, 5, 'mashanshi', '/images/avatar2.png', '无伤大佬请收下我的膝盖', 433, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (7, 5, 'mawanmei', '/images/avatar3.png', '出招表太实用了，码住慢慢练', 210, '2026-12-04 16:29:30');
INSERT INTO ma_comments (cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date) VALUES (8, 7, 'maxinyuzi', '/images/avatar1.png', '无限城的作画真的是电影级', 178, '2026-12-04 16:29:30');
