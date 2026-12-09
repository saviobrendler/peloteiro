// Compara as origens: nenhuma deve dominar. Mostra também idolatria, traição e o tom da imprensa.
import { novaCarreira, escolher, resolverMomento, ORIGENS, nivelIdolo } from '../motor.js';
import { PAISES } from '../dados.js';
const N = Number(process.argv[2] || 200);
const posicoes = ['ZAG', 'LE', 'VOL', 'MC', 'MEI', 'PE', 'PD', 'CA', 'GOL'];
const paises = Object.keys(PAISES);
for (const origem of [...Object.keys(ORIGENS), null]) {
  let rr = 7; const rnd = () => ((rr = (rr * 1103515245 + 12345) % 2147483648) / 2147483648);
  const r = { nota: 0, comBola: 0, idolo: 0, lenda: 0, cap: 0, traicao: 0, bom: 0, ruim: 0, neutro: 0, ver: { bom: 0, neutro: 0, ruim: 0 }, pico: 0, rapEx: 0 };
  for (let i = 0; i < N; i++) {
    let st = novaCarreira({ sobrenome: 'X', numero: 9, pe: 'D', pais: paises[i % paises.length], pos: posicoes[i % posicoes.length], modo: 'normal', seed: 'or' + i, traco: 'aco', origem });
    while (!st.fim) {
      if (st.momento) { st = resolverMomento(st, rnd() < 0.6); continue; }
      const d = st.decisao; let idx = 0;
      if (d.id === 'exClube') r.rapEx++;
      if (d.tipo !== 'evento' && d.tipo !== 'rapida') {
        const v = d.opcoes.map((o) => (o.tipo === 'aposentar' ? (st.jogador.ovr < 66 ? 1e9 : -1e9) : o.perfil ? o.perfil.minutos * 0.4 + o.perfil.titulos * 0.3 + o.perfil.vitrine * 0.3 + rnd() * 20 : 0));
        idx = v.indexOf(Math.max(...v));
      } else idx = Math.floor(rnd() * d.opcoes.length);
      st = escolher(st, idx);
    }
    r.nota += st.nota.nota; r.pico += st.nota.pico; if (st.premios.some((p) => p.id === 'bola')) r.comBola++;
    const nv = Object.keys(st.idolatria).map((id) => nivelIdolo(st, id));
    if (nv.includes('idolo') || nv.includes('lenda')) r.idolo++; if (nv.includes('lenda')) r.lenda++;
    if ((st.capitaes || []).length) r.cap++; if (st.traicao) r.traicao++;
    for (const k of ['bom', 'ruim', 'neutro']) r[k] += st.imprensa[k];
    r.ver[st.veredito.tom]++;
  }
  const pc = (x) => Math.round(x / N * 100) + '%';
  const tot = r.bom + r.ruim + r.neutro;
  console.log((origem || 'sem origem').padEnd(11), 'nota', (r.nota / N).toFixed(1), '| auge', (r.pico / N).toFixed(1), '| Bola', pc(r.comBola), '| ídolo', pc(r.idolo), '| lenda', pc(r.lenda), '| capitão', pc(r.cap), '| traição', pc(r.traicao),
    '| manchetes +', Math.round(r.bom / tot * 100) + '% −', Math.round(r.ruim / tot * 100) + '%', '| veredito +', pc(r.ver.bom), '=', pc(r.ver.neutro), '−', pc(r.ver.ruim), '| reencontros', (r.rapEx / N).toFixed(2));
}
