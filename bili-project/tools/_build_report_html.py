# -*- coding: utf-8 -*-
"""生成项目报告 HTML（用于 PDF 打印与 DOCX 内容注入）"""
import os

ROOT = r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45'
PROJ = os.path.join(ROOT, 'bili-project')
DOCS = os.path.join(PROJ, 'docs')
URL = 'https://bili-course-project.app.workbuddy.host/?sharecode=HEKENOH7F7'

def img(name, caption):
    return f'<figure><img src="screenshots/{name}" alt="{caption}"><figcaption>{caption}</figcaption></figure>'

info_rows = [
    ('项目名称', '哔哩哔哩（手机端）的模仿与制作'),
    ('选题来源', '■ 给定题目　　□ 自选题目'),
    ('所选端', '□ PC 端　　■ 移动端'),
    ('后端路径', '■ 全栈（Node.js + SQLite 真实后端）　　□ BAAS　　□ 本地 JSON / mock'),
    ('AI 编程工具', 'WorkBuddy'),
    ('使用大模型', '腾讯混元 Hy'),
    ('发布地址', URL),
    ('前台页面数量', '8 个（首页、栏目列表、内容详情、登录、注册、个人中心、搜索结果、关于）'),
    ('所选端补充说明', '手机端 App 风格：顶部状态栏 + 导航栏 + 底部五栏 TabBar（首页/动态/发布/消息/我的），双列视频信息流，390×844 视口'),
    ('JavaScript效果数量和名称', '10 个：轮播图、触摸滑动切图、tab 选项卡、搜索过滤、滚动监听、本地存储、表单校验、评论提交、收藏切换、Canvas 图表绘制'),
    ('动画数量', '4 处：卡片入场、轮播淡入、指示点呼吸、播放按钮脉冲；另有 CSS 过渡与底部导航切换动画'),
    ('前端使用接口数量', '12 个：分类列表、视频列表、视频详情、搜索、评论列表、评论新增、验证码、注册、登录、个人信息、收藏切换、LLM 推荐'),
    ('后台管理实体数量', '3 个：视频、分区、用户（每个实体均具备列表、搜索、分页、新增、编辑、删除）'),
    ('扩展功能或技术', 'LLM 智能推荐、Canvas 原生图表、scrypt 加盐密码哈希、HMAC 签名 token、SVG 图形验证码、本地 SVG 图标、Git 版本管理'),
    ('开发起止时间', '2026 年 12 月 2 日 — 2026 年 12 月 2 日'),
]

def table(rows, head=None):
    h = '<thead><tr>' + ''.join(f'<th>{c}</th>' for c in head) + '</tr></thead>' if head else ''
    body = '<tbody>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody>'
    return f'<table>{h}{body}</table>'

info_table = table([(k, v) for k, v in info_rows])

js_table = table([
    ('1', 'JS', '轮播图', '首页推荐位自动/触摸滑动切换', '自动播放 + 触摸滑动/指示点'),
    ('2', 'JS', 'tab 选项卡', '首页热门/最新、列表排序切换', '点击标签'),
    ('3', 'JS', '搜索过滤', '按关键词检索视频', '输入回车/点击搜索'),
    ('4', 'JS', '滚动监听', '返回顶部按钮显隐', 'scroll 事件'),
    ('5', 'JS', '本地存储', 'token 保持、搜索历史', 'localStorage 读写'),
    ('6', 'JS', '表单校验', '登录注册与后台表单', 'submit / click 事件'),
    ('7', 'JS', 'URL 传参', '详情页按 id 加载', 'location.search'),
    ('8', 'JS', '异步渲染', '列表、详情、评论数据驱动', 'fetch + async/await'),
    ('9', '动画', 'Canvas 图表', '仪表盘柱状图与折线图', '统计接口返回后绘制'),
    ('10', '动画', 'CSS 过渡/关键帧', '卡片入场、轮播淡入、指示点呼吸、按钮脉冲', 'hover / 自动播放'),
], ['编号', '类型', '效果', '用途', '触发方式'])

