/** 抓取哔哩哔哩移动端官网首页作为参考原图 */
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
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: 'https://m.bilibili.com/' });
  await sleep(9000);
  try {
    const r = await send('Runtime.evaluate', { expression: `JSON.stringify({title:document.title,len:document.body.innerText.length,text:document.body.innerText.slice(0,120)})`, returnByValue: true });
    console.log(r.result.value);
  } catch (e) { console.log('probe skipped', e.message); }
  const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  const out = path.join(__dirname, '..', 'docs', 'screenshots', '01_bilibili_original.png');
  fs.writeFileSync(out, Buffer.from(s.data, 'base64'));
  console.log('saved', out);
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
