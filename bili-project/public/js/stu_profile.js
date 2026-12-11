/** stu_profile.js — 我的页：真 App 布局（服务宫格/横幅/快捷行），登录后填充真实数据 */
document.addEventListener('DOMContentLoaded', async () => {
  // 我的服务宫格（真 App 规格：4 列 × 3 行）
  const services = [
    ['i-book-l', '我的课程'], ['i-tv-l', '看视频免流量'], ['i-dress-l', '个性装扮'], ['i-wallet-l', '我的钱包'],
    ['i-gamepad-l', '游戏中心'], ['i-bag-l', '会员购订单'], ['i-play', '我的直播'], ['i-book-l', '漫画'],
    ['i-pencil-l', '创作中心'], ['i-msg-l', '社群中心'], ['i-heart-l', '哔哩哔哩公益'], ['i-star-l', '能量加油站'],
  ];
  const grid = document.getElementById('stuServiceGrid');
  grid.innerHTML = services.map(([ic, name]) =>
    `<a class="sitem"><svg class="icon"><use href="./public/assets/icons.svg#${ic}"></use></svg><span>${name}</span></a>`).join('');
  grid.querySelectorAll('.sitem').forEach(a => a.onclick = () => stuToast('演示功能，敬请期待'));
  document.getElementById('stuVipBtn').onclick = () => stuToast('演示功能，敬请期待');
  document.getElementById('stuPublishBtn').onclick = () => stuToast('演示功能，敬请期待');
  document.querySelectorAll('.stu-me-quick a[data-q]').forEach(a => a.onclick = () => stuToast('演示功能，敬请期待'));

  const nameBox = document.getElementById('stuProfileName');
  if (!localStorage.getItem('stu_token')) {
    // 未登录：保留拦截（不展示任何用户数据），收藏区引导登录
    document.getElementById('stuFavGrid').innerHTML =
      '<div class="stu-empty">登录后可查看收藏～ <a href="./login.html">去登录</a></div>';
    nameBox.innerHTML = '<a href="./login.html">点击设定昵称 ›</a>';
    return;
  }
  const res = await stuApi('/api/user/profile');
  if (res.code === 401) {
    localStorage.removeItem('stu_token'); localStorage.removeItem('stu_user');
    location.href = './login.html'; return;
  }
  const { user, favorites } = res.data;
  nameBox.textContent = user.nickname;
  document.getElementById('stuProfileAvatar').src = user.avatar || './public/assets/avatar.svg';
  document.getElementById('stuFollowN').textContent = favorites.length;
  document.getElementById('stuFavGrid').innerHTML = favorites.length
    ? favorites.map(stuCardHtml).join('')
    : '<div class="stu-empty">还没有收藏，去首页看看吧～</div>';
  const logout = document.getElementById('stuLogoutBtn');
  logout.style.display = 'block';
  logout.onclick = () => {
    localStorage.removeItem('stu_token'); localStorage.removeItem('stu_user');
    stuToast('已退出登录'); setTimeout(() => location.href = './index.html', 500);
  };
});
