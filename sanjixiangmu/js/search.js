/**
 * js/search.js — 搜索页逻辑：搜索接口 + 分页、搜索历史（localStorage，JS效果5）
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const MA_HIS_KEY = 'ma_search_history';
const maState = { kw: '', page: 1, size: 10, total: 0, loading: false };

function maHistory() {
  try { return JSON.parse(localStorage.getItem(MA_HIS_KEY)) || []; } catch { return []; }
}
function maAddHistory(kw) {
  const arr = maHistory().filter((k) => k !== kw);
  arr.unshift(kw);
  localStorage.setItem(MA_HIS_KEY, JSON.stringify(arr.slice(0, 10)));
}
function maRenderHistory() {
  const tagsEl = document.getElementById('maHistoryTags');
  const secEl = document.getElementById('maHistorySec');
  const arr = maHistory();
  secEl.style.display = arr.length ? 'block' : 'none';
  tagsEl.innerHTML = arr
    .map((k) => `<span class="ma-history-tag" data-kw="${k}">${k}</span>`)
    .join('');
  tagsEl.addEventListener('click', (e) => {
    const tag = e.target.closest('[data-kw]');
    if (tag) {
      document.getElementById('maSearchInput').value = tag.dataset.kw;
      maDoSearch(tag.dataset.kw);
    }
  });
}

/* 执行搜索 */
async function maDoSearch(kw) {
  if (!kw.trim()) return maToast('请输入搜索关键词');
  maState.kw = kw.trim();
  maState.page = 1;
  maAddHistory(maState.kw);
  maRenderHistory();
  document.getElementById('maHistorySec').style.display = 'none';
  const listEl = document.getElementById('maList');
  const loadingEl = document.getElementById('maLoading');
  const moreBtn = document.getElementById('maMoreBtn');
  maState.loading = true;
  loadingEl.style.display = 'flex';
  moreBtn.style.display = 'none';
  try {
    const res = await maApi(`/api/videos/search?kw=${encodeURIComponent(maState.kw)}&page=${maState.page}&size=${maState.size}`);
    const { list, total } = res.data;
    maState.total = total;
    listEl.innerHTML = list.length
      ? list.map(maRowHTML).join('')
      : '<p class="ma-empty"><i class="maicon maicon-search"></i>没有找到相关内容，换个关键词试试~</p>';
    moreBtn.style.display = maState.page * maState.size < total ? 'block' : 'none';
    if (list.length) listEl.insertAdjacentHTML('beforebegin', '');
  } finally {
    maState.loading = false;
    loadingEl.style.display = 'none';
  }
}

(async function maInit() {
  maRenderTabbar('search');
  maBindScrollWatch();
  maBindBack();
  maRenderHistory();

  const input = document.getElementById('maSearchInput');
  const btn = document.getElementById('maSearchBtn');
  btn.addEventListener('click', () => maDoSearch(input.value));
  // 回车搜索 + input 实时清空恢复历史
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') maDoSearch(input.value); });
  input.addEventListener('input', () => {
    if (!input.value) {
      document.getElementById('maList').innerHTML = '';
      document.getElementById('maMoreBtn').style.display = 'none';
      maRenderHistory();
    }
  });

  document.getElementById('maHistoryClear').addEventListener('click', () => {
    localStorage.removeItem(MA_HIS_KEY);
    maRenderHistory();
    maToast('搜索历史已清空');
  });

  document.getElementById('maMoreBtn').addEventListener('click', () => {
    maState.page += 1;
    const loadingEl = document.getElementById('maLoading');
    loadingEl.style.display = 'flex';
    maApi(`/api/videos/search?kw=${encodeURIComponent(maState.kw)}&page=${maState.page}&size=${maState.size}`)
      .then((res) => {
        document.getElementById('maList').insertAdjacentHTML('beforeend', res.data.list.map(maRowHTML).join(''));
        document.getElementById('maMoreBtn').style.display =
          maState.page * maState.size < maState.total ? 'block' : 'none';
      })
      .finally(() => (loadingEl.style.display = 'none'));
  });

  // URL 带关键词直接搜索
  const kw = new URLSearchParams(location.search).get('kw');
  if (kw) {
    input.value = kw;
    maDoSearch(kw);
  } else {
    // 首次进入先展示热门列表（按播放量）作为默认内容
    maApi('/api/videos/rank').then((res) => {
      document.getElementById('maList').innerHTML = res.data.slice(0, 6).map(maRowHTML).join('');
      maBindCardClick(document.getElementById('maList'));
    });
  }
  maBindCardClick(document.getElementById('maList'));
})();
