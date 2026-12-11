/** stu_list.js — 列表页：分类筛选、排序、分页 */
const stuParams = new URLSearchParams(location.search);
let stuCategoryId = Number(stuParams.get('categoryId') || 0);
let stuSort = 'hot';
let stuPage = 1;

async function stuLoadCats() {
  const res = await stuApi('/api/category/list');
  const cats = res.data.list;
  const box = document.getElementById('stuCats');
  box.innerHTML = `<a class="stu-cat ${stuCategoryId === 0 ? 'active' : ''}" href="./list.html">全部</a>` +
    cats.map(c => `<a class="stu-cat ${stuCategoryId === c.id ? 'active' : ''}" href="./list.html?categoryId=${c.id}">${stuEscape(c.name)}</a>`).join('');
  const cur = cats.find(c => c.id === stuCategoryId);
  document.getElementById('stuListTitle').textContent = cur ? cur.name : '全部视频';
}

async function stuLoadList() {
  const url = `/api/video/list?page=${stuPage}&size=8&sort=${stuSort}${stuCategoryId ? `&categoryId=${stuCategoryId}` : ''}`;
  const res = await stuApi(url);
  const { list, total } = res.data;
  document.getElementById('stuVideoGrid').innerHTML = list.length ? list.map(stuCardHtml).join('') : '<div class="stu-empty">这里还没有视频哦～</div>';
  document.getElementById('stuListTotal').textContent = `共 ${total} 个视频`;
  const pages = Math.max(1, Math.ceil(total / 8));
  const pager = document.getElementById('stuPager');
  pager.innerHTML = `<button ${stuPage <= 1 ? 'disabled' : ''} data-page="${stuPage - 1}">上一页</button>` +
    Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === stuPage ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>`).join('') +
    `<button ${stuPage >= pages ? 'disabled' : ''} data-page="${stuPage + 1}">下一页</button>`;
  pager.querySelectorAll('button[data-page]').forEach(b => b.onclick = () => {
    stuPage = Number(b.dataset.page); stuLoadList(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  await stuLoadCats();
  await stuLoadList();
  document.querySelectorAll('#stuListTabs .stu-tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('#stuListTabs .stu-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active'); stuSort = tab.dataset.sort; stuPage = 1; stuLoadList();
    };
  });
});
