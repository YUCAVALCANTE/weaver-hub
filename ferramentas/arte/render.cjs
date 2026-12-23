// Fotografa uma lista de SVGs de uma vez só: node render.cjs lista.json   ([{ html, png, w, h, escala, transparente }])
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const lista = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const b = await chromium.launch();
  for (const k of lista) {
    const p = await b.newPage({ viewport: { width: k.w, height: k.h }, deviceScaleFactor: k.escala });
    await p.goto('file://' + k.html); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: k.png, omitBackground: k.transparente });
    await p.close();
  }
  await b.close();
})();
