/**
 * js/rank.js — 排行榜页逻辑：分区 tab 切换 + 播放量排行渲染
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

async function maInit() {
  maRenderTabbar('rank');
  maBindScrollWatch();
  maBindBack();

  const tabsEl = document.getElementById('maTabs');
  const listEl = document.getElementById('maRankList');
  const loadingEl = document.getElementById('maLoading');

  const res = await maApi('/api/category/list');
  tabsEl.innerHTML = [{ c_id: 0, c_name: '全站' }, ...res.data]
    .map((c) => `<span class="ma-tab-item ${c.c_id === 0 ? 'is-active' : ''}" data-cid="${c.c_id}">${c.c_name}</span>`)
    .join('');

  async function maLoadRank(cid) {
    loadingEl.style.display = 'flex';
    try {
      const r = await maApi('/api/videos/rank?cid=' + cid);
      listEl.innerHTML = r.data.length
        ? r.data.map((v, i) => `<div class="ma-rank-item" data-vid="${v.v_id}">
            <span class="ma-rank-no">${i + 1}</span>
            <div class="ma-cover"><img src="${v.v_cover}" alt="" loading="lazy">
              <span class="ma-duration">${v.v_duration}</span></div>
            <div class="ma-vrow-info">
              <p class="ma-vrow-title">${v.v_title}</p>
              <div class="ma-vrow-meta">
                <span><i class="maicon maicon-fire"></i>${maFormatCount(v.v_play)}</span>
                <span><i class="maicon maicon-danmaku"></i>${maFormatCount(v.v_danmaku)}</span>
                <span>${v.c_name}</span>
              </div>
            </div>
          </div>`).join('')
        : '<p class="ma-empty">该分区暂无上榜视频</p>';
    } finally {
      loadingEl.style.display = 'none';
    }
  }

  tabsEl.addEventListener('click', (e) => {
    const item = e.target.closest('[data-cid]');
    if (!item) return;
    [...tabsEl.children].forEach((t) => t.classList.remove('is-active'));
    item.classList.add('is-active');
    maLoadRank(+item.dataset.cid);
  });

  maBindCardClick(listEl);
  maLoadRank(0);
}

maInit();
