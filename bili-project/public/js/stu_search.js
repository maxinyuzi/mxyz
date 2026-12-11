/** stu_search.js — 会员购页：搜索（kw 可选）、商品化卡片、新人券包倒计时、搜索历史 */
const stuKw = new URLSearchParams(location.search).get('kw') || '';
let stuPage = 1;

/** 商品化卡片：封面 + 标题 + 到手价（由 id 推算的演示价格） */
function stuMallCard(v) {
  const price = ((v.id * 37 % 900 + 99) / 10).toFixed(1);
  return `<a class="stu-video-card stu-mall-card" href="./detail.html?id=${v.id}">
    <div class="stu-cover"><img src="${stuEscape(v.cover)}" alt="封面" loading="lazy"></div>
    <div class="stu-video-info"><div class="stu-video-title">${stuEscape(v.title)}</div>
      <div class="stu-mall-price">到手价 <b>¥${price}</b>/抽</div></div></a>`;
}

async function stuLoadResult() {
  const url = stuKw
    ? `/api/video/search?kw=${encodeURIComponent(stuKw)}&page=${stuPage}&size=8`
    : `/api/video/list?page=${stuPage}&size=8`;
  const res = await stuApi(url);
  const { list, total } = res.data;
  document.getElementById('stuSearchTitle').textContent = stuKw ? `“${stuKw}” 的搜索结果` : '会员购 · 猜你喜欢';
  document.getElementById('stuSearchTotal').textContent = `共 ${total} 件`;
  document.getElementById('stuVideoGrid').innerHTML = list.length ? list.map(stuMallCard).join('') : '<div class="stu-empty">没有找到相关内容，换个关键词试试吧～</div>';
  const pages = Math.max(1, Math.ceil(total / 8));
  const pager = document.getElementById('stuPager');
  pager.innerHTML = `<button ${stuPage <= 1 ? 'disabled' : ''} data-page="${stuPage - 1}">上一页</button>` +
    Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === stuPage ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>`).join('') +
    `<button ${stuPage >= pages ? 'disabled' : ''} data-page="${stuPage + 1}">下一页</button>`;
  pager.querySelectorAll('button[data-page]').forEach(b => b.onclick = () => { stuPage = Number(b.dataset.page); stuLoadResult(); });
}

document.addEventListener('DOMContentLoaded', async () => {
  // 会员购功能图标行
  const icons = [['i-bag-l', '我的订单'], ['i-cart-l', '购物车'], ['i-ticket-l', '优惠券'], ['i-star-l', '商品收藏'], ['i-clock-l', '商品足迹'], ['i-user-l', '个人中心']];
  const iconBox = document.getElementById('stuMallIcons');
  iconBox.innerHTML = icons.map(([ic, name]) =>
    `<a class="mitem"><svg class="icon"><use href="./public/assets/icons.svg#${ic}"></use></svg><span>${name}</span></a>`).join('');
  iconBox.querySelectorAll('.mitem').forEach(a => a.onclick = () => stuToast('演示功能，敬请期待'));

  // 分类 chips（演示交互：全部刷新，其余提示）
  document.querySelectorAll('.stu-mall-chips .chip').forEach(c => c.onclick = () => {
    stuToast(c.classList.contains('all') ? '已切换到全部商品' : '该分类下暂无商品');
    if (c.classList.contains('all') && stuKw) location.href = './search.html';
  });

  // 新人券包倒计时（JS 效果：每秒递减）
  let cd = 12 * 3600 + 24 * 60 + 30;
  const cdBox = document.getElementById('stuCouponCd');
  const fmt = n => String(n).padStart(2, '0');
  setInterval(() => {
    cd = Math.max(0, cd - 1);
    cdBox.textContent = `${fmt(Math.floor(cd / 3600))}:${fmt(Math.floor(cd % 3600 / 60))}:${fmt(cd % 60)}`;
  }, 1000);
  document.getElementById('stuCouponBtn').onclick = () => stuToast('领取成功！新人券包已到账');

  // 搜索历史（localStorage，课程要求）
  const history = JSON.parse(localStorage.getItem('stu_search_history') || '[]');
  const box = document.getElementById('stuHistoryTabs');
  box.innerHTML = history.length
    ? '搜索历史：' + history.map(k => `<button class="stu-tab" data-kw="${stuEscape(k)}">${stuEscape(k)}</button>`).join('')
    : '<span style="color:var(--stu-sub)">暂无搜索历史</span>';
  box.querySelectorAll('button[data-kw]').forEach(b => b.onclick = () => location.href = `./search.html?kw=${encodeURIComponent(b.dataset.kw)}`);
  document.getElementById('stuSearchInput').value = stuKw;
  await stuLoadResult();
});
