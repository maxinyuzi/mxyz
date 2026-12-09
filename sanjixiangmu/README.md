# 哔哩哔哩手机端仿制 — 三级项目

《高级网页设计I》三级项目：哔哩哔哩（B站）移动端网站仿制。
姓名（拼音）：maxinyuzi ｜ 学号：24002120214 ｜ 时间：2026-12-04

## 项目概况

以哔哩哔哩手机端 App 为原型，使用 HTML5 / CSS3 / 原生 JavaScript（ES6+）实现移动端前台页面（8 页），使用 Node.js（Express）+ SQLite 实现后端接口与后台管理（路径 A：真实后端 + 真实数据库），并接入大模型能力（AI 视频总结，界面 + 预留接口）。

- 前台页面：首页、分区列表页、视频详情页、搜索页、排行榜页、登录页、注册页、个人中心
- 后台管理：视频 / 分区 / 用户 3 个实体的增删改查（含搜索、分页、鉴权拦截）+ ECharts 仪表盘
- 交互：轮播图、选项卡、搜索过滤、滚动监听、本地存储、表单校验等 6+ 个 JS 效果
- 动画：Canvas 弹幕动画、transition 过渡、animation 动画

## 技术架构

| 层次 | 技术方案 |
| --- | --- |
| 前端 | HTML5 + CSS3（Flex/Grid）+ 原生 JavaScript（ES6+） |
| 图标/字体 | 本地自定义图标字体（fonts/），全部资源本地化，无 CDN |
| 后端 | Node.js + Express（backend/server.js） |
| 数据库 | SQLite（node:sqlite 内置模块，backend/database.sql 为建表脚本） |
| 图表 | ECharts（本地引入） |
| 大模型 | AI 视频总结（后端预留 `/api/ai/summary` 接口） |

## 本地运行步骤

1. 环境要求：Node.js ≥ 22（需内置 `node:sqlite` 模块）。
2. 安装依赖（仅 express 一个运行时依赖）：

   ```bash
   npm install
   ```

3. 启动服务（首次启动自动建库并写入种子数据）：

   ```bash
   npm start
   ```

4. 访问地址：
   - 前台首页：<http://localhost:5219/index.html>
   - 后台管理：<http://localhost:5219/admin/admin.html>
   - 测试账号：`maxinyuzi` / 密码 `123456`（管理员）

## 项目结构

见根目录 `agents.md` 中的目录约定。

## 发布链接

- Git 仓库：（待推送后填写，GitHub / Gitee 公开仓库）

## 相关文档

- 接口文档：docs/24002120214-maxinyuzi-interface.md
- 数据库文档：docs/24002120214-maxinyuzi-database.md
- 提示词记录：docs/24002120214-maxinyuzi-prompt.md
