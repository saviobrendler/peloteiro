// Abre a decisão de um jogador veterano (para ver o botão de aposentar), um evento de posição e a camisa da criação com nome longo.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('D:/Downloads/prospect/rio-corrida/package.json');
const puppeteer = require('puppeteer-core');
const [URL_JOGO = 'http://127.0.0.1:5352/carreira/', PASTA = './veterano', APARELHO = 'iphone'] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
if (APARELHO === 'pc') await page.setViewport({ width: 1440, height: 900 }); else await page.emulate(puppeteer.KnownDevices['iPhone 13']);
const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
await page.goto(URL_JOGO + '#teste', { waitUntil: 'networkidle0' });
// Jogador veterano: joga até uma janela de mercado com a opção de aposentar.
const ok = await page.evaluate(async () => {
  const M = await import('./motor.js');
  for (let s = 0; s < 40; s++) {
    let st = M.novaCarreira({ sobrenome: 'Sampaio', numero: 9, pe: 'D', pais: 'BRA', pos: 'PD', modo: 'normal', seed: 'vet' + s, traco: 'aco' });
    while (!st.fim) {
      if (st.momento) { st = M.resolverMomento(st, true); continue; }
      if (st.jogador.idade >= 33 && st.decisao.opcoes.some((o) => o.tipo === 'aposentar')) { window.__teste.abrir(st); return true; }
      st = M.escolher(st, 0);
    }
  }
  return false;
});
await espera(1200);
await page.screenshot({ path: `${PASTA}/veterano-decisao.png` });
await page.evaluate(() => document.querySelector('.aposentar-btn')?.click()); await espera(300);
await page.screenshot({ path: `${PASTA}/veterano-confirmar.png` });
// Evento de posição.
await page.evaluate(async () => {
  const M = await import('./motor.js');
  for (let s = 0; s < 200; s++) {
    let st = M.novaCarreira({ sobrenome: 'Sampaio', numero: 9, pe: 'D', pais: 'BRA', pos: 'PE', modo: 'normal', seed: 'pos' + s, traco: 'aco' });
    while (!st.fim) {
      if (st.momento) { st = M.resolverMomento(st, true); continue; }
      if (st.decisao.tipo === 'evento' && ['ponta-para-centro', 'faltas', 'perna-ruim'].includes(st.decisao.id)) { window.__teste.abrir(st); return; }
      st = M.escolher(st, 0);
    }
  }
});
await espera(1200);
await page.screenshot({ path: `${PASTA}/evento-posicao.png` });
// Camisa da criação com nome longo.
await page.evaluate(() => { window.__teste.criar(); });
await espera(300);
await page.focus('#sobrenome'); await page.keyboard.type('Vasconcelos');
await espera(200); await page.screenshot({ path: `${PASTA}/criacao-nome-longo.png` });
console.log('veterano encontrado:', ok, '| erros:', erros);
await browser.close();
