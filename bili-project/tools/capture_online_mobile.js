/** 手机视口采集线上发布页面截图 */
const fs = require('node:fs');
const path = require('node:path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const targets = await (await fetch('http://127.0.0.1:9223/json')).json();
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m.result); p.delete(m.id); } };
  const send = (method, params = {}) => new Promise(r => { const id = ++seq; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: 'https://bili-course-project.app.workbuddy.host/?sharecode=HEKENOH7F7' });
  await sleep(6000);
  const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const out = path.join(__dirname, '..', 'docs', 'screenshots', '19_online.png');
  fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log('saved online mobile screenshot');
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
