/** stu_admin.js — 后台：鉴权拦截、仪表盘 Canvas 图表、三实体 CRUD/搜索/分页 */
const stuFields = {
  video: [
    { key: 'title', label: '标题', type: 'text' },
    { key: 'cover', label: '封面路径', type: 'text' },
    { key: 'category_id', label: '分区ID', type: 'number' },
    { key: 'author', label: 'UP主', type: 'text' },
    { key: 'views', label: '播放量', type: 'number' },
    { key: 'duration', label: '时长', type: 'text' },
    { key: 'description', label: '简介', type: 'textarea' },
    { key: 'tags', label: '标签（逗号分隔）', type: 'text' }
  ],
  category: [
    { key: 'name', label: '分区名称', type: 'text' },
    { key: 'icon', label: '图标标识', type: 'text' },
    { key: 'sort', label: '排序值', type: 'number' }
  ],
  user: [
    { key: 'username', label: '用户名', type: 'text' },
    { key: 'nickname', label: '昵称', type: 'text' },
    { key: 'password', label: '密码（新增/重置）', type: 'text' },
    { key: 'role', label: '角色 user/admin', type: 'text' }
  ]
};
let stuView = 'dashboard';
let stuEntityPage = 1;
let stuEditing = null;

async function stuGuard() {
  if (!localStorage.getItem('stu_token')) { stuToast('请先以管理员身份登录', false); setTimeout(() => location.href = './login.html', 700); return false; }
  const res = await stuApi('/api/user/profile');
  if (res.code !== 0 || res.data.user.role !== 'admin') { stuToast('无管理员权限', false); setTimeout(() => location.href = './index.html', 700); return false; }
  return true;
}

/* ---------- Canvas 图表：数据来自统计接口 ---------- */
function stuDrawBar(canvas, rows) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width = canvas.clientWidth * 2;
  const h = canvas.height = 260 * 2;
  ctx.scale(2, 2);
  const cw = w / 2, ch = h / 2;
  ctx.clearRect(0, 0, cw, ch);
  const max = Math.max(1, ...rows.map(r => r.value));
  const pad = 30, gap = (cw - pad * 2) / (rows.length || 1);
  rows.forEach((r, i) => {
    const bh = (r.value / max) * (ch - 70);
    const x = pad + i * gap + gap * .18;
    const y = ch - 40 - bh;
    const grad = ctx.createLinearGradient(0, y, 0, ch - 40);
    grad.addColorStop(0, '#fb7299'); grad.addColorStop(1, '#ffc0cf');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, gap * .64, bh);
    ctx.fillStyle = '#61666d'; ctx.font = '11px Arial';
    ctx.fillText(r.name, x, ch - 20);
    ctx.fillStyle = '#18191c'; ctx.fillText(String(r.value), x + gap * .2, y - 6);
  });
}

function stuDrawLine(canvas, rows) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width = canvas.clientWidth * 2;
  const h = canvas.height = 260 * 2;
  ctx.scale(2, 2);
  const cw = w / 2, ch = h / 2;
  ctx.clearRect(0, 0, cw, ch);
  if (!rows.length) return;
  const max = Math.max(1, ...rows.map(r => r.value));
  const pad = 36;
  const pts = rows.map((r, i) => ({
    x: pad + i * ((cw - pad * 2) / Math.max(1, rows.length - 1)),
    y: ch - 40 - (r.value / max) * (ch - 70),
    r
  }));
  ctx.strokeStyle = '#00aeec'; ctx.lineWidth = 3; ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.stroke();
  ctx.fillStyle = '#00aeec';
  pts.forEach(p => {
    ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#61666d'; ctx.font = '11px Arial'; ctx.fillText(p.r.day.slice(5), p.x - 16, ch - 18);
    ctx.fillStyle = '#00aeec';
  });
}

