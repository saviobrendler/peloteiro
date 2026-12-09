// Mostra cada tipo de lance decisivo (pênalti, falta, cara a cara, cabeceio, passe, carrinho e defesa)
// em celular pequeno, celular comum e PC, para conferência visual.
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
const continuar = async () => { await page.waitForSelector('.momento .btn.btn-primario:not([disabled])', { timeout: 9000 }); await page.click('.momento .btn.btn-primario'); await espera(200); };
const resultado = async (nome) => console.log(`${nome}:`, await page.$eval('#res', (e) => e.textContent), '/', await page.$eval('#res-sub', (e) => e.textContent));
// Para a marca dentro da faixa (espera ela passar por lá).
const naFaixa = async () => page.waitForFunction(() => {
  const z = document.querySelector('#zona').getBoundingClientRect(); const mk = document.querySelector('#marca').getBoundingClientRect();
  const x = mk.left + mk.width / 2; return x > z.left + z.width * 0.3 && x < z.right - z.width * 0.3;
}, { polling: 'raf', timeout: 8000 });
const base = { meuId: 'flamengo-bra', meuNome: 'Flamengo', facil: false, ovr: 84 };
const abrir = (m) => page.evaluate((x) => { window.__teste.momento(x); }, { ...base, ...m });

// Pênalti numa final continental, com pressão alta e o rival do outro lado.
await abrir({ k: 'cont', comp: 'Champions League da Ásia', adversario: 'Al-Hilal', advId: 'al-hilal-ksa', fase: 'Final', tipo: 'penalti', pressao: 0.85, rival: { nome: 'Lucas Vidal', grupo: 'ATA', pais: 'ARG' }, desfecho: ['Campeão!', 'Vice'] });
await espera(900); await page.screenshot({ path: `${PASTA}/penalti-1.png` });
await tocar('.alvo[data-a="1"]'); await espera(300); await page.screenshot({ path: `${PASTA}/penalti-2-mira.png` });
await naFaixa(); await page.click('#chutar'); await espera(300); await page.screenshot({ path: `${PASTA}/penalti-3-voo.png` });
await espera(1200); await page.screenshot({ path: `${PASTA}/penalti-4-resultado.png` }); await resultado('pênalti'); await continuar();

// Falta na última rodada da liga: só canto e força.
await abrir({ k: 'liga', modo: 'titulo', comp: 'Brasileirão', adversario: 'Palmeiras', advId: 'palmeiras-bra', fase: 'Última rodada', aposta: 'Quem vencer leva o título.', tipo: 'falta', pressao: 0.65, torcida: 'vaia', desfecho: ['Campeão!', 'Vice'] });
await espera(900); await page.screenshot({ path: `${PASTA}/falta-1.png` });
const lado = await page.evaluate(() => (document.querySelector('#barreira g').getAttribute('transform').includes('212') ? 1 : 0));
await tocar(`.alvo[data-a="${lado}"]`); await espera(300); await page.screenshot({ path: `${PASTA}/falta-2-mira.png` });
await naFaixa(); await page.click('#chutar'); await espera(1600); await page.screenshot({ path: `${PASTA}/falta-3-resultado.png` }); await resultado('falta'); await continuar();

// Cara a cara: cavadinha.
await abrir({ k: 'copa', comp: 'Copa do Brasil', adversario: 'Grêmio', advId: 'gremio-bra', fase: 'Final', tipo: 'cara', pressao: 0.5, desfecho: ['Campeão!', 'Vice'] });
await espera(900); await page.screenshot({ path: `${PASTA}/cara-1.png` });
await tocar('.alvo[data-a="1"]'); await naFaixa(); await page.click('#chutar'); await espera(400); await page.screenshot({ path: `${PASTA}/cara-2-voo.png` });
await espera(1400); await page.screenshot({ path: `${PASTA}/cara-3-resultado.png` }); await resultado('cara a cara'); await continuar();

// Cabeceio no escanteio.
await abrir({ k: 'liga', modo: 'queda', comp: 'Brasileirão', adversario: 'Vasco', advId: 'vasco-bra', fase: 'Última rodada', aposta: 'Quem perder cai para a Série B.', tipo: 'cabeca', pressao: 0.6, desfecho: ['Livre da queda', 'Rebaixado'] });
await espera(900); await page.screenshot({ path: `${PASTA}/cabeca-1.png` });
await tocar('.alvo[data-a="2"]'); await espera(700); await page.screenshot({ path: `${PASTA}/cabeca-2-cruzamento.png` });
await naFaixa(); await page.click('#chutar'); await espera(1400); await page.screenshot({ path: `${PASTA}/cabeca-3-resultado.png` }); await resultado('cabeceio'); await continuar();

// Passe para o companheiro livre.
await abrir({ k: 'cont', comp: 'Libertadores', adversario: 'River Plate', advId: 'river-plate-arg', fase: 'Final', tipo: 'passe', pressao: 0.85, desfecho: ['Campeão!', 'Vice'] });
await espera(900); await page.screenshot({ path: `${PASTA}/passe-1.png` });
const livre = await page.evaluate(() => [...document.querySelectorAll('.alvo.comp')].findIndex((g) => g.textContent.includes('Livre')));
await tocar(`.alvo.comp[data-a="${livre}"] ellipse`); await espera(300); await page.screenshot({ path: `${PASTA}/passe-2-escolha.png` });
await naFaixa(); await page.click('#chutar'); await espera(2000); await page.screenshot({ path: `${PASTA}/passe-3-resultado.png` }); await resultado('passe'); await continuar();

// Carrinho do zagueiro.
await abrir({ k: 'liga', modo: 'titulo', comp: 'Brasileirão', adversario: 'Palmeiras', advId: 'palmeiras-bra', fase: 'Última rodada', aposta: 'Quem vencer leva o título.', tipo: 'carrinho', pressao: 0.3, desfecho: ['Campeão!', 'Vice'] });
await espera(900); await page.screenshot({ path: `${PASTA}/carrinho-1.png` });
await espera(700); await naFaixa(); await page.screenshot({ path: `${PASTA}/carrinho-2-bote.png` });
await page.click('#chutar'); await espera(1400); await page.screenshot({ path: `${PASTA}/carrinho-3-resultado.png` }); await resultado('carrinho'); await continuar();

// Goleiro defendendo pela seleção.
await abrir({ k: 'sel', sel: true, comp: 'Copa do Mundo 2034', adversario: 'Argentina', advId: 'ARG', meuId: 'BRA', meuNome: 'Brasil', fase: 'Final', tipo: 'defesa', pressao: 1 });
await espera(1300); await page.screenshot({ path: `${PASTA}/defesa-1.png` });
await page.evaluate(() => document.querySelector('#lados button').click());
await espera(1400); await page.screenshot({ path: `${PASTA}/defesa-2.png` }); await resultado('defesa'); await continuar();

// Nada pode passar da tela.
console.log('largura da página:', await page.evaluate(() => document.documentElement.scrollWidth), '/', await page.evaluate(() => innerWidth));
console.log(erros.length ? 'ERROS: ' + erros.join(' | ') : 'sem erros');
await browser.close();
