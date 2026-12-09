/**
 * js/admin.js — 后台管理逻辑：鉴权拦截、仪表盘 ECharts、三实体增删改查（搜索+分页+弹窗表单）
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

let maCats = []; // 分区缓存（下拉选择用）
const maEntityState = { tab: 'dash', page: 1, size: 10, total: 0 };

/* ================= 鉴权拦截：未登录/非管理员跳转 ================= */
async function maCheckAuth() {
  if (!maStore.getToken()) {
    maToast('请先登录管理员账号');
    setTimeout(() => (location.href = '/login.html?from=/admin/admin.html'), 500);
    return false;
  }
  try {
    const res = await maApi('/api/user/profile');
    if (!res.data.admin) {
      maToast('无管理员权限');
      setTimeout(() => (location.href = '/index.html'), 500);
      return false;
    }
    document.getElementById('maAdminName').textContent = res.data.name;
    document.getElementById('maAdminAvatar').src = res.data.avatar;
    return true;
  } catch {
    return false; // 401 已由 maApi 统一跳转登录
  }
}

/* ================= 仪表盘（图表数据全部来自统计接口） ================= */
async function maLoadDash() {
  const res = await maApi('/api/admin/stats/overview');
  const d = res.data;
  document.getElementById('maStatVideos').textContent = d.videoTotal;
  document.getElementById('maStatUsers').textContent = d.userTotal;
  document.getElementById('maStatComments').textContent = d.commentTotal;
  document.getElementById('maStatPlays').textContent = maFormatCount(d.playTotal);

  // 分区视频数量（饼图）
  echarts.init(document.getElementById('maChartCategory')).setOption({
    tooltip: { trigger: 'item' },
    color: ['#fb7299', '#23ade5', '#6bc30d', '#ff9800', '#9b6bf2', '#f25d8e'],
    series: [{
      type: 'pie', radius: ['35%', '62%'], center: ['50%', '52%'],
      data: d.byCategory,
      label: { formatter: '{b}: {c}' },
    }],
  });

  // 近 7 天新增（折线图）
  echarts.init(document.getElementById('maChartWeek')).setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: d.byDay.map((x) => x.date) },
    yAxis: { type: 'value', minInterval: 1 },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    series: [{
      type: 'line', data: d.byDay.map((x) => x.count),
      smooth: true, areaStyle: { opacity: .15 }, itemStyle: { color: '#fb7299' },
    }],
  });

  // 播放量 TOP5（柱状图，标题过长截断）
  echarts.init(document.getElementById('maChartTop')).setOption({
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'value',
      axisLabel: { formatter: (v) => maFormatCount(v) },
    },
    yAxis: {
      type: 'category',
      data: d.topPlay.map((x) => (x.title.length > 10 ? x.title.slice(0, 10) + '…' : x.title)),
    },
    grid: { left: 110, right: 30, top: 20, bottom: 30 },
    series: [{
      type: 'bar', data: d.topPlay.map((x) => x.play),
      itemStyle: { color: '#23ade5', borderRadius: [0, 6, 6, 0] },
      label: { show: true, position: 'right', formatter: (p) => maFormatCount(p.value) },
    }],
  });
}

