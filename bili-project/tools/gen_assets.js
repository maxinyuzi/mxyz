/** 生成本地封面/头像等 SVG 素材（无 CDN、无外链） */
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'public', 'assets');
fs.mkdirSync(dir, { recursive: true });

const palettes = [
  ['#ff9a9e', '#fecfef', '#f5576c'],
  ['#43e97b', '#38f9d7', '#11998e'],
  ['#4facfe', '#00f2fe', '#1a72c4'],
  ['#fa709a', '#fee140', '#f77062'],
  ['#a18cd1', '#fbc2eb', '#7b4397'],
  ['#f6d365', '#fda085', '#d66d35'],
  ['#30cfd0', '#330867', '#21a1a5'],
  ['#ff6a88', '#ff99ac', '#c33764'],
  ['#8fd3f4', '#84fab0', '#3f8fb3']
];

for (let i = 0; i < 9; i++) {
  const [a, b, c] = palettes[i];
  let shapes = '';
  for (let j = 0; j < 6; j++) {
    const r = 30 + ((i * 17 + j * 29) % 70);
    const x = ((i * 53 + j * 97) % 320);
    const y = ((i * 31 + j * 71) % 180);
    shapes += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${j % 2})" opacity="${0.12 + j * 0.08}"/>`;
  }
  shapes += `<path d="M0 ${160 + i * 5} Q 80 ${110 + i * 3}, 160 ${155 + i * 4} T 320 ${140 + i * 2} L 320 200 L 0 200 Z" fill="#ffffff" opacity="0.14"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="g0" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="${c}"/></linearGradient>
<linearGradient id="g1" x1="1" y1="0" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
<rect width="320" height="200" fill="url(#bg)"/>${shapes}
<rect x="12" y="12" width="44" height="20" rx="10" fill="#ffffff" opacity="0.25"/>
</svg>`;
  fs.writeFileSync(path.join(dir, `cover${i + 1}.svg`), svg, 'utf8');
}

const avatar = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fb7299"/><stop offset="1" stop-color="#00aeec"/></linearGradient></defs>
<circle cx="48" cy="48" r="48" fill="url(#a)"/><circle cx="48" cy="36" r="16" fill="#fff" opacity=".9"/>
<path d="M18 86c3-18 15-28 30-28s27 10 30 28" fill="#fff" opacity=".9"/></svg>`;
fs.writeFileSync(path.join(dir, 'avatar.svg'), avatar, 'utf8');

const banner = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" viewBox="0 0 1200 420">
<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8ec5fc"/><stop offset="1" stop-color="#e0c3fc"/></linearGradient></defs>
<rect width="1200" height="420" fill="url(#b)"/>
<circle cx="980" cy="90" r="180" fill="#fff" opacity=".18"/><circle cx="1080" cy="360" r="140" fill="#fff" opacity=".16"/>
<path d="M0 320 Q 300 220 600 310 T 1200 280 L1200 420 L0 420Z" fill="#fff" opacity=".2"/></svg>`;
fs.writeFileSync(path.join(dir, 'banner.svg'), banner, 'utf8');

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="#fb7299"/><path d="M15 20h34v8H37v24h-10V28H15z" fill="#fff"/></svg>`;
fs.writeFileSync(path.join(dir, 'favicon.svg'), favicon, 'utf8');

const iconSprite = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
<symbol id="i-home" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></symbol>
<symbol id="i-fire" viewBox="0 0 24 24"><path d="M12 2c3 4 6 6 6 10a6 6 0 1 1-12 0c0-2 1-3 2-5 0 2 1 3 2 3 1-3 1-5 2-8z"/></symbol>
<symbol id="i-tv" viewBox="0 0 24 24"><path d="M3 6h18v13H3zM8 3l4 3 4-3"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><path d="M10 3a7 7 0 1 0 4.5 12.3L21 22l1-1-6.5-6.5A7 7 0 0 0 10 3zm0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10z"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 4-6 8-6s8 2 8 6z"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 21S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 13-9 13z"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.3L5.8 21.5 7 14.5l-5-5 7-1z"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M12 2a6 6 0 0 0-6 6v5l-2 3h16l-2-3V8a6 6 0 0 0-6-6zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3z"/></symbol>
<symbol id="i-chart" viewBox="0 0 24 24"><path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"/></symbol>
<symbol id="i-setting" viewBox="0 0 24 24"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 4l-2-1 1-2-2-2-2 1-1-2h-2l-1 2-2-1-2 2 1 2-2 1v2l2 1-1 2 2 2 2-1 1 2h2l1-2 2 1 2-2-1-2 2-1z"/></symbol>
</svg>`;
fs.writeFileSync(path.join(dir, 'icons.svg'), iconSprite, 'utf8');
console.log('assets generated');
