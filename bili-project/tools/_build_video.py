# -*- coding: utf-8 -*-
"""生成演示视频草稿：运行截图 + 讲解字幕，MP4 1-3 分钟"""
import os
import shutil
import subprocess

from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = r'C:\Users\31423\WorkBuddy\2026-11-27-14-54-45'
PROJ = os.path.join(ROOT, 'bili-project')
SHOTS = os.path.join(PROJ, 'docs', 'screenshots')
OUT_DIR = os.path.join(PROJ, 'report')
OUT = os.path.join(OUT_DIR, '演示视频草稿.mp4')
TMP = os.path.join(ROOT, '_video_frames')

SLIDES = [
    ('哔哩哔哩（手机端）模仿与制作', '《高级网页设计I》三级项目演示视频草稿', None),
    ('项目概览', '前台 8 页 / 后台 3 实体 / 12 个接口 / Node.js + SQLite', None),
    ('首页：轮播、分区与推荐视频', '手机端首页还原 B 站 App 信息架构，双列卡片数据由列表接口渲染', 'm02_home.png'),
    ('首页：AI 智能推荐', '调用大模型接口，根据兴趣关键词生成推荐理由', 'm03_home_llm.png'),
    ('栏目 / 列表页', 'URL 传参选择分区，支持排序、分页与双列信息流', 'm04_list.png'),
    ('内容 / 详情页', 'URL 传参读取 id，渲染详情、相关推荐与评论区', 'm05_detail.png'),
    ('登录与注册', 'scrypt 加盐密码、SVG 图形验证码、token 登录态保持', 'm06_login.png'),
    ('个人中心', '鉴权拦截未登录访问，展示用户收藏视频', 'm09_profile.png'),
    ('后台仪表盘', 'Canvas 图表数据来自统计接口，未写死', 'm11_admin_dashboard.png'),
    ('后台视频管理', '视频 / 分区 / 用户三实体增删改查、搜索与分页', 'm12_admin_video.png'),
    ('接口自动化测试', '18 项检查全部通过，统一 code/message/data 响应', '16_api_test.png'),
    ('项目发布', 'Git 3 次功能提交 + 在线地址可访问', '19_online.png'),
    ('总结', '提示词 13 条、接口与数据库文档齐全；视频需本人补录语音', None),
]

FONT = r'C:\Windows\Fonts\msyh.ttc'
if not os.path.exists(FONT):
    FONT = r'C:\Windows\Fonts\simhei.ttf'
font_title = ImageFont.truetype(FONT, 40)
font_sub = ImageFont.truetype(FONT, 24)
font_small = ImageFont.truetype(FONT, 18)


def make_slide(index, title, subtitle, shot):
    W, H = 1280, 720
    canvas = Image.new('RGB', (W, H), '#f6f7f8')
    d = ImageDraw.Draw(canvas)
    d.rectangle((0, 0, W, 96), fill='#fb7299')
    d.text((48, 22), f'{index:02d}  {title}', font=font_title, fill='white')
    if shot:
        img = Image.open(os.path.join(SHOTS, shot)).convert('RGB')
        max_w, max_h = 1120, 500
        scale = min(max_w / img.width, max_h / img.height)
        img = img.resize((int(img.width * scale), int(img.height * scale)), Image.Resampling.LANCZOS)
        x = (W - img.width) // 2
        y = 118 + (max_h - img.height) // 2
        canvas.paste(img, (x, y))
        d.rectangle((x - 2, y - 2, x + img.width + 2, y + img.height + 2), outline='#d5d9df', width=2)
    else:
        d.text((80, 300), subtitle, font=font_sub, fill='#18191c')
    d.rectangle((0, 650, W, H), fill='#1f2533')
    d.text((48, 668), subtitle, font=font_sub, fill='white')
    d.text((1080, 672), '高级网页设计I', font=font_small, fill='#b8c0d0')
    return canvas


def main():
    os.makedirs(TMP, exist_ok=True)
    for i, (title, sub, shot) in enumerate(SLIDES, 1):
        make_slide(i, title, sub, shot).save(os.path.join(TMP, f'frame_{i:02d}.png'))

    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    os.makedirs(OUT_DIR, exist_ok=True)
    cmd = [
        ffmpeg, '-y',
        '-framerate', '1/7', '-i', os.path.join(TMP, 'frame_%02d.png'),
        '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
        '-shortest', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
        '-pix_fmt', 'yuv420p', '-r', '25', '-c:a', 'aac', OUT
    ]
    print('running ffmpeg')
    subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    print('saved', OUT, os.path.getsize(OUT))
    shutil.rmtree(TMP, ignore_errors=True)


if __name__ == '__main__':
    main()
