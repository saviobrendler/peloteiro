// Joga uma carreira inteira pela interface, num iPhone emulado, e salva capturas de cada etapa.
// Uso: node testes/celular.mjs <url> <pasta-de-capturas>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('D:/Downloads/prospect/rio-corrida/package.json');
const puppeteer = require('puppeteer-core');

const URL_JOGO = process.argv[2] || 'http://127.0.0.1:5352/carreira/';
const PASTA = process.argv[3] || './capturas';
mkdirSync(PASTA, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
const APARELHO = process.argv[4] || 'iphone';
if (APARELHO === 'pc') await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
else if (APARELHO === 'pequeno') await page.emulate(puppeteer.KnownDevices['iPhone SE']);
else await page.emulate(puppeteer.KnownDevices['iPhone 13']);
const erros = [];
page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
page.on('pageerror', (e) => erros.push('pageerror: ' + e.message));
page.on('requestfailed', (r) => erros.push('falhou: ' + r.url()));
let n = 0;
const foto = async (nome) => { n++; await page.screenshot({ path: `${PASTA}/${String(n).padStart(2, '0')}-${nome}.png` }); };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const tocar = async (sel) => { await page.waitForSelector(sel, { visible: true, timeout: 8000 }); if (APARELHO === 'pc') await page.click(sel); else await page.tap(sel); };
const verificar = async (onde) => {
  const r = await page.evaluate(() => {
    const larg = document.documentElement.scrollWidth > innerWidth + 1;
    const pequenos = [...document.querySelectorAll('button, a, input')].filter((e) => {
      const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.height < 40 || b.width < 40) && getComputedStyle(e).visibility !== 'hidden';
    }).map((e) => `${(e.innerText || e.getAttribute('aria-label') || e.className).trim().slice(0, 24)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`);
    const escudosQuebrados = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src);
    return { larg, pequenos: pequenos.slice(0, 6), escudosQuebrados };
  });
  if (r.larg) erros.push(`${onde}: rolagem lateral`);
  if (r.escudosQuebrados.length) erros.push(`${onde}: imagens quebradas ${r.escudosQuebrados.slice(0, 3).join(', ')}`);
  if (r.pequenos.length) console.log(`${onde}: alvos pequenos →`, r.pequenos.join(' | '));
};