async function stuRenderDashboard() {
  document.getElementById('stuAdminContent').innerHTML = `
    <div class="stu-admin-toolbar"><h2 style="margin:0">数据概览</h2><span class="spacer"></span>
      <span style="color:var(--stu-sub)">数据来自 /api/admin/stat/overview</span></div>
    <div class="stu-kpi-grid">
      <div class="stu-kpi"><b id="stuKpiVideo">0</b><span>视频总数</span></div>
      <div class="stu-kpi"><b id="stuKpiUser">0</b><span>注册用户</span></div>
      <div class="stu-kpi"><b id="stuKpiComment">0</b><span>评论总数</span></div>
    </div>
    <div class="stu-chart-grid">
      <div class="stu-chart-box"><h3>各分区视频数量</h3><canvas id="stuBarChart"></canvas></div>
      <div class="stu-chart-box"><h3>近 7 日新增视频</h3><canvas id="stuLineChart"></canvas></div>
    </div>`;
  const res = await stuApi('/api/admin/stat/overview');
  if (res.code !== 0) return;
  const d = res.data;
  document.getElementById('stuKpiVideo').textContent = d.totalVideo;
  document.getElementById('stuKpiUser').textContent = d.totalUser;
  document.getElementById('stuKpiComment').textContent = d.totalComment;
  stuDrawBar(document.getElementById('stuBarChart'), d.byCategory);
  stuDrawLine(document.getElementById('stuLineChart'), d.recent);
}

/* ---------- 实体管理 ---------- */
async function stuRenderEntity(entity) {
  const kwInput = `<input id="stuAdminKw" placeholder="搜索关键词" value="${stuEscape(new URLSearchParams(location.search).get('kw') || '')}">`;
  document.getElementById('stuAdminContent').innerHTML = `
    <div class="stu-admin-toolbar">
      <h2 style="margin:0">${{ video: '视频管理', category: '分区管理', user: '用户管理' }[entity]}</h2>
      <span class="spacer"></span>${kwInput}
      <button class="stu-btn stu-btn-ghost" id="stuAdminSearch">搜索</button>
      <button class="stu-btn" id="stuAdminAdd">+ 新增</button>
    </div>
    <div id="stuAdminTable"></div><div class="stu-pager" id="stuAdminPager"></div>`;
  await stuLoadEntity(entity);

  document.getElementById('stuAdminSearch').onclick = () => { stuEntityPage = 1; stuLoadEntity(entity); };
  document.getElementById('stuAdminAdd').onclick = () => stuOpenModal(entity, null);
}

