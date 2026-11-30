// Gera os ícones PNG do app a partir de icones/icone.svg usando o Chrome instalado.
// Uso: node ferramentas/icones.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire('D:/Downloads/prospect/rio-corrida/package.json');
const puppeteer = require('puppeteer-core');
const raiz = fileURLToPath(new URL('..', import.meta.url));
const svg = readFileSync(raiz + 'icones/icone.svg', 'utf8');
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
for (const t of [180, 192, 512]) {
  await page.setViewport({ width: t, height: t });
  await page.setContent(`<html><body style="margin:0;background:#06110d">${svg.replace('<svg ', `<svg width="${t}" height="${t}" `)}</body></html>`);
  await page.screenshot({ path: `${raiz}icones/icone-${t}.png`, omitBackground: false });
}
await browser.close();
console.log('ícones gerados');
