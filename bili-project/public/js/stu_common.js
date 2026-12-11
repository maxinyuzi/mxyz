/**
 * stu_common.js — 手机端公共外壳与工具：状态栏、顶栏、底部 TabBar、接口请求、卡片渲染
 * 命名前缀：stu
 */
const stuTokenKey = 'stu_token';

/* ---------- 手机端外壳 ---------- */
const stuPageMap = {
  index: { title: '', tab: 'home', logo: true, search: true },
  list: { title: '视频', tab: 'dynamic', back: true, search: true },
  detail: { title: '视频详情', tab: 'home', back: true },
  login: { title: '登录', tab: 'mine', back: true },
  register: { title: '注册', tab: 'mine', back: true },
  profile: { title: '我的', tab: 'mine', back: true },
  search: { title: '搜索', tab: 'message', back: true, search: true },
  about: { title: '关于本站', tab: 'mine', back: true },
  admin: { title: '管理后台', tab: 'mine', back: true }
};

function stuCurrentPage() {
  const name = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  return stuPageMap[name] ? name : 'index';
}

function stuBuildShell() {
  if (document.querySelector('.stu-statusbar')) return;
  const page = stuCurrentPage();
  const cfg = stuPageMap[page];

  // 后台管理使用 PC 端专属布局，不注入手机外壳
  if (page === 'admin') { document.body.classList.add('stu-admin-pc'); return; }

  const status = document.createElement('div');
  status.className = 'stu-statusbar';
  status.innerHTML = `<span>9:41</span><span class="stu-status-right">
    <span class="stu-signal"><i></i><i></i><i></i><i></i></span>
    <svg class="icon" style="width:14px;height:14px"><use href="./public/assets/icons.svg#i-search"></use></svg>
    <span class="stu-battery"><i></i></span><span>100</span></span>`;
  // 用 WiFi 弧线替换搜索图标
  status.querySelector('.stu-status-right .icon use').setAttribute('href', './public/assets/icons.svg#i-wifi');
  document.body.insertBefore(status, document.body.firstChild);

  const bar = document.createElement('header');
  bar.className = 'stu-appbar' + (cfg.logo ? ' stu-appbar--home' : '');
  let left = '';
  if (cfg.back) left = `<a class="stu-appbar-back" href="javascript:history.length>1?history.back():location.href='./index.html'" aria-label="返回">‹</a>`;
  else if (cfg.logo) left = `<a class="stu-appbar-icon" href="./profile.html" id="stuAppbarUser" aria-label="我的"><img class="stu-avatar" src="./public/assets/avatar.svg" alt="头像"></a>`;
  let center = '';
  if (cfg.search) {
    const kw = new URLSearchParams(location.search).get('kw') || '';
    center = `<div class="stu-search"><svg class="icon"><use href="./public/assets/icons.svg#i-search"></use></svg><input id="stuSearchInput" placeholder="搜索视频、番剧、UP主或活动" value="${stuEscape(kw)}" aria-label="搜索"></div>`;
  } else if (!cfg.logo) center = `<span class="stu-appbar-title">${stuEscape(cfg.title)}</span>`;
  const right = cfg.logo
    ? `<a class="stu-appbar-icon" style="position:relative" href="./list.html" aria-label="游戏"><svg class="icon"><use href="./public/assets/icons.svg#i-gamepad-l"></use></svg><i class="stu-badge"></i></a>
       <a class="stu-appbar-icon" style="position:relative" href="./search.html" aria-label="消息"><svg class="icon"><use href="./public/assets/icons.svg#i-msg-l"></use></svg><i class="stu-badge"></i></a>`
    : `<a class="stu-appbar-icon" href="./profile.html" id="stuAppbarUser" aria-label="我的">
       <img class="stu-avatar" src="./public/assets/avatar.svg" alt="头像"></a>`;
  bar.innerHTML = left + center + right;
  document.body.insertBefore(bar, status.nextSibling);

  const tabs = document.createElement('nav');
  tabs.className = 'stu-tabbar';
  tabs.innerHTML = `
    <a href="./index.html" data-tab="home"><svg class="icon"><use href="./public/assets/icons.svg#i-home-l"></use></svg><span>首页</span></a>
    <a href="./list.html" data-tab="dynamic"><svg class="icon"><use href="./public/assets/icons.svg#i-fan-l"></use></svg><span>关注</span></a>
    <a href="./about.html" class="stu-tabbar-plus" data-tab="plus" aria-label="发布"><span class="stu-plus-circle">＋</span></a>
    <a href="./search.html" data-tab="message"><svg class="icon"><use href="./public/assets/icons.svg#i-bag-l"></use></svg><span>会员购</span></a>
    <a href="./profile.html" data-tab="mine"><svg class="icon"><use href="./public/assets/icons.svg#i-tv-l"></use></svg><span>我的</span></a>`;
  document.body.appendChild(tabs);
  tabs.querySelector(`[data-tab="${cfg.tab}"]`)?.classList.add('active');

  // 用登录用户头像替换默认头像
  const user = stuGetUser();
  if (user) {
    const img = document.getElementById('stuAppbarUser')?.querySelector('img');
    if (img) img.src = user.avatar || './public/assets/avatar.svg';
  }
}