api_table = table([
    ('列表', 'GET', '/api/video/list?page=1&size=8', '分页列表，返回 total'),
    ('详情', 'GET', '/api/video/detail?id=1', 'URL 传参取详情'),
    ('搜索', 'GET', '/api/video/search?kw=前端', '关键词过滤并分页'),
    ('登录', 'POST', '/api/user/login', '返回 token 与用户信息'),
    ('注册', 'POST', '/api/user/register', '校验用户名唯一性'),
    ('新增', 'POST', '/api/admin/video/add', '需携带 token'),
    ('修改', 'POST', '/api/admin/video/update', '需携带 token'),
    ('删除', 'POST', '/api/admin/video/delete', '需携带 token'),
    ('统计', 'GET', '/api/admin/stat/overview', '仪表盘图表数据'),
    ('LLM', 'POST', '/api/llm/recommend', '生成智能推荐理由'),
], ['接口', '方法', '示例路径', '说明'])

score_table = table([
    ('网站总体设计、目录结构、命名规范', '达标', '8 个前台页面 + 独立后台，目录前后端分离，stu_ 前缀命名'),
    ('页面相似度、风格美观、静态资源', '达标', 'B 站粉色主题、本地 SVG 封面与图标，无 CDN'),
    ('列表与详情、JS 效果、动画', '达标', '列表分页筛选、详情 URL 传参、9 个 JS 效果、4 处动画'),
    ('数据与接口、登录注册、后台管理', '达标', '12 个前台接口 + 后台 CRUD，scrypt/token/验证码，三实体管理'),
    ('图表设计、LLM 调用', '达标', 'Canvas 图表来自统计接口，LLM 推荐接口可配置真实 API'),
    ('开发记录、报告、视频、发布', '部分达标', '提示词 13 条、接口/数据库文档齐全；视频为草稿，需本人补录语音'),
], ['评分项', '自查结果', '说明'])

