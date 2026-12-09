/**
 * js/register.js — 注册页逻辑：表单校验、图形验证码加载、注册接口
 * 姓名（拼音）：maxinyuzi  学号：24002120214  时间：2026-12-04
 */

const maRules = {
  name: { reg: /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/, msg: '用户名须为4-16位且字母开头' },
  pwd: { reg: /^.{6,20}$/, msg: '密码长度须为6-20位' },
};

function maValidateField(inputEl, errEl, rule) {
  const ok = rule.reg.test(inputEl.value.trim());
  inputEl.classList.toggle('is-error', !ok);
  errEl.textContent = ok ? '' : rule.msg;
  errEl.classList.toggle('is-show', !ok);
  return ok;
}

let maCapId = '';

/* 加载图形验证码（高阶功能2：图形验证码） */
async function maLoadCaptcha() {
  const res = await maApi('/api/user/captcha');
  maCapId = res.data.capId;
  document.getElementById('maCapImg').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(res.data.svg);
}

(async function maInit() {
  maRenderTabbar('');
  maBindBack();
  maLoadCaptcha();
  document.getElementById('maCapImg').addEventListener('click', maLoadCaptcha); // 点击刷新

  const nameEl = document.getElementById('maName');
  const pwdEl = document.getElementById('maPwd');
  const pwd2El = document.getElementById('maPwd2');
  const capEl = document.getElementById('maCap');
  const errs = {
    name: document.getElementById('maNameErr'),
    pwd: document.getElementById('maPwdErr'),
    pwd2: document.getElementById('maPwd2Err'),
    cap: document.getElementById('maCapErr'),
  };
  function maShowErr(el, errEl, msg) {
    el.classList.toggle('is-error', !!msg);
    errEl.textContent = msg || '';
    errEl.classList.toggle('is-show', !!msg);
    return !msg;
  }
  nameEl.addEventListener('blur', () => maValidateField(nameEl, errs.name, maRules.name));
  pwdEl.addEventListener('blur', () => maValidateField(pwdEl, errs.pwd, maRules.pwd));
  pwd2El.addEventListener('blur', () =>
    maShowErr(pwd2El, errs.pwd2, pwd2El.value === pwdEl.value ? '' : '两次输入的密码不一致'));
  capEl.addEventListener('blur', () =>
    maShowErr(capEl, errs.cap, capEl.value.trim().length === 4 ? '' : '请输入4位验证码'));

  document.getElementById('maRegForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const oks = [
      maValidateField(nameEl, errs.name, maRules.name),
      maValidateField(pwdEl, errs.pwd, maRules.pwd),
      maShowErr(pwd2El, errs.pwd2, pwd2El.value === pwdEl.value ? '' : '两次输入的密码不一致'),
      maShowErr(capEl, errs.cap, capEl.value.trim().length === 4 ? '' : '请输入4位验证码'),
    ];
    if (oks.some((v) => !v)) return;
    const btn = document.getElementById('maSubmit');
    btn.disabled = true;
    btn.textContent = '注册中…';
    try {
      const res = await maApi('/api/user/register', {
        method: 'POST',
        body: JSON.stringify({
          name: nameEl.value.trim(),
          pwd: pwdEl.value,
          capId: maCapId,
          capCode: capEl.value.trim(),
        }),
      });
      if (res.code !== 0) {
        maToast(res.message);
        maLoadCaptcha(); // 失败刷新验证码
      } else {
        maToast('注册成功，请登录');
        setTimeout(() => (location.href = '/login.html'), 700);
      }
    } finally {
      btn.disabled = false;
      btn.textContent = '注册';
    }
  });
})();
