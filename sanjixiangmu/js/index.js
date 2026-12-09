/**
 * js/index.js — 首页逻辑：轮播图、分区选项卡、推荐视频流
 * JS效果：① 轮播图（自动播放+指示点+手势） ② tab选项卡 ③ 分页加载
 * 动画：banner transform 过渡、指示点呼吸动画、卡片 fade-up 动画
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const maState = { cid: 0, page: 1, size: 10, total: 0, loading: false };

/* ================= 轮播图（JS效果1） ================= */
const maCarousel = {
  list: [], idx: 0, timer: null,
  async load() {
    const res = await maApi('/api/videos/list?page=1&size=20');
    this.list = res.data.list.filter((v) => v.v_recomm).slice(0, 5);
    const bannerEl = document.getElementById('maBannerList');
    const dotsEl = document.getElementById('maDots');
    if (!this.list.length) { bannerEl.parentElement.style.display = 'none'; return; }
    bannerEl.innerHTML = this.list
      .map((v) => `<div class="ma-banner-item" data-vid="${v.v_id}">
          <img src="${v.v_cover}" alt="${v.v_title}">
          <p class="ma-banner-title">${v.v_title}</p>
        </div>`)
      .join('');
    dotsEl.innerHTML = this.list.map(() => '<span class="ma-dot"></span>').join('');
    this.bind(); this.play(); this.go(0);
  },
  bind() {
    // 点击指示点切换
    document.getElementById('maDots').addEventListener('click', (e) => {
      const dots = [...e.currentTarget.children];
      const i = dots.indexOf(e.target);
      if (i >= 0) { this.go(i); this.play(); }
    });
    // 手势滑动切换
    const bannerEl = document.getElementById('maBannerList');
    let startX = 0;
    bannerEl.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    bannerEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) this.go(this.idx + (dx < 0 ? 1 : -1));
      this.play();
    }, { passive: true });
    // 点击轮播进详情
    document.querySelector('.ma-banner').addEventListener('click', (e) => {
      const item = e.target.closest('[data-vid]');
      if (item) maGoDetail(item.dataset.vid);
    });
  },
  go(i) {
    const n = this.list.length;
    if (!n) return;
    this.idx = (i + n) % n;
    document.getElementById('maBannerList').style.transform = `translateX(-${this.idx * 100}%)`;
    [...document.querySelectorAll('.ma-dot')].forEach((d, k) => d.classList.toggle('is-active', k === this.idx));
  },
  play() {
    clearInterval(this.timer);
    this.timer = setInterval(() => this.go(this.idx + 1), 3000);
  },
};

/* ================= 分区选项卡（JS效果2） ================= */
async function maLoadTabs() {
  const res = await maApi('/api/category/list');
  const cats = res.data;
  const tabsEl = document.getElementById('maTabs');
  tabsEl.innerHTML = [{ c_id: 0, c_name: '推荐' }, ...cats]
    .map((c) => `<span class="ma-tab-item ${c.c_id === 0 ? 'is-active' : ''}" data-cid="${c.c_id}">${c.c_name}</span>`)
    .join('');
  tabsEl.addEventListener('click', (e) => {
    const item = e.target.closest('[data-cid]');
    if (!item) return;
    [...tabsEl.children].forEach((t) => t.classList.remove('is-active'));
    item.classList.add('is-active');
    maState.cid = +item.dataset.cid;
    maState.page = 1;
    maLoadList(true);
    // 点击后让被点的 tab 滚到可视区
    item.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  });
}

/* ================= 视频流（数据驱动 + 分页） ================= */
async function maLoadList(reset = false) {
  if (maState.loading) return;
  maState.loading = true;
  const gridEl = document.getElementById('maGrid');
  const loadingEl = document.getElementById('maLoading');
  const moreBtn = document.getElementById('maMoreBtn');
  loadingEl.style.display = 'flex';
  moreBtn.style.display = 'none';
  try {
    const res = await maApi(`/api/videos/list?page=${maState.page}&size=${maState.size}&cid=${maState.cid}`);
    const { list, total } = res.data;
    if (reset) gridEl.innerHTML = '';
    gridEl.insertAdjacentHTML('beforeend', list.map(maCardHTML).join(''));
    maState.total = total;
    moreBtn.style.display = maState.page * maState.size < total ? 'block' : 'none';
    if (reset && !list.length) gridEl.innerHTML = '<p class="ma-empty" style="grid-column:1/-1">该分区暂无视频</p>';
  } finally {
    maState.loading = false;
    loadingEl.style.display = 'none';
  }
}

/* ================= 初始化 ================= */
(async function maInit() {
  maRenderTabbar('index');
  maBindScrollWatch();
  maBindCardClick(document.getElementById('maGrid'));
  document.getElementById('maMoreBtn').addEventListener('click', () => {
    maState.page += 1;
    maLoadList();
  });
  maCarousel.load();
  maLoadTabs();
  maLoadList(true);
})();