body = f'''
<h1>《高级网页设计I》三级项目报告</h1>
<p class="center">哔哩哔哩（手机端）的模仿与制作</p>
<table class="cover"><tr><th>学号</th><td></td><th>姓名</th><td></td></tr></table>

<h2>一、项目需求和实现</h2>
{info_table}

<h2>二、项目实现与发布</h2>
<h3>2.1　页面截图与说明</h3>

<h4>2.1.1　首页</h4>
<p>首页参考哔哩哔哩手机端 App 首页结构，包含状态栏、顶部搜索栏、轮播推荐、分区横滑入口、双列视频信息流与 AI 智能推荐区，底部固定五栏 TabBar（首页/动态/发布/消息/我的）。轮播支持自动切换、点击指示点与触摸左右滑动。实现图与参考原图在信息架构和视觉层级上保持一致，主色采用 B 站粉色 #fb7299。</p>
{img('01_bilibili_original.png', '图 1　哔哩哔哩首页参考原图')}
{img('m02_home.png', '图 2　首页实现图')}
<p>AI 智能推荐区调用 <code>/api/llm/recommend</code>，根据输入的兴趣关键词生成推荐理由，效果见图 3。</p>
{img('m03_home_llm.png', '图 3　首页 LLM 智能推荐效果')}

<h4>2.1.2　栏目 / 列表页</h4>
<p>列表页通过 URL 参数 <code>categoryId</code> 读取分区，调用视频列表接口按页加载；支持“按热度 / 按时间”排序与分页，双列卡片点击有缩放反馈。</p>
{img('m04_list.png', '图 4　栏目 / 列表页实现图')}

<h4>2.1.3　内容 / 详情页</h4>
<p>详情页使用 <code>URLSearchParams</code> 解析地址中的 id，请求详情接口渲染标题、播放量、简介、标签与相关推荐；评论区支持登录后发表，收藏按钮携带 token 调用接口。</p>
{img('m05_detail.png', '图 5　内容 / 详情页实现图')}

<h4>2.1.4　个人中心（我的）</h4>
<p>个人中心在加载时校验 token，未登录自动跳转登录页；展示用户昵称、角色与收藏视频列表。</p>
{img('m09_profile.png', '图 6　个人中心实现图')}

<h4>2.1.5　登录 / 注册页</h4>
<p>登录页包含用户名、密码与 SVG 图形验证码，前端做格式校验，后端使用 scrypt 加盐哈希比对密码，成功后返回 HMAC 签名 token 并写入 localStorage 保持登录态。注册页校验用户名唯一性、两次密码一致性。</p>
{img('m06_login.png', '图 7　登录页实现图')}
{img('m07_register.png', '图 8　注册页实现图')}

<h4>2.1.6　其他页面</h4>
<p>搜索结果页读取 URL 中的关键词调用搜索接口，并展示 localStorage 搜索历史；关于页说明项目技术架构与使用方式。页面实现效果见图 9、图 10。</p>
{img('m08_search.png', '图 9　搜索结果页实现图')}
{img('m10_about.png', '图 10　关于页实现图')}

<h3>2.2　其他佐证截图</h3>
<h4>2.2.1　项目目录结构</h4>
<p>项目采用前后端分离目录：根目录存放 9 个 HTML 页面，server 存放后端与数据库，public 存放样式、脚本与本地素材，docs 存放过程文档与截图。</p>
{img('13_directory.png', '图 11　项目目录结构截图')}

<h4>2.2.2　提示词记录文件</h4>
<p>开发过程中共记录 13 条提示词，每条包含时间、模型、提示词、用途与结果摘要，保存为 <code>docs/prompts.md</code>。</p>
{img('14_prompts.png', '图 12　提示词记录文件截图')}

<h4>2.2.3　数据库记录 / 数据文件</h4>
<p>数据库使用 SQLite，共 5 张 stu_ 前缀数据表，写入 10 个分区、18 个视频、2 个用户与 3 条评论种子数据。表结构与测试数据见图 13。</p>
{img('15_database.png', '图 13　数据库表与测试数据截图')}

<h4>2.2.4　接口测试</h4>
<p>使用自动化脚本对 18 项接口场景进行了测试，全部通过，覆盖列表、详情、搜索、登录、未登录拦截、后台增删改与 LLM 推荐（图 14）。接口清单见表 1。</p>
{api_table}
<p class="caption">表 1　主要接口清单</p>
{img('16_api_test.png', '图 14　接口自动化测试截图')}

<h4>2.2.5　后台管理与仪表盘</h4>
<p>后台仪表盘数据来自 <code>/api/admin/stat/overview</code>，使用 Canvas 原生绘制柱状图与折线图，未写死数据；视频、分区、用户三个实体均具备列表、搜索、分页、新增、编辑与删除功能。</p>
{img('m11_admin_dashboard.png', '图 15　后台仪表盘截图')}
{img('m12_admin_video.png', '图 16　后台视频管理截图')}

<h4>2.2.6　项目发布（二选一）</h4>
<p>项目使用 Git 进行版本管理，按功能分为 4 次提交，提交信息采用 feat / docs 前缀；同时发布到在线地址：<a href="{URL}">{URL}</a>，可正常访问。</p>
{img('17_git_log.png', '图 17　Git 提交记录截图')}
{img('19_online.png', '图 18　发布网址在线访问截图')}

<h4>2.2.7　AI 工具使用过程</h4>
<p>使用 WorkBuddy 与腾讯混元 Hy 辅助完成需求分析、代码生成、问题定位与文档撰写。对 AI 生成的代码进行了逐一验证与修改，例如修复评论种子数据的外键约束错误、调整双列信息流卡片布局适配手机端 390×844 视口。</p>
{img('18_ai_tools.png', '图 19　AI 工具使用过程截图')}

<h2>三、AI 使用说明与项目总结</h2>
<h3>3.1　AI 使用说明</h3>
<p>本次开发全程使用 WorkBuddy 作为 AI 编程工具，使用大模型为腾讯混元 Hy。每次提问后均将提示词追加到 <code>docs/prompts.md</code>，共 13 条，记录了需求梳理、数据库设计、接口实现、样式设计、页面交互、后台图表、测试修复与截图采集等过程。AI 生成的代码没有直接照搬：我逐项核对接口响应、SQL 外键关系与页面渲染结果，发现并修复了评论种子数据的外键约束错误，并根据实际截图调整了首页轮播文案与卡片密度。</p>
<p>项目还接入了大模型能力：首页“AI 智能推荐”调用 <code>/api/llm/recommend</code> 接口，服务端支持通过 <code>LLM_API_KEY</code>、<code>LLM_BASE_URL</code>、<code>LLM_MODEL</code> 环境变量调用 OpenAI 兼容的大模型接口；未配置密钥时返回开发阶段由腾讯混元 Hy 生成并人工审核的推荐文案，保证课程演示可离线运行。</p>

<h3>3.2　关键技术实现</h3>
{js_table}
<p class="caption">表 2　JavaScript 效果与动画规划</p>
<p>数据层采用前后端分离架构：前端通过 fetch 异步请求 JSON 接口，列表页按页渲染，详情页通过 URL 传参加载，搜索页按关键词过滤。后端采用 Node.js 原生 http 模块与内置 SQLite，统一响应格式，未登录访问后台接口返回 401，前端统一拦截并跳转登录页。密码使用 scrypt 加盐哈希存储，token 使用 HMAC-SHA256 签名并设置 7 天有效期，图形验证码 5 分钟过期。</p>

<h3>3.3　对照评分标准自查</h3>
{score_table}
<p class="caption">表 3　评分标准自查表</p>

<h3>3.4　总结与不足</h3>
<p>本项目完成了哔哩哔哩手机端主要页面的模仿与制作，实现了前台 8 页、后台管理、12 个前台接口与 3 实体 CRUD，页面风格统一、资源全部本地化，符合课程对前端工程规范与前后端分离的要求。通过本次项目，我进一步掌握了 HTML5 语义化结构、CSS Flex/Grid 布局、原生 JavaScript 事件驱动、RESTful 接口设计、SQLite 数据建模与 Git 版本管理。</p>
<p>不足之处有两点：一是演示视频目前为自动生成的草稿，缺少本人出镜或本人语音讲解，后续需按分镜脚本补录；二是姓名、学号按要求在封面留空，提交前需填写并将代码中的 stu 前缀替换为本人姓氏拼音。此外，线上部署环境使用 Node.js 内置 SQLite，若部署平台 Node 版本低于 22.5 需升级运行时。</p>
'''

