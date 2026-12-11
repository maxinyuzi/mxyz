/** stu_auth.js — 登录/注册：表单校验、验证码、token 保持 */
let stuCaptchaId = '';

async function stuLoadCaptcha() {
  const res = await stuApi('/api/captcha');
  stuCaptchaId = res.data.id;
  const img = document.getElementById('stuCaptchaImg');
  if (img) { img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(res.data.svg); img.onclick = stuLoadCaptcha; }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('stuCaptchaImg')) stuLoadCaptcha();

  const loginBtn = document.getElementById('stuLoginBtn');
  if (loginBtn) loginBtn.onclick = async () => {
    const username = document.getElementById('stuLoginUser').value.trim();
    const password = document.getElementById('stuLoginPass').value;
    const captcha = document.getElementById('stuLoginCaptcha').value.trim();
    const err = document.getElementById('stuLoginError');
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) { err.textContent = '用户名格式不正确'; return; }
    if (password.length < 6) { err.textContent = '密码至少 6 位'; return; }
    if (captcha.length !== 4) { err.textContent = '请输入 4 位图形验证码'; return; }
    err.textContent = '';
    const res = await stuApi('/api/user/login', { method: 'POST', body: { username, password, captchaId: stuCaptchaId, captcha } });
    if (res.code !== 0) { err.textContent = res.message; stuLoadCaptcha(); return; }
    localStorage.setItem('stu_token', res.data.token);
    localStorage.setItem('stu_user', JSON.stringify(res.data.user));
    stuToast('登录成功，欢迎回来！');
    setTimeout(() => location.href = './index.html', 600);
  };

  const regBtn = document.getElementById('stuRegBtn');
  if (regBtn) regBtn.onclick = async () => {
    const username = document.getElementById('stuRegUser').value.trim();
    const nickname = document.getElementById('stuRegNick').value.trim();
    const password = document.getElementById('stuRegPass').value;
    const password2 = document.getElementById('stuRegPass2').value;
    const err = document.getElementById('stuRegError');
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) { err.textContent = '用户名需为 3-20 位字母数字下划线'; return; }
    if (!nickname) { err.textContent = '昵称不能为空'; return; }
    if (password.length < 6) { err.textContent = '密码至少 6 位'; return; }
    if (password !== password2) { err.textContent = '两次输入的密码不一致'; return; }
    err.textContent = '';
    const res = await stuApi('/api/user/register', { method: 'POST', body: { username, nickname, password } });
    if (res.code !== 0) { err.textContent = res.message; return; }
    const login = await stuApi('/api/user/login', { method: 'POST', body: { username, password } });
    localStorage.setItem('stu_token', login.data.token);
    localStorage.setItem('stu_user', JSON.stringify(login.data.user));
    stuToast('注册成功，已自动登录');
    setTimeout(() => location.href = './index.html', 600);
  };
});