/* ================= 实体配置 ================= */
const maEntities = {
  videos: {
    title: '视频管理', api: '/api/admin/videos',
    columns: [
      { key: 'v_id', label: 'ID', width: 50 },
      { key: 'v_cover', label: '封面', type: 'img' },
      { key: 'v_title', label: '标题' },
      { key: 'v_cid', label: '分区', type: 'catName' },
      { key: 'v_up', label: 'UP主' },
      { key: 'v_play', label: '播放量', type: 'count' },
      { key: 'v_date', label: '发布日期' },
      { key: 'v_recomm', label: '推荐', type: 'bool' },
    ],
    fields: [
      { key: 'v_title', label: '标题', type: 'text', required: true },
      { key: 'v_cid', label: '分区', type: 'selectCat' },
      { key: 'v_up', label: 'UP主', type: 'text' },
      { key: 'v_cover', label: '封面路径', type: 'text', placeholder: '/images/cover1.jpg' },
      { key: 'v_duration', label: '时长', type: 'text', placeholder: '05:00' },
      { key: 'v_play', label: '播放量', type: 'number' },
      { key: 'v_danmaku', label: '弹幕数', type: 'number' },
      { key: 'v_date', label: '发布日期', type: 'date' },
      { key: 'v_recomm', label: '首页推荐', type: 'select', options: [{ v: 0, t: '否' }, { v: 1, t: '是' }] },
      { key: 'v_tags', label: '标签(逗号分隔)', type: 'text' },
      { key: 'v_desc', label: '简介', type: 'textarea' },
    ],
  },
  cats: {
    title: '分区管理', api: '/api/admin/categories',
    columns: [
      { key: 'c_id', label: 'ID', width: 60 },
      { key: 'c_name', label: '分区名' },
      { key: 'c_desc', label: '描述' },
      { key: 'c_order', label: '排序' },
    ],
    fields: [
      { key: 'c_name', label: '分区名', type: 'text', required: true },
      { key: 'c_desc', label: '描述', type: 'text' },
      { key: 'c_order', label: '排序号', type: 'number' },
    ],
  },
  users: {
    title: '用户管理', api: '/api/admin/users',
    columns: [
      { key: 'u_id', label: 'ID', width: 60 },
      { key: 'u_name', label: '用户名' },
      { key: 'u_avatar', label: '头像', type: 'img' },
      { key: 'u_sign', label: '个性签名' },
      { key: 'u_admin', label: '管理员', type: 'bool' },
      { key: 'u_created', label: '注册时间' },
    ],
    fields: [
      { key: 'u_name', label: '用户名', type: 'text', required: true },
      { key: 'u_pwd', label: '密码(留空则不修改)', type: 'password' },
      { key: 'u_sign', label: '个性签名', type: 'text' },
      { key: 'u_admin', label: '角色', type: 'select', options: [{ v: 0, t: '普通用户' }, { v: 1, t: '管理员' }] },
    ],
  },
};

/* ================= 列表渲染 + 分页 + 搜索 ================= */
async function maLoadEntity(resetPage = false) {
  const conf = maEntities[maEntityState.tab];
  if (resetPage) maEntityState.page = 1;
  const kw = document.getElementById('maEntityKw').value.trim();
  const res = await maApi(`${conf.api}?page=${maEntityState.page}&size=${maEntityState.size}&kw=${encodeURIComponent(kw)}`);
  const { total, list } = res.data;
  maEntityState.total = total;

  document.getElementById('maEntityHead').innerHTML = '<tr>' +
    conf.columns.map((c) => `<th>${c.label}</th>`).join('') + '<th>操作</th></tr>';
  document.getElementById('maEntityBody').innerHTML = list.length
    ? list.map((row) => '<tr>' +
        conf.columns.map((c) => {
          let val = row[c.key];
          if (c.type === 'img') return `<td><img src="${val || '../images/avatar1.jpg'}" alt=""></td>`;
          if (c.type === 'catName') return `<td>${(maCats.find((x) => x.c_id === val) || {}).c_name || '-'}</td>`;
          if (c.type === 'count') return `<td>${maFormatCount(val)}</td>`;
          if (c.type === 'bool') return `<td>${val ? '是' : '否'}</td>`;
          return `<td>${val ?? '-'}</td>`;
        }).join('') +
        `<td><button class="ma-op-btn edit" data-id="${row[conf.columns[0].key]}">编辑</button>
             <button class="ma-op-btn del" data-id="${row[conf.columns[0].key]}">删除</button></td>` +
        '</tr>').join('')
    : '<tr><td colspan="9" style="text-align:center;color:var(--ma-sub)">暂无数据</td></tr>';

  const pages = Math.max(1, Math.ceil(total / maEntityState.size));
  document.getElementById('maPageInfo').textContent =
    `${maEntityState.page} / ${pages} 页，共 ${total} 条`;
  document.getElementById('maPagePrev').disabled = maEntityState.page <= 1;
  document.getElementById('maPageNext').disabled = maEntityState.page >= pages;
}

/* ================= 新增 / 编辑弹窗 ================= */
function maOpenModal(row) {
  const conf = maEntities[maEntityState.tab];
  const isEdit = !!row;
  document.getElementById('maModalTitle').textContent =
    (isEdit ? '编辑' : '新增') + conf.title.replace('管理', '');
  const fieldsEl = document.getElementById('maModalFields');
  fieldsEl.innerHTML = conf.fields.map((f) => {
    const val = row ? (row[f.key] ?? '') : '';
    let ctrl = '';
    if (f.type === 'select') {
      ctrl = `<select class="ma-input" data-fkey="${f.key}">
        ${f.options.map((o) => `<option value="${o.v}" ${String(o.v) === String(val) ? 'selected' : ''}>${o.t}</option>`).join('')}
      </select>`;
    } else if (f.type === 'selectCat') {
      ctrl = `<select class="ma-input" data-fkey="${f.key}">
        ${maCats.map((c) => `<option value="${c.c_id}" ${c.c_id === val ? 'selected' : ''}>${c.c_name}</option>`).join('')}
      </select>`;
    } else if (f.type === 'textarea') {
      ctrl = `<textarea class="ma-input" data-fkey="${f.key}" rows="3" style="height:auto;padding:10px">${val}</textarea>`;
    } else {
      ctrl = `<input class="ma-input" data-fkey="${f.key}" type="${f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'password' ? 'password' : 'text'}"
        value="${f.type === 'password' ? '' : String(val).replace(/"/g, '&quot;')}" placeholder="${f.placeholder || ''}">`;
    }
    return `<div class="ma-field"><label>${f.label}</label>${ctrl}</div>`;
  }).join('');
  fieldsEl.dataset.editId = isEdit ? row[conf.columns[0].key] : '';
  document.getElementById('maModalMask').classList.add('is-show');
}

