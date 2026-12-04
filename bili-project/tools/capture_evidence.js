/** 开发辅助：将佐证 HTML 页面截图为 PNG */
const fs = require('node:fs');
const path = require('node:path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DIR = path.join(__dirname, '..', 'docs', 'screenshots');

const items = [
  ['_evidence_dir.html', '13_directory.png'],
  ['_evidence_prompts.html', '14_prompts.png'],
  ['_evidence_database.html', '15_database.png'],
  ['_evidence_api.html', '16_api_test.png'],
  ['_evidence_git.html', '17_git_log.png'],
  ['_evidence_ai.html', '18_ai_tools.png']
];

(async () => {
  const targets = await (await fetch('http://127.0.0.1:9222/json')).json();
  const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let seq = 0; const p = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && p.has(m.id)) { p.get(m.id)(m.result); p.delete(m.id); } };
  const send = (method, params = {}) => new Promise(r => { const id = ++seq; p.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  for (const [src, out] of items) {
    const url = 'file:///' + path.join(DIR, src).replace(/\\/g, '/');
    await send('Page.navigate', { url });
    await sleep(900);
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    fs.writeFileSync(path.join(DIR, out), Buffer.from(r.data, 'base64'));
    console.log('saved', out);
  }
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
