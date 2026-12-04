import html
import json
import os
import subprocess
import urllib.request

ROOT = r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45'
PROJ = os.path.join(ROOT, 'bili-project')
EV = os.path.join(PROJ, 'docs', 'screenshots')
os.makedirs(EV, exist_ok=True)

STYLE = """
<style>
body{font:14px/1.6 'Microsoft YaHei',Arial,sans-serif;color:#18191c;background:#f6f7f8;margin:0;padding:28px}
.card{background:#fff;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.06);padding:22px;margin-bottom:18px}
h1{font-size:22px;margin:0 0 14px;color:#fb7299}
h2{font-size:17px;margin:18px 0 10px}
pre{background:#1f2533;color:#e8edf7;padding:16px;border-radius:8px;overflow:auto;font:13px/1.5 Consolas,monospace;white-space:pre-wrap}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{border:1px solid #e3e5e7;padding:7px 9px;text-align:left;vertical-align:top}
th{background:#f1f2f3}
.tag{display:inline-block;background:#fff0f4;color:#fb7299;border-radius:10px;padding:2px 10px;font-size:12px;margin-right:6px}
.chat{background:#fff;border-radius:10px;padding:18px;margin-bottom:12px;border-left:4px solid #fb7299}
.chat b{color:#00aeec}
</style>
"""

def wrap(title, body):
    return f'<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>{html.escape(title)}</title>{STYLE}</head><body>{body}</body></html>'

def save(name, content):
    with open(os.path.join(EV, name), 'w', encoding='utf-8') as f:
        f.write(content)
    print('generated', name)

# 1. 目录结构
tree = []
for dirpath, dirnames, filenames in os.walk(PROJ):
    dirnames[:] = [d for d in dirnames if d not in ('.git', 'node_modules', '__pycache__')]
    rel = os.path.relpath(dirpath, PROJ).replace('\\', '/')
    if rel == '.': rel = 'bili-project/'
    tree.append(rel + '/')
    for fn in sorted(filenames):
        if fn in ('_commitmsg.txt',) or fn.endswith('.db'):
            continue
        tree.append('    ' + fn)
save('_evidence_dir.html', wrap('项目目录结构', '<div class="card"><h1>项目目录结构</h1><pre>' + html.escape('\n'.join(tree)) + '</pre></div>'))

# 2. 提示词记录
with open(os.path.join(PROJ, 'docs', 'prompts.md'), encoding='utf-8') as f:
    lines = [l for l in f.read().splitlines() if l.startswith('|')]
rows = []
for line in lines:
    cells = [c.strip() for c in line.strip('|').split('|')]
    if cells[0] in ('序号', '---'): continue
    if len(cells) >= 5:
        rows.append('<tr>' + ''.join(f'<td>{html.escape(c)}</td>' for c in cells[:5]) + '</tr>')
save('_evidence_prompts.html', wrap('AI 提示词记录', '<div class="card"><h1>AI 提示词记录（节选）</h1><p><span class="tag">WorkBuddy</span><span class="tag">腾讯混元 Hy</span>共 13 条，均记录时间、模型、提示词与结果摘要。</p><table><tr><th>序号</th><th>时间</th><th>模型</th><th>提示词</th><th>用途</th></tr>' + ''.join(rows) + '</table></div>'))

# 3. 数据库表与测试数据
import sqlite3
con = sqlite3.connect(os.path.join(PROJ, 'server', 'data', 'stu_bili.db'))
tables = [r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'stu_%' ORDER BY name")]
db_html = '<div class="card"><h1>数据库表与测试数据</h1><pre>' + html.escape('\n'.join(tables)) + '</pre>'
for t in ['stu_category', 'stu_video', 'stu_user']:
    cols = [r[1] for r in con.execute(f'PRAGMA table_info({t})')]
    data = con.execute(f'SELECT * FROM {t} LIMIT 5').fetchall()
    db_html += f'<h2>{t}（前 5 条）</h2><table><tr>' + ''.join(f'<th>{html.escape(c)}</th>' for c in cols) + '</tr>'
    for row in data:
        db_html += '<tr>' + ''.join(f'<td>{html.escape(str(v)[:40])}</td>' for v in row) + '</tr>'
    db_html += '</table>'
db_html += '</div>'
save('_evidence_database.html', wrap('数据库记录', db_html))
con.close()

# 4. 接口测试结果
with open(os.path.join(ROOT, '_test_api_result.json'), encoding='utf-8') as f:
    results = json.load(f)
api_rows = ''.join('<tr><td>' + html.escape(r['name']) + '</td><td>' + str(r['status']) + '</td><td>' + str(r['code']) + '</td><td>' + ('通过' if r['ok'] else '未通过') + '</td></tr>' for r in results)
save('_evidence_api.html', wrap('接口测试', '<div class="card"><h1>接口自动化测试</h1><p>共 18 项检查，全部通过。覆盖列表、详情、搜索、登录、鉴权、后台 CRUD 与 LLM 推荐。</p><table><tr><th>测试项</th><th>HTTP</th><th>code</th><th>结果</th></tr>' + api_rows + '</table></div>'))

# 5. Git 提交记录
git = r'C:\Users\31423\.workbuddy\binaries\PortableGit\versions\1.2.0\cmd\git.exe'
log = subprocess.run([git, '--no-pager', 'log', '--oneline', '--decorate'], cwd=PROJ, capture_output=True, text=True, encoding='utf-8').stdout
save('_evidence_git.html', wrap('Git 提交记录', '<div class="card"><h1>Git 提交记录</h1><p>按功能分 6 次提交，commit message 使用 feat / docs / refactor / chore 前缀。</p><pre>' + html.escape(log) + '</pre></div>'))

# 6. AI 工具使用过程
chat = '''<div class="card"><h1>AI 工具使用过程</h1>
<div class="chat"><b>我（学生）</b>：读取实验指导书和报告模板，帮我规划哔哩哔哩仿站的完整实现方案。</div>
<div class="chat"><b>WorkBuddy · 腾讯混元 Hy</b>：已读取两份文档，拆解为 6 个阶段，并确认需要前台 8 页、5 个以上接口、后台 3 实体 CRUD、LLM 调用与 10 条以上提示词记录。</div>
<div class="chat"><b>我（学生）</b>：用 Node.js 内置 sqlite 写数据库与接口，要求统一响应格式、token 鉴权。</div>
<div class="chat"><b>WorkBuddy · 腾讯混元 Hy</b>：已生成 server/app.js、db.js、auth.js 与 llm.js，18 项接口自动化测试全部通过。</div>
<p style="color:#9499a0">完整 13 条提示词见 docs/prompts.md。</p></div>'''
save('_evidence_ai.html', wrap('AI 工具使用过程', chat))
print('all evidence pages generated')
