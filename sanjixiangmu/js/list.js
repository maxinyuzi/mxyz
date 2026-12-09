/**
 * js/list.js — 分区列表页：分区筛选（URL 传参 cid）、单列列表、分页加载
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const maState = { cid: 0, page: 1, size: 10, loading: false };

/* 渲染分区选项卡 */
async function maLoadTabs() {
  const res = await maApi('/api/category/list');
  const tabsEl = document.getElementById('maTabs');
  tabsEl.innerHTML = [{ c_id: 0, c_name: '全部' }, ...res.data]
    .map((c) => `<span class="ma-tab-item ${c.c_id === maState.cid ? 'is-active' : ''}" data-cid="${c.c_id}">${c.c_name}</span>`)
    .join('');
  tabsEl.addEventListener('click', (e) => {
    const item = e.target.closest('[data-cid]');
    if (!item) return;
    [...tabsEl.children].forEach((t) => t.classList.remove('is-active'));
    item.classList.add('is-active');
    maState.cid = +item.dataset.cid;
    maState.page = 1;
    // URL 同步 cid，刷新后保留筛选状态
    history.replaceState(null, '', '/list.html?cid=' + maState.cid);
    maLoadList(true);
  });
}

/* 加载列表数据 */
async function maLoadList(reset = false) {
  if (maState.loading) return;
  maState.loading = true;
  const listEl = document.getElementById('maList');
  const loadingEl = document.getElementById('maLoading');
  const moreBtn = document.getElementById('maMoreBtn');
  loadingEl.style.display = 'flex';
  moreBtn.style.display = 'none';
  try {
    const res = await maApi(`/api/videos/list?page=${maState.page}&size=${maState.size}&cid=${maState.cid}`);
    const { list, total } = res.data;
    if (reset) listEl.innerHTML = '';
    listEl.insertAdjacentHTML('beforeend', list.map(maRowHTML).join(''));
    moreBtn.style.display = maState.page * maState.size < total ? 'block' : 'none';
    if (reset && !list.length) listEl.innerHTML = '<p class="ma-empty">该分区暂无视频</p>';
  } finally {
    maState.loading = false;
    loadingEl.style.display = 'none';
  }
}

(async function maInit() {
  maRenderTabbar('list');
  maBindScrollWatch();
  // URL 传参初始化分区
  maState.cid = +new URLSearchParams(location.search).get('cid') || 0;
  maBindCardClick(document.getElementById('maList'));
  document.getElementById('maMoreBtn').addEventListener('click', () => {
    maState.page += 1;
    maLoadList();
  });
  maLoadTabs();
  maLoadList(true);
})();
