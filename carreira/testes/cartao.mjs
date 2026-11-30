// Gera o cartão de compartilhar de uma carreira jogada pelo motor e salva como PNG.
// Uso: node testes/cartao.mjs <url> <arquivo.png>
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire('D:/Downloads/prospect/rio-corrida/package.json');
const puppeteer = require('puppeteer-core');
const [URL_JOGO = 'http://127.0.0.1:5352/carreira/', SAIDA = 'cartao.png'] = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.emulate(puppeteer.KnownDevices['iPhone 13']);
const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
await page.goto(URL_JOGO, { waitUntil: 'networkidle0' });
await page.evaluate(async () => {
  const M = await import('./motor.js');
  let st = M.novaCarreira({ sobrenome: 'Sampaio', numero: 9, pe: 'D', pais: 'BRA', pos: 'CA', modo: 'normal', seed: 'cartao-7', traco: 'matador' });
  while (!st.fim) {
    if (st.momento) { st = M.resolverMomento(st, true); continue; }
    const d = st.decisao;
    const notas = d.opcoes.map((o) => (o.clube ? M.CLUBES[o.clube].forca + (o.chips.some((c) => c.t === 'Titular') ? 6 : 0) : o.tipo === 'aposentar' ? -99 : 0));
    st = M.escolher(st, d.tipo === 'evento' ? 0 : notas.indexOf(Math.max(...notas)));
  }
  localStorage.setItem('pc-carreira:v1', JSON.stringify(st));
});
await page.goto(URL_JOGO + '#teste', { waitUntil: 'networkidle0' });
await page.reload({ waitUntil: 'networkidle0' });
const dados = await page.evaluate(() => window.__teste.gerarCartao());
writeFileSync(SAIDA, Buffer.from(dados.split(',')[1], 'base64'));
console.log('cartão salvo', SAIDA, 'erros:', erros);
await browser.close();