await page.goto(URL_JOGO, { waitUntil: 'networkidle0' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle0' });
await foto('capa'); await verificar('capa');
await tocar('[data-acao="nova"]');
await page.type('#sobrenome', 'Sampaio');
await foto('identidade'); await verificar('identidade');
await tocar('#b-av');
await foto('paises'); await verificar('paises');
await tocar('[data-acao="pais"][data-p="BRA"]'); await tocar('#b-av');
await espera(500);
await foto('posicao'); await verificar('posicao');
await tocar(`[data-acao="pos"][data-p="${process.env.POS || 'CA'}"]`); await tocar('#b-av');
await espera(700);
await foto('estilo'); await verificar('estilo');
await tocar('.traco');
await tocar('#b-av');
await espera(600);
await foto('origem'); await verificar('origem');
await tocar(`[data-acao="origem"][data-o="${process.env.ORIGEM || 'varzea'}"]`);
await tocar('#b-av');
await espera(600);
await foto('base'); await verificar('base');

let decisoes = 0; let momentos = 0; let cobrancas = 0; let fotoTemp = false; let fotoEvento = false; let fotoFesta = false;
for (let passo = 0; passo < 160; passo++) {
  await espera(300);
  const estado = await page.evaluate(() => ({
    pular: !!document.querySelector('.pular'), decisao: !!document.querySelector('.dock'), momento: !!document.querySelector('.momento'),
    fim: !!document.querySelector('.fim'), evento: !!document.querySelector('.dock .escolha'),
  }));
  if (estado.fim) break;
  const temFesta = await page.$('.festa');
  if (temFesta) { if (!fotoFesta) { await espera(700); await foto('festa'); fotoFesta = true; } await page.evaluate(() => document.querySelector('.festa')?.click()); continue; }
  // Pênalti ou falta: quem bate? Alterna entre bater e deixar para o cobrador.
  if (await page.$('.pre-lance .pl-op')) {
    cobrancas++;
    await espera(500); await foto(`quem-bate-${cobrancas}`); await verificar('quem-bate');
    const deixar = cobrancas % 2 === 0;
    await tocar(`.pre-lance .pl-op.${deixar ? 'deixar' : 'bater'}`);
    if (deixar) { await page.waitForSelector('.pre-lance .pl-res .btn', { visible: true, timeout: 6000 }); await espera(300); await foto(`cobrador-${cobrancas}`); await tocar('.pre-lance .pl-res .btn'); }
    continue;
  }
  if (estado.momento) {
    momentos++;
    if (await page.$('.momento.treino')) console.log('treino:', await page.evaluate(() => document.querySelector('.m-clima.treino')?.textContent));
    await espera(900);
    await foto(`momento-${momentos}`);
    const chutar = await page.$('#chutar');
    if (chutar) {
      // Escolhe um alvo (canto ou companheiro), se houver; o carrinho não tem alvo.
      const alvos = await page.$$eval('.alvo', (l) => l.map((e) => e.dataset.a));
      if (alvos.length) await tocar(`.alvo[data-a="${alvos[Math.floor(Math.random() * alvos.length)]}"]${(await page.$('.alvo.comp')) ? ' ellipse' : ''}`);
      await espera(1100 + Math.random() * 900); if (await page.$('#chutar:not([disabled])')) await chutar.click(); await espera(2600);
    } else { await espera(1250); await page.evaluate(() => { const l = document.querySelector('#lados'); if (l && l.style.visibility !== 'hidden') l.querySelectorAll('button')[Math.floor(Math.random() * 3)].click(); }); await espera(1800); }
    await espera(900); await foto(`momento-${momentos}-resultado`);
    await page.waitForSelector('.momento .btn.btn-primario:not([disabled])', { timeout: 9000 });
    await tocar('.momento .btn.btn-primario');
    continue;
  }
  if (estado.pular && !fotoTemp && decisoes >= 2) { await espera(900); await foto('revelando'); fotoTemp = true;
    console.log('revelando:', await page.evaluate(() => ({ cartoes: document.querySelectorAll('#quadro .q-linha.cheia').length, idades: document.querySelector('.carta-ovr b')?.textContent, hud: document.querySelector('.carta-dados')?.textContent }))); }
  if (estado.pular) { if (decisoes >= 5) await page.evaluate(() => document.querySelector('.pular')?.click()); continue; }
  if (estado.decisao) {
    decisoes++;
    if (decisoes === 2 || (estado.evento && !fotoEvento)) { await foto(estado.evento ? 'evento' : 'decisao'); await verificar('decisao'); if (estado.evento) fotoEvento = true; }
    if (decisoes === 4) {
      await page.evaluate(() => document.querySelector('.dock').style.display = 'none');
      await foto('feed-temporadas'); await verificar('feed');
      const clicar = (sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
      await clicar('#quadro .q-linha.cheia'); await espera(500); await foto('folha-temporada');
      await page.evaluate(() => document.querySelector('.folha-corpo').scrollTo(0, 900)); await espera(200); await foto('folha-selecao-ano');
      await clicar('[data-acao="fechar"]');
      await clicar('[data-acao="ver-vitrine"]'); await espera(400); await foto('vitrine'); await clicar('[data-acao="fechar"]');
      await clicar('[data-acao="ver-mundo"]'); await espera(400); await foto('mundo'); await clicar('[data-acao="fechar"]');
      await page.evaluate(() => document.querySelector('.dock').style.display = '');
    }
    // Oferta pede dois toques: o primeiro marca, o segundo confirma.
    const ehOferta = await page.evaluate(() => { const e = document.querySelector('.dock .oferta, .dock .escolha'); e.click(); return e.classList.contains('oferta'); });
    if (ehOferta) {
      if (decisoes === 3) { await espera(300); await foto('oferta-marcada'); }
      await page.evaluate(() => document.querySelector('.dock .assinar').click());
    }
  }
}
await espera(2500);
await foto('fim'); await verificar('fim');
await page.evaluate(() => window.scrollTo(0, 900)); await espera(300); await foto('fim-vitrine');
await page.evaluate(() => document.querySelector('.historia-bola')?.scrollIntoView({ block: 'center' })); await espera(300); await foto('fim-historia-bola');
await page.evaluate(() => document.querySelector('.historia')?.scrollIntoView({ block: 'start' })); await espera(300); await foto('fim-sua-historia'); await verificar('historia');
console.log('história:', await page.evaluate(() => document.querySelector('.historia-bola p')?.textContent));
console.log(JSON.stringify({ decisoes, momentos, cobrancas, erros }, null, 1));
await browser.close();
