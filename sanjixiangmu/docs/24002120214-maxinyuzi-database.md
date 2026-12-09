# 数据库文档 — 哔哩哔哩手机端仿制

姓名（拼音）：maxinyuzi ｜ 学号：24002120214 ｜ 时间：2026-12-04

## 概述

- 数据库：**SQLite**（路径 A：真实数据库），文件：`backend/ma_bili.db`
- 驱动：Node.js 内置模块 `node:sqlite`（无需额外安装数据库软件）
- 建表脚本：`backend/database.sql`（含建表语句与种子数据，可独立重建数据库）
- 表名以本人姓氏拼音 **ma** 开头；字段以实体缩写开头（v_/c_/u_/cm_）

## 实体关系（ER 说明）

```
ma_categories (1) ──< ma_videos (N) ──< ma_comments (N)
ma_users 单独管理登录用户与后台管理员
```

## 表结构

### 1. ma_categories 分区表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| c_id | INTEGER | PRIMARY KEY AUTOINCREMENT | 分区id |
| c_name | TEXT | NOT NULL | 分区名（番剧/音乐/知识/美食/游戏/舞蹈） |
| c_desc | TEXT | | 分区描述 |
| c_order | INTEGER | 默认 0 | 排序号 |

### 2. ma_videos 视频表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| v_id | INTEGER | PRIMARY KEY AUTOINCREMENT | 视频id |
| v_title | TEXT | NOT NULL | 标题 |
| v_cover | TEXT | NOT NULL | 封面图本地路径 |
| v_cid | INTEGER | NOT NULL，外键 → ma_categories(c_id) | 所属分区 |
| v_up | TEXT | NOT NULL | UP主名称 |
| v_avatar | TEXT | 默认 /images/avatar1.png | UP主头像 |
| v_play / v_danmaku / v_likes / v_coins / v_stars | INTEGER | 默认 0 | 播放/弹幕/点赞/投币/收藏数 |
| v_duration | TEXT | 默认 '05:00' | 时长 |
| v_desc | TEXT | | 简介 |
| v_tags | TEXT | | 标签（逗号分隔） |
| v_date | TEXT | NOT NULL | 发布日期 YYYY-MM-DD |
| v_recomm | INTEGER | 默认 0 | 1=首页推荐（轮播） |

### 3. ma_users 用户表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| u_id | INTEGER | PRIMARY KEY AUTOINCREMENT | 用户id |
| u_name | TEXT | NOT NULL UNIQUE | 用户名 |
| u_pwd | TEXT | NOT NULL | 密码（**md5 加密存储**，高阶功能） |
| u_avatar | TEXT | | 头像 |
| u_sign | TEXT | | 个性签名 |
| u_admin | INTEGER | 默认 0 | 1=管理员 |
| u_token | TEXT | | 登录态 token（登录时更新） |
| u_created | TEXT | | 注册时间 |

### 4. ma_comments 评论表

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| cm_id | INTEGER | PRIMARY KEY AUTOINCREMENT | 评论id |
| cm_vid | INTEGER | NOT NULL，外键 → ma_videos(v_id) | 所属视频 |
| cm_user | TEXT | NOT NULL | 评论人 |
| cm_avatar | TEXT | | 评论人头像 |
| cm_content | TEXT | NOT NULL | 评论内容 |
| cm_likes | INTEGER | 默认 0 | 点赞数 |
| cm_date | TEXT | | 评论时间 |

## 种子数据

| 表 | 条数 | 说明 |
| --- | --- | --- |
| ma_categories | 6 | 番剧、音乐、知识、美食、游戏、舞蹈 |
| ma_users | 3 | maxinyuzi（管理员/123456）、mashanshi、mawanmei（均 123456） |
| ma_videos | 12 | 覆盖全部分区，v_date 分布于近 7 天，6 条首页推荐（轮播） |
| ma_comments | 8 | 分布于多条视频下 |

## 建表 SQL（节选，完整见 backend/database.sql）

```sql
CREATE TABLE IF NOT EXISTS ma_videos (
  v_id       INTEGER PRIMARY KEY AUTOINCREMENT,
  v_title    TEXT NOT NULL,
  v_cover    TEXT NOT NULL,
  v_cid      INTEGER NOT NULL REFERENCES ma_categories(c_id),
  v_up       TEXT NOT NULL,
  v_avatar   TEXT DEFAULT '/images/avatar1.png',
  v_play     INTEGER DEFAULT 0,
  v_danmaku  INTEGER DEFAULT 0,
  v_likes    INTEGER DEFAULT 0,
  v_coins    INTEGER DEFAULT 0,
  v_stars    INTEGER DEFAULT 0,
  v_duration TEXT DEFAULT '05:00',
  v_desc     TEXT DEFAULT '',
  v_tags     TEXT DEFAULT '',
  v_date     TEXT NOT NULL,
  v_recomm   INTEGER DEFAULT 0
);
```
