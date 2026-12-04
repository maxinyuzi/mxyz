/** stu_detail.js — 详情页：URL 传参取 id、详情渲染、评论、收藏 */
const stuVideoId = Number(new URLSearchParams(location.search).get('id') || 1);
let stuDetail = null;

async function stuLoadDetail() {
  const res = await stuApi(`/api/video/detail?id=${stuVideoId}`);
  if (res.code !== 0) { document.querySelector('.stu-detail-layout').innerHTML = '<div class="stu-empty">视频不存在</div>'; return; }
  stuDetail = res.data.detail;
  document.title = stuDetail.title + ' - 哔哩哔哩仿站';
  document.getElementById('stuPlayerCaption').textContent = stuDetail.title;
  document.getElementById('stuDetailTitle').textContent = stuDetail.title;
  document.getElementById('stuDetailMeta').innerHTML = `
    <span><svg class="icon"><use href="/assets/icons.svg#i-play"></use></svg> ${stuFormatNum(stuDetail.views)} 播放</span>
    <span><svg class="icon"><use href="/assets/icons.svg#i-heart"></use></svg> ${stuFormatNum(stuDetail.likes)} 点赞</span>
    <span>UP主：${stuEscape(stuDetail.author)}</span>
    <span>${stuEscape(stuDetail.category_name)} · ${stuDetail.created_at}</span>`;
  document.getElementById('stuDetailDesc').textContent = stuDetail.description || '这个 UP 主还没有填写简介。';
  document.getElementById('stuDetailTags').innerHTML = stuDetail.tags.split(',').filter(Boolean).map(t => `<span class="stu-tag"># ${stuEscape(t.trim())}</span>`).join('');
  document.getElementById('stuLikeCount').textContent = stuFormatNum(stuDetail.likes);
  document.getElementById('stuRelated').innerHTML = res.data.related.map(v => `<a class="stu-video-card" href="/detail.html?id=${v.id}">
      <div class="stu-cover"><img src="${stuEscape(v.cover)}" alt="封面"><span class="stu-duration">${stuEscape(v.duration)}</span></div>
      <div class="stu-video-info"><div class="stu-video-title">${stuEscape(v.title)}</div>
      <div class="stu-video-meta"><span>${stuEscape(v.author)}</span><span>${stuFormatNum(v.views)} 播放</span></div></div></a>`).join('');
}

async function stuLoadComments() {
  const res = await stuApi(`/api/comment/list?videoId=${stuVideoId}`);
  const list = res.data.list;
  document.getElementById('stuCommentCount').textContent = `(${list.length})`;
  document.getElementById('stuCommentList').innerHTML = list.length
    ? list.map(c => `<div class="stu-comment-item"><img src="${stuEscape(c.avatar || '/assets/avatar.svg')}" alt="头像">
        <div><strong>${stuEscape(c.nickname)}</strong><div>${stuEscape(c.content)}</div>
        <div style="color:var(--stu-sub);font-size:12px">${stuEscape(c.created_at)}</div></div></div>`).join('')
    : '<div class="stu-empty">还没有评论，快来抢沙发吧～</div>';
}

document.addEventListener('DOMContentLoaded', async () => {
  await stuLoadDetail();
  await stuLoadComments();

  document.getElementById('stuLikeBtn').onclick = () => {
    stuDetail.likes += 1;
    document.getElementById('stuLikeCount').textContent = stuFormatNum(stuDetail.likes);
    stuToast('点赞成功！');
  };

  document.getElementById('stuFavBtn').onclick = async () => {
    if (!localStorage.getItem('stu_token')) { stuToast('请先登录再收藏', false); setTimeout(() => location.href = '/login.html', 800); return; }
    const res = await stuApi('/api/user/favorite', { method: 'POST', body: { videoId: stuVideoId } });
    stuToast(res.data.favorited ? '已加入收藏' : '已取消收藏', res.code === 0);
  };

  document.getElementById('stuCommentBtn').onclick = async () => {
    if (!localStorage.getItem('stu_token')) { stuToast('请先登录再评论', false); return; }
    const input = document.getElementById('stuCommentInput');
    const content = input.value.trim();
    if (!content) { stuToast('评论内容不能为空', false); return; }
    const res = await stuApi('/api/comment/add', { method: 'POST', body: { videoId: stuVideoId, content } });
    if (res.code !== 0) { stuToast(res.message, false); return; }
    input.value = ''; stuToast('评论发布成功'); await stuLoadComments();
  };

  document.getElementById('stuPlayer').onclick = () => stuToast('演示站点：播放器为视觉占位，课程重点在页面与接口实现');
});
