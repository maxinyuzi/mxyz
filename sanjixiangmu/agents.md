# agents.md — 项目规则（哔哩哔哩移动端仿制）

> 本文件为 AI 编程工具与开发者共同遵守的项目规则。
> 项目：哔哩哔哩手机端仿制 | 姓名（拼音）：maxinyuzi | 学号：24002120214 | 时间：2026-12-04

## 1. 命名约定

- 所有自定义标识符以本人姓氏拼音 **ma** 开头：
  - CSS 类名：`ma-header`、`ma-card`、`ma-tab` …
  - JavaScript 函数：`maRenderList()`、`maFormatCount()` …
  - 数据库表名：`ma_users`、`ma_videos`、`ma_categories`、`ma_comments`
  - 数据库字段：`v_id`、`v_title`、`u_name` 等以实体缩写开头
- 文件名全部英文小写 + 短横线/下划线，禁止汉字命名。
- 前端公共样式统一引用 `css/maxinyuzi.css`（姓名全拼）。
- JavaScript 文件按页面命名：`js/index.js`、`js/detail.js`…

## 2. 目录约定

```
project/
├── index.html / list.html / detail.html / search.html / rank.html
├── login.html / register.html / profile.html
├── admin/admin.html        # 后台管理（单独计算，不计入前台 8 页）
├── css/                    # 外部样式
├── js/                     # 公共与各页面脚本
├── images/                 # 本地图片素材
├── fonts/                  # 本地 iconfont 字体
├── backend/                # 路径 A：Express + node:sqlite
│   ├── server.js           # 接口入口
│   ├── db.js               # 建库建表 + 种子数据
│   └── database.sql        # 建表 SQL 导出
├── docs/                   # 接口文档、提示词记录等
├── agents.md / README.md
```

## 3. 代码风格

- HTML5 语义化标签；每个页面 `<head>` 必须设置 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。
- 每个文件头部注释包含：姓名（拼音）、学号、时间。
- JavaScript 使用原生 ES6+（const/let、箭头函数、模板字符串、fetch、async/await），禁止 Vue/React/jQuery/Bootstrap。
- CSS 使用 Flex/Grid 布局，移动端使用相对单位，禁止 float 布局。
- 接口统一响应格式：`{ "code": 0, "message": "ok", "data": ... }`，未登录返回 `code: 401`。
- 所有图片、图标、字体必须本地存放，禁止任何 CDN 链接。
- 提交信息使用 Conventional Commits：`feat:`、`fix:`、`docs:` 等前缀，边开发边提交。
