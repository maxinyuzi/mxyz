# 接口文档

## 统一响应格式

```json
{ "code": 0, "message": "ok", "data": { } }
{ "code": 401, "message": "未登录", "data": null }
```

- `code = 0` 表示成功；非 0 表示业务错误。
- 后台接口须在请求头携带 `Authorization: Bearer <token>`；未登录返回 401，非管理员返回 403。

## 接口清单

| 序号 | 功能 | 方法 | 路径 | 是否需要登录 |
|---|---|---|---|---|
| 1 | 分类列表 | GET | `/api/category/list` | 否 |
| 2 | 视频列表（分页/分类/排序） | GET | `/api/video/list?page=1&size=8&categoryId=7&sort=hot` | 否 |
| 3 | 视频详情（URL 传参 id） | GET | `/api/video/detail?id=1` | 否 |
| 4 | 关键词搜索 | GET | `/api/video/search?kw=前端&page=1` | 否 |
| 5 | 评论列表 | GET | `/api/comment/list?videoId=1` | 否 |
| 6 | 发表评论 | POST | `/api/comment/add` | 是 |
| 7 | 图形验证码 | GET | `/api/captcha` | 否 |
| 8 | 用户注册 | POST | `/api/user/register` | 否 |
| 9 | 用户登录 | POST | `/api/user/login` | 否 |
| 10 | 个人信息与收藏 | GET | `/api/user/profile` | 是 |
| 11 | 收藏/取消收藏 | POST | `/api/user/favorite` | 是 |
| 12 | LLM 智能推荐 | POST | `/api/llm/recommend` | 否 |
| 13 | 仪表盘统计 | GET | `/api/admin/stat/overview` | 管理员 |
| 14-16 | 视频/分区/用户列表 | GET | `/api/admin/{entity}/list?page=1&size=8&kw=` | 管理员 |
| 17-19 | 新增 | POST | `/api/admin/{entity}/add` | 管理员 |
| 20-22 | 修改 | POST | `/api/admin/{entity}/update` | 管理员 |
| 23-25 | 删除 | POST | `/api/admin/{entity}/delete` | 管理员 |

`{entity}` 取 `video`、`category`、`user`。

## 请求与响应示例

### 1. 视频列表

请求：`GET /api/video/list?page=1&size=8&categoryId=7&sort=hot`

```json
{
  "code": 0, "message": "ok",
  "data": {
    "list": [{ "id": 1, "title": "用 3 分钟带你看懂前端工程化", "cover": "/assets/cover1.svg", "category_id": 7, "author": "前端小课堂", "views": 128000, "likes": 10240, "duration": "8:41", "category_name": "知识" }],
    "total": 18, "page": 1, "size": 8
  }
}
```

### 2. 视频详情

请求：`GET /api/video/detail?id=1`

```json
{
  "code": 0, "message": "ok",
  "data": {
    "detail": { "id": 1, "title": "用 3 分钟带你看懂前端工程化", "description": "从目录规范到构建工具…", "tags": "前端,工程化,教程" },
    "related": [{ "id": 7, "title": "一天做出自己的第一个网站", "cover": "/assets/cover7.svg" }]
  }
}
```

### 3. 搜索

请求：`GET /api/video/search?kw=前端&page=1`

```json
{ "code": 0, "message": "ok", "data": { "list": [], "total": 6, "page": 1, "size": 8, "kw": "前端" } }
```

### 4. 登录

请求：`POST /api/user/login`

```json
{ "username": "admin", "password": "admin123", "captchaId": "…", "captcha": "A3K9" }
```

响应：

```json
{ "code": 0, "message": "ok", "data": { "token": "xxx.yyy", "user": { "id": 1, "username": "admin", "nickname": "站长", "role": "admin" } } }
```

### 5. 未登录访问后台

```json
{ "code": 401, "message": "未登录", "data": null }
```

### 6. 仪表盘统计

请求：`GET /api/admin/stat/overview`

```json
{
  "code": 0, "message": "ok",
  "data": {
    "totalVideo": 18, "totalUser": 2, "totalComment": 3,
    "byCategory": [{ "name": "动画", "value": 1 }, { "name": "知识", "value": 5 }],
    "recent": [{ "day": "2026-12-02", "value": 18 }]
  }
}
```

### 7. LLM 智能推荐

请求：`POST /api/llm/recommend`

```json
{ "keyword": "前端", "candidates": [{ "id": 1, "title": "用 3 分钟带你看懂前端工程化" }] }
```

响应：

```json
{
  "code": 0, "message": "ok",
  "data": { "source": "pregenerated-hunyuan", "model": "腾讯混元 Hy（开发阶段生成）", "keyword": "前端", "reasons": [{ "id": 1, "reason": "从布局到交互一次讲透，前端进阶必看。" }] }
}
```

> 配置 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL` 环境变量后，`source` 变为 `llm-api`，直接调用 OpenAI 兼容的大模型接口。