async function stuLoadEntity(entity) {
  const kw = encodeURIComponent(document.getElementById('stuAdminKw')?.value || '');
  const res = await stuApi(`/api/admin/${entity}/list?page=${stuEntityPage}&size=8&kw=${kw}`);
  if (res.code === 401 || res.code === 403) { stuToast(res.message, false); return; }
  const { list, total } = res.data;
  const heads = entity === 'video'
    ? ['ID', '封面', '标题', 'UP主', '播放', '操作']
    : entity === 'category' ? ['ID', '名称', '图标', '排序', '操作'] : ['ID', '用户名', '昵称', '角色', '操作'];
  const rows = list.map(r => entity === 'video'
    ? `<tr><td>${r.id}</td><td><img src="${stuEscape(r.cover)}" alt="封面"></td><td>${stuEscape(r.title)}</td><td>${stuEscape(r.author)}</td><td>${stuFormatNum(r.views)}</td>
        <td><button class="stu-mini-btn" data-edit='${JSON.stringify(r).replace(/'/g, "&#39;")}'>编辑</button><button class="stu-mini-btn danger" data-del="${r.id}">删除</button></td></tr>`
    : entity === 'category'
      ? `<tr><td>${r.id}</td><td>${stuEscape(r.name)}</td><td>${stuEscape(r.icon)}</td><td>${r.sort}</td>
        <td><button class="stu-mini-btn" data-edit='${JSON.stringify(r).replace(/'/g, "&#39;")}'>编辑</button><button class="stu-mini-btn danger" data-del="${r.id}">删除</button></td></tr>`
      : `<tr><td>${r.id}</td><td>${stuEscape(r.username)}</td><td>${stuEscape(r.nickname)}</td><td>${stuEscape(r.role)}</td>
        <td><button class="stu-mini-btn" data-edit='${JSON.stringify(r).replace(/'/g, "&#39;")}'>编辑</button><button class="stu-mini-btn danger" data-del="${r.id}">删除</button></td></tr>`).join('');
  document.getElementById('stuAdminTable').innerHTML = `<table class="stu-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${heads.length}" style="text-align:center;color:var(--stu-sub)">暂无数据</td></tr>`}</tbody></table>`;

  const pages = Math.max(1, Math.ceil(total / 8));
  const pager = document.getElementById('stuAdminPager');
  pager.innerHTML = Array.from({ length: pages }, (_, i) => `<button class="${i + 1 === stuEntityPage ? 'active' : ''}" data-page="${i + 1}">${i + 1}</button>`).join('');
  pager.querySelectorAll('button[data-page]').forEach(b => b.onclick = () => { stuEntityPage = Number(b.dataset.page); stuLoadEntity(entity); });

  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => stuOpenModal(entity, JSON.parse(b.dataset.edit)));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!confirm('确定删除这条记录吗？此操作不可撤销。')) return;
    const res = await stuApi(`/api/admin/${entity}/delete`, { method: 'POST', body: { id: Number(b.dataset.del) } });
    stuToast(res.code === 0 ? '删除成功' : res.message, res.code === 0);
    if (res.code === 0) stuLoadEntity(entity);
  });
}

function stuOpenModal(entity, row) {
  stuEditing = row;
  document.getElementById('stuModalTitle').textContent = (row ? '编辑' : '新增') + ({ video: '视频', category: '分区', user: '用户' }[entity]);
  document.getElementById('stuModalFields').innerHTML = stuFields[entity].map(f => {
    const val = row && row[f.key] !== undefined ? row[f.key] : '';
    if (f.type === 'textarea') return `<div class="stu-field"><label>${f.label}</label><textarea id="stuField_${f.key}" rows="3" style="width:100%;border:1px solid var(--stu-line);border-radius:8px;padding:8px">${stuEscape(val)}</textarea></div>`;
    return `<div class="stu-field"><label>${f.label}</label><input id="stuField_${f.key}" type="${f.type}" value="${stuEscape(val)}"></div>`;
  }).join('');
  document.getElementById('stuModalMask').style.display = 'flex';
}

document.getElementById('stuModalCancel').onclick = () => document.getElementById('stuModalMask').style.display = 'none';
document.getElementById('stuModalSave').onclick = async () => {
  const body = {};
  stuFields[stuView].forEach(f => { body[f.key] = document.getElementById(`stuField_${f.key}`).value.trim(); });
  if (stuEditing) body.id = stuEditing.id;
  const url = `/api/admin/${stuView}/${stuEditing ? 'update' : 'add'}`;
  const res = await stuApi(url, { method: 'POST', body });
  if (res.code !== 0) { stuToast(res.message, false); return; }
  document.getElementById('stuModalMask').style.display = 'none';
  stuToast(stuEditing ? '修改成功' : '新增成功');
  stuLoadEntity(stuView);
};

document.addEventListener('DOMContentLoaded', async () => {
  if (!await stuGuard()) return;
  document.querySelectorAll('#stuAdminNav button').forEach(btn => btn.onclick = () => {
    document.querySelectorAll('#stuAdminNav button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    stuView = btn.dataset.view; stuEntityPage = 1;
    if (stuView === 'dashboard') stuRenderDashboard(); else stuRenderEntity(stuView);
  });
  await stuRenderDashboard();
});
