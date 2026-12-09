/**
 * js/detail.js — 详情页逻辑：URL传参取id → 详情接口渲染、Canvas弹幕、点赞收藏、AI总结
 * JS效果：弹幕发送（canvas动画）、点赞/投币/收藏交互、本地存储收藏
 * 动画：canvas 弹幕动画（requestAnimationFrame）
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const MA_FAV_KEY = 'ma_favorites'; // 收藏：localStorage 本地存储
const maFav = {
  list() { try { return JSON.parse(localStorage.getItem(MA_FAV_KEY)) || []; } catch { return []; } },
  has(id) { return this.list().includes(String(id)); },
  toggle(id) {
    const arr = this.list();
    const i = arr.indexOf(String(id));
    i >= 0 ? arr.splice(i, 1) : arr.push(String(id));
    localStorage.setItem(MA_FAV_KEY, JSON.stringify(arr));
    return i < 0;
  },
};

let maVideo = null;

/* ---------- 详情数据加载（URL 传参 id） ---------- */
async function maLoadDetail() {
  const vid = +new URLSearchParams(location.search).get('id') || 1;
  const res = await maApi('/api/videos/detail?id=' + vid);
  maVideo = res.data;
  document.title = maVideo.v_title + ' - 哔哩哔哩 | maxinyuzi';
  document.getElementById('maCover').src = maVideo.v_cover;
  document.getElementById('maTitle').textContent = maVideo.v_title;
  document.getElementById('maStats').innerHTML = `
    <span><i class="maicon maicon-play"></i> ${maFormatCount(maVideo.v_play)}播放</span>
    <span><i class="maicon maicon-danmaku"></i> ${maFormatCount(maVideo.v_danmaku)}弹幕</span>
    <span>${maVideo.v_date}</span><span>${maVideo.c_name}</span>`;
  document.getElementById('maUpAvatar').src = maVideo.v_avatar;
  document.getElementById('maUpName').textContent = maVideo.v_up;
  document.getElementById('maUpSign').textContent = maVideo.c_name + ' · UP主';
  document.getElementById('maDesc').textContent = maVideo.v_desc;
  document.getElementById('maTags').innerHTML = maVideo.v_tags
    .split(',').map((t) => `<span class="ma-tag"># ${t}</span>`).join('');
  // 相关推荐
  document.getElementById('maRelated').innerHTML = maVideo.related
    .map((v) => `<div class="ma-related" data-vid="${v.v_id}">
        <div class="ma-cover"><img src="${v.v_cover}" alt=""></div>
        <div><p class="ma-related-title">${v.v_title}</p>
          <p class="ma-related-meta">${maFormatCount(v.v_play)}播放 · ${v.v_up}</p></div>
      </div>`)
    .join('');
  document.getElementById('maRelated').addEventListener('click', (e) => {
    const el = e.target.closest('[data-vid]');
    if (el) maGoDetail(el.dataset.vid);
  });
  maInitDanmaku(vid);
  maInitActions();
  maLoadComments(vid);
  maRecordHistory(vid);
}

/* 浏览历史写入 localStorage（本地存储效果，个人中心读取） */
function maRecordHistory(vid) {
  const KEY = 'ma_history';
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  arr = [String(vid), ...arr.filter((v) => v !== String(vid))].slice(0, 20);
  localStorage.setItem(KEY, JSON.stringify(arr));
}

/* ---------- 评论 ---------- */
async function maLoadComments(vid) {
  const res = await maApi('/api/videos/comments?vid=' + vid);
  const list = res.data;
  document.getElementById('maCmCount').textContent = `共 ${list.length} 条`;
  document.getElementById('maComments').innerHTML = list.length
    ? list.map((c) => `<div class="ma-comment">
        <img class="ma-avatar" src="${c.cm_avatar}" alt="">
        <div class="ma-comment-main">
          <p class="ma-comment-name">${c.cm_user} · ${c.cm_date.slice(0, 10)}</p>
          <p class="ma-comment-text">${c.cm_content}</p>
        </div>
        <span class="ma-comment-like"><i class="maicon maicon-like"></i>${maFormatCount(c.cm_likes)}</span>
      </div>`).join('')
    : '<p class="ma-empty">还没有评论，快来抢沙发~</p>';
}

