// Convierte los SVG de marca/imprimir/fuentes en PDF (imprenta) y PNG (300 dpi).
// Lo llama marca/generar.py. Necesita Node con Playwright y Chromium.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const FONTS = "https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..800;1,125,800&display=block";
const MM = 96 / 25.4;          // px CSS por mm
const DPI300 = 300 / 96;       // factor para exportar a 300 dpi

const page = (w, h, inner, transparent) => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${FONTS}">
<style>@page{size:${w}mm ${h}mm;margin:0}html,body{margin:0;padding:0;background:${transparent ? "transparent" : "#fff"}}
.pg{width:${w}mm;height:${h}mm;overflow:hidden;break-after:page}.pg:last-child{break-after:auto}svg{display:block}</style>
</head><body>${inner}</body></html>`;

const listo = async (p) => {
  const ok = await p.evaluate(async () => {
    const fams = ["400 10px Archivo", "700 10px Archivo", "italic 800 expanded 10px Archivo"];
    await Promise.all(fams.map((f) => document.fonts.load(f)));
    await document.fonts.ready;
    return fams.every((f) => document.fonts.check(f));
  });
  if (!ok) console.warn("  aviso: alguna fuente no cargó; revisa la conexión a internet");
  await p.waitForTimeout(150);
};

(async () => {
  const man = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const b = await chromium.launch();

  for (const job of man.pdf) {
    const p = await b.newPage();
    const inner = job.svgs.map((f) => `<div class="pg">${fs.readFileSync(f, "utf8")}</div>`).join("");
    await p.setContent(page(job.w, job.h, inner), { waitUntil: "networkidle" });
    await listo(p);
    await p.pdf({ path: job.out, width: `${job.w}mm`, height: `${job.h}mm`, printBackground: true });
    console.log("PDF ", path.basename(job.out));
    await p.close();
  }

  for (const job of man.png) {
    const ctx = await b.newContext({ viewport: { width: Math.ceil(job.w * MM), height: Math.ceil(job.h * MM) }, deviceScaleFactor: DPI300 });
    const p = await ctx.newPage();
    await p.setContent(page(job.w, job.h, `<div class="pg">${fs.readFileSync(job.svg, "utf8")}</div>`, job.transparent), { waitUntil: "networkidle" });
    await listo(p);
    const opts = { path: job.out, omitBackground: !!job.transparent };
    if (job.crop) { const [x, y, w, h] = job.crop; opts.clip = { x: x * MM, y: y * MM, width: w * MM, height: h * MM }; }
    else opts.clip = { x: 0, y: 0, width: job.w * MM, height: job.h * MM };
    await p.screenshot(opts);
    console.log("PNG ", path.basename(job.out));
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
