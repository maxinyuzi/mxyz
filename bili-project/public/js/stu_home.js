/** stu_home.js — 首页：轮播、分类、视频列表、LLM 推荐 */
const stuBannerTexts = [
  ['你感兴趣的视频都在这里', '从前端教程到二次元日常，发现属于你的那一屏精彩。'],
  ['知识区 · 每天进步一点点', '跟着 UP 主系统学习，把好奇心变成真本事。'],
  ['创作·分享·发现', '每一位用户都有属于自己的高光时刻。']
];

let stuBannerIndex = 0;
function stuInitBanner() {
  const slides = [...document.querySelectorAll('.stu-banner-slide')];
  const dots = document.getElementById('stuBannerDots');
  const text = document.getElementById('stuBannerText');
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.className = 'stu-banner-dot' + (i === 0 ? ' active' : '');
    b.onclick = () => stuShowBanner(i);
    dots.appendChild(b);
  });
  function stuShowBanner(i) {
    stuBannerIndex = (i + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle('active', j === stuBannerIndex));
    [...dots.children].forEach((d, j) => d.classList.toggle('active', j === stuBannerIndex));
    const [h, p] = stuBannerTexts[stuBannerIndex] || stuBannerTexts[0];
    text.querySelector('h1').textContent = h;
    text.querySelector('p').textContent = p;
  }
  // 手机端：点击轮播图切换下一张
  document.getElementById('stuBanner')?.addEventListener('click', () => stuShowBanner(stuBannerIndex + 1));
  let stuTouchX = 0;
  document.getElementById('stuBanner')?.addEventListener('touchstart', e => { stuTouchX = e.touches[0].clientX; }, { passive: true });
  document.getElementById('stuBanner')?.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - stuTouchX;
    if (Math.abs(dx) > 40) stuShowBanner(stuBannerIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
  setInterval(() => stuShowBanner(stuBannerIndex + 1), 5000);
}

async function stuLoadCats() {
  const res = await stuApi('/api/category/list');
  const box = document.getElementById('stuCats');
  // 真 App 频道条：直播 + 推荐（页内默认）+ 各分区（跳转分类页）+ 右侧展开图标
  box.innerHTML =
    `<a class="stu-cat" href="./list.html">直播</a>` +
    `<a class="stu-cat active" href="./index.html">推荐</a>` +
    res.data.list.map(c => `<a class="stu-cat" href="./list.html?categoryId=${c.id}">${stuEscape(c.name)}</a>`).join('');
}

async function stuLoadVideos(sort = 'hot') {
  const res = await stuApi(`/api/video/list?page=1&size=8&sort=${sort}`);
  document.getElementById('stuVideoGrid').innerHTML = res.data.list.map(stuCardHtml).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  stuInitBanner();
  await stuLoadCats();
  await stuLoadVideos();
  document.querySelectorAll('#stuHomeTabs .stu-tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('#stuHomeTabs .stu-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      stuLoadVideos(tab.dataset.sort);
    };
  });

  document.getElementById('stuLlmBtn').onclick = async () => {
    const kw = document.getElementById('stuLlmKeyword').value.trim();
    const box = document.getElementById('stuLlmResult');
    box.textContent = '正在调用大模型…';
    const res = await stuApi('/api/llm/recommend', { method: 'POST', body: { keyword: kw } });
    if (res.code !== 0) { box.textContent = res.message; return; }
    box.innerHTML = `<b>${stuEscape(res.data.model)}</b> · 针对「${stuEscape(res.data.keyword)}」的推荐：` +
      res.data.reasons.map(r => `<div class="stu-llm-reason"><b>视频 #${r.id}</b> ${stuEscape(r.reason)}</div>`).join('');
  };
});