/* ---------- 点赞/投币/收藏/分享（本地存储） ---------- */
function maInitActions() {
  const bar = document.getElementById('maActionBar');
  const likeKey = 'ma_like_' + maVideo.v_id;
  const coinKey = 'ma_coin_' + maVideo.v_id;
  // 恢复收藏状态
  if (maFav.has(maVideo.v_id)) bar.querySelector('[data-act=star]').classList.add('is-active');
  bar.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const key = act.dataset.act;
    if (key === 'like') {
      const on = act.classList.toggle('is-active');
      localStorage.setItem(likeKey, on ? '1' : '');
      maToast(on ? '点赞成功' : '已取消点赞');
    } else if (key === 'coin') {
      const on = act.classList.toggle('is-active');
      localStorage.setItem(coinKey, on ? '1' : '');
      maToast(on ? '投币成功' : '已取消投币');
    } else if (key === 'star') {
      const on = maFav.toggle(maVideo.v_id);
      act.classList.toggle('is-active', on);
      maToast(on ? '收藏成功' : '已取消收藏');
    } else {
      maToast('分享链接已复制（演示）');
    }
  });
}

/* ---------- Canvas 弹幕（动画：requestAnimationFrame 弹幕滚动） ---------- */
function maInitDanmaku(vid) {
  const canvas = document.getElementById('maDanmakuCanvas');
  const player = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  let W, H;
  function resize() {
    W = canvas.width = player.clientWidth * 2;   // 2倍分辨率防锯齿
    H = canvas.height = player.clientHeight * 2;
  }
  resize();
  window.addEventListener('resize', resize);

  // 演示弹幕池（模拟实时弹幕）
  const pool = ['前方高能', '泪目', 'awsl', '名场面', '下次一定', '经典永流传', '来自三年前的视频', '打卡', '太强了', '弾幕护体'];
  const bullets = [];
  function spawn(text, isMine) {
    bullets.push({
      text, isMine: !!isMine,
      x: W, y: 30 + Math.random() * (H - 80),
      speed: 2 + Math.random() * 2.5,
      size: isMine ? 34 : 26,
      color: isMine ? '#fb7299' : ['#ffffff', '#23ade5', '#6bc30d', '#ff9800'][Math.floor(Math.random() * 4)],
    });
  }
  pool.forEach((t) => spawn(t));
  setInterval(() => { if (bullets.length < 26) spawn(pool[Math.floor(Math.random() * pool.length)]); }, 1200);

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x -= b.speed;
      if (b.x < -b.text.length * b.size) { bullets.splice(i, 1); continue; }
      ctx.font = `bold ${b.size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,.5)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = b.color;
      ctx.fillText(b.text, b.x, b.y);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 发送弹幕：点击发送按钮或回车
  const input = document.getElementById('maDmInput');
  function send() {
    const text = input.value.trim();
    if (!text) return maToast('弹幕内容不能为空');
    spawn(text, true);
    input.value = '';
    maToast('弹幕发送成功');
  }
  document.getElementById('maDmSend').addEventListener('click', send);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

  // 播放遮罩点击：开始“播放”，弹幕加速
  const mask = document.getElementById('maPlayMask');
  mask.addEventListener('click', () => {
    mask.classList.add('is-playing');
    bullets.forEach((b) => (b.speed *= 1.6));
    maToast('视频播放中（演示）');
  });
}

/* ---------- AI 视频总结（LLM 接口调用） ---------- */
async function maInitAi() {
  const btn = document.getElementById('maAiBtn');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = '生成中…';
    try {
      const res = await maApi('/api/ai/summary', {
        method: 'POST',
        body: JSON.stringify({ vid: maVideo.v_id }),
      });
      const textEl = document.getElementById('maAiText');
      textEl.textContent = res.data.summary + (res.data.mocked ? '（当前为演示模式：配置 DASHSCOPE_API_KEY 后调用真实大模型）' : '');
      textEl.classList.add('is-show');
      btn.textContent = '重新生成';
    } catch {
      maToast('AI 总结生成失败');
      btn.textContent = '生成总结';
    }
    btn.disabled = false;
  });
}

(async function maInit() {
  maRenderTabbar('');
  maBindScrollWatch();
  maBindBack();
  await maLoadDetail();
  maInitAi();
})();
