// Builds the profile README images (hero and footer) in Pallo's visual language.
// Each image is an SVG with HTML inside a foreignObject, Geist embedded as base64,
// rendered in a light and a dark variant. Run: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "assets");
mkdirSync(out, { recursive: true });

const b64 = (p) => readFileSync(join(root, "brand", p)).toString("base64");
const FONT_SANS = b64("geist.woff2");
const FONT_MONO = b64("geist-mono.woff2");
const AVATAR = b64("tyrese.png");

// Tokens copied from pallo.studio (app.css), light and dark.
const THEMES = {
  light: {
    page: "#ffffff", inset: "#fafafa", tray: "#f5f5f5", card: "#ffffff",
    border: "#ececec", borderStrong: "#e2e2e2", text: "#1d1d1d", text2: "#6b6b6b",
    fade: "#8a8a8a", text3: "#a1a1a1", accent: "#296ff0", accentLight: "#5e9beb", accentTint: "#eaf1fe",
    accentText: "#2159c0", accentLine: "#d3e1fc", violet: "#6d5bd0",
    canvas: "#f4f4f5", dot: "#d4d4d8", skeleton: "#1d1d1d", skeletonSoft: "#e4e4e7",
    toast: "#1d1d1d", toastText: "#ffffff", shadow: "0 1px 2px rgba(0,0,0,.04), 0 8px 24px rgba(0,0,0,.05)",
  },
  dark: {
    page: "#0b0b0c", inset: "#111113", tray: "#151517", card: "#19191c",
    border: "#26262a", borderStrong: "#313136", text: "#ededef", text2: "#a1a1a8",
    fade: "#8c8c93", text3: "#6c6c73", accent: "#2f74f2", accentLight: "#6fa0f7", accentTint: "#13213d",
    accentText: "#8fb6ff", accentLine: "#223a6b", violet: "#7d6ce2",
    canvas: "#101012", dot: "#2b2b30", skeleton: "#ededef", skeletonSoft: "#303035",
    toast: "#2a2a2f", toastText: "#ededef", shadow: "0 1px 2px rgba(0,0,0,.3), 0 8px 24px rgba(0,0,0,.35)",
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const LOGO = (size, color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"><circle cx="8" cy="12" r="7" fill="${color}"/><path d="M16.5 5a7 7 0 0 1 0 14z" fill="${color}"/></svg>`;
const ARROW = (color) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>`;

function svg(w, h, t, body, extraCss = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<foreignObject x="0" y="0" width="${w}" height="${h}">
<div xmlns="http://www.w3.org/1999/xhtml" class="root">
<style>
@font-face{font-family:"Geist";src:url(data:font/woff2;base64,${FONT_SANS}) format("woff2");font-weight:100 900}
@font-face{font-family:"Geist Mono";src:url(data:font/woff2;base64,${FONT_MONO}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
.root{width:${w}px;height:${h}px;font-family:"Geist",ui-sans-serif,system-ui,sans-serif;color:${t.text};-webkit-font-smoothing:antialiased;overflow:hidden;position:relative}
.mono{font-family:"Geist Mono",ui-monospace,Menlo,monospace}
.dots{background-color:${t.canvas}}
.sel{position:relative;display:inline-block;outline:2px solid ${t.accent};outline-offset:2px}
.sel i{position:absolute;width:11px;height:11px;background:${t.page};border:2px solid ${t.accent}}
.sel .tl{left:-8px;top:-8px}.sel .tr{right:-8px;top:-8px}.sel .bl{left:-8px;bottom:-8px}.sel .br{right:-8px;bottom:-8px}
.dim{position:absolute;left:50%;transform:translateX(-50%);bottom:-46px;background:${t.accent};color:#fff;font-size:17px;line-height:1;padding:6px 9px;border-radius:7px;letter-spacing:0;white-space:nowrap}
${extraCss}
</style>
${body}
</div>
</foreignObject>
</svg>`;
}

// ---------- Hero ----------
function hero(t) {
  const code = [
    [["v", "export const "], ["t", "tyrese"], ["f", " = {"]],
    [["f", "  based: "], ["s", '"London"'], ["f", ","]],
    [["f", "  studio: "], ["s", '"Pallo"'], ["f", ","]],
    [["f", "  stack: ["], ["s", '"React"'], ["f", ", "], ["s", '"Go"'], ["f", ", "], ["s", '"Convex"'], ["f", "],"]],
    [["f", "  cares: "], ["s", '"speed, clarity"'], ["f", ","]],
    [["f", "};"]],
  ];
  const tok = { v: t.violet, t: t.text, f: t.fade, s: t.accentText };
  const lines = code
    .map((l, i) => `<div class="ln"><span class="no">${i + 1}</span><span>${l.map(([k, s]) => `<span style="color:${tok[k]}">${esc(s).replace(/ /g, "&#160;")}</span>`).join("")}</span></div>`)
    .join("");

  return svg(1280, 1010, t, `
<div class="top">
  <div class="badge"><span class="now">Now</span><span>running Pallo Studio</span></div>
  <h1>Hey, I'm Tyrese.<br/>I design and build <span class="sel">products<i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i><span class="dim mono">{{DIM}}</span></span>.</h1>
  <p class="sub">Indie software engineer and product builder. Most of my work lives in React, Go and Convex, with a strong focus on performance and maintainability.</p>
  <div class="who"><img src="data:image/png;base64,${AVATAR}"/><span><b>Tyrese</b>, London. Founder of Pallo, Rivo and InfraHost.</span></div>
</div>
<div class="board dots">
  <div class="frame f1"><div class="lbl mono"><span>Product / Dashboard</span><span>1440 × 1024</span></div>
    <div class="page"><div class="sk-row"><div class="pill-sk"></div></div>
      <div class="grid"><div class="cardsk"><b></b><s></s></div><div class="cardsk"><b></b><s></s></div><div class="cardsk wide"><b></b><s></s><s class="s2"></s></div></div></div></div>
  <div class="frame f2"><div class="lbl mono acc"><span>Website / Home</span><span>1440 × 1024</span></div>
    <div class="page sel2"><div class="nav"><span class="sq"></span><span class="bar"></span><span class="links"><s></s><s></s><s></s></span><span class="btn"></span></div>
      <div class="h1a"></div><div class="h1b"></div><div class="pa"></div><div class="pb"></div></div></div>
  <div class="frame f3"><div class="lbl mono"><span>Code / tyrese.ts</span><span></span></div>
    <div class="ed"><div class="tab mono"><span>tyrese.ts</span></div><div class="code mono">${lines}</div></div></div>
  <div class="toast"><span class="ok"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>Deployed <span class="dimt">in 38s</span></div>
  <div class="fade"></div>
</div>`, `
.root{background:transparent}
.top{display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:40px}
.badge{display:inline-flex;align-items:center;gap:12px;padding:6px 18px 6px 6px;border:1.5px solid ${t.border};border-radius:999px;background:${t.card};font-size:21px;color:${t.text}}
.now{background:${t.accentTint};color:${t.accentText};font-weight:600;padding:6px 14px;border-radius:999px}
h1{margin-top:40px;font-size:92px;line-height:1.04;font-weight:600;letter-spacing:-0.048em}
.sub{margin-top:66px;max-width:900px;font-size:28px;line-height:1.45;color:${t.text2};letter-spacing:-0.01em}
.who{margin-top:34px;display:flex;align-items:center;gap:14px;font-size:22px;color:${t.text2};letter-spacing:-0.01em}
.who img{width:52px;height:52px;border-radius:999px;border:3px solid ${t.page};box-shadow:0 0 0 1.5px ${t.border}}
.who b{color:${t.text};font-weight:600}
.board{position:absolute;left:0;right:0;top:660px;height:350px;border-radius:32px 32px 0 0;border:1.5px solid ${t.border};border-bottom:0;overflow:hidden}
.frame{position:absolute;top:44px}
.lbl{display:flex;justify-content:space-between;font-size:16px;color:${t.text3};margin-bottom:10px}
.lbl.acc{color:${t.accentText}}
.page{background:${t.card};border:1.5px solid ${t.border};height:400px;position:relative}
.f1{left:-120px;width:500px}
.f2{left:420px;width:560px}
.f3{left:1020px;width:420px}
.sel2{border:2px solid ${t.accent}}
.sk-row{display:flex;justify-content:flex-end;padding:22px}
.pill-sk{width:120px;height:34px;border-radius:999px;border:1.5px solid ${t.border}}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:0 22px}
.cardsk{border:1.5px solid ${t.border};border-radius:14px;padding:22px;height:110px}
.cardsk.wide{grid-column:span 2}
.cardsk b{display:block;width:110px;height:16px;border-radius:4px;background:${t.skeleton};margin-top:24px}
.cardsk s{display:block;width:60px;height:7px;border-radius:4px;background:${t.skeletonSoft};margin-top:10px}
.nav{display:flex;align-items:center;gap:14px;padding:22px 30px}
.nav .sq{width:20px;height:20px;border-radius:5px;background:${t.accent}}
.nav .bar{width:62px;height:9px;border-radius:5px;background:${t.skeleton}}
.nav .links{margin-left:auto;display:flex;gap:10px}
.nav .links s{width:40px;height:7px;border-radius:4px;background:${t.skeletonSoft}}
.nav .btn{width:92px;height:30px;border-radius:999px;background:${t.skeleton};margin-left:16px}
.h1a,.h1b,.pa,.pb{margin:0 auto;border-radius:8px}
.h1a{width:380px;height:28px;background:${t.skeleton};margin-top:34px}
.h1b{width:300px;height:28px;background:${t.skeleton};margin-top:10px}
.pa{width:320px;height:8px;background:${t.skeletonSoft};margin-top:30px}
.pb{width:250px;height:8px;background:${t.skeletonSoft};margin-top:10px}
.ed{background:${t.card};border:1.5px solid ${t.border};border-right:0;height:400px}
.tab{height:44px;border-bottom:1.5px solid ${t.border};display:flex;align-items:flex-end;padding-left:20px;font-size:15px}
.tab span{border-bottom:2px solid ${t.text};padding-bottom:10px}
.code{padding-top:16px;font-size:16px}
.ln{display:flex;height:30px;align-items:center;white-space:nowrap}
.no{width:34px;text-align:right;color:${t.text3};margin-right:20px}
.toast{position:absolute;left:820px;top:262px;display:flex;align-items:center;gap:10px;background:${t.toast};color:${t.toastText};font-size:19px;font-weight:600;padding:13px 20px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.18)}
.toast .ok{width:22px;height:22px;border-radius:7px;background:#16a34a;display:flex;align-items:center;justify-content:center}
.toast .dimt{opacity:.6;margin-left:-4px}
.fade{position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(to bottom,transparent,${t.page === "#ffffff" ? "#ffffff" : "#0d1117"})}
`);
}

// ---------- Footer ----------
// A closing statement, not a card: the logo, one fade-out headline, a hairline.
function footer(t) {
  return svg(1280, 400, t, `
<div class="f">
  <div class="brand">${LOGO(30, t.text)}<b>Pallo</b></div>
  <h2>Design and engineering for startups, <span class="fade">from first call to launch in weeks.</span></h2>
  <div class="foot"><span>Tyrese and Stefano, founders</span><span class="mono">pallo.studio</span></div>
</div>`, `
.f{height:400px;padding:56px 4px 0;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:10px}
.brand b{font-size:28px;font-weight:600;letter-spacing:-0.035em}
h2{margin-top:36px;font-size:68px;line-height:1.03;font-weight:600;letter-spacing:-0.048em;max-width:1120px;text-wrap:balance}
.fade{color:${t.fade}}
.foot{margin-top:auto;height:72px;border-top:1px solid ${t.border};display:flex;align-items:center;justify-content:space-between;font-size:20px;color:${t.text2};letter-spacing:-0.01em}
.foot .mono{font-size:18px}`);
}

const files = [];
for (const [mode, t] of Object.entries(THEMES)) {
  const put = (name, s) => { const p = join(out, `${name}-${mode}.svg`); writeFileSync(p, s); files.push(p); };
  put("hero", hero(t));
  put("footer", footer(t));
}

// Measure the selected word in a real browser and write its size into the hero label,
// the way the site labels its selection box.
// Needs playwright-core (npm i -D playwright-core) and a Chromium from `npx playwright install chromium`.
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright-core")); }
catch { ({ chromium } = createRequire("/root/fleet/package.json")("playwright-core")); }
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1010 } });
for (const mode of Object.keys(THEMES)) {
  const p = join(out, `hero-${mode}.svg`);
  const src = readFileSync(p, "utf8");
  await page.setContent(`<body style="margin:0">${src.replace(/^<svg /, "<svg ")}</body>`);
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => { const b = document.querySelector(".sel").getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; });
  writeFileSync(p, src.replace("{{DIM}}", `${r[0]} × ${r[1]}`));
}
await browser.close();
console.log(`wrote ${files.length} files`);