CSS = '''
<style>
@page { size: A4; margin: 2.5cm 2.5cm 2.5cm 2.5cm; }
body { font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif; font-size: 11pt; line-height: 1.7; color: #18191c; margin: 0; }
h1 { font-size: 22pt; text-align: center; margin: 0 0 10px; }
h2 { font-size: 16pt; border-bottom: 2px solid #fb7299; padding-bottom: 6px; margin-top: 26px; }
h3 { font-size: 13pt; margin-top: 20px; }
h4 { font-size: 11.5pt; margin: 16px 0 6px; color: #333; }
p { margin: 6px 0; text-align: justify; }
.center { text-align: center; font-size: 14pt; margin-bottom: 18px; }
table { border-collapse: collapse; width: 100%; margin: 10px 0; font-size: 9.5pt; }
th, td { border: 1px solid #999; padding: 5px 7px; vertical-align: top; }
th { background: #f2f3f5; }
.cover th { width: 15%; }
.caption { text-align: center; font-size: 9.5pt; color: #555; margin: 2px 0 12px; }
figure { margin: 10px 0 16px; text-align: center; page-break-inside: avoid; }
figure img { max-width: 100%; max-height: 9.5cm; border: 1px solid #ddd; border-radius: 4px; }
figcaption { font-size: 9.5pt; color: #555; margin-top: 4px; }
code { font-family: Consolas, monospace; background: #f5f5f5; padding: 0 3px; }
a { color: #00aeec; word-break: break-all; }
</style>
'''

html_doc = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>三级项目报告</title>' + CSS + '</head><body>' + body + '</body></html>'
with open(os.path.join(DOCS, 'report.html'), 'w', encoding='utf-8') as f:
    f.write(html_doc)

# 供 DOCX 注入使用：去掉 <style> 和 html/body 外壳，图片单独处理由驱动脚本完成
with open(os.path.join(DOCS, 'report_body.html'), 'w', encoding='utf-8') as f:
    f.write(body)
print('report html generated')
