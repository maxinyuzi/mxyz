# 数据库设计文档

## 1. 基本信息

- 数据库：SQLite（`server/data/stu_bili.db`），由 Node.js 内置 `node:sqlite` 驱动。
- 命名：所有表名以 `stu_` 开头，主键统一为 `id INTEGER PRIMARY KEY AUTOINCREMENT`。
- 首次启动自动建表并写入种子数据（10 个分区、18 个视频、2 个用户、3 条评论）。

## 2. 实体关系（E-R）

```
stu_category 1 ──── n stu_video 1 ──── n stu_comment n ──── 1 stu_user
                        │                                      │
                        └──────── n stu_favorite n ────────────┘
```

- 一个分区含多个视频；一个视频有多条评论；一个用户可评论多个视频。
- 用户与视频通过 `stu_favorite` 形成多对多收藏关系，并设置唯一约束防止重复收藏。

## 3. 数据表结构

### stu_category（分区表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK, AUTOINCREMENT | 分区编号 |
| name | TEXT | NOT NULL, UNIQUE | 分区名称 |
| icon | TEXT | DEFAULT '' | 图标标识 |
| sort | INTEGER | DEFAULT 0 | 排序值 |

### stu_video（视频表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK | 视频编号 |
| title | TEXT | NOT NULL | 标题 |
| cover | TEXT | NOT NULL | 本地封面路径 |
| category_id | INTEGER | FK → stu_category(id) | 所属分区 |
| author | TEXT | NOT NULL | UP 主 |
| views | INTEGER | DEFAULT 0 | 播放量 |
| likes | INTEGER | DEFAULT 0 | 点赞数 |
| duration | TEXT | DEFAULT '00:00' | 时长 |
| description | TEXT | DEFAULT '' | 简介 |
| tags | TEXT | DEFAULT '' | 标签，逗号分隔 |
| created_at | TEXT | DEFAULT datetime('now') | 创建时间 |

### stu_user（用户表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK | 用户编号 |
| username | TEXT | NOT NULL, UNIQUE | 登录名 |
| password_hash | TEXT | NOT NULL | scrypt 加盐哈希（salt:hash） |
| nickname | TEXT | NOT NULL | 昵称 |
| avatar | TEXT | DEFAULT '' | 头像路径 |
| role | TEXT | DEFAULT 'user' | user / admin |
| created_at | TEXT | DEFAULT datetime('now') | 注册时间 |

### stu_comment（评论表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK | 评论编号 |
| video_id | INTEGER | FK → stu_video(id) | 视频编号 |
| user_id | INTEGER | FK → stu_user(id) | 用户编号 |
| content | TEXT | NOT NULL | 评论内容 |
| created_at | TEXT | DEFAULT datetime('now') | 评论时间 |

### stu_favorite（收藏表）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| id | INTEGER | PK | 收藏编号 |
| user_id | INTEGER | NOT NULL | 用户编号 |
| video_id | INTEGER | NOT NULL | 视频编号 |
| created_at | TEXT | DEFAULT datetime('now') | 收藏时间 |
| — | — | UNIQUE(user_id, video_id) | 同一用户不可重复收藏 |

## 4. 建表语句

见 `server/db.js` 中 `stuInit()` 函数；执行顺序：分区表 → 视频表 → 用户表 → 评论表 → 收藏表，保证外键引用有效。

## 5. 数据示例

```sql
SELECT v.id, v.title, c.name AS category_name, v.views
FROM stu_video v LEFT JOIN stu_category c ON c.id = v.category_id
ORDER BY v.views DESC LIMIT 5;
```

| id | title | category_name | views |
|---|---|---|---|
| 7 | 一天做出自己的第一个网站 | 知识 | 211000 |
| 11 | 经典动画片段混剪 | 动画 | 198200 |
| 5 | 我如何用 AI 辅助完成一个网站 | 科技 | 152300 |
| 10 | 城市夜景延时摄影合集 | 影视 | 134500 |
| 1 | 用 3 分钟带你看懂前端工程化 | 知识 | 128000 |
