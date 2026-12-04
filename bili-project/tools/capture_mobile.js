/** 手机端截图：390x844 视口采集全部页面运行截图 */
const fs = require('node:fs');
const path = require('node:path');
const OUT = path.join(__dirname, '..', 'docs', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const targets = await (await fetch('http://127.0.0.1:9223/json')).json();
  const target = targets.find(t => t.type === 'page');
  if (!target) throw new Error('no page target');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++seq; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
  });
  const nav = async url => { await send('Page.navigate', { url }); await sleep(1800); };
  const evalJs = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
    return r.result?.value;
  };
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(OUT, name), Buffer.from(r.data, 'base64'));
    console.log('saved', name);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });

  const base = 'http://127.0.0.1:3000';
  await nav(base + '/login.html');
  const code = await evalJs(`(async()=>{
    const r = await fetch('/api/user/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'admin',password:'admin123'})});
    const d = await r.json();
    if(d.code===0){localStorage.setItem('stu_token',d.data.token);localStorage.setItem('stu_user',JSON.stringify(d.data.user));}
    return d.code;
  })()`);
  console.log('login code', code);

  await nav(base + '/index.html'); await shot('m02_home.png');
  await evalJs(`document.getElementById('stuLlmBtn').click()`); await sleep(1000); await shot('m03_home_llm.png');
  await nav(base + '/list.html?categoryId=7'); await shot('m04_list.png');
  await nav(base + '/detail.html?id=1'); await shot('m05_detail.png');
  await nav(base + '/login.html'); await shot('m06_login.png');
  await nav(base + '/register.html'); await shot('m07_register.png');
  await nav(base + '/search.html?kw=' + encodeURIComponent('前端')); await shot('m08_search.png');
  await nav(base + '/profile.html'); await shot('m09_profile.png');
  await nav(base + '/about.html'); await shot('m10_about.png');
  await nav(base + '/admin.html'); await shot('m11_admin_dashboard.png');
  await evalJs(`document.querySelector('#stuAdminNav button[data-view="video"]').click()`); await sleep(900); await shot('m12_admin_video.png');
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