async function maSubmitModal(e) {
  e.preventDefault();
  const conf = maEntities[maEntityState.tab];
  const fieldsEl = document.getElementById('maModalFields');
  const editId = fieldsEl.dataset.editId;
  const body = {};
  for (const f of conf.fields) {
    const input = fieldsEl.querySelector(`[data-fkey="${f.key}"]`);
    if (!input) continue;
    let v = input.value;
    if (f.key === 'u_pwd') {
      if (!v && editId) continue; // 编辑时空密码不改
      body.u_pwd = v; // 服务端 md5 加密存储
      continue;
    }
    if (f.type === 'number' || f.type === 'select' || f.key === 'v_cid') v = +v;
    if (f.required && !String(v).trim()) return maToast(f.label + '不能为空');
    body[f.key] = v;
  }
  const url = editId ? `${conf.api}/${editId}` : conf.api;
  const method = editId ? 'PUT' : 'POST';
  const res = await maApi(url, { method, body: JSON.stringify(body) });
  if (res.code === 0) {
    maToast(res.message);
    document.getElementById('maModalMask').classList.remove('is-show');
    maLoadEntity();
  } else {
    maToast(res.message);
  }
}

/* ================= 事件绑定与初始化 ================= */
(async function maInit() {
  const ok = await maCheckAuth();
  if (!ok) return;

  const catRes = await maApi('/api/category/list');
  maCats = catRes.data;

  // 顶栏 tab 切换
  document.getElementById('maAdminTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]');
    if (!tab) return;
    [...document.querySelectorAll('.ma-admin-tab')].forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    maEntityState.tab = tab.dataset.tab;
    document.getElementById('maTab-dash').style.display = maEntityState.tab === 'dash' ? 'block' : 'none';
    const entityEl = document.getElementById('maTab-entity');
    if (maEntityState.tab === 'dash') {
      entityEl.style.display = 'none';
    } else {
      entityEl.style.display = 'block';
      document.getElementById('maEntityTitle').textContent = maEntities[maEntityState.tab].title;
      document.getElementById('maEntityKw').value = '';
      maLoadEntity(true);
    }
  });

  // 搜索（防抖 input + 回车）
  let timer = null;
  document.getElementById('maEntityKw').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => maLoadEntity(true), 400);
  });
  document.getElementById('maEntityKw').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') maLoadEntity(true);
  });

  // 分页
  document.getElementById('maPagePrev').addEventListener('click', () => { maEntityState.page--; maLoadEntity(); });
  document.getElementById('maPageNext').addEventListener('click', () => { maEntityState.page++; maLoadEntity(); });

  // 新增 / 编辑 / 删除
  document.getElementById('maEntityAdd').addEventListener('click', () => maOpenModal(null));
  document.getElementById('maEntityBody').addEventListener('click', async (e) => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id) return;
    const conf = maEntities[maEntityState.tab];
    if (e.target.classList.contains('edit')) {
      const kw = document.getElementById('maEntityKw').value.trim();
      const res = await maApi(`${conf.api}?page=1&size=50&kw=${encodeURIComponent(kw)}`);
      const row = res.data.list.find((x) => String(x[conf.columns[0].key]) === String(id));
      if (row) maOpenModal(row);
    } else if (e.target.classList.contains('del')) {
      if (!confirm('确认删除该条数据？删除后不可恢复')) return;
      const res = await maApi(`${conf.api}/${id}`, { method: 'DELETE' });
      maToast(res.message);
      maLoadEntity();
    }
  });

  // 弹窗
  document.getElementById('maModalCancel').addEventListener('click', () =>
    document.getElementById('maModalMask').classList.remove('is-show'));
  document.getElementById('maModalForm').addEventListener('submit', maSubmitModal);
  document.getElementById('maModalMask').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('is-show');
  });

  maLoadDash();
})();
