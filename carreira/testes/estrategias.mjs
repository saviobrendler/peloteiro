// Compara estilos de escolha para ver se as decisões têm trocas de verdade (nenhum estilo deve dominar).
import { novaCarreira, escolher, resolverMomento, CLUBES, totais } from '../motor.js';
import { PAISES } from '../dados.js';

const N = Number(process.argv[2] || 300);
const posicoes = ['ZAG', 'LE', 'VOL', 'MC', 'MEI', 'PE', 'PD', 'CA', 'GOL'];
const paises = Object.keys(PAISES);
const estilos = {
  'clube mais forte': (o) => CLUBES[o.clube].forca,
  'sempre titular': (o) => (o.perfil.papel === 'titular' ? 100 : 0) + CLUBES[o.clube].forca / 10,
  equilibrado: (o) => o.perfil.minutos * 0.4 + o.perfil.titulos * 0.3 + o.perfil.vitrine * 0.3,
  'no impulso': null,
};
for (const [nome, nota] of Object.entries(estilos)) {
  let rr = 99; const rnd = () => ((rr = (rr * 1103515245 + 12345) % 2147483648) / 2147483648);
  const r = { nota: 0, pico: 0, bolas: 0, comBola: 0, tit: 0, sel: 0, copa: 0, lances: 0, semLance: 0 };
  for (let i = 0; i < N; i++) {
    const seed = 'est' + i;
    let st = novaCarreira({ sobrenome: 'X', numero: 9, pe: 'D', pais: paises[i % paises.length], pos: posicoes[i % posicoes.length], modo: 'normal', seed, traco: 'aco' });
    while (!st.fim) {
      if (st.momento) { st = resolverMomento(st, rnd() < 0.6); continue; }
      const d = st.decisao;
      let idx = 0;
      if (d.tipo !== 'evento' && d.tipo !== 'rapida') {
        const v = d.opcoes.map((o) => (o.tipo === 'aposentar' ? (st.jogador.ovr < 66 ? 1e9 : -1e9) : !nota ? rnd() : o.perfil ? nota(o) : 0));
        idx = v.indexOf(Math.max(...v));
      } else idx = Math.floor(rnd() * d.opcoes.length);
      st = escolher(st, idx);
    }
    const nb = st.premios.filter((p) => p.id === 'bola').length; if (nb) r.comBola++;
    r.lances += st.momentosUsados; if (st.momentosUsados < 3) r.semLance++;
    r.nota += st.nota.nota; r.pico += st.nota.pico; r.bolas += st.premios.filter((p) => p.id === 'bola').length;
    r.tit += st.trofeus.length; r.sel += st.selecao.jogos; r.copa += st.trofeus.filter((t) => t.tipo === 'copaMundo').length;
  }
  console.log(nome.padEnd(18), 'nota', (r.nota / N).toFixed(1), '| auge', (r.pico / N).toFixed(1), '| títulos', (r.tit / N).toFixed(1),
    '| Bolas', (r.bolas / N).toFixed(2), '| jogos pela seleção', (r.sel / N).toFixed(0), '| Copas', (r.copa / N).toFixed(2), '| com Bola', Math.round(r.comBola / N * 100) + '%', '| lances', (r.lances / N).toFixed(1), '| <3 lances', Math.round(r.semLance / N * 100) + '%');
}
