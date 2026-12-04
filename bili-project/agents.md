# agents.md — 项目开发与命名约定

> 本项目为《高级网页设计I》三级项目，主题：哔哩哔哩（PC 端）模仿与制作。
> 封面姓名、学号按教师要求留空；提交前请按本人姓名拼音完成一次前缀替换（见文末）。

## 1. 命名约定

- 所有自定义 CSS 类名、JS 变量、JS 函数、JS 文件内自定义对象、SQLite 表名与字段名，统一以 `stu` 开头（student 的缩写，作为姓名留空时的占位前缀）。
- HTML 文件名使用小写英文：`index.html`、`list.html`、`detail.html`、`login.html`、`register.html`、`profile.html`、`search.html`、`about.html`、`admin.html`。
- 图片、图标、字体等资源文件名使用小写英文或数字，不使用中文、空格。
- 提交前请将所有 `stu` 前缀全局替换为本人姓氏拼音（例如姓张则替换为 `zhang`），并同步更新本文件说明。

## 2. 目录约定

```
bili-project/
├── index.html / list.html / detail.html ...   # 前台页面
├── admin.html                                  # 后台管理页（不计入前台 8 页）
├── server/                                     # Node.js 原生 http 后端
│   ├── app.js                                  # 路由与接口
│   ├── db.js                                   # SQLite 建表与种子数据
│   ├── auth.js                                 # 密码加密、token、验证码
│   ├── llm.js                                  # 大模型能力调用
│   └── data/                                   # SQLite 数据库文件（运行生成）
├── public/
│   ├── css/stu_main.css                        # 全站统一样式
│   ├── js/                                     # 各页脚本
│   └── assets/                                 # 本地图片与图标
└── docs/                                       # 接口/数据库/提示词记录
```

## 3. 代码风格

- HTML：语义化标签，head 必须包含 viewport，页面分为页头、主体、页脚三部分。
- CSS：统一引用 `public/css/stu_main.css`，Flex/Grid 布局，不使用 float，不用 CSS 框架。
- JS：ES6+，使用 `const`/`let`、箭头函数、`async/await`、`addEventListener`；不引入 Vue/React/jQuery/Bootstrap。
- 接口：RESTful 风格，统一响应 `{ "code": 0, "message": "ok", "data": ... }`。
- 数据库：表名 `stu_` 前缀，主键 `id` INTEGER PRIMARY KEY AUTOINCREMENT。

## 4. 禁止事项

- 禁止 CDN 在线资源；所有图片、图标、字体均为本地文件。
- 禁止提交 `node_modules`、`.env`、临时截图等无关文件。
- 页面文字一律由 HTML + CSS 实现，不使用带文字的图片截图。
