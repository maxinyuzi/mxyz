# -*- coding: utf-8 -*-
"""用本地编辑器 SDK 生成项目报告 DOCX（文字 + 表格 + 图片）"""
import json
import os
import re
import struct
import subprocess

PY = r'C:\Users\31423\.workbuddy\binaries\python\versions\3.13.12\python.exe'
ED = r'C:\Users\31423\Desktop\WorkBuddy\resources\app.asar.unpacked\resources\plugins\workbuddy-builtin\skills\tencent-local-office-edit\edsdk.py'
ROOT = r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45'
PROJ = os.path.join(ROOT, 'bili-project')
DOCS = os.path.join(PROJ, 'docs')
SHOTS = os.path.join(DOCS, 'screenshots')
OUT = os.path.join(PROJ, 'report', '高级网页设计I 三级项目报告2026.docx')


def call(tool, args):
    proc = subprocess.run(
        [PY, ED, 'call', tool, '--json', json.dumps(args, ensure_ascii=False)],
        capture_output=True, text=True, encoding='utf-8'
    )
    out = proc.stdout.strip()
    try:
        return json.loads(out)
    except Exception:
        raise RuntimeError(f'{tool} failed: {out[:500]} {proc.stderr[:300]}')


def png_size(path):
    with open(path, 'rb') as f:
        head = f.read(24)
    return struct.unpack('>II', head[16:24])


# create_doc 返回纯文本，单独解析
raw = subprocess.run(
    [PY, ED, 'call', 'create_doc'], capture_output=True, text=True, encoding='utf-8'
).stdout.strip()
fid = re.search(r'file_id=([^\s,]+)', raw).group(1)
print('file_id', fid)

with open(os.path.join(DOCS, 'report_body.html'), encoding='utf-8') as f:
    body = f.read()

tokens = re.split(r'(<figure>.*?</figure>)', body, flags=re.S)
idx = 0
for token in tokens:
    if not token.strip():
        continue
    if token.startswith('<figure>'):
        src = re.search(r'src="screenshots/([^"]+)"', token).group(1)
        cap = re.search(r'<figcaption>(.*?)</figcaption>', token, re.S).group(1)
        path = os.path.join(SHOTS, src)
        w0, h0 = png_size(path)
        w = 520
        h = int(w * h0 / w0)
        if h > 680:
            h = 680
            w = int(h * w0 / h0)
        r = call('doc_insert_image', {'file_id': fid, 'idx': idx, 'image_path': path, 'w': w, 'h': h})
        idx = r['last_edit_index']
        r = call('doc_insert_html_content', {'file_id': fid, 'idx': idx, 'html_text': f'<p style="text-align:center"><i>{cap}</i></p>'})
        idx = r['last_edit_index']
        print('image', src, w, h)
    else:
        # figure 外内容：去掉可能残留的 figure 标签后整体插入
        clean = token.replace('<figure>', '').replace('</figure>', '')
        r = call('doc_insert_html_content', {'file_id': fid, 'idx': idx, 'html_text': clean})
        idx = r['last_edit_index']
        print('html block ->', idx)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
save_raw = subprocess.run(
    [PY, ED, 'call', 'save_file', '--json', json.dumps({'file_id': fid, 'file_path': OUT}, ensure_ascii=False)],
    capture_output=True, text=True, encoding='utf-8'
).stdout.strip()
print('saved', OUT, os.path.getsize(OUT) if os.path.exists(OUT) else 'MISSING', save_raw[:200])
