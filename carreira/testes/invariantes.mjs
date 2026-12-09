// Joga muitas carreiras e confere regras que nunca podem quebrar. Lista cada problema encontrado.
import { novaCarreira, escolher, resolverMomento, CLUBES, tetoEstimado, metasCumpridas, perfilOferta, contarTrofeus, contarPremios } from '../motor.js';
import { PAISES, POSICOES } from '../dados.js';

const N = Number(process.argv[2] || 300);
const problemas = new Map();
const anota = (tipo, det) => { if (!problemas.has(tipo)) problemas.set(tipo, { n: 0, ex: det }); problemas.get(tipo).n++; };
const posicoes = Object.keys(POSICOES);
const paises = Object.keys(PAISES);
let rr = 7; const rnd = () => ((rr = (rr * 1103515245 + 12345) % 2147483648) / 2147483648);

for (const modo of ['normal', 'intensa', 'expressa']) {
  for (let i = 0; i < N; i++) {
    const seed = `inv-${modo}-${i}`;
    let st;
    try {
      st = novaCarreira({ sobrenome: 'Teste', numero: 1 + (i % 99), pe: 'E', pais: paises[i % paises.length], pos: posicoes[i % posicoes.length], modo, seed, traco: ['matador', 'garcom', 'joia', 'tardio', 'aco', 'frio', 'midia', 'pavio', 'cria'][i % 9], origem: ['filho', 'varzea', 'europa', 'bruto', null][i % 5] });
      let passos = 0;
      while (!st.fim && passos++ < 90) {
        if (st.momento) { st = resolverMomento(st, rnd() < 0.5); continue; }
        const d = st.decisao;
        if (!d) { anota('sem decisão nem fim', seed); break; }
        if (!d.opcoes.length) anota('decisão sem opções', `${seed} ${d.tipo}`);
        for (const o of d.opcoes) {
          if (o.clube && !CLUBES[o.clube]) anota('oferta com clube inexistente', `${seed} ${o.clube}`);
          if (o.perfil) for (const k of ['minutos', 'titulos', 'vitrine']) if (!(o.perfil[k] >= 0 && o.perfil[k] <= 100)) anota(`perfil ${k} fora de 0..100`, `${seed} ${o.perfil[k]}`);
          if (/undefined|NaN|null/.test(`${o.rotulo} ${o.titulo} ${o.sub}`)) anota('texto quebrado na opção', `${seed}: ${o.titulo} | ${o.sub}`);
        }
        if (/undefined|NaN|null/.test(`${d.titulo} ${d.texto}`)) anota('texto quebrado na decisão', `${seed}: ${d.titulo} | ${d.texto}`);
        if (d.tipo !== 'evento' && d.opcoes.filter((o) => o.clube && o.tipo !== 'ficar' && o.tipo !== 'voltar' && o.tipo !== 'definitivo').some((o) => o.clube === st.clube)) anota('oferta do próprio clube', seed);
        const t = tetoEstimado(st);
        if (!(t.min <= t.max) || t.min < 40 || t.max > 99) anota('teto incoerente', `${seed} ${JSON.stringify(t)}`);
        const idx = Math.floor(rnd() * d.opcoes.length);
        st = escolher(st, idx);
        if (st.resultadoEvento && /undefined|NaN/.test(st.resultadoEvento.texto)) anota('resultado de evento quebrado', `${seed}: ${st.resultadoEvento.texto}`);
      }
      if (!st.fim) anota('carreira não terminou', seed);
      for (const t of st.temporadas) {
        for (const k of ['jogos', 'gols', 'ast', 'ovrDepois', 'posicao']) if (!Number.isFinite(t[k]) || t[k] < 0) anota(`temporada.${k} inválido`, `${seed} ${t[k]}`);
        if (t.ovrDepois < 40 || t.ovrDepois > 99) anota('OVR fora de 40..99', `${seed} ${t.ovrDepois}`);
        if (t.gols > t.jogos * 2.5) anota('gols demais por jogo', `${seed} ${t.gols}/${t.jogos}`);
        if (!t.bola || t.bola.length !== 3) anota('pódio da Bola de Ouro incompleto', seed);
        if (!t.selecaoAno || t.selecaoAno.length !== 11) anota('Seleção do Ano sem 11', `${seed} ${t.selecaoAno?.length}`);
        if (!CLUBES[t.clube]) anota('temporada com clube inexistente', seed);
        for (const x of t.trofeus) if (!x.comp || !x.tipo) anota('troféu sem nome/tipo', `${seed} ${JSON.stringify(x)}`);
        if (t.sel.jogos && !t.sel.convocado) anota('jogos pela seleção sem convocação', seed);
      }
      const json = JSON.stringify(st);
      if (/NaN|Infinity/.test(json)) anota('NaN/Infinity no estado salvo', seed);
      if (!(st.nota.nota >= 0 && st.nota.nota <= 100)) anota('nota fora de 0..100', `${seed} ${st.nota.nota}`);
      metasCumpridas(st); contarTrofeus(st); contarPremios(st); perfilOferta(st, st.clube);
      const nomes = [...st.trofeus.map((x) => x.comp), ...st.premios.map((p) => p.nome)];
      for (const n of nomes) if (/undefined|NaN| da da | do do /.test(n)) anota('nome de troféu/prêmio quebrado', `${seed}: ${n}`);
    } catch (e) { anota('exceção', `${seed}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  }
}
if (!problemas.size) console.log(`nenhum problema em ${N * 3} carreiras`);
for (const [tipo, { n, ex }] of problemas) console.log(`${tipo}: ${n}x  ex.: ${ex}`);
