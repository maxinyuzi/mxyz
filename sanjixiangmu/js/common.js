/**
 * js/common.js — 全站公共脚本：fetch 封装、token 管理、toast、格式化
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

/* ---------- 登录态（localStorage 本地存储） ---------- */
const MA_TOKEN_KEY = 'ma_token';
const MA_USER_KEY = 'ma_user';

const maStore = {
  getToken() { return localStorage.getItem(MA_TOKEN_KEY) || ''; },
  getUser() { try { return JSON.parse(localStorage.getItem(MA_USER_KEY)) || null; } catch { return null; } },
  saveLogin(token, user) {
    localStorage.setItem(MA_TOKEN_KEY, token);
    localStorage.setItem(MA_USER_KEY, JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem(MA_TOKEN_KEY);
    localStorage.removeItem(MA_USER_KEY);
  },
};

/* ---------- 统一接口请求：响应格式 { code, message, data } ---------- */
async function maApi(url, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = maStore.getToken();
  if (token) headers.token = token;
  const res = await fetch(url, { ...options, headers });
  const json = await res.json();
  if (json.code === 401) {
    maStore.logout();
    maToast(json.message || '请先登录');
    setTimeout(() => { location.href = '/login.html?from=' + encodeURIComponent(location.pathname); }, 600);
    throw new Error('401');
  }
  return json;
}

/* ---------- 通用工具 ---------- */
function maFormatCount(n) {
  n = Number(n) || 0;
  if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  return String(n);
}

let maToastTimer = null;
function maToast(msg) {
  let el = document.querySelector('.ma-toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'ma-toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('is-show');
  clearTimeout(maToastTimer);
  maToastTimer = setTimeout(() => el.classList.remove('is-show'), 1800);
}

/* 返回按钮 */
function maBindBack() {
  const btn = document.querySelector('.maicon-back');
  if (btn) btn.addEventListener('click', () => (document.referrer ? history.back() : (location.href = '/index.html')));
}

/* 底部导航高亮（按当前路径） */
function maRenderTabbar(activeKey) {
  const bar = document.querySelector('.ma-tabbar');
  if (!bar) return;
  const tabs = [
    { key: 'index', href: '/index.html', icon: 'maicon-home', label: '首页' },
    { key: 'list', href: '/list.html', icon: 'maicon-tv', label: '分区' },
    { key: 'rank', href: '/rank.html', icon: 'maicon-fire', label: '排行' },
    { key: 'search', href: '/search.html', icon: 'maicon-search', label: '搜索' },
    { key: 'profile', href: '/profile.html', icon: 'maicon-user', label: '我的' },
  ];
  bar.innerHTML = tabs
    .map((t) => `<a class="ma-tab ${t.key === activeKey ? 'is-active' : ''}" href="${t.href}">
        <i class="maicon ${t.icon}"></i><span>${t.label}</span></a>`)
    .join('');
}

/* 滚动监听：返回顶部按钮 + 页头阴影 */
function maBindScrollWatch(headerSelector = '.ma-header') {
  const backtop = document.querySelector('.ma-backtop');
  const header = document.querySelector(headerSelector);
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (backtop) backtop.classList.toggle('is-show', y > 400);
    if (header) header.classList.toggle('is-scrolled', y > 4);
  }, { passive: true });
  if (backtop) backtop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* 跳转详情页（URL 传参 id） */
const maGoDetail = (vid) => { location.href = '/detail.html?id=' + vid; };

/* 卡片模板（网格双列卡） */
function maCardHTML(v) {
  return `<div class="ma-card" data-vid="${v.v_id}">
    <div class="ma-cover">
      <img src="${v.v_cover}" alt="${v.v_title}" loading="lazy">
      <span class="ma-duration">${v.v_duration}</span>
    </div>
    <div class="ma-card-info">
      <p class="ma-card-title">${v.v_title}</p>
      <div class="ma-card-meta">
        <span><i class="maicon maicon-play"></i>${maFormatCount(v.v_play)}</span>
        <span><i class="maicon maicon-danmaku"></i>${maFormatCount(v.v_danmaku)}</span>
      </div>
    </div>
  </div>`;
}

/* 单列横卡模板 */
function maRowHTML(v) {
  return `<div class="ma-vrow" data-vid="${v.v_id}">
    <div class="ma-cover">
      <img src="${v.v_cover}" alt="${v.v_title}" loading="lazy">
      <span class="ma-duration">${v.v_duration}</span>
    </div>
    <div class="ma-vrow-info">
      <p class="ma-vrow-title">${v.v_title}</p>
      <div class="ma-vrow-meta">
        <span><i class="maicon maicon-user"></i>${v.v_up}</span>
        <span><i class="maicon maicon-play"></i>${maFormatCount(v.v_play)}</span>
        <span>${v.c_name || ''}</span>
      </div>
    </div>
  </div>`;
}

/* 绑定卡片点击 → 详情页 */
function maBindCardClick(container) {
  container.addEventListener('click', (e) => {
    const card = e.target.closest('[data-vid]');
    if (card) maGoDetail(card.dataset.vid);
  });
}
