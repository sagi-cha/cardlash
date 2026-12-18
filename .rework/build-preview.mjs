// Builds .rework/index.html from the reworked card data (run with: node .rework/build-preview.mjs).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import ts from 'typescript';

const dir = dirname(fileURLToPath(import.meta.url));

function loadTs(file) {
  const src = readFileSync(join(dir, file), 'utf8');
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const module = { exports: {} };
  new Function('exports', 'module', js)(module.exports, module);
  return module.exports;
}

const { CARDS, CARD_IDS } = loadTs('cards.ts');
const { CARD_ART, CARD_DESC_HTML, PILL_INFO, PILL_ICON_SVG, TYPE_PALETTE } = loadTs('cardArt.ts');

const ids = Object.keys(CARDS);
if (ids.length !== 63) throw new Error(`Expected 63 cards, found ${ids.length}`);
for (const id of ids) {
  if (!CARD_IDS.includes(id)) throw new Error(`Missing from CARD_IDS: ${id}`);
  if (!CARD_ART[id]) throw new Error(`Missing art: ${id}`);
  if (!CARD_DESC_HTML[id]) throw new Error(`Missing desc: ${id}`);
  if (!PILL_INFO[id]) throw new Error(`Missing pill: ${id}`);
  if (!PILL_ICON_SVG[PILL_INFO[id].icon]) throw new Error(`Missing pill icon: ${id}`);
}
const missing = [...Object.keys(CARD_ART), ...Object.keys(CARD_DESC_HTML), ...Object.keys(PILL_INFO), ...CARD_IDS]
  .filter(k => !CARDS[k]);
if (missing.length) throw new Error(`Extra ids: ${[...new Set(missing)].join(', ')}`);

const pal = TYPE_PALETTE;
const cardsHtml = ids.map(id => {
  const c = CARDS[id];
  const pill = PILL_INFO[id];
  const [c1, c2, c3] = pal[c.type];
  return `<div class="card card--${c.type}" data-card="${id}" style="--c1:${c1};--c2:${c2};--c3:${c3}">
  <div class="card__cost">${c.cost}</div>
  <div class="card__frame">
    <div class="card__art">${CARD_ART[id]}</div>
    <div class="card__title">${c.name}</div>
    <div class="card__desc"><span>${CARD_DESC_HTML[id]}</span></div>
  </div>
  <div class="card__pill"><span class="card__pill-icon">${PILL_ICON_SVG[pill.icon]}</span><span>${pill.value}</span></div>
</div>`;
}).join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cardlash card rework — 63 cards</title>
<style>
  body{margin:0;padding:28px;background:#12142a;color:#eaedf9;font-family:system-ui,Segoe UI,sans-serif}
  h1{font-size:22px;margin:0 0 4px}
  p{margin:0 0 22px;color:#a9b1e0;font-size:14px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:26px 18px}
  .card{position:relative;width:176px;height:246px;justify-self:center;font-size:17.6px;border-radius:.82em;padding:.55em;display:flex;flex-direction:column;background:linear-gradient(165deg,var(--c1) 0%,var(--c2) 55%,var(--c3) 100%);border:2px solid rgba(255,255,255,.35);box-shadow:0 12px 28px rgba(0,0,0,.72),inset 0 1px 0 rgba(255,255,255,.35);color:#fff}
  .card--attack{--edge:#df665f;--cost1:#ff7676;--cost2:#991b1b;--art1:#7f1d1d;--art2:#240709;--pill1:#992227;--pill2:#5c1216;--pill-edge:#ea7872}
  .card--skill{--edge:#63a9f2;--cost1:#60b8ff;--cost2:#1d4ed8;--art1:#2563eb;--art2:#0b1c38;--pill1:#225c9e;--pill2:#123663;--pill-edge:#6cb4fa}
  .card--power{--edge:#ecc05e;--cost1:#fde073;--cost2:#a16207;--art1:#855e1a;--art2:#2b1d06;--pill1:#8c631c;--pill2:#52390e;--pill-edge:#f0c96e}
  .card--instant{--edge:#5fe0d0;--cost1:#7ff0e4;--cost2:#0f766e;--art1:#155e5e;--art2:#062020;--pill1:#176b6b;--pill2:#0d3f3f;--pill-edge:#6ee7dc}
  .card--aside{--c1:#2b6e48;--c2:#173d27;--c3:#0b2014;--edge:#63d68f;--cost1:#7fe0a0;--cost2:#1e7d46;--art1:#1e6e42;--art2:#081c10;--pill1:#2b7a4b;--pill2:#17402a;--pill-edge:#7fe0a0}
  .card__frame{position:relative;width:100%;height:100%;flex:1;min-height:0;border-radius:.5em;border:1.5px solid rgba(255,224,145,.55);background:rgba(10,12,22,.26);display:flex;flex-direction:column;overflow:hidden}
  .card__cost{position:absolute;top:-.62em;left:-.62em;z-index:6;width:2.33em;height:2.33em;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.23em;font-weight:900;line-height:1;color:#fff;background:radial-gradient(circle at 32% 28%,var(--cost1),var(--cost2) 75%);border:2px solid #ffe5a3;box-shadow:0 4px 10px rgba(0,0,0,.75),inset 0 2px 3px rgba(255,255,255,.45);text-shadow:0 1px 3px rgba(0,0,0,.85)}
  .card__art{height:5.9em;margin:.34em .34em 0;flex:none;position:relative;border-radius:.34em;border:1.5px solid rgba(255,228,160,.38);overflow:hidden;box-shadow:inset 0 0 14px rgba(0,0,0,.55);background:radial-gradient(circle at 50% 50%,var(--art1) 0%,var(--art2) 100%)}
  .card__art svg{width:100%;height:100%;display:block}
  .card__title{padding:.42em .25em .34em;text-align:center;font-size:.86em;font-weight:900;letter-spacing:.035em;line-height:1.1;text-transform:uppercase;color:#fff;text-shadow:0 1.5px 3px rgba(0,0,0,.9);border-bottom:1.5px solid rgba(255,220,130,.4);background:linear-gradient(180deg,rgba(0,0,0,.18),rgba(0,0,0,.42));white-space:nowrap;overflow:hidden}
  .card__desc{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:.1em .4em .5em;overflow:hidden;font-size:.8em;font-weight:600;line-height:1.18;color:#eaedf9;text-shadow:0 1px 2px rgba(0,0,0,.85);background:rgba(8,10,18,.25)}
  .card__desc span{display:block;max-width:100%}
  .card__desc b{font-weight:900;color:#fff}
  .card__pill{position:absolute;bottom:-.45em;left:50%;transform:translateX(-50%);z-index:6;display:flex;align-items:center;gap:.32em;padding:.24em .85em .24em .62em;border-radius:.48em;font-size:.9em;font-weight:900;color:#fff;background:linear-gradient(180deg,var(--pill1),var(--pill2));border:1.5px solid var(--pill-edge);box-shadow:0 4px 10px rgba(0,0,0,.75);white-space:nowrap}
  .card__pill-icon svg{width:1em;height:1em;display:block}
</style>
</head>
<body>
<h1>Cardlash — reworked cards (${ids.length})</h1>
<p>Side-by-side preview from .rework card data. Hover a card to enlarge its icon and text.</p>
<div class="grid">
${cardsHtml}
</div>
</body>
</html>
`;

writeFileSync(join(dir, 'index.html'), html);
console.log(`Wrote .rework/index.html with ${ids.length} cards.`);
