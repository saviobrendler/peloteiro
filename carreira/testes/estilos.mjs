// Mostra a etapa "Seu estilo" para algumas posições, para conferir que as cartas batem com a posição.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('D:/Downloads/prospect/rio-corrida/package.json');
const puppeteer = require('puppeteer-core');
const [URL_JOGO = 'http://127.0.0.1:5352/carreira/', PASTA = './estilos'] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.emulate(puppeteer.KnownDevices['iPhone 13']);
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto(URL_JOGO, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await page.evaluate(() => document.querySelector('[data-acao="nova"]').click());
await page.type('#sobrenome', 'Sampaio');
await page.evaluate(() => document.querySelector('#b-av').click());
await page.evaluate(() => document.querySelector('[data-acao="pais"][data-p="BRA"]').click());
await page.evaluate(() => document.querySelector('#b-av').click());
for (const pos of ['ZAG', 'GOL', 'CA']) {
  await page.evaluate((p) => document.querySelector(`[data-acao="pos"][data-p="${p}"]`).click(), pos);
  await page.evaluate(() => document.querySelector('#b-av').click());
  await espera(300);
  const cartas = await page.evaluate(() => [...document.querySelectorAll('.traco b')].map((b) => b.textContent));
  console.log(pos, '→', cartas.join(' | '));
  await page.screenshot({ path: `${PASTA}/estilo-${pos}.png` });
  await page.evaluate(() => document.querySelector('[data-acao="recuar"]').click());
  await espera(200);
}
console.log('erros:', erros);
await browser.close();
