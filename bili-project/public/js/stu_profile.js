/** stu_profile.js — 个人中心：鉴权拦截（真 App 登录牌）、收藏列表 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!localStorage.getItem('stu_token')) {
    // 未登录：真 App 式登录引导牌（保留拦截，不展示任何用户数据）
    document.getElementById('stuProfileBody').innerHTML = `
      <div class="stu-login-promo">
        <h2>登录即可体验完整功能</h2>
        <a class="stu-promo-btn" href="/login.html">手机号登录 / 注册</a>
        <a class="stu-promo-link" href="/login.html">账号密码登录 ›</a>
      </div>`;
    return;
  }
  const res = await stuApi('/api/user/profile');
  if (res.code === 401) { localStorage.removeItem('stu_token'); localStorage.removeItem('stu_user'); location.href = '/login.html'; return; }
  const { user, favorites } = res.data;
  document.getElementById('stuProfileName').textContent = user.nickname;
  document.getElementById('stuProfileRole').textContent = `@${user.username} · ${user.role === 'admin' ? '管理员' : '普通用户'}`;
  document.getElementById('stuProfileAvatar').src = user.avatar || '/assets/avatar.svg';
  document.getElementById('stuFavCount').textContent = favorites.length;
  document.getElementById('stuFavGrid').innerHTML = favorites.length
    ? favorites.map(stuCardHtml).join('')
    : '<div class="stu-empty">还没有收藏，去首页看看吧～</div>';
  document.getElementById('stuLogoutBtn').onclick = () => {
    localStorage.removeItem('stu_token'); localStorage.removeItem('stu_user');
    stuToast('已退出登录'); setTimeout(() => location.href = '/index.html', 500);
  };
});
