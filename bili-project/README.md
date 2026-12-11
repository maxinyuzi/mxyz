# 哔哩哔哩（手机端）模仿与制作

《高级网页设计I》三级项目。一人一题，独立完成。

## 项目概况

- **选题来源**：课程给定题目（哔哩哔哩）
- **所选端**：手机端（移动优先，393×844 视口；顶部状态栏 + 导航栏 + 底部五栏 TabBar，双列视频信息流）
- **后端路径**：路径 A —— Node.js 原生 http 模块 + SQLite 真实数据库
- **前端技术**：HTML5 + CSS3 + 原生 JavaScript（ES6+），无框架、无 CDN
- **AI 编程工具**：WorkBuddy；使用大模型：腾讯混元 Hy
- **主要功能**：首页推荐轮播（支持触摸滑动）、分区横滑列表、视频详情、搜索、登录注册、个人中心、后台管理（视频/分区/用户三实体 CRUD + 搜索分页）、Canvas 原生仪表盘、LLM 智能推荐

## 运行方式

```bash
# 需要 Node.js 22.5+（内置 node:sqlite，无需 npm install）
node server/app.js
```

浏览器访问 `http://127.0.0.1:214/index.html`（也可输入 `http://127.0.0.1:0214/`，等效）。首次启动会自动创建 `server/data/stu_bili.db` 并写入种子数据。

## 目录结构

见 `agents.md` 第 2 节。

## 默认账号

| 账号 | 密码 | 角色 |
|---|---|---|
| admin | admin123 | 管理员（可进入后台） |
| demo | demo123 | 普通用户 |

> 密码使用 `scrypt` 加盐哈希存储，数据库中不保存明文。

## 文档

- `docs/interface.md`：接口清单与请求/响应示例
- `docs/database.md`：数据库设计与建表语句
- `docs/prompts.md`：AI 提示词记录（不少于 10 条）
- `docs/screenshots/`：运行截图

## 发布

- 在线访问（GitHub Pages 静态版，含离线兜底数据）：<https://maxinyuzi.github.io/mxyz/bili-project/index.html>
  - 个人中心页：<https://maxinyuzi.github.io/mxyz/bili-project/profile.html>
  - 源码仓库：<https://github.com/maxinyuzi/bili-project>
- 完整版（含真实数据库接口）可部署到任意支持 Node.js 22.5+ 的平台，启动命令 `node server/app.js`，端口由 `PORT` 环境变量指定（默认 214），监听 `0.0.0.0`。
