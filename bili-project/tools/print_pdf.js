/** 开发辅助：用 Edge CDP 将报告 HTML 打印为 A4 PDF */
const fs = require('node:fs');
const path = require('node:path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const targets = await (await fetch('http://127.0.0.1:9222/json')).json();
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let seq = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m); p.delete(m.id); } };
  const send = async (method, params = {}) => {
    const id = ++seq;
    const msg = await new Promise(r => { p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
    if (msg.error) throw new Error(method + ': ' + JSON.stringify(msg.error));
    return msg.result;
  };
  const html = path.join(__dirname, '..', 'docs', 'report.html').replace(/\\/g, '/');
  await send('Page.enable');
  await send('Page.navigate', { url: 'file:///' + html });
  await sleep(3000);
  const r = await send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
    marginTop: 0.98, marginBottom: 0.98, marginLeft: 0.98, marginRight: 0.98,
    displayHeaderFooter: false
  });
  const outDir = path.join(__dirname, '..', 'report');
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, '高级网页设计I 三级项目报告2026.pdf');
  fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
  console.log('saved', out, fs.statSync(out).size, 'bytes');
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
