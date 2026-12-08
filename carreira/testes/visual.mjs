// Mostra o lance decisivo (pênalti, falta e defesa) em celular pequeno, celular comum e PC, para conferência visual.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('D:/Downloads/prospect/rio-corrida/package.json');
const puppeteer = require('puppeteer-core');
const [URL_JOGO = 'http://127.0.0.1:5352/carreira/', PASTA = './visual', APARELHO = 'iphone'] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
if (APARELHO === 'pc') await page.setViewport({ width: 1440, height: 900 });
else await page.emulate(puppeteer.KnownDevices[APARELHO === 'pequeno' ? 'iPhone SE' : 'iPhone 13']);
const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto(URL_JOGO + '#teste', { waitUntil: 'networkidle0' });
await page.evaluate(async () => { const M = await import('./motor.js'); const st = M.novaCarreira({ sobrenome: 'Sampaio', numero: 10, pe: 'D', pais: 'BRA', pos: 'CA', modo: 'normal', seed: 'vis', traco: 'aco' }); st.clube = 'flamengo-bra'; window.__teste.usarCarreira(st); });
const tocar = async (sel) => { const b = await page.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await page.mouse.click(b[0], b[1]); };
const continuar = async () => { await page.waitForSelector('.momento .btn.btn-primario:not([disabled])', { timeout: 5000 }); await page.click('.momento .btn.btn-primario'); await espera(200); };
// Pênalti numa final continental, contra o Al-Hilal.
await page.evaluate(() => { window.__teste.momento({ k: 'cont', comp: 'Champions League da Ásia', adversario: 'Al-Hilal', advId: 'al-hilal-ksa', meuId: 'flamengo-bra', meuNome: 'Flamengo', fase: 'Final', tipo: 'penalti', facil: false, ovr: 84, desfecho: ['Campeão!', 'Vice'] }); });
await espera(900); await page.screenshot({ path: `${PASTA}/penalti-1.png` });
await tocar('.alvo[data-a="1"]'); await espera(300); await page.screenshot({ path: `${PASTA}/penalti-2-mira.png` });
await page.click('#chutar'); await espera(300); await page.screenshot({ path: `${PASTA}/penalti-3-voo.png` });
await espera(1100); await page.screenshot({ path: `${PASTA}/penalti-4-resultado.png` });
console.log('pênalti:', await page.$eval('#res', (e) => e.textContent), '/', await page.$eval('#res-sub', (e) => e.textContent));
await continuar();
// Falta na última rodada da liga.
await page.evaluate(() => { window.__teste.momento({ k: 'liga', modo: 'titulo', comp: 'Brasileirão', adversario: 'Palmeiras', advId: 'palmeiras-bra', meuId: 'flamengo-bra', meuNome: 'Flamengo', fase: 'Última rodada', aposta: 'Quem vencer leva o título.', tipo: 'falta', facil: false, ovr: 84, desfecho: ['Campeão!', 'Vice'] }); });
await espera(900); await page.screenshot({ path: `${PASTA}/falta-1.png` });
const lado = await page.evaluate(() => (document.querySelector('#barreira g').getAttribute('transform').includes('212') ? 1 : 0));
await tocar(`.alvo[data-a="${lado}"]`);
await tocar('.ctl button[data-c="' + (lado ? 1 : -1) + '"]'); await tocar('.ctl button[data-c="' + (lado ? 1 : -1) + '"]');
await espera(300); await page.screenshot({ path: `${PASTA}/falta-2-mira.png` });
await page.click('#chutar'); await espera(1500); await page.screenshot({ path: `${PASTA}/falta-3-resultado.png` });
console.log('falta:', await page.$eval('#res', (e) => e.textContent), '/', await page.$eval('#res-sub', (e) => e.textContent));
await continuar();
// Goleiro defendendo pela seleção.
await page.evaluate(() => { window.__teste.momento({ k: 'sel', sel: true, comp: 'Copa do Mundo 2034', adversario: 'Argentina', advId: 'ARG', meuId: 'BRA', meuNome: 'Brasil', fase: 'Final', tipo: 'defesa', facil: false, ovr: 84 }); });
await espera(1300); await page.screenshot({ path: `${PASTA}/defesa-1.png` });
await page.evaluate(() => document.querySelector('#lados button').click());
await espera(1400); await page.screenshot({ path: `${PASTA}/defesa-2.png` });
await continuar();
// Nada pode passar da tela.
console.log('largura da página:', await page.evaluate(() => document.documentElement.scrollWidth), '/', await page.evaluate(() => innerWidth));
console.log(erros.length ? 'ERROS: ' + erros.join(' | ') : 'sem erros');
await browser.close();
