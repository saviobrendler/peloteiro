// Gera ferramentas/trofeus-lista.json: todos os troféus e prêmios que o jogo pode dar, com a chave usada pela interface.
// Chaves: liga:<id da liga>, copa:<nome>, comp:<nome>, premio:<id>.
import { writeFileSync } from 'node:fs';
import { LIGAS, CONTINENTAIS, TORNEIO_SELECOES } from '../dados.js';

const PAIS_EN = { BRA: 'Brazil', ARG: 'Argentina', URU: 'Uruguay', COL: 'Colombia', CHI: 'Chile', PAR: 'Paraguay', ECU: 'Ecuador', PER: 'Peru', BOL: 'Bolivia', VEN: 'Venezuela',
  MEX: 'Mexico', USA: 'United States', ENG: 'England', ESP: 'Spain', ITA: 'Italy', GER: 'Germany', FRA: 'France', POR: 'Portugal', NED: 'Netherlands', BEL: 'Belgium',
  TUR: 'Turkey', SCO: 'Scotland', AUT: 'Austria', SUI: 'Switzerland', GRE: 'Greece', CRO: 'Croatia', KSA: 'Saudi Arabia', JPN: 'Japan' };
const itens = [];
for (const l of LIGAS) {
  itens.push({ chave: `liga:${l.id}`, nome: l.nome, tipo: 'liga', pais: PAIS_EN[l.pais], divisao: l.div, dica: `trophy of the ${l.nome} (${PAIS_EN[l.pais]}, division ${l.div})` });
  if (l.copa) itens.push({ chave: `copa:${l.copa}`, nome: l.copa, tipo: 'copa', pais: PAIS_EN[l.pais], dica: `trophy of the national cup of ${PAIS_EN[l.pais]} (${l.copa})` });
}
for (const [conf, [princ, sec]] of Object.entries(CONTINENTAIS)) {
  if (conf === 'CAF') continue; // o jogo não tem clubes africanos
  itens.push({ chave: `comp:${princ}`, nome: princ, tipo: 'continental', dica: `trophy of the ${conf} main club competition (${princ})` });
  if (sec) itens.push({ chave: `comp:${sec}`, nome: sec, tipo: 'continental', dica: `trophy of the ${conf} secondary club competition (${sec})` });
}
itens.push({ chave: 'comp:Copa do Mundo de Clubes da FIFA', nome: 'Copa do Mundo de Clubes da FIFA', tipo: 'mundial', dica: 'FIFA Club World Cup trophy (new trophy used from 2025)' });
itens.push({ chave: 'comp:Copa do Mundo', nome: 'Copa do Mundo', tipo: 'selecoes', dica: 'FIFA World Cup Trophy' });
for (const [conf, nome] of Object.entries(TORNEIO_SELECOES)) itens.push({ chave: `comp:${nome}`, nome, tipo: 'selecoes', dica: `trophy of the ${nome} (${conf} national teams)` });
itens.push({ chave: 'comp:Ouro Olímpico', nome: 'Ouro Olímpico', tipo: 'olimpico', dica: 'Olympic gold medal (football)' });
const premios = [
  ['bola', 'Bola de Ouro', "Ballon d'Or trophy"],
  ['chuteira', 'Chuteira de Ouro', 'European Golden Shoe trophy'],
  ['luva', 'Troféu Yashin', 'Yashin Trophy (best goalkeeper, Ballon d\'Or ceremony)'],
  ['jovem', 'Troféu Kopa', 'Kopa Trophy (best young player, Ballon d\'Or ceremony)'],
  ['craqueCopa', 'Bola de Ouro da Copa do Mundo', 'FIFA World Cup Golden Ball award'],
];
for (const [id, nome, dica] of premios) itens.push({ chave: `premio:${id}`, nome, tipo: 'premio', dica });
writeFileSync(new URL('./trofeus-lista.json', import.meta.url), JSON.stringify(itens, null, 2) + '\n');
console.log(itens.length, 'itens');
