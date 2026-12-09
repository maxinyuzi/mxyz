/**
 * js/profile.js — 个人中心逻辑：鉴权加载用户信息、收藏渲染（本地存储）、退出登录
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const MA_HISTORY_KEY = 'ma_history';

function maHistoryList() {
  try { return JSON.parse(localStorage.getItem(MA_HISTORY_KEY)) || []; } catch { return []; }
}

(async function maInit() {
  maRenderTabbar('profile');
  maBindScrollWatch();
  maBindBack();

  /* ---------- 未登录处理 ---------- */
  if (!maStore.getToken()) {
    maToast('请先登录');
    setTimeout(() => (location.href = '/login.html?from=/profile.html'), 500);
    return;
  }

  /* ---------- 加载用户信息（接口鉴权） ---------- */
  try {
    const res = await maApi('/api/user/profile');
    const u = res.data;
    document.getElementById('maAvatar').src = u.avatar;
    document.getElementById('maUserName').textContent = u.name;
    document.getElementById('maUserSign').textContent = u.sign;
    if (u.admin) document.getElementById('maAdminEntry').style.display = 'flex';
  } catch { /* 401 已在 maApi 统一处理跳转 */ return; }

  /* ---------- 收藏列表（localStorage 本地存储） ---------- */
  const favIds = maFav.list();
  document.getElementById('maFavCount').textContent = favIds.length;
  const history = maHistoryList();
  document.getElementById('maHistoryCount').textContent = history.length;
  if (favIds.length) {
    document.getElementById('maFavSection').style.display = 'block';
    const favListEl = document.getElementById('maFavList');
    const results = await Promise.all(
      favIds.slice(-10).map((id) =>
        maApi('/api/videos/detail?id=' + id).catch(() => null))
    );
    favListEl.innerHTML = results
      .filter((r) => r && r.code === 0)
      .map((r) => maRowHTML(r.data)).join('') ||
      '<p class="ma-empty">收藏的视频已被移除</p>';
    maBindCardClick(favListEl);
  }

  /* ---------- 退出登录 ---------- */
  document.getElementById('maLogoutBtn').addEventListener('click', () => {
    maStore.logout();
    maToast('已退出登录');
    setTimeout(() => (location.href = '/index.html'), 500);
  });
})();
