// Mede o topo da distribuição jogando de forma "esperta" (pesando minutos, títulos e vitrine).
import { novaCarreira, escolher, resolverMomento } from '../motor.js';
import { PAISES } from '../dados.js';
const N = Number(process.argv[2] || 300); const paises = Object.keys(PAISES);
const pos = ['CA', 'PE', 'PD', 'MEI', 'MC', 'ZAG', 'LE', 'GOL'];
const r = { b3: 0, b1: 0, n80: 0, t20: 0, notas: [] };
for (let i = 0; i < N; i++) {
  let st = novaCarreira({ sobrenome: 'X', numero: 9, pe: 'D', pais: paises[i % paises.length], pos: pos[i % pos.length], modo: 'normal', seed: 'topo' + i, traco: 'aco' });
  while (!st.fim) {
    if (st.momento) { st = resolverMomento(st, true); continue; }
    const d = st.decisao; let idx = 0;
    if (d.tipo !== 'evento') { const v = d.opcoes.map((o) => (o.tipo === 'aposentar' ? -1e9 : o.perfil ? o.perfil.minutos * 0.4 + o.perfil.titulos * 0.3 + o.perfil.vitrine * 0.3 : 0)); idx = v.indexOf(Math.max(...v)); }
    st = escolher(st, idx);
  }
  const b = st.premios.filter((p) => p.id === 'bola').length;
  if (b >= 1) r.b1++; if (b >= 3) r.b3++; if (st.nota.nota >= 80) r.n80++; if (st.trofeus.length >= 20) r.t20++; r.notas.push(st.nota.nota);
}
r.notas.sort((a, b) => a - b);
console.log(`com Bola: ${(100 * r.b1 / N).toFixed(1)}% | 3+ Bolas: ${(100 * r.b3 / N).toFixed(1)}% | nota 80+: ${(100 * r.n80 / N).toFixed(1)}% | 20+ títulos: ${(100 * r.t20 / N).toFixed(1)}% | mediana ${r.notas[N >> 1]} | p90 ${r.notas[Math.floor(N * 0.9)]}`);
