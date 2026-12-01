// Joga carreiras inteiras sem interface para achar erros e medir o equilíbrio.
// Uso: node testes/simular.mjs [quantidade] [modo]
import { novaCarreira, escolher, resolverMomento, CLUBES, totais, contarTrofeus, FAIXAS, tracosOferecidos } from '../motor.js';
import { PAISES } from '../dados.js';

const N = Number(process.argv[2] || 600);
const MODO = process.argv[3] || 'normal';
const posicoes = ['GOL', 'ZAG', 'LE', 'LD', 'VOL', 'MC', 'ME', 'MD', 'MEI', 'PE', 'PD', 'CA'];
const paises = Object.keys(PAISES);
let rr = 12345; const rnd = () => ((rr = (rr * 1103515245 + 12345) % 2147483648) / 2147483648);

const est = { pico: [], nota: [], faixas: {}, bolas: 0, carreirasComBola: 0, ucl: 0, copa: 0, decisoes: [], idadesFim: {}, erros: 0, momentos: [], sel: 0, eventos: {}, tipoDecisao: {}, premios: {}, gols: [], ms: [] };
for (let i = 0; i < N; i++) {
  const t0 = performance.now();
  try {
    const seed = 'teste' + i;
    const pais = rnd() < 0.4 ? 'BRA' : paises[Math.floor(rnd() * paises.length)];
    const pos = posicoes[Math.floor(rnd() * posicoes.length)];
    let st = novaCarreira({ sobrenome: 'Teste', numero: 10, pe: 'D', pais, pos, modo: MODO, seed, traco: tracosOferecidos(seed, pos)[Math.floor(rnd() * 3)] });
    let passos = 0;
    while (!st.fim && passos < 80) {
      passos++;
      if (st.momento) { est.momentos.push(1); st = resolverMomento(st, rnd() < 0.6); continue; }
      const d = st.decisao;
      if (!d) throw new Error('sem decisão e sem fim');
      est.tipoDecisao[d.tipo] = (est.tipoDecisao[d.tipo] || 0) + 1;
      if (d.tipo === 'evento') est.eventos[d.id] = (est.eventos[d.id] || 0) + 1;
      // Robô: prefere o clube mais forte em que joga como titular ou rotação.
      let idx = 0;
      if (d.tipo !== 'evento') {
        const notas = d.opcoes.map((o) => {
          if (o.tipo === 'aposentar') return st.jogador.ovr < 66 ? 999 : -999;
          if (!o.clube) return 0;
          const papel = o.chips.find((c) => ['Titular', 'Rotação', 'Banco', 'Reserva'].includes(c.t));
          const bonusPapel = !papel ? 0 : papel.t === 'Titular' ? 6 : papel.t === 'Rotação' ? 3 : -6;
          return CLUBES[o.clube].forca + bonusPapel + rnd() * 2;
        });
        idx = notas.indexOf(Math.max(...notas));
      } else idx = Math.floor(rnd() * d.opcoes.length);
      st = escolher(st, idx);
    }
    if (!st.fim) throw new Error('carreira não terminou');
    est.decisoes.push(passos);
    est.pico.push(st.nota.pico);
    est.nota.push(st.nota.nota);
    est.faixas[st.nota.faixa] = (est.faixas[st.nota.faixa] || 0) + 1;
    const b = st.premios.filter((p) => p.id === 'bola').length; est.bolas += b; if (b) est.carreirasComBola++;
    for (const p of st.premios) est.premios[p.id] = (est.premios[p.id] || 0) + 1;
    est.ucl += st.trofeus.filter((t) => t.tipo === 'ucl').length;
    est.copa += st.trofeus.filter((t) => t.tipo === 'copaMundo').length;
    est.sel += st.selecao.jogos > 0 ? 1 : 0;
    est.gols.push(totais(st).gols);
    const idade = st.jogador.idade; est.idadesFim[idade] = (est.idadesFim[idade] || 0) + 1;
    JSON.stringify(st); contarTrofeus(st);
  } catch (e) { est.erros++; if (est.erros <= 3) console.error(e); }
  est.ms.push(performance.now() - t0);
}
const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const pct = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(a.length * p)];
console.log(`modo ${MODO}, ${N} carreiras, erros ${est.erros}`);
console.log('decisões por carreira (mediana):', med(est.decisoes), '| ms por carreira (mediana):', med(est.ms).toFixed(0));
console.log('pico de OVR: p10', pct(est.pico, 0.1), 'mediana', med(est.pico), 'p90', pct(est.pico, 0.9), 'máx', Math.max(...est.pico));
console.log('nota: p10', pct(est.nota, 0.1), 'mediana', med(est.nota), 'p90', pct(est.nota, 0.9), 'máx', Math.max(...est.nota));
console.log('faixas:', Object.fromEntries(FAIXAS.map(([, f]) => [f, est.faixas[f] || 0])));
console.log('carreiras com Bola de Ouro:', (100 * est.carreirasComBola / N).toFixed(1) + '%', '| Bolas no total:', est.bolas);
console.log('Champions por carreira:', (est.ucl / N).toFixed(2), '| Copas do Mundo por carreira:', (est.copa / N).toFixed(3), '| jogaram pela seleção:', (100 * est.sel / N).toFixed(0) + '%');
console.log('gols na carreira (mediana):', med(est.gols), '| momentos decisivos por carreira:', (est.momentos.length / N).toFixed(2));
console.log('prêmios:', est.premios);
console.log('tipos de decisão:', est.tipoDecisao);
console.log('idade no fim:', est.idadesFim);
console.log('eventos:', Object.keys(est.eventos).length, 'tipos diferentes');
