const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const targets = await (await fetch('http://127.0.0.1:9222/json')).json();
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let seq = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m.result); p.delete(m.id); } };
  const send = (method, params = {}) => new Promise(r => { const id = ++seq; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: 'https://www.bilibili.com/' });
  await sleep(9000);
  const r = await send('Runtime.evaluate', { expression: `JSON.stringify({title:document.title,len:document.body.innerText.length,text:document.body.innerText.slice(0,200)})`, returnByValue: true });
  console.log(r.result.value);
  const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  require('node:fs').writeFileSync(__dirname + '/../docs/screenshots/01_bilibili_original.png', Buffer.from(s.data, 'base64'));
  ws.close();
})();
