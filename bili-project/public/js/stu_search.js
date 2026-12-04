/** stu_search.js — 搜索结果：关键词过滤、搜索历史（localStorage） */
const stuKw = new URLSearchParams(location.search).get('kw') || '';
let stuPage = 1;

async function stuLoadResult() {
  const res = await stuApi(`/api/video/search?kw=${encodeURIComponent(stuKw)}&page=${stuPage}&size=8`);
  const { list, total } = res.data;
  document.getElementById('stuSearchTitle').textContent = `“${stuKw}” 的搜索结果`;
  document.getElementById('stuSearchTotal').textContent = `共 ${total} 条`;
  document.getElementById('stuVideoGrid').innerHTML = list.length ? list.map(stuCardHtml).join('') : '<div class="stu-empty">没有找到相关内容，换个关键词试试吧～</div>';
  const pages = Math.max(1, Math.ceil(total / 8));
  const pager = document.getElementById('stuPager');
  pager.innerHTML = `<button ${stuPage <= 1 ? 'disabled' : ''} data-page="${stuPage - 1}">上一页</button>` +
    Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === stuPage ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>`).join('') +
    `<button ${stuPage >= pages ? 'disabled' : ''} data-page="${stuPage + 1}">下一页</button>`;
  pager.querySelectorAll('button[data-page]').forEach(b => b.onclick = () => { stuPage = Number(b.dataset.page); stuLoadResult(); });
}

document.addEventListener('DOMContentLoaded', async () => {
  const history = JSON.parse(localStorage.getItem('stu_search_history') || '[]');
  const box = document.getElementById('stuHistoryTabs');
  box.innerHTML = history.length
    ? '搜索历史：' + history.map(k => `<button class="stu-tab" data-kw="${stuEscape(k)}">${stuEscape(k)}</button>`).join('')
    : '<span style="color:var(--stu-sub)">暂无搜索历史</span>';
  box.querySelectorAll('button[data-kw]').forEach(b => b.onclick = () => location.href = `/search.html?kw=${encodeURIComponent(b.dataset.kw)}`);
  document.getElementById('stuSearchInput').value = stuKw;
  await stuLoadResult();
});