/* ---------- 接口工具 ---------- */
/** 离线演示数据：静态托管（GitHub Pages）接口不可用时兜底渲染 */
const STU_DEMO_VIDEOS = [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({
  id: i,
  title: ['【4K修复】仙逆第12集：王林踏入筑基期', '当古典乐遇上电子音乐：混音实验室 Vol.7', '10分钟看懂大模型是怎么"思考"的', '深夜食堂 EP.21：三分钟学会广式煲仔饭', '【黑神话】隐藏boss无伤速通全流程', '宅舞翻跳：恋爱循环 full ver.', '鬼灭之刃剧场版：无限城篇预告解析', '宇宙的尺度：从地球到可观测宇宙边界'][i - 1],
  cover: `./public/assets/cover${i}.svg`, author: ['番剧搬运姬', '音乐实验室', '硬核科技君', '干饭小厨', '游戏速通王', '舞蹈区小仙女', '番剧解说员', '天文观察员'][i - 1],
  views: 986421 * (9 - i), likes: 52100, duration: '24:15', created_at: '2026-12-04', category_name: ['番剧', '音乐', '知识', '美食', '游戏', '舞蹈', '番剧', '知识'][i - 1],
}));

function stuDemoResponse(path) {
  const [p, qs] = path.split('?');
  const q = new URLSearchParams(qs || '');
  if (p === '/api/video/detail')
    return { code: 0, data: STU_DEMO_VIDEOS[(Number(q.get('id')) || 1) % STU_DEMO_VIDEOS.length] };
  if (p === '/api/user/profile')
    return { code: 0, data: { user: { nickname: '演示用户', username: 'demo', avatar: './public/assets/avatar.svg', role: 'user' }, favorites: STU_DEMO_VIDEOS.slice(0, 4) } };
  if (p.startsWith('/api/video/'))
    return { code: 0, data: { list: STU_DEMO_VIDEOS, total: STU_DEMO_VIDEOS.length, page: 1, size: 8 } };
  return { code: 0, data: {} };
}

async function stuApi(path, options = {}) {
  const token = localStorage.getItem(stuTokenKey);
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(path, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    });
    return await res.json();
  } catch (err) {
    // 静态托管无后端：返回内置演示数据，保证页面完整可看
    return stuDemoResponse(path);
  }
}

function stuGetUser() {
  try { return JSON.parse(localStorage.getItem('stu_user') || 'null'); } catch { return null; }
}

function stuEscape(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function stuFormatNum(n) {
  n = Number(n || 0);
  return n >= 10000 ? (n / 10000).toFixed(1) + '万' : String(n);
}

function stuCardHtml(v) {
  return `<a class="stu-video-card" href="./detail.html?id=${v.id}">
    <div class="stu-cover"><img src="${stuEscape(v.cover)}" alt="封面" loading="lazy">
      <span class="stu-cover-stats"><svg class="icon"><use href="./public/assets/icons.svg#i-play"></use></svg>${stuFormatNum(v.views)}<i class="stu-stat-gap"></i><svg class="icon"><use href="./public/assets/icons.svg#i-danmaku-l"></use></svg>${stuFormatNum(Math.round((v.views || 0) * 0.08))}</span>
      <span class="stu-duration">${stuEscape(v.duration)}</span></div>
    <div class="stu-video-info"><div class="stu-video-title">${stuEscape(v.title)}</div>
      <div class="stu-video-meta"><span>${stuEscape(v.author)}</span></div>
    </div></a>`;
}

function stuBindSearch() {
  const input = document.getElementById('stuSearchInput');
  const btn = document.getElementById('stuSearchBtn');
  const go = () => {
    const kw = (input?.value || '').trim();
    if (!kw) return;
    const history = JSON.parse(localStorage.getItem('stu_search_history') || '[]');
    history.unshift(kw);
    localStorage.setItem('stu_search_history', JSON.stringify([...new Set(history)].slice(0, 8)));
    location.href = `./search.html?kw=${encodeURIComponent(kw)}`;
  };
  btn?.addEventListener('click', go);
  input?.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}

function stuToast(msg, ok = true) {
  let box = document.getElementById('stuToast');
  if (!box) {
    box = document.createElement('div');
    box.id = 'stuToast';
    box.style.cssText = 'position:fixed;left:50%;top:88px;transform:translateX(-50%);z-index:999;padding:9px 16px;border-radius:20px;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.15);transition:opacity .3s;font-size:13px;white-space:nowrap;max-width:90%';
    document.body.appendChild(box);
  }
  box.style.background = ok ? 'rgba(18,18,18,.85)' : 'rgba(244,63,63,.92)';
  box.textContent = msg;
  box.style.opacity = '1';
  clearTimeout(stuToast.timer);
  stuToast.timer = setTimeout(() => { box.style.opacity = '0'; }, 2200);
}

/** 滚动监听：回到顶部按钮 */
function stuBindBackTop() {
  const btn = document.createElement('button');
  btn.innerHTML = '↑';
  btn.style.cssText = 'position:fixed;right:12px;bottom:calc(var(--stu-tab-h) + 16px);width:36px;height:36px;border:0;border-radius:50%;background:rgba(251,114,153,.92);color:#fff;font-size:18px;opacity:0;transition:opacity .3s;z-index:90;box-shadow:0 3px 10px rgba(0,0,0,.15)';
  document.body.appendChild(btn);
  window.addEventListener('scroll', () => { btn.style.opacity = window.scrollY > 300 ? '1' : '0'; });
  btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
  stuBuildShell();
  stuBindSearch();
  stuBindBackTop();
});
