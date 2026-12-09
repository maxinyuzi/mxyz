/**
 * js/login.js — 登录页逻辑：正则表单校验（JS效果6）、登录接口、token 保持
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const maRules = {
  name: { reg: /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/, msg: '用户名须为4-16位且字母开头' },
  pwd: { reg: /^.{6,20}$/, msg: '密码长度须为6-20位' },
};

/* 校验单个字段 */
function maValidateField(inputEl, errEl, rule) {
  const ok = rule.reg.test(inputEl.value.trim());
  inputEl.classList.toggle('is-error', !ok);
  errEl.textContent = ok ? '' : rule.msg;
  errEl.classList.toggle('is-show', !ok);
  return ok;
}

(async function maInit() {
  maRenderTabbar('');
  maBindBack();
  // 已登录则直接跳转
  if (maStore.getToken()) {
    maToast('您已登录');
    setTimeout(() => (location.href = '/index.html'), 500);
    return;
  }

  const nameEl = document.getElementById('maName');
  const pwdEl = document.getElementById('maPwd');
  const nameErr = document.getElementById('maNameErr');
  const pwdErr = document.getElementById('maPwdErr');
  const form = document.getElementById('maLoginForm');

  // 失焦即时校验
  nameEl.addEventListener('blur', () => maValidateField(nameEl, nameErr, maRules.name));
  pwdEl.addEventListener('blur', () => maValidateField(pwdEl, pwdErr, maRules.pwd));

  form.addEventListener('submit', async (e) => {
    e.preventDefault(); // 阻止默认提交
    const okName = maValidateField(nameEl, nameErr, maRules.name);
    const okPwd = maValidateField(pwdEl, pwdErr, maRules.pwd);
    if (!okName || !okPwd) return;
    const btn = document.getElementById('maSubmit');
    btn.disabled = true;
    btn.textContent = '登录中…';
    try {
      const res = await maApi('/api/user/login', {
        method: 'POST',
        body: JSON.stringify({ name: nameEl.value.trim(), pwd: pwdEl.value }),
      });
      if (res.code !== 0) {
        maToast(res.message);
      } else {
        maStore.saveLogin(res.data.token, res.data.user); // 登录态保持
        maToast('登录成功，欢迎回来~');
        const from = new URLSearchParams(location.search).get('from');
        setTimeout(() => (location.href = from || '/index.html'), 600);
      }
    } finally {
      btn.disabled = false;
      btn.textContent = '登录';
    }
  });
})();
