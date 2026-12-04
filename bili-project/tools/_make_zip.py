import os
import zipfile

SRC = r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45\bili-project'
OUT = r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45\report-deliverables\bili-project-source.zip'
EXCLUDE_DIRS = {'.git', 'node_modules', '__pycache__'}
EXCLUDE_FILES = {'_commitmsg.txt'}

os.makedirs(os.path.dirname(OUT), exist_ok=True)
count = 0
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for root, dirs, files in os.walk(SRC):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        for fn in files:
            if fn in EXCLUDE_FILES or fn.endswith('.db'):
                continue
            full = os.path.join(root, fn)
            rel = os.path.join('bili-project', os.path.relpath(full, SRC))
            z.write(full, rel)
            count += 1
print('zip entries', count, 'size', os.path.getsize(OUT))
