# 接口文档 — 哔哩哔哩手机端仿制

姓名（拼音）：maxinyuzi ｜ 学号：24002120214 ｜ 时间：2026-12-04

## 通用约定

- 基础地址：`http://localhost:5219`
- **统一响应格式**：`{ "code": 0, "message": "ok", "data": ... }`
  - `code: 0` 成功；`code: 400` 参数错误；`code: 401` 未登录/登录过期；`code: 403` 无权限；`code: 404` 资源不存在
- **登录态**：登录后拿到 `token`，后续请求在请求头携带 `token: <值>`（或 `Authorization: Bearer <值>`）
- 数据库：SQLite（`backend/ma_bili.db`），后端框架：Express

## 一、前台接口

### 1. GET /api/category/list — 分类列表

| 项目 | 说明 |
| --- | --- |
| 参数 | 无 |
| 响应 data | `[{c_id, c_name, c_desc, c_order}]` |

### 2. GET /api/videos/list — 视频分页列表（列表接口）

| 项目 | 说明 |
| --- | --- |
| 参数 | `page`（页码，默认1）、`size`（条数，默认10）、`cid`（分区id，可选） |
| 响应 data | `{total, page, size, list: [视频对象]}` |

视频对象字段：`v_id, v_title, v_cover, v_cid, v_up, v_avatar, v_play, v_danmaku, v_likes, v_coins, v_stars, v_duration, v_desc, v_tags, v_date, v_recomm, c_name`

### 3. GET /api/videos/detail?id=1 — 视频详情（URL 传参）

| 项目 | 说明 |
| --- | --- |
| 参数 | `id`（视频id，URL 传参） |
| 响应 data | 视频对象 + `related`（同分区相关推荐 4 条） |
| 错误 | 视频不存在返回 `code: 404` |

### 4. GET /api/videos/comments?vid=1 — 评论列表

| 项目 | 说明 |
| --- | --- |
| 参数 | `vid`（视频id） |
| 响应 data | `[{cm_id, cm_vid, cm_user, cm_avatar, cm_content, cm_likes, cm_date}]` |

### 5. GET /api/videos/search?kw=美食&page=1 — 搜索接口

| 项目 | 说明 |
| --- | --- |
| 参数 | `kw`（关键词，匹配标题/简介/标签）、`page`、`size` |
| 响应 data | `{total, page, size, list, kw}` |

### 6. GET /api/videos/rank?cid=0 — 排行榜（按播放量 Top20）

| 项目 | 说明 |
| --- | --- |
| 参数 | `cid`（分区id，0 为全站） |
| 响应 data | `[视频对象]` |

### 7. GET /api/user/captcha — 图形验证码（高阶功能）

| 项目 | 说明 |
| --- | --- |
| 响应 data | `{capId, svg}`（SVG 图片，前端转 dataURL 显示；5 分钟有效） |

### 8. POST /api/user/register — 注册

| 项目 | 说明 |
| --- | --- |
| body | `{name, pwd, capId, capCode}` |
| 校验 | 用户名 4-16 位字母开头；密码 6-20 位；验证码校验；用户名唯一 |
| 响应 data | `{id}` |

### 9. POST /api/user/login — 登录（token 登录态保持）

| 项目 | 说明 |
| --- | --- |
| body | `{name, pwd}`（密码服务端 md5 加密比对） |
| 响应 data | `{token, user: {id, name, avatar, sign, admin}}` |

### 10. GET /api/user/profile — 个人信息（需登录）

| 项目 | 说明 |
| --- | --- |
| 请求头 | `token: <值>` |
| 响应 data | `{id, name, avatar, sign, admin, created}` |

## 二、后台管理接口（需登录 + 管理员，否则 401/403）

### 11~19. 通用 CRUD（三个实体同构）

| 实体 | 路径前缀 | 搜索字段 |
| --- | --- | --- |
| 视频管理 | `/api/admin/videos` | v_title / v_up / v_tags |
| 分区管理 | `/api/admin/categories` | c_name |
| 用户管理 | `/api/admin/users` | u_name |

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/admin/videos?page=1&size=10&kw=关键词` | 分页列表 + 关键词搜索 |
| POST | `/api/admin/videos` | 新增（body 为字段对象） |
| PUT | `/api/admin/videos/:id` | 修改 |
| DELETE | `/api/admin/videos/:id` | 删除 |

- 视频新增时 `v_cover`、`v_date` 等缺省自动补默认值；用户新增/编辑时 `u_pwd` 服务端 md5 加密存储

### 20. GET /api/admin/stats/overview — 仪表盘统计

| 项目 | 说明 |
| --- | --- |
| 响应 data | `{videoTotal, userTotal, commentTotal, playTotal, byCategory: [{name, value}], byDay: [{date, count}], topPlay: [{title, play}]}` |
| 用途 | ECharts 饼图（分区数量）/ 折线图（近7天新增）/ 柱状图（播放TOP5），数据全部来自数据库 |

## 三、LLM 调用接口

### 21. POST /api/ai/summary — AI 视频总结（大模型，需登录）

| 项目 | 说明 |
| --- | --- |
| body | `{vid}`（视频id） |
| 响应 data | `{summary, mocked}` |
| 真实调用 | 设置环境变量 `DASHSCOPE_API_KEY` 后调用通义千问（qwen-turbo），密钥仅保存在服务端 |
| 演示模式 | 未配置密钥时返回本地生成的演示总结（`mocked: true`），接口格式与真实调用完全一致 |
