// Motor da carreira. Puro: não toca no DOM. Cada temporada usa um sorteio derivado da semente,
// então a mesma semente com as mesmas escolhas dá sempre a mesma carreira (Carreira do Dia).
import {
  LIGAS, PAISES, ANO_INICIAL, CONTINENTAIS, TORNEIO_SELECOES, ANOS_COPA, ANOS_CONTINENTAL,
  ANOS_MUNDIAL_CLUBES, POSICOES, TAXAS, NOMES,
} from './dados.js';
import { EVENTOS } from './eventos.js';

export const VERSAO = 1;
export const MODOS = {
  intensa: { nome: 'Intensa', k: 1, eventos: [7, 9], tolerancia: 2, texto: 'Decisão a cada temporada' },
  normal: { nome: 'Normal', k: 2, eventos: [5, 6], tolerancia: 1, texto: 'Decisão a cada 2 temporadas' },
  expressa: { nome: 'Expressa', k: 3, eventos: [3, 4], tolerancia: 1, texto: 'Decisão a cada 3 temporadas' },
};
export const IDADE_FIM = 40;
export const MAX_MOMENTOS = 6;
// Lances garantidos: o 1º até os 20 anos, o 2º até os 24 e o 3º até os 28.
export const MOMENTOS_GARANTIDOS = [20, 24, 28];

// ---------- sorteio ----------
export function hash(txt) {
  let h = 0x811c9dc5;
  for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
export function rngDe(...partes) {
  let s = hash(partes.join('|')) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const entre = (r, a, b) => a + (b - a) * r();
const inteiro = (r, a, b) => Math.floor(entre(r, a, b + 1));
const escolha = (r, lista) => lista[Math.floor(r() * lista.length)];
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
function normal(r) { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); }
function gumbel(r) { let u = 0; while (!u) u = r(); return -Math.log(-Math.log(u)); }
function sortearPeso(r, itens, peso) {
  const ps = itens.map(peso); const total = ps.reduce((a, b) => a + b, 0);
  if (!total) return itens[0];
  let x = r() * total;
  for (let i = 0; i < itens.length; i++) { x -= ps[i]; if (x <= 0) return itens[i]; }
  return itens[itens.length - 1];
}
function embaralhar(r, lista) { const l = [...lista]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }

// ---------- mundo ----------
export const slug = (nome, pais) => nome.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + pais.toLowerCase();

export const CLUBES = {};
export const LIGA = {};
for (const l of LIGAS) {
  const conf = PAISES[l.pais] ? PAISES[l.pais][2] : 'UEFA';
  LIGA[l.id] = { ...l, conf, ids: [] };
  for (const [nome, forca, wiki] of l.clubes) {
    const id = slug(nome, l.pais);
    CLUBES[id] = { id, nome, forca, wiki, liga: l.id, pais: l.pais, conf };
    LIGA[l.id].ids.push(id);
  }
  delete LIGA[l.id].clubes;
}
// Canadá joga a MLS.
const LIGA_DO_PAIS = { CAN: 'MLS' };
for (const l of LIGAS) if (l.div === 1) LIGA_DO_PAIS[l.pais] = l.id;
const LIGAS_TOP = new Set(['ENG1', 'ESP1', 'ITA1', 'GER1', 'FRA1']);
const EXTRAS_SELECOES = {
  CONCACAF: [['Costa Rica', 64], ['Panamá', 66], ['Jamaica', 62], ['Honduras', 60], ['El Salvador', 56]],
  AFC: [['Catar', 64], ['Iraque', 62], ['Uzbequistão', 66], ['Emirados Árabes', 60]],
  CAF: [['Tunísia', 70], ['Mali', 70], ['África do Sul', 66], ['RD Congo', 68]],
};

export const nomePais = (cod) => (PAISES[cod] ? PAISES[cod][0] : cod);
export const bandeira = (cod) => (PAISES[cod] ? PAISES[cod][1] : null);
const forcaSelecao = (cod) => (PAISES[cod] ? PAISES[cod][3] : 60);
export const corteSelecao = (cod) => Math.round(57 + (forcaSelecao(cod) - 40) * 0.55);
const grupo = (pos) => POSICOES[pos].grupo;

function ligaDe(st, id) { return (st.ligaDe && st.ligaDe[id]) || CLUBES[id].liga; }
function idsDaLiga(st, ligaId) {
  const base = LIGA[ligaId].ids.filter((id) => ligaDe(st, id) === ligaId);
  for (const [id, l] of Object.entries(st.ligaDe || {})) if (l === ligaId && !base.includes(id)) base.push(id);
  return base;
}
export function infoClube(st, id) {
  const c = CLUBES[id]; const l = LIGA[ligaDe(st, id)];
  return { ...c, ligaId: l.id, ligaNome: l.nome, div: l.div };
}

// ---------- jogador ----------
export function papelDe(delta) {
  if (delta >= -2) return 'titular';
  if (delta >= -6) return 'rotacao';
  if (delta >= -10) return 'opcao';
  return 'reserva';
}
export const PAPEIS = {
  titular: { nome: 'Titular', curto: 'Titular', share: [0.82, 0.97], fGol: 1, fCresc: 1.15, peso: 0.32 },
  rotacao: { nome: 'Rotação', curto: 'Rotação', share: [0.5, 0.72], fGol: 0.85, fCresc: 1, peso: 0.15 },
  opcao: { nome: 'Opção no banco', curto: 'Banco', share: [0.25, 0.45], fGol: 0.7, fCresc: 0.8, peso: 0.05 },
  reserva: { nome: 'Reserva', curto: 'Reserva', share: [0.03, 0.18], fGol: 0.5, fCresc: 0.55, peso: 0 },
};
const ORDEM_PAPEL = ['reserva', 'opcao', 'rotacao', 'titular'];

export function valorMercado(ovr, idade) {
  const base = Math.min(250, 0.1 * Math.exp((ovr - 50) * 0.19));
  const f = idade <= 19 ? 1.5 : idade <= 23 ? 1.3 : idade <= 27 ? 1 : idade <= 29 ? 0.8 : idade <= 31 ? 0.55 : idade <= 33 ? 0.35 : 0.2;
  return Math.max(0.03, base * f);
}

const TAXA_CRESC = { 15: 0.22, 16: 0.22, 17: 0.22, 18: 0.24, 19: 0.24, 20: 0.24, 21: 0.24, 22: 0.22, 23: 0.2, 24: 0.18, 25: 0.15, 26: 0.12, 27: 0.1, 28: 0.06, 29: 0.03 };
function crescimento(r, p, minutos) {
  // p: { idade, ovr, pot, perfil, pos, inicioDeclinio }
  const desloc = p.perfil === 'precoce' ? 2 : p.perfil === 'tardio' ? -2 : 0;
  const idadeEf = p.idade + desloc;
  const inicio = p.inicioDeclinio ?? ((grupo(p.pos) === 'GOL' ? 32 : 30) + (p.perfil === 'precoce' ? -1 : p.perfil === 'tardio' ? 1 : 0));
  let g = 0;
  if (p.idade < inicio) {
    const taxa = TAXA_CRESC[limitar(idadeEf, 15, 29)] ?? 0;
    const fMin = p.idade < 19 ? 1 : minutos;
    g = Math.max(0, p.pot - p.ovr) * taxa * fMin + normal(r) * 0.9;
    if (p.ovr >= p.pot) g = Math.min(g, 0.4);
  } else {
    const k = p.idade - inicio;
    g = -(0.3 + k * 0.45) + normal(r) * 0.8;
  }
  return g;
}

// ---------- nomes ----------
function nomeInventado(r, pais) {
  const conj = NOMES[PAISES[pais] ? PAISES[pais][4] : 'en'] || NOMES.en;
  return `${escolha(r, conj[0])} ${escolha(r, conj[1])}`;
}
function paisSorteado(r, conf) {
  const lista = Object.keys(PAISES).filter((c) => !conf || PAISES[c][2] === conf);
  return sortearPeso(r, lista, (c) => Math.pow(PAISES[c][3] / 60, 6));
}

// ---------- estrelas do mundo (concorrentes nos prêmios) ----------
const POS_ESTRELAS = ['GOL', 'GOL', 'GOL', 'GOL', 'GOL', 'GOL', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'ZAG', 'LE', 'LE', 'LE', 'LD', 'LD', 'LD',
  'VOL', 'VOL', 'VOL', 'VOL', 'VOL', 'MC', 'MC', 'MC', 'MC', 'MC', 'MC', 'MC', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'MEI', 'ME', 'ME', 'MD', 'MD',
  'PE', 'PE', 'PE', 'PE', 'PE', 'PE', 'PD', 'PD', 'PD', 'PD', 'PD', 'PD', 'CA', 'CA', 'CA', 'CA', 'CA', 'CA', 'CA', 'CA', 'CA', 'CA'];

function clubeParaEstrela(st, r, ovr, idade, atual) {
  const cands = Object.values(CLUBES).filter((c) => c.id !== atual && c.id !== st.clube && LIGA[ligaDe(st, c.id)].div === 1
    && c.forca >= ovr - 5 && c.forca <= ovr + 3);
  const lista = cands.length ? cands : Object.values(CLUBES).filter((c) => c.forca >= 84);
  return sortearPeso(r, lista, (c) => {
    let w = LIGAS_TOP.has(c.liga) ? 6 : c.conf === 'UEFA' ? 1.5 : 1;
    if (idade >= 31 && (c.liga === 'KSA1' || c.liga === 'MLS')) w *= 4;
    // Clube que já tem muitos craques perde atratividade: os prêmios ficam espalhados por mais times.
    const n = (st.mundo?.estrelas || []).filter((e) => e.clube === c.id).length;
    return w * Math.exp(-Math.abs(c.forca - ovr) / 3) / (1 + 0.25 * n * n);
  }).id;
}
function novaEstrela(st, r, pos, idade, ovr, pot) {
  const pais = paisSorteado(r);
  return { id: 'e' + Math.floor(r() * 1e9).toString(36), nome: nomeInventado(r, pais), pais, pos, idade, ovr, pot,
    perfil: r() < 0.15 ? 'precoce' : r() < 0.15 ? 'tardio' : 'normal', clube: clubeParaEstrela(st, r, ovr, idade), bolas: 0 };
}
function criarMundo(st) {
  const r = rngDe(st.seed, 'mundo');
  st.mundo = { estrelas: [], tabelas: {}, historico: [] };
  const estrelas = st.mundo.estrelas;
  for (const pos of POS_ESTRELAS) {
    const idade = inteiro(r, 18, 33);
    let ovr = limitar(Math.round(83 + normal(r) * 3.4 - (idade < 22 ? (22 - idade) * 1.2 : 0)), 76, 93);
    const pot = Math.max(ovr + (idade < 25 ? inteiro(r, 2, 8) : 0), inteiro(r, 84, 94));
    estrelas.push(novaEstrela(st, r, pos, idade, ovr, Math.min(96, pot)));
  }
  // O rival: mesma idade, mesmo setor do campo, outro país, potencial parecido com o seu (um pouco acima).
  const paisRival = (() => { let p; do p = paisSorteado(r); while (p === st.jogador.pais); return p; })();
  const posRival = escolha(r, Object.keys(POSICOES).filter((p) => grupo(p) === grupo(st.jogador.pos)));
  const ligaRival = LIGA_DO_PAIS[paisRival];
  const clubesRival = ligaRival ? [...LIGA[ligaRival].ids].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca).slice(0, 3) : ['benfica-por', 'ajax-ned', 'sporting-por'];
  const rival = { id: 'rival', rival: true, nome: nomeInventado(r, paisRival), pais: paisRival, pos: posRival, idade: 16, ovr: 53,
    pot: limitar(st.jogador.pot + inteiro(r, 0, 4), 82, 94), perfil: 'normal', clube: escolha(r, clubesRival), bolas: 0, gols: 0, ast: 0, jogos: 0, titulos: 0 };
  estrelas.unshift(rival);
}

// ---------- nova carreira ----------
export const TRACOS = {
  matador: { nome: 'Faro de gol', texto: '+18% de gols em todas as competições.', icone: 'alvo' },
  garcom: { nome: 'Visão de jogo', texto: '+22% de assistências.', icone: 'olho' },
  joia: { nome: 'Joia precoce', texto: 'Começa com +5 de OVR, mas o auge chega e passa mais cedo.', icone: 'raio' },
  tardio: { nome: 'Flor tardia', texto: '+5 de potencial, mas demora mais a explodir.', icone: 'broto' },
  aco: { nome: 'Corpo de aço', texto: 'O declínio começa 2 anos depois e lesões são raras.', icone: 'escudo' },
  frio: { nome: 'Sangue frio', texto: 'Mais lances decisivos, mais fáceis e com bem menos pressão.', icone: 'gelo' },
  midia: { nome: 'Estrela da mídia', texto: 'Mais votos na Bola de Ouro e valor de mercado 30% maior.', icone: 'estrela' },
  pavio: { nome: 'Pavio curto', texto: '+3 de OVR agora, mas polêmicas aparecem com frequência.', icone: 'fogo' },
  cria: { nome: 'Cria da casa', texto: 'O gigante do seu país entra nas ofertas de base, e ficar no clube rende mais.', icone: 'casa' },
  // Estilos ligados à posição (são os únicos oferecidos na criação).
  cabeceio: { nome: 'Cabeceio letal', texto: '+15% de gols e mais lances decisivos nas finais.', icone: 'cabeca' },
  velocista: { nome: 'Velocidade explosiva', texto: '+12% de gols e de assistências, e chega primeiro em toda bola.', icone: 'raio' },
  driblador: { nome: 'Drible desconcertante', texto: '+20% de assistências e mais votos na Bola de Ouro.', icone: 'chuteira' },
  maestro: { nome: 'Maestro', texto: 'O time joga em volta de você: mais chances de título.', icone: 'prancheta' },
  chuteLonge: { nome: 'Chute de longe', texto: '+22% de gols de fora da área.', icone: 'mira' },
  bolaParada: { nome: 'Bola parada', texto: 'Mais faltas decisivas nas finais, e elas ficam mais fáceis. +8% de gols.', icone: 'bola' },
  pulmao: { nome: 'Pulmão de aço', texto: 'Joga todos os jogos: o declínio começa 2 anos depois.', icone: 'halter' },
  desarme: { nome: 'Desarme cirúrgico', texto: 'Rouba bolas como ninguém: mais chances de título e vaga garantida.', icone: 'mao' },
  lider: { nome: 'Líder nato', texto: 'Capitão por natureza: titular com mais facilidade e mais votos nos prêmios.', icone: 'faixa' },
  xerife: { nome: 'Xerife da zaga', texto: 'A defesa não cai: muito mais chances de título.', icone: 'estrela' },
  zagGol: { nome: 'Gol de cabeça', texto: 'Perigo na bola parada: gols em dobro para um zagueiro.', icone: 'cabeca' },
  apoio: { nome: 'Apoio ao ataque', texto: 'Lateral que vira ponta: +60% de assistências.', icone: 'seta' },
  marcacao: { nome: 'Marcação implacável', texto: 'O ponta adversário some do jogo: mais chances de título.', icone: 'olho' },
  paredao: { nome: 'Paredão', texto: '+25% de jogos sem sofrer gol e mais chances de título.', icone: 'luva' },
  pegaPenalti: { nome: 'Pegador de pênaltis', texto: 'Mais pênaltis decisivos nas finais, e eles ficam mais fáceis de defender.', icone: 'luva' },
  longevo: { nome: 'Goleiro longevo', texto: 'Reflexos que não envelhecem: o declínio começa 3 anos depois.', icone: 'relogio' },
  reflexo: { nome: 'Reflexo felino', texto: 'Começa com +4 de OVR e mais votos para o Troféu Yashin.', icone: 'raio' },
};
// Cada posição tem o próprio baralho; a criação sorteia 3 cartas dele.
const ESTILOS_POSICAO = {
  CA: ['matador', 'cabeceio', 'frio', 'chuteLonge', 'lider'],
  PE: ['velocista', 'driblador', 'matador', 'frio', 'chuteLonge'],
  PD: ['velocista', 'driblador', 'matador', 'frio', 'chuteLonge'],
  MEI: ['garcom', 'maestro', 'chuteLonge', 'bolaParada', 'driblador'],
  MC: ['garcom', 'maestro', 'pulmao', 'bolaParada', 'chuteLonge'],
  ME: ['garcom', 'velocista', 'driblador', 'bolaParada', 'pulmao'],
  MD: ['garcom', 'velocista', 'driblador', 'bolaParada', 'pulmao'],
  VOL: ['desarme', 'pulmao', 'lider', 'maestro', 'aco'],
  ZAG: ['xerife', 'zagGol', 'lider', 'aco', 'desarme'],
  LE: ['apoio', 'marcacao', 'velocista', 'pulmao', 'lider'],
  LD: ['apoio', 'marcacao', 'velocista', 'pulmao', 'lider'],
  GOL: ['paredao', 'pegaPenalti', 'longevo', 'reflexo', 'lider'],
};
// Efeitos de cada estilo, num lugar só.
const EF_TRACO = {
  matador: { gols: 0.18 }, garcom: { ast: 0.22 }, cabeceio: { gols: 0.15, momentos: 1.3 }, velocista: { gols: 0.12, ast: 0.12, papel: 1 },
  driblador: { ast: 0.2, bola: 2 }, maestro: { time: 1 }, chuteLonge: { gols: 0.22 }, bolaParada: { gols: 0.08, momentos: 1.3, facil: true, falta: true },
  pulmao: { declinio: 2 }, desarme: { time: 0.8, papel: 2 }, lider: { papel: 2, bola: 2 }, xerife: { time: 1.2 }, zagGol: { gols: 1 },
  apoio: { ast: 0.6 }, marcacao: { time: 1 }, paredao: { time: 0.8, jsg: 0.25 }, pegaPenalti: { momentos: 1.3, facil: true }, longevo: { declinio: 3 },
  reflexo: { bola: 2 }, aco: { declinio: 2 }, frio: { momentos: 1.3, facil: true }, midia: { bola: 3 },
};
export const efTraco = (traco, k) => (EF_TRACO[traco] || {})[k] || 0;
function decisaoEstilo(st) {
  const j = st.jogador;
  const ops = tracosOferecidos(`${st.seed}-${st.ano}`, j.pos).filter((t) => t !== 'reflexo');
  const atual = TRACOS[j.traco];
  return {
    tipo: 'estilo', titulo: 'Novo estilo de jogo', icone: 'prancheta',
    texto: `Agora você joga como ${POSICOES[j.pos].nome.toLowerCase()}. Quer adaptar o seu estilo à nova posição?`,
    opcoes: [
      ...ops.map((t) => ({ tipo: 'estilo', traco: t, rotulo: TRACOS[t].nome, titulo: TRACOS[t].nome, sub: TRACOS[t].texto })),
      { tipo: 'manterEstilo', rotulo: 'Manter o estilo atual', titulo: `Manter "${atual ? atual.nome : 'estilo atual'}"`, sub: 'Nada muda' },
    ],
  };
}
export function tracosOferecidos(seed, pos) {
  const r = rngDe(seed, 'tracos', pos || '');
  const baralho = ESTILOS_POSICAO[pos] || Object.keys(EF_TRACO).slice(0, 5);
  return embaralhar(r, baralho).slice(0, 3);
}

// ---------- origem: a história antes dos 16 ----------
// Nenhuma é a melhor: cada uma troca uma vantagem por um peso. A expectativa decide o tom da imprensa.
export const ORIGENS = {
  filho: { nome: 'Filho de ex-craque', icone: 'estrela', expectativa: 'alta',
    texto: 'Seu pai foi ídolo. As portas dos grandes se abrem, mas a comparação vem junto.',
    pros: ['Base só em clubes grandes', '+2 de OVR e mais holofote na Bola de Ouro'], contras: ['A imprensa espera um craque', 'Mais pressão nos lances'] },
  varzea: { nome: 'Revelado na várzea', icone: 'bola', expectativa: 'baixa',
    texto: 'Ninguém te conhecia. Você chegou com fome, e a torcida se enxerga em você.',
    pros: ['Evolui mais rápido até os 22', 'Vira ídolo da torcida mais rápido', 'Menos pressão nos lances'], contras: ['Começa 3 pontos mais fraco', 'Base só em clubes pequenos'] },
  europa: { nome: 'Academia na Europa', icone: 'passaporte', expectativa: 'media',
    texto: 'Saiu de casa aos 12 para uma academia europeia. Formação de ponta, longe dos olhos do seu país.',
    pros: ['Base num clube europeu', 'Evolui mais rápido até os 19'], contras: ['A seleção demora a te chamar', 'Fora da Europa, recomeça do zero com a torcida'] },
  bruto: { nome: 'Talento bruto', icone: 'raio', expectativa: 'alta',
    texto: 'O olheiro disse que nunca viu nada igual. O corpo e a cabeça ainda não acompanham.',
    pros: ['Teto bem mais alto'], contras: ['Lesões e polêmicas aparecem mais', 'A imprensa espera um craque'] },
};
export const EXPECTATIVA = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
const origemDe = (st) => ORIGENS[st.jogador.origem] ? st.jogador.origem : null;

// ---------- clássicos reais ----------
const CLASSICOS_BASE = [
  ['flamengo-bra', 'vasco-bra'], ['flamengo-bra', 'fluminense-bra'], ['flamengo-bra', 'botafogo-bra'], ['fluminense-bra', 'vasco-bra'], ['botafogo-bra', 'vasco-bra'], ['botafogo-bra', 'fluminense-bra'],
  ['corinthians-bra', 'palmeiras-bra'], ['corinthians-bra', 'sao-paulo-bra'], ['palmeiras-bra', 'sao-paulo-bra'], ['santos-bra', 'corinthians-bra'], ['santos-bra', 'palmeiras-bra'], ['santos-bra', 'sao-paulo-bra'],
  ['gremio-bra', 'internacional-bra'], ['atletico-mg-bra', 'cruzeiro-bra'], ['bahia-bra', 'vitoria-bra'], ['athletico-pr-bra', 'coritiba-bra'], ['sport-bra', 'nautico-bra'], ['ceara-bra', 'fortaleza-bra'],
  ['boca-juniors-arg', 'river-plate-arg'], ['racing-arg', 'independiente-arg'], ['rosario-central-arg', 'newell-s-old-boys-arg'], ['estudiantes-arg', 'gimnasia-lp-arg'], ['san-lorenzo-arg', 'huracan-arg'],
  ['penarol-uru', 'nacional-uru'], ['colo-colo-chi', 'universidad-de-chile-chi'], ['olimpia-par', 'cerro-porteno-par'], ['barcelona-sc-ecu', 'emelec-ecu'], ['alianza-lima-per', 'universitario-per'],
  ['atletico-nacional-col', 'independiente-medellin-col'], ['america-mex', 'chivas-mex'], ['america-mex', 'pumas-mex'], ['america-mex', 'cruz-azul-mex'], ['tigres-mex', 'monterrey-mex'],
  ['real-madrid-esp', 'barcelona-esp'], ['real-madrid-esp', 'atletico-de-madrid-esp'], ['sevilla-esp', 'real-betis-esp'], ['athletic-bilbao-esp', 'real-sociedad-esp'], ['barcelona-esp', 'espanyol-esp'], ['valencia-esp', 'levante-esp'],
  ['manchester-city-eng', 'manchester-united-eng'], ['liverpool-eng', 'everton-eng'], ['liverpool-eng', 'manchester-united-eng'], ['arsenal-eng', 'tottenham-eng'], ['chelsea-eng', 'tottenham-eng'],
  ['newcastle-eng', 'sunderland-eng'], ['aston-villa-eng', 'birmingham-city-eng'], ['nottingham-forest-eng', 'derby-county-eng'],
  ['inter-de-milao-ita', 'milan-ita'], ['juventus-ita', 'inter-de-milao-ita'], ['juventus-ita', 'torino-ita'], ['roma-ita', 'lazio-ita'], ['napoli-ita', 'roma-ita'],
  ['bayern-de-munique-ger', 'borussia-dortmund-ger'], ['hamburgo-ger', 'werder-bremen-ger'], ['paris-saint-germain-fra', 'olympique-de-marseille-fra'], ['nice-fra', 'monaco-fra'],
  ['benfica-por', 'porto-por'], ['benfica-por', 'sporting-por'], ['porto-por', 'sporting-por'], ['ajax-ned', 'feyenoord-ned'], ['ajax-ned', 'psv-ned'], ['celtic-sco', 'rangers-sco'],
  ['galatasaray-tur', 'fenerbahce-tur'], ['fenerbahce-tur', 'besiktas-tur'], ['galatasaray-tur', 'besiktas-tur'], ['olympiacos-gre', 'panathinaikos-gre'],
  ['club-brugge-bel', 'cercle-brugge-bel'], ['anderlecht-bel', 'standard-liege-bel'], ['rapid-viena-aut', 'austria-viena-aut'],
  ['al-hilal-ksa', 'al-nassr-ksa'], ['al-ittihad-ksa', 'al-ahli-ksa'], ['la-galaxy-usa', 'lafc-usa'],
];
const CLASSICOS = {};
for (const [a, b] of CLASSICOS_BASE) {
  if (!CLUBES[a] || !CLUBES[b]) continue;
  (CLASSICOS[a] = CLASSICOS[a] || []).push(b); (CLASSICOS[b] = CLASSICOS[b] || []).push(a);
}
export const classicosDe = (id) => CLASSICOS[id] || [];
export const ehClassico = (a, b) => !!a && !!b && classicosDe(a).includes(b);

// ---------- idolatria por clube (0 a 100) ----------
// Querido a partir de 35. Ídolo a partir de 70, com 2 títulos (ou um continental) e 3 temporadas no clube.
// Lenda a partir de 95, com 6 títulos (um deles continental) e 10 temporadas.
export const NIVEIS_IDOLO = { querido: 'Querido pela torcida', idolo: 'Ídolo', lenda: 'Lenda', traidor: 'Traidor' };
export function nivelIdolo(st, id, anosExtra = 0) {
  if (!id) return null;
  if ((st.saidas || {})[id] === 'traidor') return 'traidor';
  const v = (st.idolatria || {})[id] || 0;
  const tits = st.trofeus.filter((t) => t.clube === id && t.tipo !== 'liga2');
  const nTit = tits.reduce((a, t) => a + pesoTitulo(st, t.tipo, id, t.liga), 0);
  const grande = tits.some((t) => ['ucl', 'liberta'].includes(t.tipo) || (t.tipo === 'cont' && nTit >= 3));
  const anos = st.temporadas.filter((t) => t.clube === id).length + anosExtra;
  if (v >= 95 && nTit >= 5.5 && grande && anos >= 10) return 'lenda';
  if (v >= 70 && (nTit >= 1.6 || grande) && anos >= 3) return 'idolo';
  if (v >= 35) return 'querido';
  return null;
}
function idolatria(st, id, n) {
  if (!id || (st.saidas || {})[id] === 'traidor') return;
  st.idolatria = st.idolatria || {};
  // Torcida gosta mais de quem veio de baixo; fora da Europa, o garoto da academia ainda é um estranho.
  const origem = origemDe(st);
  const mult = n > 0 ? (origem === 'varzea' ? 1.3 : origem === 'europa' && CLUBES[id].conf !== 'UEFA' ? 0.8 : 1) : 1;
  st.idolatria[id] = limitar((st.idolatria[id] || 0) + n * mult, 0, 100);
}
// Título em liga menor pesa menos para a torcida e para a imprensa (liga e copa nacional; continental fora da Europa e da América do Sul).
const LIGAS_FORTES = new Set([...LIGAS_TOP, 'BRA1', 'ARG1']);
const LIGAS_MEDIAS = new Set(['POR1', 'NED1', 'TUR1', 'MEX1', 'BEL1', 'SCO1', 'ENG2', 'ESP2', 'BRA2']);
function pesoTitulo(st, tipo, clube, liga) {
  if (tipo === 'liga' || tipo === 'liga2' || tipo === 'copa') { const l = liga || ligaDe(st, clube); return LIGAS_FORTES.has(l) ? 1 : LIGAS_MEDIAS.has(l) ? 0.8 : 0.55; }
  if (tipo === 'cont') return 0.6;
  return 1;
}
// ---------- o técnico ----------
// Cada clube tem um técnico, com confiança de 0 a 100 em você. Ela soma ou tira na briga por posição.
export const nivelConfianca = (c) => (c >= 68 ? 'confia' : c >= 38 ? 'avalia' : 'desconfia');
export const ROT_CONFIANCA = { confia: 'confia em você', avalia: 'ainda te avalia', desconfia: 'não confia em você' };
function novoTecnico(st, r, clube, confianca, desde = st.ano) {
  const v = st.tecnico;
  if (v && v.confianca >= 60 && v.confianca > ((st.exTecnico && st.exTecnico.confianca) || 0)) st.exTecnico = { nome: v.nome, pais: v.pais, confianca: v.confianca };
  const pais = r() < 0.7 ? CLUBES[clube].pais : paisSorteado(r);
  st.tecnico = { nome: nomeInventado(r, PAISES[pais] ? pais : 'BRA'), pais, clube, confianca, desde };
}
function garantirTecnico(st) {
  if (!st.tecnico || st.tecnico.clube !== st.clube) novoTecnico(st, rngDe(st.seed, 'tecnico', st.ano, st.clube), st.clube, st.emprestimo ? 50 : 55);
}
const efeitoTecnico = (st) => (st.tecnico && st.tecnico.clube === st.clube ? limitar((st.tecnico.confianca - 50) / 20, -2.5, 2) : 0);
function mudarConfianca(st, n) { if (st.tecnico) st.tecnico.confianca = limitar(Math.round(st.tecnico.confianca + n), 0, 100); }
// No fim da temporada: o técnico reavalia você, e uma campanha ruim pode derrubar ele.
function tecnicoDaTemporada(st, t) {
  const tc = st.tecnico; if (!tc || tc.clube !== t.clube) return;
  const r = rngDe(st.seed, 'tecnico', st.ano, 'fim');
  const alvo = limitar(50 + (st.jogador.ovr - CLUBES[t.clube].forca) * 4 + (t.papel === 'titular' ? 5 : 0), 10, 92);
  let n = (alvo - tc.confianca) * 0.3;
  const m = t.momentoResultado;
  if (m && !m.sel && m.modo !== 'despedida') n += m.deixou ? (m.venceu ? 0 : -2) : m.venceu ? 8 : -4;
  mudarConfianca(st, n);
  if (st.ultimaTemporada != null) return;
  const ruim = t.rebaixado || (t.div === 1 && t.posicao > t.nTabela * 0.6);
  const anos = st.ano - tc.desde + 1;
  if (r() < (ruim ? 0.35 : 0.05 + Math.min(0.12, anos * 0.025))) {
    const saiu = tc.nome;
    novoTecnico(st, r, t.clube, 45, st.ano + 1);
    st.tecnicoNovo = { anterior: saiu, ano: st.ano + 1, clube: t.clube };
    t.destaques.push({ tipo: 'tecnico', texto: `${saiu} deixa o ${CLUBES[t.clube].nome}. O novo técnico é ${st.tecnico.nome}` });
  }
}

const PESO_IDOLO_TROFEU = { liga: 11, liga2: 5, copa: 5, ucl: 18, liberta: 18, cont: 14, cont2: 6, mundial: 6 };

export function novaCarreira({ sobrenome, numero, pe, pais, pos, modo = 'normal', seed, traco, origem }) {
  seed = seed || 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  const r = rngDe(seed, 'jogador');
  let pot = limitar(Math.round(80 + normal(r) * 5.5), 66, 95);
  let ovr = 50;
  let perfil = r() < 0.12 ? 'precoce' : r() < 0.12 ? 'tardio' : 'normal';
  if (traco === 'joia') { ovr += 5; perfil = 'precoce'; }
  if (traco === 'tardio') { pot += 5; perfil = 'tardio'; }
  if (traco === 'pavio') ovr += 3;
  if (traco === 'reflexo') ovr += 4;
  if (!ORIGENS[origem]) origem = null;
  if (origem === 'filho') ovr += 2;
  if (origem === 'varzea') ovr -= 3;
  if (origem === 'bruto') pot += 2;
  const st = {
    v: VERSAO, seed, modo, k: MODOS[modo].k,
    jogador: { sobrenome: sobrenome.trim().toUpperCase(), numero, pe, pais, pos, traco, origem, idade: 16, ovr, pot: Math.min(origem === 'bruto' ? 98 : 97, pot), perfil, valor: valorMercado(ovr, 16) },
    paisSelecao: pais, clube: null, dono: null, emprestimo: null, ano: ANO_INICIAL, ligaDe: {},
    temporadas: [], trofeus: [], premios: [], selecao: { jogos: 0, gols: 0, ast: 0, estreia: null },
    flags: {}, efeitos: [], eventosUsados: [], momentosUsados: 0, periodosReserva: 0, lesoes: 0,
    clubesPassados: [], decisao: null, momento: null, pendente: null, blocoRestante: 0, ultimoBloco: [], fim: false, resultadoEvento: null,
  };
  const re = rngDe(seed, 'plano');
  const [a, b] = MODOS[modo].eventos;
  const n = inteiro(re, a, b);
  const idades = [];
  const passos = []; for (let i = 16 + st.k; i < 38; i += st.k) passos.push(i);
  for (const i of embaralhar(re, passos.filter((x) => x >= 19))) if (idades.length < n) idades.push(i);
  st.planoEventos = idades.sort((x, y) => x - y);
  // Efeitos da origem (temporadas contadas a partir dos 16).
  if (origem === 'filho') st.efeitos.push({ tipo: 'bola', valor: 1.2, resta: 30 });
  if (origem === 'varzea') st.efeitos.push({ tipo: 'cresc', valor: 0.7, resta: 6 });
  if (origem === 'bruto') st.efeitos.push({ tipo: 'cresc', valor: -0.6, resta: 5 });
  if (origem === 'europa') st.efeitos.push({ tipo: 'cresc', valor: 1, resta: 3 }, { tipo: 'selecao', valor: -2, resta: 6 });
  st.idolatria = {}; st.saidas = {};
  criarMundo(st);
  st.decisao = decisaoBase(st);
  return st;
}

// ---------- ofertas ----------
function alcanceOfertas(st) {
  const o = st.jogador.ovr;
  if (o >= 83) return 'mundo';
  if (o >= 78) return 'mistura';
  if (o >= 72) return 'confederacao';
  return 'pais';
}
// Clube dá mais chance para garoto: até os 18, +3 na disputa por posição; aos 19 e 20, +2.
export const bonusJovem = (idade) => (idade <= 18 ? 3 : idade <= 20 ? 2 : 0);
// Antes dos 18 anos o clube poupa o garoto: no máximo opção no banco, mesmo com nível para jogar.
const limiteBase = (papel, idade) => (idade < 18 && ORDEM_PAPEL.indexOf(papel) > 1 ? 'opcao' : papel);
function projecao(st, id) {
  const forca = CLUBES[id].forca;
  return comPromessa(st, id, limiteBase(papelDe(st.jogador.ovr - forca + bonusJovem(st.jogador.idade)), st.jogador.idade));
}
// O clube da base cumpre o que prometeu até os 18 anos, se o papel normal for pior.
function comPromessa(st, id, papel) {
  const p = st.promessa;
  if (!p || p.clube !== id || st.jogador.idade >= p.ate) return papel;
  return ORDEM_PAPEL.indexOf(p.papel) > ORDEM_PAPEL.indexOf(papel) ? p.papel : papel;
}
const PRESTIGIO = { ENG1: 76, ESP1: 76, ITA1: 70, GER1: 70, FRA1: 62, POR1: 48, NED1: 46, BRA1: 46, ARG1: 40, TUR1: 38, BEL1: 34, MEX1: 30, SCO1: 30, KSA1: 22, MLS: 24 };
// O que cada clube oferece: minutos em campo, chance de título e vitrine (Bola de Ouro e seleção).
export function perfilOferta(st, id, bonus = 0) {
  const c = CLUBES[id]; const info = infoClube(st, id);
  const delta = st.jogador.ovr - c.forca + bonusJovem(st.jogador.idade) + bonus;
  const papel = comPromessa(st, id, limiteBase(papelDe(delta), st.jogador.idade));
  const minutos = Math.round(limitar((PAPEIS[papel].share[0] + PAPEIS[papel].share[1]) * 50 + limitar(delta, -3, 3) * 2, 3, 98));
  const ord = [...idsDaLiga(st, info.ligaId)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
  const rank = ord.indexOf(id);
  const tab = st.mundo.tabelas[info.ligaId] || ord;
  const pos = tab.indexOf(id);
  const cont = info.div === 1 && CONTINENTAIS[info.conf] && pos >= 0 && pos < (LIGA[info.ligaId].vagas[0] || 0) ? CONTINENTAIS[info.conf][0] : null;
  let titulos = info.div === 1 ? [88, 70, 52, 38, 28, 20][Math.min(rank, 5)] - Math.max(0, rank - 5) * 2 : 12;
  if (cont) titulos += 6;
  titulos = Math.round(limitar(titulos, 4, 96));
  const base = (info.div === 1 ? PRESTIGIO[info.ligaId] ?? 28 : 12) + (cont ? 10 : 0) + Math.max(0, c.forca - 80) * 1.5;
  const vitrine = Math.round(limitar(base * (0.45 + minutos / 180), 3, 98));
  return { minutos, titulos, vitrine, papel, continental: cont };
}
function chipsClube(st, id, extra = []) {
  const info = infoClube(st, id);
  const chips = [...extra];
  const papel = projecao(st, id);
  chips.push({ t: PAPEIS[papel].curto, tom: papel === 'titular' ? 'bom' : papel === 'rotacao' ? 'medio' : 'ruim' });
  const tab = st.mundo.tabelas[info.ligaId] || [...idsDaLiga(st, info.ligaId)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
  const pos = tab.indexOf(id);
  const cont = CONTINENTAIS[info.conf];
  if (info.div === 1 && cont && pos >= 0 && pos < (LIGA[info.ligaId].vagas[0] || 0)) chips.push({ t: cont[0], tom: 'ouro' });
  const rank = [...idsDaLiga(st, info.ligaId)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca).indexOf(id);
  if (rank === 0 && info.div === 1) chips.push({ t: 'Favorito ao título', tom: 'ouro' });
  // Memória da torcida: o clássico rival de quem te ama, ou um clube onde você já tem história.
  if (id !== st.clube) {
    const traido = [st.clube, ...Object.keys(st.idolatria || {}).filter((x) => ['querido', 'idolo', 'lenda'].includes(nivelIdolo(st, x)))].find((x) => ehClassico(x, id) && nivelIdolo(st, x) !== 'traidor');
    const nv = nivelIdolo(st, id);
    if (traido) chips.push({ t: `Rival do ${CLUBES[traido].nome}`, tom: 'ruim' });
    else if (nv === 'traidor') chips.push({ t: 'Torcida te odeia', tom: 'ruim' });
    else if (nv === 'idolo' || nv === 'lenda') chips.push({ t: 'Volta do ídolo', tom: 'bom' });
  }
  return chips;
}
// Contratos com condição: a vantagem vem junto com um risco.
export const CONTRATOS = {
  clausula: { chip: 'Cláusula', titulo: 'Cláusula de desempenho', texto: 'O técnico vai te testar: +2 na briga por posição nas primeiras temporadas. Se não virar titular, o clube te negocia.' },
  longo: { chip: 'Contrato longo', titulo: 'Contrato longo', texto: 'O time será montado em você: +2 na briga por posição. Em troca, você fica preso na próxima janela.' },
  despedida: { chip: 'Volta para casa', titulo: 'Despedida em casa', texto: 'O clube onde tudo começou quer você de volta para fechar a carreira. A torcida te recebe como ídolo: +2 na briga por posição.' },
};
function contratoDe(st, id) {
  const j = st.jogador;
  if (j.idade >= 33) return null;
  const papel = projecao(st, id);
  if (papel !== 'titular' && CLUBES[id].forca >= j.ovr - 1) return 'clausula';
  if (papel === 'titular' && CLUBES[id].forca <= j.ovr - 3 && rngDe(st.seed, 'contrato', st.ano, id)() < 0.6) return 'longo';
  return null;
}
function ofertaTransferencia(st, id) {
  const o = opcaoClube(st, id, 'transferir', 'Assinar com');
  const contrato = contratoDe(st, id);
  if (!contrato) return o;
  return { ...o, contrato, perfil: perfilOferta(st, id, 2) };
}
function opcaoClube(st, id, tipo, rotulo) {
  const info = infoClube(st, id);
  return { tipo, clube: id, rotulo, titulo: info.nome, sub: `${info.ligaNome} · ${nomePais(info.pais)}`, pais: info.pais, chips: chipsClube(st, id), perfil: perfilOferta(st, id) };
}
function gerarOfertas(st, r, n, { emprestimo = false, excluir = [] } = {}) {
  const o = st.jogador.ovr;
  const alc = alcanceOfertas(st);
  const paisBase = LIGA_DO_PAIS[st.jogador.pais] ? st.jogador.pais : CLUBES[st.clube || 'benfica-por'].pais;
  const confJog = PAISES[st.jogador.pais] ? PAISES[st.jogador.pais][2] : 'UEFA';
  const fora = new Set([st.clube, st.dono, ...excluir]);
  const pool = (mn, mx) => Object.values(CLUBES).filter((c) => {
    if (fora.has(c.id) || c.forca < mn || c.forca > mx) return false;
    if (alc === 'pais') return c.pais === paisBase || c.pais === CLUBES[st.clube || 'benfica-por'].pais || (emprestimo && c.pais === paisBase);
    if (alc === 'confederacao') return c.conf === confJog || c.conf === CLUBES[st.clube || 'benfica-por'].conf;
    return true;
  });
  const pesoPrestigio = (c) => (LIGAS_TOP.has(ligaDe(st, c.id)) ? 3 : 1) * (alc === 'mistura' && c.conf !== confJog ? 0.6 : 1);
  const escolhidos = [];
  const pegar = (mn, mx) => {
    let lista = pool(mn, mx).filter((c) => !escolhidos.includes(c.id));
    let abre = 0;
    while (!lista.length && abre < 25) { abre += 3; lista = pool(mn - abre, mx + abre).filter((c) => !escolhidos.includes(c.id)); }
    if (!lista.length) {
      // Ninguém no alcance (país com poucos clubes, OVR fora da faixa): o clube mais próximo em qualquer lugar.
      const alvo = (mn + mx) / 2;
      lista = Object.values(CLUBES).filter((c) => !fora.has(c.id) && !escolhidos.includes(c.id))
        .sort((x, y) => Math.abs(x.forca - alvo) - Math.abs(y.forca - alvo)).slice(0, 6);
    }
    if (lista.length) escolhidos.push(sortearPeso(r, lista, pesoPrestigio).id);
  };
  if (emprestimo) {
    for (let i = 0; i < n; i++) pegar(o - 6, o + 1);
  } else {
    const emp = st.flags.empresario ? 2 : 0;
    pegar(o - 7 + emp, o - 1 + emp); // seguro: chega para jogar
    pegar(o + emp, o + 5 + emp); // ambicioso: clube maior
    if (st.jogador.idade >= 30 && r() < 0.4) {
      const ex = Object.values(CLUBES).filter((c) => ['KSA1', 'MLS', 'JPN1', 'TUR1'].includes(c.liga) && c.forca >= o - 12 && !escolhidos.includes(c.id) && !fora.has(c.id));
      if (ex.length) escolhidos[0] = sortearPeso(r, ex, (c) => c.forca).id;
    }
    for (let t = 0; escolhidos.length < n && t < 8; t++) pegar(o - 8, o + 3);
  }
  return escolhidos;
}

function decisaoBase(st) {
  const r = rngDe(st.seed, 'base');
  const pais = st.jogador.pais;
  const ligaId = LIGA_DO_PAIS[pais];
  let ids;
  const origem = origemDe(st);
  const porForca = (lista) => [...new Set(lista)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
  if (origem === 'europa') {
    const lista = Object.values(CLUBES).filter((c) => c.conf === 'UEFA' && c.pais !== pais && (LIGAS_TOP.has(c.liga) || ['POR1', 'NED1'].includes(c.liga)) && c.forca >= 70 && c.forca <= 84);
    ids = tresNiveis(r, lista.map((c) => c.id), false);
  } else if (ligaId && origem === 'filho') {
    const ord = porForca(LIGA[ligaId].ids);
    ids = tresNiveis(r, ord.slice(0, Math.min(ord.length, Math.max(6, Math.ceil(ord.length * 0.5)))), true);
  } else if (ligaId && origem === 'varzea') {
    const ord = porForca(LIGA[ligaId].ids);
    ids = tresNiveis(r, ord.slice(Math.max(0, Math.min(Math.floor(ord.length * 0.4), ord.length - 6))), false);
  } else if (ligaId) {
    ids = tresNiveis(r, [...LIGA[ligaId].ids], st.jogador.traco === 'cria');
  } else if (origem === 'filho' || origem === 'varzea') {
    const conf = PAISES[pais] ? PAISES[pais][2] : 'UEFA';
    const lista = Object.values(CLUBES).filter((c) => (c.conf === conf || conf === 'CAF' && c.pais === 'FRA' || conf === 'AFC' && c.liga === 'JPN1') && (origem === 'filho' ? c.forca >= 74 && c.forca <= 84 : c.forca >= 64 && c.forca <= 76));
    ids = tresNiveis(r, (lista.length >= 3 ? lista : Object.values(CLUBES).filter((c) => ['POR1', 'NED1', 'BEL1'].includes(c.liga))).map((c) => c.id), false);
  } else {
    const conf = PAISES[pais] ? PAISES[pais][2] : 'UEFA';
    const lista = Object.values(CLUBES).filter((c) => (c.conf === conf || conf === 'CAF' && c.pais === 'FRA' || conf === 'AFC' && c.liga === 'JPN1') && c.forca >= 68 && c.forca <= 81);
    const base = lista.length ? lista : Object.values(CLUBES).filter((c) => ['POR1', 'NED1', 'BEL1'].includes(c.liga));
    ids = tresNiveis(r, base.map((c) => c.id), false);
  }
  // Grande promete pouco jogo; médio, rotação; pequeno, vaga de titular. A ordem na tela é sorteada.
  const promessa = { [ids[0]]: 'opcao', [ids[1]]: 'rotacao', [ids[2]]: 'titular' };
  ids = embaralhar(r, ids);
  return {
    tipo: 'base', titulo: 'Oferta da base',
    texto: origem === 'filho' ? 'O sobrenome abriu as portas dos grandes. O mais forte forma melhor, o menor te dá jogo desde já.'
      : origem === 'varzea' ? 'Um olheiro te viu num campo de terra. Três clubes menores querem apostar em você.'
      : origem === 'europa' ? 'A academia te preparou. Três clubes europeus querem você na base.'
      : ligaId ? 'Três clubes querem você. O grande forma melhor, o pequeno te dá jogo desde já. Onde a história começa?' : 'Seu país não tem liga no jogo, mas olheiros estrangeiros apostam em você. Escolha a base.',
    opcoes: ids.map((id) => {
      const o = opcaoClube(st, id, 'base', 'Assinar com');
      const p = PAISES_PROMESSA[promessa[id]];
      return { ...o, promessa: promessa[id], chips: [{ t: `Força ${CLUBES[id].forca}`, tom: 'neutro' }, { t: p.chip, tom: p.tom }],
        perfil: { ...o.perfil, papel: promessa[id], minutos: p.minutos } };
    }),
  };
}
const PAISES_PROMESSA = {
  opcao: { chip: 'Base de gigante', tom: 'ouro', minutos: 30 },
  rotacao: { chip: 'Rotação garantida', tom: 'medio', minutos: 60 },
  titular: { chip: 'Titular desde já', tom: 'bom', minutos: 90 },
};
// Um clube de cada faixa de força: grande, médio e pequeno.
function tresNiveis(r, ids, cria) {
  const ord = [...new Set(ids)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
  const n = ord.length; const terco = Math.max(1, Math.floor(n / 3));
  const grande = cria ? ord[0] : escolha(r, ord.slice(0, terco));
  const medio = escolha(r, ord.slice(terco, Math.max(terco + 1, n - terco)).filter((x) => x !== grande)) || ord.find((x) => x !== grande);
  const pequeno = escolha(r, ord.slice(n - terco).filter((x) => x !== grande && x !== medio)) || ord.reverse().find((x) => x !== grande && x !== medio);
  return [grande, medio, pequeno];
}

function gerarDecisao(st) {
  const r = rngDe(st.seed, 'decisao', st.ano, st.eventosUsados.length);
  const j = st.jogador;
  const ultima = st.temporadas[st.temporadas.length - 1];
  const papel = ultima ? ultima.papel : 'reserva';
  // 1. Fim de empréstimo
  if (st.emprestimo && st.ano >= st.emprestimo.ate) {
    const dono = st.dono; const atual = st.clube;
    const opcoes = [opcaoClube(st, dono, 'voltar', 'Voltar para')];
    opcoes.push(opcaoClube(st, atual, 'definitivo', 'Assinar em definitivo com'));
    if (j.idade <= 22) {
      const [e] = gerarOfertas(st, r, 1, { emprestimo: true, excluir: [atual] });
      if (e) opcoes.push({ ...opcaoClube(st, e, 'emprestimo', 'Novo empréstimo para') });
    }
    return { tipo: 'fimEmprestimo', titulo: 'Fim do empréstimo', texto: `O empréstimo ao ${CLUBES[atual].nome} acabou. O ${CLUBES[dono].nome} quer saber o seu próximo passo.`, opcoes };
  }
  // 1b. Você pediu para ser negociado.
  if (st.pediuSaida && !st.emprestimo) {
    st.pediuSaida = false;
    const ids = gerarOfertas(st, r, 3);
    const opcoes = opcoesFim(st, [...ids.map((id) => ofertaTransferencia(st, id)), { ...opcaoClube(st, st.clube, 'ficar', 'Ficar no'), tipo: 'ficar' }]);
    return { tipo: 'mercado', titulo: 'Você pediu para sair', texto: `O ${CLUBES[st.clube].nome} aceitou ouvir propostas. Estas chegaram.`, opcoes };
  }
  // 2. Fim de contrato por falta de espaço
  if (j.idade >= 24 && st.periodosReserva >= MODOS[st.modo].tolerancia && !st.emprestimo && st.flags.vitalicio !== st.clube) {
    st.periodosReserva = 0;
    const ids = gerarOfertas(st, r, 3);
    const opcoes = ids.map((id) => ofertaTransferencia(st, id));
    if (j.idade >= 33) opcoes.push(aposentar());
    return { tipo: 'fimContrato', titulo: 'Fim de ciclo', texto: `O ${CLUBES[st.clube].nome} não vai renovar. Você precisa de um clube novo.`, opcoes };
  }
  // 2b. Cláusula de desempenho: sem virar titular no clube novo, ele te negocia.
  if (st.clausula) {
    const c = st.clausula; st.clausula = null;
    const passadas = st.temporadas.filter((t) => t.clube === c.clube && t.ano >= c.ano);
    if (st.clube === c.clube && passadas.length && !passadas.some((t) => t.papel === 'titular')) {
      const ids = gerarOfertas(st, r, 3);
      const opcoes = ids.map((id) => ofertaTransferencia(st, id));
      if (j.idade >= 33) opcoes.push(aposentar());
      st.saidaPorClausula = true;
      return { tipo: 'fimContrato', titulo: 'Cláusula acionada', texto: `Você não virou titular e o ${CLUBES[c.clube].nome} decidiu te negociar. Escolha o próximo clube.`, opcoes };
    }
  }
  // 3. Evento de carreira planejado
  if (st.planoEventos.length && j.idade >= st.planoEventos[0]) {
    st.planoEventos.shift();
    const ev = sortearEvento(st, r);
    if (ev) {
      st.eventosUsados.push(ev.id);
      return { tipo: 'evento', id: ev.id, titulo: ev.titulo, texto: typeof ev.texto === 'function' ? ev.texto(st, api(st, r)) : ev.texto, icone: ev.icone,
        opcoes: ev.opcoes.map((o, i) => ({ tipo: 'evento', indice: i, rotulo: o.rotulo, titulo: o.rotulo, sub: typeof o.detalhe === 'function' ? o.detalhe(st, api(st, r)) : o.detalhe })) };
    }
  }
  // 3b. Contrato longo em vigor: as propostas chegam, mas o clube não libera.
  if (st.preso && st.preso.clube === st.clube && st.ano < st.preso.ate) {
    const opcoes = opcoesFim(st, [{ ...opcaoClube(st, st.clube, 'ficar', 'Seguir no'), tipo: 'ficar' }]);
    return { tipo: 'mercado', titulo: 'Contrato em vigor', texto: `Chegaram propostas, mas o contrato longo segura você no ${CLUBES[st.clube].nome} até ${st.preso.ate}.`, opcoes };
  }
  // 4. Empréstimo para jovem sem espaço
  if (j.idade >= 18 && j.idade <= 23 && !st.emprestimo && (papel === 'reserva' && r() < 0.8 || papel === 'opcao' && r() < 0.45)) {
    const ids = gerarOfertas(st, r, 3, { emprestimo: true });
    const opcoes = ids.map((id) => opcaoClube(st, id, 'emprestimo', 'Ir emprestado para'));
    opcoes.push({ tipo: 'ficar', clube: st.clube, rotulo: 'Ficar e brigar por espaço', titulo: CLUBES[st.clube].nome, sub: 'Treinar duro e esperar a chance', chips: chipsClube(st, st.clube) });
    return { tipo: 'emprestimo', titulo: 'Proposta de empréstimo', texto: `O ${CLUBES[st.clube].nome} quer que você ganhe minutos em outro clube.`, opcoes };
  }
  // 5. Janela de transferências
  const ids = gerarOfertas(st, r, 2);
  const opcoes = ids.map((id) => ofertaTransferencia(st, id));
  // A partir dos 33, o clube da base faz uma única proposta de despedida.
  if (j.idade >= 33 && st.clubeBase && st.clubeBase !== st.clube && !ids.includes(st.clubeBase) && !st.flags.despedidaOferecida) {
    st.flags.despedidaOferecida = true;
    const o = opcaoClube(st, st.clubeBase, 'transferir', 'Voltar para casa');
    opcoes.unshift({ ...o, contrato: 'despedida', perfil: perfilOferta(st, st.clubeBase, 2) });
  }
  opcoes.push({ ...opcaoClube(st, st.clube, 'ficar', 'Ficar no'), tipo: 'ficar' });
  opcoesFim(st, opcoes);
  const texto = j.ovr >= 85 ? 'Os gigantes estão de olho. Para onde vai a sua história?' : 'Chegaram propostas. Você pode aceitar uma ou ficar onde está.';
  return { tipo: 'mercado', titulo: 'Janela de transferências', texto, opcoes };
}
const aposentar = () => ({ tipo: 'aposentar', rotulo: 'Pendurar as chuteiras', titulo: 'Aposentar', sub: 'Encerrar a carreira agora', chips: [] });
const despedida = () => ({ tipo: 'despedida', rotulo: 'Anunciar a última temporada', titulo: 'Última temporada', sub: 'Mais uma temporada no clube, com festa e jogo de despedida', chips: [] });
// A partir dos 33: parar agora ou anunciar a última temporada.
function opcoesFim(st, opcoes) { if (st.jogador.idade >= 33) { opcoes.push(aposentar()); if (st.clube && !st.emprestimo) opcoes.push(despedida()); } return opcoes; }

function sortearEvento(st, r) {
  const a = api(st, r);
  const cands = EVENTOS.filter((e) => !st.eventosUsados.includes(e.id) && (!e.quando || e.quando(st, a)));
  if (!cands.length) return null;
  return sortearPeso(r, cands, (e) => (e.peso || 50) * (e.polemica ? (st.jogador.traco === 'pavio' ? 3 : 1) * (st.jogador.origem === 'bruto' ? 2.5 : 1) : 1));
}

// Ferramentas que os eventos usam para mexer na carreira.
function api(st, r) {
  return {
    r, sorte: (p) => r() < p,
    ovr: (n) => { st.jogador.ovr = limitar(st.jogador.ovr + n, 40, 99); return n; },
    pot: (n) => { st.jogador.pot = limitar(st.jogador.pot + n, 55, 99); },
    efeito: (tipo, valor, temporadas) => { st.efeitos.push({ tipo, valor, resta: temporadas }); },
    flag: (k, v = true) => { st.flags[k] = v; },
    tem: (k) => !!st.flags[k],
    papel: () => { const u = st.temporadas[st.temporadas.length - 1]; return u ? u.papel : 'reserva'; },
    clube: () => infoClube(st, st.clube),
    mudarPara: (id, comoEmprestimo = false) => mudarClube(st, id, comoEmprestimo),
    // O rival de verdade (clássico) se ele estiver na mesma liga; senão, o mais forte da liga.
    clubeRival: () => {
      const ids = idsDaLiga(st, ligaDe(st, st.clube)).filter((id) => id !== st.clube).sort((x, y) => CLUBES[y].forca - CLUBES[x].forca);
      return ids.find((id) => ehClassico(st.clube, id)) || ids[0];
    },
    classicoNaLiga: () => idsDaLiga(st, ligaDe(st, st.clube)).filter((id) => ehClassico(st.clube, id)).sort((x, y) => CLUBES[y].forca - CLUBES[x].forca)[0] || null,
    idolatria: (id, n) => idolatria(st, id, n),
    // Um ex-clube (não traído) que está na sua liga e ainda não foi reencontrado.
    exNaLiga: () => { const liga = ligaDe(st, st.clube); return Object.keys(st.saidas || {}).find((id) => id !== st.clube && st.saidas[id] !== 'traidor' && ligaDe(st, id) === liga && !(st.flags.reencontros || []).includes(id)) || null; },
    marcarReencontro: (id) => { st.flags.reencontros = [...(st.flags.reencontros || []), id]; },
    nivelIdolo: (id) => nivelIdolo(st, id),
    clubeDaLiga: (id) => [...LIGA[id].ids].sort((x, y) => CLUBES[y].forca - CLUBES[x].forca)[inteiro(r, 0, 3)],
    emCasa: () => CLUBES[st.clube].pais === st.jogador.pais || LIGA_DO_PAIS[st.jogador.pais] === ligaDe(st, st.clube),
    clubeArabe: () => [...LIGA.KSA1.ids].sort((x, y) => CLUBES[y].forca - CLUBES[x].forca)[inteiro(r, 0, 2)],
    clubeCasa: () => {
      const l = LIGA_DO_PAIS[st.jogador.pais];
      if (!l) return null;
      const ids = [...LIGA[l].ids].filter((id) => id !== st.clube).sort((x, y) => CLUBES[y].forca - CLUBES[x].forca);
      return ids[inteiro(r, 0, 2)];
    },
    clubeGigante: () => {
      const ids = Object.values(CLUBES).filter((c) => LIGAS_TOP.has(c.liga) && c.forca >= Math.min(89, st.jogador.ovr + 1) && c.id !== st.clube);
      return ids.length ? escolha(r, ids).id : null;
    },
    clubeParecido: () => {
      const ids = Object.values(CLUBES).filter((c) => c.id !== st.clube && Math.abs(c.forca - CLUBES[st.clube].forca) <= 3 && LIGA[ligaDe(st, c.id)].div === 1);
      return ids.length ? escolha(r, ids).id : st.clube;
    },
    trocarSelecao: (pais) => { st.paisSelecao = pais; },
    pos: () => st.jogador.pos,
    grupo: () => grupo(st.jogador.pos),
    nomePosicao: (p) => POSICOES[p || st.jogador.pos].nome.toLowerCase(),
    mudarPosicao: (p) => {
      if (p !== 'GOL' && st.jogador.pos !== 'GOL' && POSICOES[p]) {
        st.jogador.pos = p; st.flags.trocouPosicao = true;
        if (ESTILOS_POSICAO[p] && !ESTILOS_POSICAO[p].includes(st.jogador.traco)) st.flags.trocarEstilo = true;
      }
    },
    paisAvo: () => {
      if (st.flags.avoPais === undefined) {
        const ra = rngDe(st.seed, 'avo');
        const lista = Object.keys(PAISES).filter((c) => c !== st.jogador.pais && PAISES[c][3] >= 68 && PAISES[c][3] <= 86);
        st.flags.avoPais = escolha(ra, lista);
      }
      return st.flags.avoPais;
    },
    chanceOuro: () => limitar((forcaSelecao(st.paisSelecao) - 60) / 70, 0.05, 0.5),
    trofeu: (comp, tipo) => { st.trofeus.push({ comp: `${comp} ${st.ano}`, tipo, ano: st.ano, clube: null, pais: st.paisSelecao }); },
    ano: () => st.ano,
    flagValor: (k) => st.flags[k],
    momento: () => { st.flags.momentoForcado = true; },
    rival: () => st.mundo.estrelas[0],
    nomeClube: (id) => CLUBES[id].nome,
    tecnico: () => st.tecnico,
    confianca: (n) => mudarConfianca(st, n),
    trocarTecnico: (confianca) => { novoTecnico(st, rngDe(st.seed, 'tecnico', st.ano, 'troca'), st.clube, confianca); st.tecnicoNovo = null; return st.tecnico.nome; },
    pedirSaida: () => { st.pediuSaida = true; },
    // O técnico que mais confiou em você assume o clube novo (chamar depois de mudarPara).
    levarTecnico: () => { const x = st.exTecnico; if (!x) return null; st.tecnico = { nome: x.nome, pais: x.pais, clube: st.clube, confianca: Math.max(75, x.confianca), desde: st.ano + 1 }; st.tecnicoNovo = null; return x.nome; },
    pais: (c) => nomePais(c),
    artigo: (c) => artigoPais(c),
  };
}

// Como você saiu de cada clube: traidor (foi para o clássico rival), ídolo, cedo (até 1 temporada ou pela cláusula) ou normal.
function registrarSaida(st, id, motivo, destino) {
  if (!id || st.emprestimo) return;
  const anos = st.seguidas && st.seguidas.id === id ? st.seguidas.n : 0;
  st.saidas = st.saidas || {};
  const nv = nivelIdolo(st, id);
  if (st.flags.traidor === id || ehClassico(id, destino)) st.saidas[id] = 'traidor';
  else st.saidas[id] = nv === 'idolo' || nv === 'lenda' ? 'idolo' : motivo === 'clausula' || anos <= 1 ? 'cedo' : 'normal';
  // Sair cedo machuca a relação com a torcida. De um clube grande, sem ter virado titular, a imprensa chama de fracasso.
  if (st.saidas[id] === 'cedo') {
    idolatria(st, id, -15);
    const ult = st.temporadas[st.temporadas.length - 1];
    if (destino && CLUBES[id].forca >= 80 && ult && ult.clube === id && ult.papel !== 'titular' && st.jogador.idade >= 19) st.fracasso = { clube: id, ano: st.ano };
  }
}
function mudarClube(st, id, comoEmprestimo) {
  if (!id || id === st.clube) return;
  const antigo = st.clube;
  const nivelAntes = {};
  for (const x of new Set([antigo, ...Object.keys(st.idolatria || {})])) if (x) nivelAntes[x] = nivelIdolo(st, x);
  registrarSaida(st, st.clube, st.saidaPorClausula ? 'clausula' : '', comoEmprestimo ? null : id);
  st.saidaPorClausula = false;
  // Assinar com o clássico rival do clube que você está deixando, ou de um ex-clube que te amava: a torcida e a imprensa não perdoam.
  if (!comoEmprestimo) {
    const traidos = Object.keys(nivelAntes).filter((x) => ehClassico(x, id) && nivelAntes[x] !== 'traidor' && (x === antigo || ['querido', 'idolo', 'lenda'].includes(nivelAntes[x])));
    if (traidos.length) {
      const idolo = traidos.find((x) => ['idolo', 'lenda'].includes(nivelAntes[x]));
      for (const x of traidos) { st.saidas[x] = 'traidor'; if (st.idolatria) st.idolatria[x] = 0; }
      st.traicao = { de: idolo || traidos[0], para: id, ano: st.ano, idolo: !!idolo };
      st.flags.traidor = idolo || traidos[0];
      st.efeitos.push({ tipo: 'bola', valor: idolo ? -2.5 : -1.2, resta: 1 });
    }
  }
  if (st.clube && !st.clubesPassados.includes(st.clube)) st.clubesPassados.push(st.clube);
  if (comoEmprestimo) { st.dono = st.dono || st.clube; st.emprestimo = { ate: st.ano + Math.max(2, st.k) }; }
  else { st.dono = null; st.emprestimo = null; }
  st.clube = id;
  st.periodosReserva = 0;
  st.pediuSaida = false;
  st.tecnicoNovo = null;
}

// ---------- escolher uma opção ----------
export function escolher(st, indice) {
  const d = st.decisao; if (!d) return st;
  const o = d.opcoes[indice];
  st.resultadoEvento = null;
  const r = rngDe(st.seed, 'escolha', st.ano, indice, st.eventosUsados.length);
  if (o.tipo === 'rapida') {
    const x = RAPIDAS.find((e) => e.id === d.id);
    const texto = x.opcoes[o.indice].aplicar(api(st, r), st);
    st.resultadoEvento = { titulo: x.titulo, escolha: o.rotulo, texto: texto || '' };
    st.decisao = null;
    return continuar(st);
  }
  switch (o.tipo) {
    case 'base': st.clube = o.clube; st.clubeBase = o.clube; if (o.promessa) st.promessa = { clube: o.clube, papel: o.promessa, ate: 18 }; break;
    case 'transferir':
      mudarClube(st, o.clube, false);
      st.clausula = null; st.preso = null;
      if (o.contrato === 'clausula') { st.efeitos.push({ tipo: 'papel', valor: 2, resta: st.k }); st.clausula = { clube: o.clube, ano: st.ano }; }
      if (o.contrato === 'longo') { st.efeitos.push({ tipo: 'papel', valor: 2, resta: st.k * 2 }); st.preso = { clube: o.clube, ate: st.ano + st.k * 2 }; }
      if (o.contrato === 'despedida') { st.efeitos.push({ tipo: 'papel', valor: 2, resta: 30 }); st.flags.despedida = o.clube; }
      break;
    case 'emprestimo': if (st.emprestimo) { st.clube = o.clube; st.emprestimo = { ate: st.ano + Math.max(2, st.k) }; } else mudarClube(st, o.clube, true); break;
    case 'voltar': { const dono = st.dono; st.emprestimo = null; st.dono = null; if (!st.clubesPassados.includes(st.clube)) st.clubesPassados.push(st.clube); st.clube = dono; break; }
    case 'definitivo': st.emprestimo = null; st.dono = null; break;
    case 'ficar': if (st.jogador.traco === 'cria' && st.clube === st.clubeBase) st.jogador.ovr = Math.min(99, st.jogador.ovr + 1); break;
    case 'aposentar': encerrar(st, 'voluntaria'); st.decisao = null; return st;
    case 'despedida':
      // Uma temporada a mais, com o time jogando por você e um último lance garantido.
      st.ultimaTemporada = st.ano; st.clausula = null; st.preso = null;
      st.efeitos.push({ tipo: 'titulo', valor: 0.8, resta: 1 }, { tipo: 'papel', valor: 2, resta: 1 });
      break;
    case 'estilo': st.jogador.traco = o.traco; break;
    case 'manterEstilo': break;
    case 'evento': {
      const ev = EVENTOS.find((e) => e.id === d.id);
      const texto = ev.opcoes[o.indice].aplicar(api(st, r));
      st.resultadoEvento = { titulo: ev.titulo, escolha: o.rotulo, texto: texto || '' };
      break;
    }
  }
  if (o.tipo === 'evento' && st.flags.trocarEstilo) {
    // A troca de posição pede um estilo novo antes de seguir a carreira.
    st.flags.trocarEstilo = false;
    st.decisao = decisaoEstilo(st);
    return st;
  }
  st.decisao = null;
  if (st.fim) return st;
  st.blocoRestante = st.ultimaTemporada === st.ano ? 1 : st.k;
  st.ultimoBloco = [];
  st.rapidaFeita = false;
  return continuar(st);
}

// Escolhas rápidas no meio do ciclo: um toque, efeito na temporada que vai começar.
const RAPIDAS = [
  { id: 'sacrificio', titulo: 'Dor na reta final', icone: 'fogo', texto: 'Uma dor na coxa aparece antes dos jogos que decidem a temporada.',
    opcoes: [
      { rotulo: 'Jogar no sacrifício', detalhe: 'Time mais forte na reta final · 30%: lesão, −2 de OVR', aplicar: (a) => { a.efeito('titulo', 1.2, 1); return a.sorte(0.3) ? (a.ovr(-2), 'Você segurou o time, mas a lesão veio: −2 de OVR.') : 'Jogou no limite e aguentou.'; } },
      { rotulo: 'Se poupar', detalhe: 'Menos jogos nesta temporada, sem risco', aplicar: (a) => { a.efeito('jogos', -0.15, 1); return 'Você ficou fora de alguns jogos para se recuperar.'; } },
    ] },
  { id: 'treino', titulo: 'Treino extra ou descanso', icone: 'relogio', texto: 'A pré-temporada começa. O preparador deixa a carga com você.',
    opcoes: [
      { rotulo: 'Treino extra', detalhe: 'Evolui mais nesta temporada · 20%: desgaste, −1 de OVR', aplicar: (a) => { a.efeito('cresc', 0.8, 1); return a.sorte(0.2) ? (a.ovr(-1), 'Exagerou na carga: −1 de OVR.') : 'A carga extra vai aparecer em campo.'; } },
      { rotulo: 'Descansar o corpo', detalhe: 'O auge dura um pouco mais', aplicar: (a) => { a.efeito('declinio', 0.5, 40); return 'Corpo inteiro para os próximos anos.'; } },
    ] },
  { id: 'entrevista', titulo: 'Microfone depois do clássico', icone: 'raio', texto: (st, a) => (a.grupo() === 'GOL' ? 'Você fechou o gol no clássico e os repórteres te cercam.' : 'Você decidiu o clássico e os repórteres te cercam.'),
    opcoes: [
      { rotulo: 'Elogiar o grupo', detalhe: 'O técnico gosta: mais espaço no time', aplicar: (a) => { a.efeito('papel', 1.5, 1); return 'O vestiário gostou. O técnico também.'; } },
      { rotulo: 'Provocar o adversário', detalhe: 'Mais holofote na Bola de Ouro · o vestiário torce o nariz', aplicar: (a) => { a.efeito('bola', 2.5, 1); a.efeito('papel', -1, 1); return 'A frase virou manchete no mundo inteiro.'; } },
    ] },
  { id: 'garotos', titulo: 'O técnico pede uma mão', icone: 'mao', quando: (st) => st.jogador.idade >= 27, texto: 'Três garotos da base subiram. O técnico quer que você cuide deles.',
    opcoes: [
      { rotulo: 'Liderar os garotos', detalhe: 'Time mais unido: mais chances de título · menos gols seus', aplicar: (a) => { a.efeito('titulo', 0.8, 1); a.efeito('gols', -0.1, 1); return 'O grupo fechou com você.'; } },
      { rotulo: 'Focar no seu jogo', detalhe: '+10% de gols e assistências nesta temporada', aplicar: (a) => { a.efeito('gols', 0.1, 1); a.efeito('ast', 0.1, 1); return 'Cabeça só no seu jogo.'; } },
    ] },
  { id: 'amistosos', titulo: 'Convocação para amistosos', icone: 'raio', quando: (st) => st.jogador.idade >= 19 && st.jogador.idade <= 32, texto: 'A seleção te chama para amistosos no meio da temporada do clube.',
    opcoes: [
      { rotulo: 'Ir para a seleção', detalhe: 'Mais chance de convocação · menos jogos no clube', aplicar: (a) => { a.efeito('selecao', 1.5, 1); a.efeito('jogos', -0.08, 1); return 'Você ganhou pontos com o técnico da seleção.'; } },
      { rotulo: 'Pedir dispensa', detalhe: 'Mais espaço no clube · a seleção pode te esquecer', aplicar: (a) => { a.efeito('papel', 1, 1); a.efeito('selecao', -1, 1); return 'Ficou no clube e ganhou espaço.'; } },
    ] },
  { id: 'provocacao', titulo: 'O rival provocou', icone: 'fogo', peso: 3, quando: (st) => st.jogador.idade >= 20 && st.mundo.estrelas[0].clube !== st.clube,
    texto: (st, a) => `${a.rival().nome} disse na TV que você "nunca vai ganhar nada grande".`,
    opcoes: [
      { rotulo: 'Responder à altura', detalhe: '60%: mais votos na Bola de Ouro · 40%: o vestiário não gosta, menos espaço', aplicar: (a) => (a.sorte(0.6) ? (a.efeito('bola', 3, 1), 'A resposta viralizou. O mundo inteiro está olhando.') : (a.efeito('papel', -1.5, 1), 'A briga pegou mal no vestiário.')) },
      { rotulo: 'Responder em campo', detalhe: 'Time mais focado: mais chances de título', aplicar: (a) => { a.efeito('titulo', 0.8, 1); return 'Silêncio na imprensa. Fome em campo.'; } },
    ] },
  { id: 'exClube', titulo: 'Reencontro com o ex-clube', icone: 'casa', peso: 6, quando: (st, a) => !!a.exNaLiga(),
    texto: (st, a) => { const ex = a.exNaLiga(); const saida = st.saidas[ex]; const fim = a.grupo() === 'GOL' ? 'Você fechou o gol contra eles.' : 'Você marcou contra eles.';
      return `Jogo contra o ${a.nomeClube(ex)}. ${saida === 'idolo' ? 'A torcida que te idolatrava está toda lá.' : saida === 'cedo' ? 'A torcida não esqueceu como você saiu.' : 'Muita gente lá ainda lembra de você.'} ${fim}`; },
    opcoes: [
      { rotulo: 'Comemorar na cara deles', detalhe: 'A torcida nova vibra · a antiga nunca mais esquece, e a imprensa critica', aplicar: (a, st) => { const ex = a.exNaLiga(); a.marcarReencontro(ex); a.idolatria(st.clube, 6); a.idolatria(ex, -25); a.efeito('bola', 0.8, 1); a.flag('provocou', { clube: ex, ano: st.ano }); return `A torcida do ${a.clube().nome} foi ao delírio. A do ${a.nomeClube(ex)}, não.`; } },
      { rotulo: 'Não comemorar', detalhe: 'Respeito das duas torcidas', aplicar: (a, st) => { const ex = a.exNaLiga(); a.marcarReencontro(ex); a.idolatria(ex, 8); a.idolatria(st.clube, -2); return 'Braços abaixados. Até a torcida adversária aplaudiu.'; } },
    ] },
  { id: 'tecnicoNovo', titulo: 'Técnico novo', icone: 'prancheta', peso: 14,
    quando: (st) => !!st.tecnicoNovo && st.tecnicoNovo.clube === st.clube && st.tecnicoNovo.ano >= st.ano - 2 && !!st.tecnico && st.tecnico.clube === st.clube && st.ultimaTemporada == null,
    texto: (st, a) => `${a.tecnico().nome} chegou ao ${a.clube().nome}. Ele ainda não sabe quem você é.`,
    opcoes: [
      { rotulo: 'Ganhar ele no treino', detalhe: '70%: ganha a confiança dele · 30%: exagera na carga, −1 de OVR', aplicar: (a, st) => { st.tecnicoNovo = null; return a.sorte(0.7) ? (a.confianca(18), 'Primeiro a chegar, último a sair. Ele reparou.') : (a.confianca(6), a.ovr(-1), 'Treinou demais e sentiu a coxa: −1 de OVR.'); } },
      { rotulo: 'Mostrar quem manda no vestiário', detalhe: (st, a) => `${['idolo', 'lenda'].includes(a.nivelIdolo(st.clube)) ? 70 : 40}%: vira o homem de confiança dele · ${['idolo', 'lenda'].includes(a.nivelIdolo(st.clube)) ? 30 : 60}%: choque de egos, perde espaço`,
        aplicar: (a, st) => { st.tecnicoNovo = null; const p = ['idolo', 'lenda'].includes(a.nivelIdolo(st.clube)) ? 0.7 : 0.4; return a.sorte(p) ? (a.confianca(28), 'Ele entendeu o recado: o time passa por você.') : (a.confianca(-22), a.efeito('papel', -1, 1), 'Ele não gostou nada. Começou a temporada no banco.'); } },
    ] },
  { id: 'cobrarMinutos', titulo: 'Sem espaço', icone: 'relogio', peso: 9,
    quando: (st, a) => st.jogador.idade >= 20 && st.jogador.idade <= 36 && !st.emprestimo && ['reserva', 'opcao'].includes(a.papel()) && !!st.tecnico && st.tecnico.clube === st.clube && st.ultimaTemporada == null,
    texto: (st, a) => `Mais uma temporada no banco do ${a.clube().nome}. ${a.tecnico().nome} não te dá espaço.`,
    opcoes: [
      { rotulo: 'Cobrar em público', detalhe: '40%: ele cede e você ganha a vaga · 60%: perde a confiança dele e vira manchete',
        aplicar: (a, st) => (a.sorte(0.4) ? (a.efeito('papel', 4, 1), a.confianca(5), a.flag('cobrou', { ano: st.ano, ok: true }), 'A entrevista caiu como uma bomba, e ele cedeu.') : (a.confianca(-25), a.efeito('papel', -1.5, 1), a.flag('cobrou', { ano: st.ano, ok: false }), 'Ele respondeu na coletiva e te esqueceu de vez.')) },
      { rotulo: 'Conversar no particular', detalhe: 'Ganha a confiança dele aos poucos · um pouco mais de espaço', aplicar: (a) => { a.confianca(12); a.efeito('papel', 1, 1); return 'Conversa franca. Ele prometeu olhar com outros olhos.'; } },
      { rotulo: 'Pedir para ser negociado', detalhe: 'Na próxima janela chegam 3 propostas · a torcida não gosta', aplicar: (a, st) => { a.pedirSaida(); a.idolatria(st.clube, -8); a.confianca(-10); return 'O pedido chegou à diretoria. A janela vai ser agitada.'; } },
    ] },
  { id: 'tecnicoDesconfia', titulo: 'Fora da lista', icone: 'alerta', peso: 8,
    quando: (st) => st.jogador.idade >= 19 && !!st.tecnico && st.tecnico.clube === st.clube && st.tecnico.confianca <= 35 && st.ultimaTemporada == null,
    texto: (st, a) => `${a.tecnico().nome} te deixou fora da lista do clássico. O recado foi claro.`,
    opcoes: [
      { rotulo: 'Treinar calado', detalhe: 'Recupera a confiança dele aos poucos', aplicar: (a) => { a.confianca(16); return 'Cabeça baixa e trabalho. Ele vai ter que te ver.'; } },
      { rotulo: 'Ir à diretoria', detalhe: '50%: o técnico cai · 50%: a diretoria fica com ele, e você perde espaço',
        aplicar: (a) => (a.sorte(0.5) ? `A diretoria demitiu o técnico. ${a.trocarTecnico(58)} assume e quer você no time.` : (a.confianca(-15), a.efeito('papel', -2, 1), 'A diretoria bancou o técnico. Seu espaço encolheu.')) },
    ] },
  { id: 'listaCopa', titulo: 'A lista da Copa', icone: 'passaporte', especial: true,
    texto: (st, a) => `A lista para a Copa do Mundo ${st.ano + 1} sai no fim da temporada. ${st.jogador.ovr >= corteSelecao(st.paisSelecao) + 2 ? 'Sua vaga parece encaminhada, se o corpo aguentar.' : 'Você está na briga por uma das últimas vagas.'}`,
    opcoes: [
      { rotulo: 'Jogar tudo até a lista', detalhe: 'Vaga mais perto · 15%: lesão e corte da Copa', aplicar: (a, st) => { a.efeito('selecao', 2.5, 1); st.riscoCorte = 0.15; return 'Cada jogo vale a Copa. Você não tira o pé.'; } },
      { rotulo: 'Administrar o corpo', detalhe: 'Chega inteiro · menos jogos no clube e a vaga fica mais difícil', aplicar: (a, st) => { a.efeito('jogos', -0.1, 1); a.efeito('selecao', -1, 1); st.riscoCorte = 0.01; return 'Você escolheu chegar inteiro.'; } },
    ] },
  { id: 'rivalJunto', titulo: 'O rival no seu vestiário', icone: 'raio', peso: 50, quando: (st) => st.mundo.estrelas[0].clube === st.clube,
    texto: (st, a) => `${a.rival().nome} chegou ao ${a.clube().nome}. Agora vocês disputam o mesmo vestiário.`,
    opcoes: [
      { rotulo: 'Brigar pela vaga', detalhe: '60%: você vence a disputa, +2 de OVR · 40%: perde espaço nesta temporada', aplicar: (a) => (a.sorte(0.6) ? (a.ovr(2), 'Você ganhou a queda de braço. +2 de OVR.') : (a.efeito('papel', -2, 1), 'Ele ganhou a vaga desta vez.')) },
      { rotulo: 'Jogar junto', detalhe: 'Time muito mais forte · menos gols seus', aplicar: (a) => { a.efeito('titulo', 1.5, 1); a.efeito('gols', -0.12, 1); return 'Juntos, viraram a dupla mais temida do mundo.'; } },
    ] },
];
function decisaoRapida(st) {
  const r = rngDe(st.seed, 'rapida', st.ano);
  if (st.jogador.idade < 18 || r() > (st.k === 1 ? 0.4 : 0.5)) return null;
  const a = api(st, r);
  const usadas = st.rapidasUsadas || [];
  const cands = RAPIDAS.filter((x) => !x.especial && !usadas.slice(-3).includes(x.id) && (!x.quando || x.quando(st, a)) && !(x.id === 'rivalJunto' && usadas.includes('rivalJunto')));
  if (!cands.length) return null;
  const x = sortearPeso(r, cands, (c) => c.peso || 1);
  st.rapidasUsadas = [...usadas, x.id];
  return montarRapida(st, x, a);
}
function montarRapida(st, x, a) {
  return { tipo: 'rapida', id: x.id, titulo: x.titulo, icone: x.icone, texto: typeof x.texto === 'function' ? x.texto(st, a) : x.texto,
    opcoes: x.opcoes.map((o, i) => ({ tipo: 'rapida', indice: i, rotulo: o.rotulo, titulo: o.rotulo, sub: typeof o.detalhe === 'function' ? o.detalhe(st, a) : o.detalhe })) };
}
// Antes de uma temporada de Copa, quem briga por vaga (ou quer chegar inteiro) decide como jogar até a lista.
function decisaoCopa(st) {
  const j = st.jogador;
  const corte = corteSelecao(st.paisSelecao);
  if (!ANOS_COPA(st.ano + 1) || (st.copaPerguntada || []).includes(st.ano) || j.idade < 19 || j.idade > 36 || j.ovr < corte - 4 || j.ovr > corte + 3 || (st.copaPerguntada || []).length >= 2) return null;
  st.copaPerguntada = [...(st.copaPerguntada || []), st.ano];
  return montarRapida(st, RAPIDAS.find((x) => x.id === 'listaCopa'), api(st, rngDe(st.seed, 'copa', st.ano)));
}

function continuar(st) {
  while (st.blocoRestante > 0 && !st.fim) {
    if (!st.rapidaFeita) {
      const d = decisaoRapida(st);
      st.rapidaFeita = true;
      if (d) { st.decisao = d; return st; }
    }
    const dc = decisaoCopa(st);
    if (dc) { st.decisao = dc; return st; }
    const t = simularTemporada(st);
    if (t.momento) { st.pendente = t; st.momento = t.momento; return st; }
    fecharTemporada(st, t);
  }
  if (!st.fim && st.ultimaTemporada != null) encerrar(st, 'despedida');
  if (!st.fim) st.decisao = gerarDecisao(st);
  return st;
}

// Pode deixar a cobrança para o cobrador oficial: mais seguro, sem glória (e com cobrança se der errado).
export const CHANCE_COBRADOR = { penalti: 0.74, falta: 0.38 };
export const podeDeixar = (m) => !!m && !!CHANCE_COBRADOR[m.tipo] && m.modo !== 'rival' && m.modo !== 'despedida';
export function resolverMomento(st, venceu, { deixou = false } = {}) {
  const t = st.pendente; if (!t) return st;
  const m = t.momento;
  if (deixou && podeDeixar(m)) {
    const r = rngDe(st.seed, 'cobrador', st.ano);
    venceu = r() < CHANCE_COBRADOR[m.tipo];
    st.deixou = (st.deixou || 0) + 1;
  } else deixou = false;
  aplicarFinal(st, t, m, venceu);
  st.momentosUsados++;
  if (venceu && !deixou) st.momentosVencidos = (st.momentosVencidos || 0) + 1;
  if (m.rival && !deixou) { st.duelos = st.duelos || { v: 0, d: 0 }; st.duelos[venceu ? 'v' : 'd']++; }
  t.momento = null; t.momentoResultado = { ...m, venceu, deixou };
  st.momento = null; st.pendente = null;
  fecharTemporada(st, t);
  return continuar(st);
}

// ---------- competições ----------
function mataMata(r, times, forcaDe, rotulos, escala = 3.4) {
  // times em ordem de chaveamento; devolve { campeao, fase: {id: rótulo de onde parou}, final: [a,b] }
  let vivos = [...times];
  const fase = {}; let rodada = 0; let final = null; const jogos = [];
  while (vivos.length > 1) {
    const prox = [];
    if (vivos.length === 2) final = [vivos[0], vivos[1]];
    for (let i = 0; i < vivos.length; i += 2) {
      const a = vivos[i], b = vivos[i + 1];
      if (b === undefined) { prox.push(a); continue; }
      const p = 1 / (1 + Math.exp(-(forcaDe(a) - forcaDe(b)) / escala));
      const v = r() < p ? a : b; const per = v === a ? b : a;
      fase[per] = rotulos[rodada] || 'Eliminado';
      jogos.push({ a, b, rot: rotulos[rodada] || 'Eliminado' });
      prox.push(v);
    }
    vivos = prox; rodada++;
  }
  fase[vivos[0]] = 'Campeão';
  return { campeao: vivos[0], fase, final, jogos };
}
const ROTULOS = { 32: ['Fase de grupos', 'Oitavas', 'Quartas', 'Semifinal', 'Vice'], 16: ['Oitavas', 'Quartas', 'Semifinal', 'Vice'], 8: ['Quartas', 'Semifinal', 'Vice'] };
const JOGOS_FASE = { 'Fase de liga': 8, 'Fase de grupos': 6, Oitavas: 8, Quartas: 10, Semifinal: 12, Vice: 13, Campeão: 13 };

function forcaEfetiva(st, r, id, infl) {
  let f = CLUBES[id].forca + normal(r) * 1.2;
  if (id === st.clube) f += infl;
  return f;
}

// O lance decisivo depende da posição e do estilo: atacante finaliza, meia dá o passe, zagueiro desarma, goleiro defende.
function tipoLance(st, r) {
  const j = st.jogador; const g = grupo(j.pos); const tr = j.traco;
  if (g === 'GOL') return 'defesa';
  const p = g === 'ATA' ? { penalti: 3, falta: tr === 'chuteLonge' ? 3 : 1.5, cara: tr === 'driblador' || tr === 'velocista' ? 5 : 3, cabeca: tr === 'cabeceio' ? 6 : 2 }
    : g === 'MEI' ? { passe: tr === 'garcom' || tr === 'maestro' ? 6 : 4, falta: tr === 'bolaParada' || tr === 'chuteLonge' ? 6 : 2.5, penalti: 2, ...(j.pos === 'VOL' ? { carrinho: tr === 'desarme' ? 6 : 3 } : {}) }
    : { carrinho: ['desarme', 'xerife', 'marcacao'].includes(tr) ? 6 : 4, cabeca: tr === 'zagGol' ? 6 : 2, ...(j.pos === 'LE' || j.pos === 'LD' ? { passe: tr === 'apoio' ? 5 : 2 } : {}) };
  return sortearPeso(r, Object.keys(p), (k) => p[k]);
}
// Pressão de 0 a 1: final de Copa do Mundo pesa mais que confronto direto. Sangue frio alivia.
function pressaoLance(st, f, conf) {
  const base = f.k === 'sel' ? (f.tipoSel === 'copaMundo' ? 1 : 0.8) : f.k === 'cont' ? (conf === 'UEFA' || conf === 'CONMEBOL' ? 0.85 : 0.65) : f.k === 'contDuelo' ? (f.mm ? 0.8 : 0.7) : f.k === 'selMM' ? (f.tipoSel === 'copaMundo' ? 0.85 : 0.7) : f.k === 'despedida' ? 0.3
    : { mundial: 0.7, cont2: 0.55, copa: 0.5 }[f.k] ?? { titulo: 0.65, queda: 0.6, acesso: 0.55, rival: 0.5, direto: 0.3 }[f.modo] ?? 0.4;
  // Origem e imprensa: o filho do craque é comparado, o garoto da várzea joga solto, quem foi criticado sente o peso.
  const origem = origemDe(st);
  const extra = (origem === 'filho' ? 0.08 : origem === 'varzea' ? -0.08 : 0) + (st.criticado === st.ano ? 0.1 : 0);
  return limitar((base + extra) * (st.jogador.traco === 'frio' ? 0.6 : st.flags.frio ? 0.8 : 1), 0, 1);
}

// ---------- a imprensa ----------
// Toda temporada sai uma manchete. O tom depende do que se esperava de você (a origem) e do que você entregou.
const ESPERADO = {
  alta: [[18, 1.5], [20, 2.3], [23, 3], [31, 3.6], [99, 3]],
  media: [[18, 1], [20, 1.6], [23, 2.3], [31, 3], [99, 2.5]],
  baixa: [[18, 0.9], [20, 1.5], [23, 2.3], [31, 3], [99, 2.5]],
};
const PONTOS_IMPRENSA_TROFEU = { liga: 2, liga2: 0.6, copa: 1, ucl: 3, liberta: 3, cont: 3, cont2: 1.5, mundial: 1, copaMundo: 4, contSel: 2.5, olimpico: 1.5 };
const PONTOS_IMPRENSA_PREMIO = { bola: 5, bola2: 3, bola3: 2, craqueLiga: 1.5, chuteira: 2, luva: 2, artilheiro: 1, garcom: 1, selecaoAno: 1.5, jovem: 1.5, craqueCopa: 2, goleiroLiga: 1, defensorLiga: 1, meioLiga: 1 };
export const expectativaDe = (st) => (ORIGENS[origemDe(st)] || {}).expectativa || 'media';
const nomeManchete = (s) => s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const MANCHETES = {
  bom: {
    filho: ['Fez jus ao sobrenome: {N} brilha no {C}', 'O filho já assusta mais que o pai: {N} encanta no {C}', '{N} sai da sombra do pai e vira o dono do {C}'],
    varzea: ['De onde saiu esse cara? {N} vira sensação no {C}', 'Do campo de terra para o estádio lotado: {N} é a surpresa do ano', 'Ninguém apostava. Agora todo mundo fala de {N}'],
    europa: ['A aposta europeia deu certo: {N} brilha no {C}', 'Formado na Europa, {N} joga como gente grande no {C}', '{N} mostra por que a academia apostou nele'],
    bruto: ['O diamante começa a ser lapidado: {N} explode no {C}', '{N} mostra por que o olheiro se encantou', 'Talento puro: {N} decide pelo {C}'],
    geral: ['Temporada de gala de {N} no {C}', '{N} é o nome da temporada no {C}', '{N} supera as expectativas no {C}'],
  },
  ruim: {
    filho: ['A sombra do pai pesa: {N} decepciona no {C}', 'Só o sobrenome? {N} vira alvo da crítica', 'Torcida do {C} cobra mais de {N}: "o pai jogava mais"'],
    varzea: ['{N} perde espaço no {C} e volta a ser um desconhecido', 'Ano para esquecer de {N} no {C}', 'Quem é {N}? Longe dos holofotes, o garoto da várzea some do mapa'],
    europa: ['Formado na Europa, {N} ainda não convenceu no {C}', 'Muita academia, pouco gol: {N} vira alvo no {C}', '{N} decepciona e a imprensa pergunta: onde está o craque?'],
    bruto: ['Talento jogado fora? {N} não engrena no {C}', 'Promessa que não vingou: {N} some no {C}', '{N} tem talento de sobra e cabeça de menos, diz a imprensa'],
    geral: ['{N} decepciona no {C}', 'Ano ruim de {N}: a torcida do {C} perdeu a paciência', 'Cadê o {N} de antes? Temporada apagada no {C}'],
  },
  neutro: ['{N} cumpre o papel no {C}', 'Temporada regular de {N} no {C}', 'Ano discreto de {N} no {C}', '{N} segue em silêncio no {C}'],
  jovem: ['{N}, {I} anos, dá os primeiros passos no {C}', 'Garoto de {I} anos, {N} ganha os primeiros minutos no {C}', 'A base do {C} aposta em {N}, {I} anos'],
  jovemTitular: ['{N}, {I} anos, já é titular no {C}', 'Garoto de {I} anos, {N} assume a camisa titular do {C}', 'Com {I} anos, {N} ganha a vaga no {C}'],
};
// O lance decisivo da temporada, quando ele decidiu alguma coisa, vira a capa.
function mancheteLance(st, m, N, C, exp) {
  if (!m || m.modo === 'direto') return null;
  if (m.modo === 'despedida') return m.venceu ? { texto: `${N} se despede ${{ defesa: 'com uma defesa', carrinho: 'salvando o time', passe: 'com uma assistência' }[m.tipo] || 'com gol'}, e o ${C} inteiro chora`, tom: 'bom' } : { texto: `Sem o lance final, mas aplaudido de pé: ${N} se despede do ${C}`, tom: 'bom' };
  if (m.modo === 'selMM') {
    const fs = FASE_SEL[m.faseSel] || ['', 'a próxima fase', 'no mata-mata'];
    const pais = comArtigo(m.meuId); const pl = /^os /.test(pais);
    const cai = pl ? 'caem' : 'cai', vai = pl ? 'vão' : 'vai';
    if (m.deixou) return m.venceu || exp === 'baixa' ? null : { texto: `Fugiu da responsabilidade? ${N} não bateu, e ${pais} ${cai} ${fs[2]}`, tom: 'ruim' };
    return m.venceu ? { texto: `${N} decide, e ${pais} ${vai} para ${fs[1]}`, tom: 'bom' } : { texto: `${N} falha, e ${pais} ${cai} ${fs[2]}`, tom: exp === 'baixa' ? 'neutro' : 'ruim' };
  }
  const de = m.sel ? artigoPais(m.meuId) : `do ${m.meuNome}`;
  const final = !m.modo;
  if (m.deixou) {
    if (m.venceu || exp === 'baixa') return null;
    return { texto: final ? `Fugiu da responsabilidade? ${N} não bateu, e a ${m.comp} escapa ${de}` : `Fugiu da responsabilidade? ${N} não bateu, e o ${m.meuNome} pagou caro`, tom: 'ruim' };
  }
  if (m.venceu) {
    const texto = final ? `${N} decide, e a ${m.comp} é ${de}` : { titulo: `${N} decide na última rodada, e o título é ${de}`, queda: `${N} salva o ${C} da queda na última rodada`, acesso: `${N} decide, e o ${C} sobe`, rival: `${N} vence o duelo com ${m.rival ? m.rival.nome : 'o rival'}` }[m.modo];
    return texto ? { texto, tom: 'bom' } : null;
  }
  const texto = final ? `${N} falha no lance decisivo, e a ${m.comp} escapa ${de}` : { titulo: `${N} falha na última rodada, e o título escapa`, queda: `${N} falha, e o ${C} cai`, acesso: `${N} falha, e o acesso fica para depois`, rival: `${m.rival ? m.rival.nome : 'O rival'} leva a melhor no duelo com ${N}` }[m.modo];
  return texto ? { texto, tom: exp === 'baixa' ? 'neutro' : 'ruim' } : null;
}
function mancheteDaTemporada(st, t, r) {
  const j = st.jogador;
  const idade = t.idade;
  const N = nomeManchete(j.sobrenome); const C = CLUBES[st.clube].nome;
  const origem = origemDe(st); const exp = expectativaDe(st);
  const preencher = (x) => x.replace(/\{N\}/g, N).replace(/\{C\}/g, C).replace(/\{I\}/g, idade);
  st.imprensa = st.imprensa || { bom: 0, ruim: 0, neutro: 0 };
  const sair = (texto, tom, forte = false) => { st.imprensa[tom]++; return { texto: preencher(texto), tom, forte }; };
  // Casos que sempre viram capa.
  const tr = st.traicao;
  if (tr && tr.ano === st.ano && !tr.noticiada) {
    tr.noticiada = true;
    const de = CLUBES[tr.de].nome;
    return sair(tr.idolo ? `"Mercenário": ${N} troca o ${de} pelo arquirrival ${CLUBES[tr.para].nome}` : `${N} atravessa a rua e assina com o ${CLUBES[tr.para].nome}. Torcida do ${de} protesta`, 'ruim', true);
  }
  const fr = st.fracasso;
  if (fr && fr.ano === st.ano && !fr.noticiada) {
    fr.noticiada = true;
    if (exp === 'alta') { st.efeitos.push({ tipo: 'bola', valor: -1, resta: 2 }); st.criticado = st.ano + 1; }
    const X = CLUBES[fr.clube].nome;
    return sair(escolha(r, [`Não aguentou a pressão: ${N} deixa o ${X} pela porta dos fundos`, `O ${X} desistiu de ${N}`, `${N} sai do ${X} sem deixar saudade`]), 'ruim', true);
  }
  if (st.ultimaTemporada === st.ano && !t.momentoResultado) return sair(`A última dança: ${N} se despede do ${C}`, 'bom', true);
  const cb = st.flags.cobrou;
  if (cb && cb.ano === st.ano) { st.flags.cobrou = null; return sair(cb.ok ? `${N} peita o técnico e ganha a vaga no ${C}` : `${N} cobra o técnico em público e perde espaço no ${C}`, cb.ok ? 'neutro' : 'ruim', true); }
  const pv = st.flags.provocou;
  if (pv && pv.ano === st.ano) return sair(`${N} provoca o ex-clube, e a imprensa critica: "faltou respeito com o ${CLUBES[pv.clube].nome}"`, 'ruim', true);
  if (t.premios.some((p) => p.id === 'bola')) {
    return sair(origem === 'varzea' ? 'Da várzea para o topo do mundo: {N} leva a Bola de Ouro' : origem === 'filho' ? 'Maior que o pai: {N} conquista a Bola de Ouro' : origem === 'bruto' ? 'O diamante brilhou: {N} é o melhor do mundo' : '{N} é o melhor do mundo', 'bom', true);
  }
  if (t.trofeus.some((x) => x.tipo === 'copaMundo')) return sair(`${N} é campeão do mundo com ${nomePais(st.paisSelecao)}`, 'bom', true);
  const ml = mancheteLance(st, t.momentoResultado, N, C, exp);
  if (ml) return sair(ml.texto, ml.tom, true);
  if (t.rebaixado && t.papel === 'titular') return sair('{C} cai, e {N} vira alvo da torcida', 'ruim', true);
  // Resto: o que você entregou contra o que se esperava.
  let s = { titular: 2, rotacao: 1, opcao: 0.3, reserva: -1 }[t.papel] || 0;
  for (const x of t.trofeus) s += (PONTOS_IMPRENSA_TROFEU[x.tipo] || 0) * (x.tipo === 'copaMundo' || x.tipo === 'contSel' || x.tipo === 'olimpico' ? 1 : pesoTitulo(st, x.tipo, st.clube));
  for (const p of t.premios) s += PONTOS_IMPRENSA_PREMIO[p.id] || 0;
  if (t.sel.convocado) s += 0.5;
  if (t.rebaixado) s -= 2;
  const e = ESPERADO[exp].find(([ate]) => idade <= ate)[1];
  const d = s - e;
  t.entrega = Math.round(s * 10) / 10;
  const chave = origem || 'geral';
  if (d >= 1.5) {
    const tom = sair(escolha(r, MANCHETES.bom[r() < 0.7 ? chave : 'geral']), 'bom', d >= 3);
    if (exp === 'baixa') st.efeitos.push({ tipo: 'bola', valor: 1, resta: 2 });
    return tom;
  }
  // Quem veio de baixo e não se firma volta ao anonimato.
  // Também volta ao anonimato quem passa dos 24 longe das ligas grandes, ou na segunda divisão.
  const longe = !LIGAS_FORTES.has(t.ligaId) && !LIGAS_MEDIAS.has(t.ligaId);
  const anonimo = exp === 'baixa' && ((idade >= 21 && (t.papel === 'reserva' || t.papel === 'opcao')) || (idade >= 25 && (longe || t.div === 2) && s < e));
  if ((d <= -1.5 || anonimo) && idade >= 19) {
    const tom = sair(escolha(r, MANCHETES.ruim[r() < 0.7 ? chave : 'geral']), 'ruim', d <= -3);
    // Expectativa alta e entrega baixa: a crítica pesa nos votos e na pressão do próximo ano.
    if (exp === 'alta') { st.efeitos.push({ tipo: 'bola', valor: -1, resta: 2 }); st.criticado = st.ano + 1; }
    return tom;
  }
  return sair(escolha(r, idade <= 18 ? (t.papel === 'titular' ? MANCHETES.jovemTitular : MANCHETES.jovem) : MANCHETES.neutro), 'neutro');
}

const zonaQueda = (pais) => (pais === 'BRA' ? 4 : 3);
const zonaAcesso = (pais) => (pais === 'BRA' ? 4 : 2);
const divisoes = (pais) => [1, 2].map((d) => Object.values(LIGA).find((l) => l.pais === pais && l.div === d));
function mudancaDivisao(st, t, tabelas) {
  const L = LIGA[t.ligaId]; const tab = tabelas[t.ligaId];
  const [div1, div2] = divisoes(L.pais);
  delete st.ligaPendente; delete t.rebaixado; delete t.acesso;
  if (L.div === 1 && div2 && t.posicao > tab.length - zonaQueda(L.pais)) {
    const sobe = tabelas[div2.id][0];
    st.ligaPendente = [[st.clube, div2.id], [sobe, div1.id]]; t.rebaixado = true;
  } else if (L.div === 2 && div1 && t.posicao <= zonaAcesso(L.pais)) {
    const desce = tabelas[div1.id][tabelas[div1.id].length - 1];
    st.ligaPendente = [[st.clube, div1.id], [desce, div2.id]]; t.acesso = true;
  }
}

function simularTemporada(st) {
  const r = rngDe(st.seed, 'temporada', st.ano, st.clube, st.jogador.ovr);
  const j = st.jogador;
  const info = infoClube(st, st.clube);
  const ef = (tipo) => st.efeitos.filter((e) => e.tipo === tipo).reduce((a, e) => a + e.valor, 0);
  const capitao = (st.capitaes || []).includes(st.clube) ? 1.5 : 0;
  garantirTecnico(st);
  const tec = efeitoTecnico(st);
  const deltaPapel = j.ovr - info.forca + ef('papel') + efTraco(j.traco, 'papel') + capitao + tec;
  const papelLivre = papelDe(deltaPapel + bonusJovem(j.idade));
  const papelSemPromessa = limiteBase(papelLivre, j.idade);
  const papel = comPromessa(st, st.clube, papelSemPromessa);
  const P = PAPEIS[papel];
  const infl = limitar((j.ovr - info.forca) * P.peso, -1, 4) + ef('titulo') + efTraco(j.traco, 'time');
  const forcas = {};
  for (const id of Object.keys(CLUBES)) forcas[id] = forcaEfetiva(st, r, id, infl);
  const t = { ano: st.ano, idade: j.idade, clube: st.clube, ligaId: info.ligaId, liga: info.ligaNome, div: info.div, emprestimo: !!st.emprestimo,
    papel, ovrAntes: j.ovr, trofeus: [], premios: [], destaques: [], mundo: {}, tecnico: { nome: st.tecnico.nome, pais: st.tecnico.pais, confianca: st.tecnico.confianca },
    // Para explicar a minutagem na tela: nível do elenco e o que somou ou tirou na briga por posição.
    elenco: Math.round(info.forca), ajustePapel: { jovem: papelLivre !== papelDe(deltaPapel) ? bonusJovem(j.idade) : 0, outros: Math.round(ef('papel') + efTraco(j.traco, 'papel')), tecnico: Math.round(tec * 10) / 10, base: papelSemPromessa !== papelLivre && papel === papelSemPromessa, promessa: papel !== papelSemPromessa } };

  // Ligas: tabela final por força + acaso.
  const tabelas = {};
  for (const l of Object.values(LIGA)) {
    const ids = idsDaLiga(st, l.id);
    tabelas[l.id] = ids.map((id) => [id, forcas[id] + gumbel(r) * 2.6]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  }
  const tab = tabelas[info.ligaId];
  t.posicao = tab.indexOf(st.clube) + 1; t.nTabela = tab.length;
  t.campeaoLiga = tab[0];
  if (t.posicao === 1) t.trofeus.push({ comp: info.ligaNome, tipo: info.div === 1 ? 'liga' : 'liga2', liga: info.ligaId });
  // Acesso e rebaixamento do clube do jogador (Brasil, Inglaterra, Espanha).
  // A troca de divisão só vale no fim da temporada: os rankings e a vitrine deste ano são da liga em que ele jogou.
  mudancaDivisao(st, t, tabelas);

  // Copa nacional: os 16 mais fortes do país na temporada.
  const ligaPrinc = LIGA[LIGA_DO_PAIS[info.pais] || info.ligaId];
  if (ligaPrinc.copa) {
    const doPais = Object.keys(CLUBES).filter((id) => CLUBES[id].pais === info.pais);
    const chave = doPais.map((id) => [id, forcas[id] + gumbel(r) * 3]).sort((a, b) => b[1] - a[1]).slice(0, 16).map((x) => x[0]);
    const mm = mataMata(r, embaralhar(r, chave), (id) => forcas[id], ROTULOS[16]);
    const fase = mm.fase[st.clube] || 'Fase inicial';
    t.copa = { nome: ligaPrinc.copa, fase, campeao: mm.campeao, final: mm.final };
    if (fase === 'Campeão') t.trofeus.push({ comp: ligaPrinc.copa, tipo: 'copa' });
    t.mundo.copa = mm.campeao;
  }

  // Continentais: vagas pela tabela da temporada anterior.
  const anteriores = st.mundo.tabelas;
  const campeoesCont = {};
  for (const [conf, [princ, sec]] of Object.entries(CONTINENTAIS)) {
    const ligasConf = Object.values(LIGA).filter((l) => l.conf === conf && l.div === 1);
    if (!ligasConf.length) continue;
    const vagas = (nivel) => {
      const lista = [];
      for (const l of ligasConf) {
        const ordem = anteriores[l.id] || [...idsDaLiga(st, l.id)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
        const ini = nivel === 0 ? 0 : l.vagas[0];
        lista.push(...ordem.slice(ini, ini + l.vagas[nivel]).filter((id) => ligaDe(st, id) === l.id));
      }
      return lista;
    };
    const comp = (nome, ids, tamanho, tipo) => {
      if (!nome) return;
      let lista = [...new Set(ids)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
      if (lista.length < tamanho) {
        const resto = ligasConf.flatMap((l) => idsDaLiga(st, l.id)).filter((id) => !lista.includes(id) && !(tipo === 'cont2' && campeoesCont[conf + 'part']?.includes(id)))
          .sort((a, b) => CLUBES[b].forca - CLUBES[a].forca);
        lista.push(...resto.slice(0, tamanho - lista.length));
      }
      lista = lista.slice(0, tamanho);
      if (tipo === 'cont') campeoesCont[conf + 'part'] = lista;
      const rot = tamanho === 32 && conf === 'UEFA' ? ['Fase de liga', ...ROTULOS[32].slice(1)] : ROTULOS[tamanho];
      const mm = mataMata(r, embaralhar(r, lista), (id) => forcas[id], rot, 4.6);
      campeoesCont[conf + tipo] = mm.campeao;
      if (lista.includes(st.clube)) {
        const fase = mm.fase[st.clube];
        t[tipo] = { nome, fase, campeao: mm.campeao, final: mm.final };
        // O time do rival cruzou o seu caminho antes da final: vira chance de duelo.
        const rc = st.mundo.estrelas[0].clube;
        const jogo = rc !== st.clube && mm.jogos.find((x) => (x.a === st.clube && x.b === rc) || (x.b === st.clube && x.a === rc));
        // Os dois no mata-mata: o duelo cai na fase em que um deles foi eliminado (o outro seguiu vivo).
        const ordemF = [...rot, 'Campeão'];
        const iEu = ordemF.indexOf(fase), iEle = ordemF.indexOf(mm.fase[rc]);
        const iMm = Math.min(iEu, iEle);
        const noMataMata = rc !== st.clube && lista.includes(rc) && iEu >= 0 && iEle >= 0 && iEu !== iEle && iMm >= (/^Fase/.test(rot[0]) ? 1 : 0) && rot[iMm] !== 'Vice';
        if (jogo && jogo.rot !== 'Vice') t[tipo].duelo = { adv: rc, rot: jogo.rot, mm: !/^Fase/.test(jogo.rot) };
        else if (noMataMata) t[tipo].duelo = { adv: rc, rot: rot[iMm], mm: true };
        // Na fase de liga ou de grupos, todo mundo se enfrenta muito: estar na mesma competição já basta.
        else if (rc !== st.clube && lista.includes(rc) && /^Fase/.test(rot[0])) t[tipo].duelo = { adv: rc, rot: rot[0] };
        if (fase === 'Campeão') t.trofeus.push({ comp: nome, tipo: tipo === 'cont' ? (conf === 'UEFA' ? 'ucl' : conf === 'CONMEBOL' ? 'liberta' : 'cont') : 'cont2' });
      }
      t.mundo[tipo + conf] = mm.campeao;
    };
    const t1 = conf === 'UEFA' || conf === 'CONMEBOL' ? 32 : 8;
    comp(princ, vagas(0), t1, 'cont');
    comp(sec, vagas(1), conf === 'UEFA' ? 16 : 32, 'cont2');
  }

  // Mundial de Clubes da FIFA.
  if (ANOS_MUNDIAL_CLUBES(st.ano + 1)) {
    const cotas = { UEFA: 12, CONMEBOL: 6, CONCACAF: 4, AFC: 4 };
    const lista = Object.values(campeoesCont).filter((x) => typeof x === 'string' && CLUBES[x]);
    for (const [conf, n] of Object.entries(cotas)) {
      const melhores = Object.values(CLUBES).filter((c) => c.conf === conf && LIGA[ligaDe(st, c.id)].div === 1).sort((a, b) => b.forca - a.forca).map((c) => c.id);
      let i = 0; while (lista.filter((x) => CLUBES[x].conf === conf).length < n && i < melhores.length) { if (!lista.includes(melhores[i])) lista.push(melhores[i]); i++; }
    }
    const resto = Object.values(CLUBES).filter((c) => (c.conf === 'UEFA' || c.conf === 'CONMEBOL') && !lista.includes(c.id)).sort((a, b) => b.forca - a.forca).map((c) => c.id);
    while (lista.length < 32) lista.push(resto.shift());
    const mm = mataMata(r, embaralhar(r, lista.slice(0, 32)), (id) => forcas[id], ['Fase de grupos', 'Oitavas', 'Quartas', 'Semifinal', 'Vice']);
    if (lista.includes(st.clube)) {
      t.mundial = { nome: 'Copa do Mundo de Clubes da FIFA', fase: mm.fase[st.clube], campeao: mm.campeao, final: mm.final };
      if (mm.fase[st.clube] === 'Campeão') t.trofeus.push({ comp: 'Copa do Mundo de Clubes da FIFA', tipo: 'mundial' });
    }
    t.mundo.mundial = mm.campeao;
  }

  // Números do jogador na temporada.
  const L = LIGA[info.ligaId];
  const susp = ef('jogos');
  const fJogos = limitar(1 + susp, 0.1, 1.2);
  const jogosLiga = Math.round(L.jogos * entre(r, ...P.share) * fJogos);
  const extra = (t.copa ? Math.min(JOGOS_FASE[t.copa.fase] ? 5 : 1, 6) : 0) + (t.cont ? JOGOS_FASE[t.cont.fase] || 6 : 0) + (t.cont2 ? (JOGOS_FASE[t.cont2.fase] || 6) - 2 : 0) + (t.mundial ? 4 : 0);
  const jogos = Math.max(0, jogosLiga + Math.round(extra * entre(r, ...P.share) * fJogos));
  const media = idsDaLiga(st, info.ligaId).reduce((a, id) => a + CLUBES[id].forca, 0) / idsDaLiga(st, info.ligaId).length;
  const taxa = TAXAS[j.pos];
  const fOvr = limitar(1 + (j.ovr - 80) * 0.04, 0.25, 1.6);
  const fClube = limitar(1 + (info.forca - media) * 0.03, 0.6, 1.45);
  const fTr = (k) => 1 + efTraco(j.traco, k === 0 ? 'gols' : 'ast');
  const gols = Math.round(jogos * taxa[0] * fOvr * fClube * P.fGol * fTr(0) * (1 + ef('gols')) * entre(r, 0.8, 1.2));
  const ast = Math.round(jogos * taxa[1] * fOvr * fClube * P.fGol * fTr(1) * (1 + ef('ast')) * entre(r, 0.8, 1.2));
  Object.assign(t, { jogos, gols, ast, golsLiga: jogos ? Math.round(gols * jogosLiga / jogos) : 0, astLiga: jogos ? Math.round(ast * jogosLiga / jogos) : 0, jogosLiga });
  const pesoJsg = PESO_JSG[grupo(j.pos)];
  t.jsg = Math.round((1 + efTraco(j.traco, 'jsg')) * jogos * limitar(0.25 + (info.forca - media) * 0.015 + (j.ovr - 75) * pesoJsg, 0.08, 0.6));

  // Seleção.
  const ps = st.paisSelecao;
  const corte = corteSelecao(ps);
  const vis = perfilOferta(st, st.clube).vitrine;
  t.vitrine = vis;
  const corteEf = corte - (vis - 45) / 10 - (papel === 'titular' ? 1 : papel === 'reserva' ? -3 : 0) - ef('selecao');
  const conv = j.ovr >= corteEf && j.idade >= 18 && ef('jogos') > -0.6;
  t.sel = { pais: ps, convocado: conv };
  // Ano de Copa: a lista sai, e uma lesão na reta final pode cortar você.
  const anoCopa = ANOS_COPA(st.ano + 1);
  if (anoCopa && conv) {
    const rc = rngDe(st.seed, 'corte', st.ano);
    const risco = (st.riscoCorte ?? 0.04) * (j.traco === 'aco' ? 0.4 : 1) * (j.origem === 'bruto' ? 1.6 : 1);
    if (rc() < risco) { t.sel.cortado = true; t.destaques.push({ tipo: 'corte', texto: `Lesão na reta final: cortado da Copa do Mundo ${st.ano + 1}` }); }
    else t.destaques.push({ tipo: 'copaLista', texto: `Na lista da Copa do Mundo ${st.ano + 1}` });
  } else if (anoCopa && j.idade >= 19 && j.ovr >= corteEf - 3) t.destaques.push({ tipo: 'foraCopa', texto: `Fora da lista da Copa do Mundo ${st.ano + 1}` });
  st.riscoCorte = undefined;
  const joga = conv && !t.sel.cortado;
  const forcaSel = (cod) => {
    let f = (PAISES[cod] ? PAISES[cod][3] : EXTRA_FORCA[cod] || 60) + normal(r) * 1.5;
    f += Math.min(3, st.mundo.estrelas.filter((e) => e.pais === cod && e.ovr >= 86).length * 0.6);
    if (cod === ps && joga) f += limitar((j.ovr - corteEf) * 0.3, 0, 4);
    return f;
  };
  if (conv) {
    if (!st.selecao.estreia) { st.selecao.estreia = st.ano; t.destaques.push({ tipo: 'estreia', texto: `Primeira convocação para a seleção ${artigoPais(ps)}` }); }
    const tit = j.ovr >= corteEf + 3;
    const sj = Math.round(inteiro(r, 6, 10) * (tit ? 1 : 0.6));
    t.sel.titular = tit; t.sel.jogos = sj;
    t.sel.gols = Math.round(sj * taxa[0] * fOvr * 0.85 * entre(r, 0.7, 1.3));
    t.sel.ast = Math.round(sj * taxa[1] * fOvr * 0.85 * entre(r, 0.7, 1.3));
  }
  const ano = st.ano + 1;
  const torneio = (nome, participantes, tamanho, rotulos, tipo) => {
    const classificados = participantes.filter((c) => c === ps || r() < limitar(((PAISES[c] ? PAISES[c][3] : 60) - 50) / 28, 0.15, 0.995));
    const ordem = classificados.map((c) => [c, forcaSel(c) + gumbel(r) * 3]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    const mm = mataMata(r, embaralhar(r, ordem.slice(0, tamanho)), (c) => forcaSel(c), rotulos);
    const meu = classificados.includes(ps) ? (mm.fase[ps] || 'Fase de grupos') : 'Não se classificou';
    t.mundo[tipo] = mm.campeao;
    if (joga) {
      // Quem eliminou você (para o lance no mata-mata).
      const jg = mm.jogos.find((x) => (x.a === ps || x.b === ps) && x.rot === meu);
      const elim = jg ? (jg.a === ps ? jg.b : jg.a) : null;
      // Se você vencer o lance, pega o lugar dele e enfrenta quem ele enfrentou na fase seguinte.
      const rotProx = rotulos[rotulos.indexOf(meu) + 1];
      const jp = elim && rotProx ? mm.jogos.find((x) => (x.a === elim || x.b === elim) && x.rot === rotProx) : null;
      const prox = jp ? (jp.a === elim ? jp.b : jp.a) : null;
      t.sel.torneio = { nome, fase: meu, campeao: mm.campeao, final: mm.final, tipo, rotulos, elim, prox, elimPassou: !!prox && mm.fase[elim] !== rotProx };
      if (meu === 'Campeão') t.trofeus.push({ comp: nome, tipo });
      if (JOGOS_FASE[meu]) { t.sel.jogos += Math.round(JOGOS_FASE[meu] / 2); t.sel.gols += Math.round(JOGOS_FASE[meu] / 2 * taxa[0] * fOvr * 0.8 * entre(r, 0.5, 1.4)); }
    }
    return mm;
  };
  if (ANOS_COPA(ano)) {
    const todos = [...Object.keys(PAISES), ...Object.values(EXTRAS_SELECOES).flat().map((x) => x[0])];
    torneio(`Copa do Mundo ${ano}`, todos, 32, ['16 avos', 'Oitavas', 'Quartas', 'Semifinal', 'Vice'], 'copaMundo');
  } else if (ANOS_CONTINENTAL(ano)) {
    const conf = PAISES[ps] ? PAISES[ps][2] : 'UEFA';
    const lista = [...Object.keys(PAISES).filter((c) => PAISES[c][2] === conf), ...(EXTRAS_SELECOES[conf] || []).map((x) => x[0])];
    torneio(`${TORNEIO_SELECOES[conf]} ${ano}`, lista, lista.length >= 16 ? 16 : 8, lista.length >= 16 ? ROTULOS[16] : ROTULOS[8], 'contSel');
  }

  if (conv) {
    const fSel = (PAISES[ps] ? PAISES[ps][3] : EXTRA_FORCA[ps] || 60) - 75;
    t.sel.jsg = Math.round((1 + efTraco(j.traco, 'jsg')) * t.sel.jogos * limitar(0.3 + fSel * 0.015 + (j.ovr - 75) * pesoJsg, 0.08, 0.65));
  }

  // Lance decisivo: finais, rodada final da liga (título, queda, acesso) ou confronto direto.
  // Pelo menos 3 por carreira; os outros dependem de chegar às decisões.
  const titular = papel === 'titular' || papel === 'rotacao';
  const freq = 1.25 * (efTraco(j.traco, 'momentos') ? 1.3 : 1);
  const cands = [];
  for (const k of ['cont', 'mundial', 'cont2']) if (t[k] && t[k].final && t[k].final.includes(st.clube)) cands.push({ k, peso: k === 'cont' ? 0.7 : 0.45 });
  if (t.copa && t.copa.final && t.copa.final.includes(st.clube)) cands.push({ k: 'copa', peso: 0.25 });
  if (t.sel.torneio && t.sel.torneio.final && t.sel.torneio.final.includes(ps)) cands.push({ k: 'sel', peso: 0.8, tipoSel: t.sel.torneio.tipo });
  // Mata-mata da seleção: o jogo da eliminação vira lance (vencer leva o país uma fase adiante).
  else if (t.sel.torneio && t.sel.titular && t.sel.torneio.elim && FASE_SEL[t.sel.torneio.fase]) cands.push({ k: 'selMM', peso: t.sel.torneio.tipo === 'copaMundo' ? 0.6 : 0.3, tipoSel: t.sel.torneio.tipo });
  // Final contra o time do rival vira lance com muito mais frequência.
  const rivalE = st.mundo.estrelas[0];
  const doRival = (f) => (f.k === 'selMM' ? rivalE.pais !== st.jogador.pais && t.sel.torneio.elim === rivalE.pais : f.k === 'sel' ? rivalE.pais !== st.jogador.pais && t.sel.torneio.final.includes(rivalE.pais) : f.k !== 'liga' && t[f.k] && t[f.k].final && t[f.k].final.includes(rivalE.clube) && rivalE.clube !== st.clube);
  for (const f of cands) if (doRival(f)) { f.peso += 0.35; f.rival = true; }
  {
    const L = LIGA[info.ligaId]; const n = tab.length; const pos = t.posicao;
    const [d1, d2] = divisoes(L.pais); const nQ = zonaQueda(L.pais); const nA = zonaAcesso(L.pais);
    const liga = (modo, adv, peso, natural) => cands.push({ k: 'liga', modo, adv, peso, natural });
    if (pos <= 2) liga('titulo', tab[pos === 1 ? 1 : 0], 0.08, pos === 1);
    else if (L.div === 1 && d2 && (pos === n - nQ || pos === n - nQ + 1)) liga('queda', tab[pos === n - nQ ? pos : pos - 2], 0.08, pos === n - nQ);
    else if (L.div === 2 && d1 && (pos === nA || pos === nA + 1)) liga('acesso', tab[pos === nA ? pos : pos - 2], 0.08, pos === nA);
    else liga('direto', tab[pos - 2], 0, false);
    // Duelo com o time do rival na mesma liga.
    if (rivalE.clube !== st.clube && tab.includes(rivalE.clube)) cands.push({ k: 'liga', modo: 'rival', adv: rivalE.clube, peso: 0.07, natural: false, rival: true });
  }
  // Duelo com o time do rival no mata-mata continental (antes da final).
  for (const k of ['cont', 'cont2']) if (t[k] && t[k].duelo && t[k].duelo.adv === rivalE.clube) cands.push({ k: 'contDuelo', ctx: k, modo: 'rival', adv: t[k].duelo.adv, rot: t[k].duelo.rot, mm: !!t[k].duelo.mm, peso: t[k].duelo.mm ? 0.1 : 0.07, natural: false, rival: true });
  // Última temporada anunciada: o jogo de despedida tem lance garantido.
  const despedidaAgora = st.ultimaTemporada === st.ano;
  if (despedidaAgora) {
    const classico = tab.find((id) => id !== st.clube && ehClassico(st.clube, id));
    cands.push({ k: 'despedida', modo: 'despedida', adv: classico || tab.find((id) => id !== st.clube), peso: 9, natural: false });
  }
  const devidos = MOMENTOS_GARANTIDOS.filter((idade) => j.idade >= idade).length;
  const forcar = st.flags.momentoForcado || st.momentosUsados < devidos || despedidaAgora;
  if ((st.momentosUsados < MAX_MOMENTOS || despedidaAgora) && cands.length) {
    cands.sort((a, b) => b.peso - a.peso);
    // Lance garantido prefere o duelo com o rival, quando ele está no caminho.
    const comRival = cands.find((c) => c.rival);
    const f = despedidaAgora ? cands.find((c) => c.k === 'despedida') : forcar && comRival && (st.duelos ? st.duelos.v + st.duelos.d : 0) < 2 ? comRival : cands[0];
    // O clássico contra o rival acontece com mais frequência que uma rodada qualquer.
    const pesoFogo = f.k === 'contDuelo' && f.mm ? 0.45 : f.rival && (f.k === 'liga' || f.k === 'contDuelo') ? 0.3 : f.peso;
    if (forcar || (titular && pesoFogo > 0 && r() < pesoFogo * freq)) {
      st.flags.momentoForcado = false;
      const tipo = tipoLance(st, r);
      const advClube = f.k === 'sel' || f.k === 'selMM' ? null : f.k === 'liga' || f.k === 'contDuelo' || f.k === 'despedida' ? f.adv : (t[f.k].final || []).find((x) => x !== st.clube);
      const rivalNaFinal = f.rival || (advClube && advClube === rivalE.clube);
      // A torcida lembra como você saiu: vaia quem saiu cedo ou trocou de lado, aplaude o ídolo.
      const saida = advClube && (st.saidas || {})[advClube];
      const torcida = saida === 'cedo' || saida === 'traidor' || (st.flags.provocou && st.flags.provocou.clube === advClube) ? 'vaia' : saida === 'idolo' ? 'aplauso' : null;
      const pressao = limitar(pressaoLance(st, f, info.conf) + (torcida === 'vaia' ? 0.15 : torcida === 'aplauso' ? -0.1 : 0) + (rivalNaFinal ? 0.1 : 0), 0, 1);
      const base = { k: f.k, tipo, facil: !!efTraco(j.traco, 'facil') || !!st.flags.frio, ovr: j.ovr, pressao, torcida,
        rival: rivalNaFinal ? { nome: rivalE.nome, grupo: grupo(rivalE.pos), pais: rivalE.pais } : null };
      if (f.k === 'despedida') {
        t.momento = { ...base, modo: 'despedida', comp: info.ligaNome, fase: 'Último jogo da carreira', titulo: 'Lance de <em>despedida</em>',
          aposta: `Estádio lotado para a sua despedida. ${{ defesa: 'Falta uma última defesa.', carrinho: 'Falta um último desarme.', passe: 'Falta a última assistência.' }[tipo] || 'Falta o gol de despedida.'}`,
          desfecho: ['Despedida perfeita!', 'Aplaudido de pé'], adversario: CLUBES[f.adv].nome, advId: f.adv, meuId: st.clube, meuNome: CLUBES[st.clube].nome, natural: false };
      } else if (f.k === 'selMM') {
        const ctx = t.sel.torneio; const adv = ctx.elim;
        t.momento = { ...base, modo: 'selMM', sel: true, comp: ctx.nome, fase: FASE_SEL[ctx.fase][0], faseSel: ctx.fase, aposta: 'Quem perder volta para casa.', desfecho: ['Classificado!', 'Eliminado'],
          adversario: nomePais(adv), advId: adv, meuId: ps, meuNome: nomePais(ps), natural: false };
      } else if (f.k === 'contDuelo') {
        const fase = /^Fase/.test(f.rot) ? f.rot : `${{ Oitavas: 'Oitavas de final', Quartas: 'Quartas de final' }[f.rot] || f.rot}, jogo de ida`;
        t.momento = { ...base, modo: 'rival', comp: t[f.ctx].nome, fase, aposta: `Do outro lado está o seu rival, ${rivalE.nome}.`, desfecho: ['Duelo vencido!', 'Duelo perdido'],
          adversario: CLUBES[f.adv].nome, advId: f.adv, meuId: st.clube, meuNome: CLUBES[st.clube].nome, natural: false };
      } else if (f.k === 'liga') {
        const L = LIGA[info.ligaId]; const [d1, d2] = divisoes(L.pais);
        // No confronto direto, o que está em jogo é a vaga continental, quando ela está ao alcance.
        const cont = L.div === 1 && CONTINENTAIS[L.conf] ? CONTINENTAIS[L.conf] : null; const v = L.vagas || [0, 0]; const nova = t.posicao - 1;
        const vaga = cont && nova <= v[0] && t.posicao > v[0] ? cont[0] : cont && cont[1] && nova <= v[0] + v[1] && t.posicao > v[0] + v[1] ? cont[1] : null;
        let aposta = { rival: '', titulo: 'Quem vencer leva o título.', queda: `Quem perder cai para ${artigoLiga((d2 || L).nome).replace(/^d/, '')}.`, acesso: `Quem vencer sobe para ${artigoLiga((d1 || L).nome).replace(/^d/, '')}.`,
          direto: vaga ? `Vencer garante vaga na ${vaga}.` : `Vencer leva o time ao ${nova}º lugar.` }[f.modo];
        if (f.modo === 'rival') { aposta = `Do outro lado está o seu rival, ${rivalE.nome}.`; }
        const desfecho = { rival: ['Duelo vencido!', 'Duelo perdido'], titulo: ['Campeão!', 'Vice'], queda: ['Livre da queda', 'Rebaixado'], acesso: ['Acesso garantido', 'Sem acesso'], direto: vaga ? ['Vaga garantida!', 'Ficou sem a vaga'] : [`Subiu para ${t.posicao - 1}º`, `Segue em ${t.posicao}º`] }[f.modo];
        t.momento = { ...base, modo: f.modo, comp: info.ligaNome, fase: f.modo === 'direto' ? 'Confronto direto' : f.modo === 'rival' ? 'Clássico' : 'Última rodada', aposta, desfecho,
          adversario: CLUBES[f.adv].nome, advId: f.adv, meuId: st.clube, meuNome: CLUBES[st.clube].nome, natural: f.natural };
      } else {
        const ctx = f.k === 'sel' ? t.sel.torneio : t[f.k];
        const meu = f.k === 'sel' ? ps : st.clube;
        const adv = ctx.final.find((x) => x !== meu);
        t.momento = { ...base, comp: ctx.nome, fase: 'Final', sel: f.k === 'sel', desfecho: ['Campeão!', 'Vice'],
          adversario: f.k === 'sel' ? nomePais(adv) : CLUBES[adv].nome, advId: adv, meuId: meu, meuNome: f.k === 'sel' ? nomePais(meu) : CLUBES[meu].nome, natural: ctx.fase === 'Campeão' };
      }
    }
  }
  st.mundo.proxTabelas = tabelas;
  return t;
}
const EXTRA_FORCA = Object.fromEntries(Object.values(EXTRAS_SELECOES).flat());
function artigoPais(cod) {
  const n = nomePais(cod);
  const fem = ['Argentina', 'Colômbia', 'Bolívia', 'Venezuela', 'Inglaterra', 'Espanha', 'França', 'Alemanha', 'Itália', 'Bélgica', 'Croácia', 'Turquia', 'Suíça', 'Áustria', 'Escócia', 'Grécia', 'Dinamarca', 'Noruega', 'Suécia', 'Polônia', 'Sérvia', 'Ucrânia', 'Rússia', 'Coreia do Sul', 'Arábia Saudita', 'Austrália', 'Nigéria', 'Costa do Marfim', 'Argélia'];
  const plural = ['Estados Unidos', 'Países Baixos', 'Camarões'];
  if (plural.includes(n)) return (n === 'Camarões' ? 'de ' : 'dos ') + n;
  if (['Portugal', 'Israel', 'Marrocos', 'Senegal', 'Gana'].includes(n) || n === 'Camarões') return 'de ' + n;
  return (fem.includes(n) ? 'da ' : 'do ') + n;
}
export { artigoPais };

// Nome da fase do mata-mata da seleção: [como aparece, para onde vai quem vence, onde cai quem perde].
const FASE_SEL = { '16 avos': ['16 avos de final', 'as oitavas', 'nos 16 avos'], Oitavas: ['Oitavas de final', 'as quartas', 'nas oitavas'], Quartas: ['Quartas de final', 'a semifinal', 'nas quartas'], Semifinal: ['Semifinal', 'a final', 'na semifinal'] };
const comArtigo = (cod) => artigoPais(cod).replace(/^dos /, 'os ').replace(/^do /, 'o ').replace(/^da /, 'a ').replace(/^de /, '');
function aplicarFinal(st, t, m, venceu) {
  if (m.modo === 'despedida') return;
  if (m.modo === 'selMM') {
    const ctx = t.sel.torneio;
    if (venceu && ctx && ctx.rotulos) {
      const i = ctx.rotulos.indexOf(ctx.fase);
      if (i >= 0 && ctx.rotulos[i + 1]) {
        ctx.fase = ctx.rotulos[i + 1]; t.sel.jogos += 1;
        // Você toma o lugar de quem eliminou e cai na fase seguinte, para quem ele enfrentaria.
        const { elim, prox } = ctx; const meu = m.meuId;
        if (elim && prox) {
          const naFinal = ctx.fase === 'Vice';
          if (ctx.final) ctx.final = ctx.final.map((x) => (x !== elim ? x : naFinal ? meu : ctx.elimPassou ? prox : meu));
          if (ctx.elimPassou && ctx.campeao === elim) { ctx.campeao = prox; t.mundo[ctx.tipo] = prox; }
        }
      }
    }
    return;
  }
  if (m.modo === 'rival') {
    // Vencer o duelo dá holofote na Bola de Ouro desta temporada.
    st.efeitos.push({ tipo: 'bola', valor: venceu ? 2.5 : -1, resta: 1 });
    return;
  }
  if (m.k === 'liga') {
    // Vencer passa o adversário de cima; perder deixa o de baixo passar.
    const tab = st.mundo.proxTabelas[t.ligaId];
    const a = tab.indexOf(st.clube), b = tab.indexOf(m.advId);
    if (a < 0 || b < 0) return;
    if ((venceu && b < a) || (!venceu && b > a)) { tab[a] = m.advId; tab[b] = st.clube; }
    t.posicao = tab.indexOf(st.clube) + 1; t.campeaoLiga = tab[0];
    t.trofeus = t.trofeus.filter((x) => x.tipo !== 'liga' && x.tipo !== 'liga2');
    if (t.posicao === 1) t.trofeus.push({ comp: t.liga, tipo: t.div === 1 ? 'liga' : 'liga2', liga: t.ligaId });
    mudancaDivisao(st, t, st.mundo.proxTabelas);
    return;
  }
  if (m.k === 'copa') {
    const ctx = t.copa; const tinha = ctx.fase === 'Campeão';
    if (venceu && !tinha) { ctx.fase = 'Campeão'; ctx.campeao = st.clube; t.trofeus.push({ comp: ctx.nome, tipo: 'copa' }); }
    if (!venceu && tinha) { ctx.fase = 'Vice'; ctx.campeao = m.advId; t.trofeus = t.trofeus.filter((x) => x.comp !== ctx.nome); }
    t.mundo.copa = ctx.campeao;
    return;
  }
  const ctx = m.k === 'sel' ? t.sel.torneio : t[m.k];
  if (!ctx) return;
  const meu = m.k === 'sel' ? t.sel.pais : st.clube;
  const tipoTrofeu = m.k === 'sel' ? ctx.tipo : m.k === 'cont' ? (CLUBES[st.clube].conf === 'UEFA' ? 'ucl' : CLUBES[st.clube].conf === 'CONMEBOL' ? 'liberta' : 'cont') : m.k;
  const tinha = ctx.fase === 'Campeão';
  if (venceu && !tinha) { ctx.fase = 'Campeão'; ctx.campeao = meu; t.trofeus.push({ comp: ctx.nome, tipo: tipoTrofeu }); }
  if (!venceu && tinha) { ctx.fase = 'Vice'; ctx.campeao = m.advId; t.trofeus = t.trofeus.filter((x) => x.comp !== ctx.nome); }
  const chave = m.k === 'sel' ? ctx.tipo : m.k === 'cont' ? 'cont' + CLUBES[st.clube].conf : m.k === 'cont2' ? 'cont2' + CLUBES[st.clube].conf : 'mundial';
  t.mundo[chave] = ctx.campeao;
}

// ---------- fechar temporada: estrelas, prêmios, evolução ----------
const PESO_TROFEU = { liga: 4, liga2: 1, copa: 1.5, ucl: 11, liberta: 6, cont: 3, cont2: 3, mundial: 3, copaMundo: 14, contSel: 7 };

const PESO_JSG = { GOL: 0.01, DEF: 0.006, MEI: 0.002, ATA: 0 };
// Bola de Ouro do jogador: a carreira dele é a história do jogo, então a votação olha mais para o ano dele.
// Quem não é fenômeno (OVR abaixo de 88) ganha uma compensação, que para de crescer abaixo de 82; cada Bola já ganha pesa contra a próxima.
const BOLA_EU = { base: 6.5, compensa: 1.4, cansaco: 6 };
function statsEstrela(st, r, e, t) {
  const c = CLUBES[e.clube]; const l = LIGA[ligaDe(st, e.clube)];
  const papel = papelDe(e.ovr - c.forca);
  const P = PAPEIS[papel === 'reserva' ? 'opcao' : papel];
  const jogosLiga = Math.round(l.jogos * entre(r, ...P.share));
  const jogos = jogosLiga + inteiro(r, 4, 14);
  const fOvr = limitar(1 + (e.ovr - 80) * 0.04, 0.25, 1.6);
  const tx = TAXAS[e.pos];
  e.jogosT = jogos;
  e.golsT = Math.round(jogos * tx[0] * fOvr * P.fGol * entre(r, 0.75, 1.25));
  e.astT = Math.round(jogos * tx[1] * fOvr * P.fGol * entre(r, 0.75, 1.25));
  e.golsLigaT = Math.round(e.golsT * jogosLiga / jogos);
  e.astLigaT = Math.round(e.astT * jogosLiga / jogos);
  e.jsgT = Math.round(jogos * limitar(0.25 + (c.forca - 75) * 0.015 + (e.ovr - 75) * PESO_JSG[grupo(e.pos)], 0.08, 0.6));
  e.trofT = [];
  const lid = ligaDe(st, e.clube);
  if ((st.mundo.proxTabelas[lid] || [])[0] === e.clube) e.trofT.push(LIGAS_TOP.has(lid) ? 'liga' : 'liga2');
  if (t.mundo.copa === e.clube) e.trofT.push('copa');
  for (const [k, v] of Object.entries(t.mundo)) {
    if (v !== e.clube) continue;
    if (k === 'contUEFA') e.trofT.push('ucl'); else if (k === 'contCONMEBOL') e.trofT.push('liberta'); else if (k.startsWith('cont2')) e.trofT.push('cont2'); else if (k.startsWith('cont')) e.trofT.push('cont'); else if (k === 'mundial') e.trofT.push('mundial');
  }
  if (t.mundo.copaMundo === e.pais && e.ovr >= corteSelecao(e.pais)) e.trofT.push('copaMundo');
  if (t.mundo.contSel === e.pais && e.ovr >= corteSelecao(e.pais)) e.trofT.push('contSel');
}
function notaTemporada(x) {
  // x: { ovr, pos, gols, ast, jogos, trofeus:[tipos], liga, bonus }
  const g = grupo(x.pos);
  let s = x.ovr;
  s += g === 'ATA' ? x.gols * 0.33 + x.ast * 0.22 : g === 'MEI' ? x.gols * 0.4 + x.ast * 0.32 : g === 'DEF' ? x.gols * 0.5 + x.ast * 0.3 : 0;
  s += x.trofeus.reduce((a, k) => a + (PESO_TROFEU[k] || 0), 0);
  if (!LIGAS_TOP.has(x.liga)) s -= 3;
  if (x.jogos < 25) s -= 12;
  s += g === 'GOL' ? -5 : g === 'DEF' ? -3 : 0;
  return s + (x.bonus || 0);
}

// A torcida do clube reage à temporada: minutos, títulos, lances decisivos e prêmios.
function torcidaDaTemporada(st, t) {
  const id = st.clube;
  const antes = nivelIdolo(st, id);
  let n = { titular: 3, rotacao: 1.5, opcao: 0.5, reserva: -2 }[t.papel] || 0;
  for (const tr of t.trofeus) n += (PESO_IDOLO_TROFEU[tr.tipo] || 0) * pesoTitulo(st, tr.tipo, id, t.ligaId);
  if (t.acesso) n += 10;
  if (t.rebaixado) n -= 12;
  const m = t.momentoResultado;
  if (m && m.modo === 'despedida') n += m.venceu ? 12 : 6;
  else if (m && !m.sel && m.k !== 'sel') n += m.deixou ? (m.venceu ? 0 : -3) : m.venceu ? 8 : -5;
  for (const p of t.premios) n += { bola: 6, craqueLiga: 4, artilheiro: 2, goleiroLiga: 3, defensorLiga: 3, meioLiga: 3 }[p.id] || 0;
  idolatria(st, id, t.emprestimo ? n * 0.6 : n);
  const depois = nivelIdolo(st, id, 1);
  t.torcida = depois;
  const nome = CLUBES[id].nome;
  const virouIdolo = depois === 'idolo' && antes !== 'idolo' && antes !== 'lenda';
  if (virouIdolo) st.idolos = [...new Set([...(st.idolos || []), id])];
  // A braçadeira vem com a idolatria (a partir dos 22 e com contrato no clube).
  const ehIdolo = depois === 'idolo' || depois === 'lenda';
  if (ehIdolo && !t.emprestimo && st.jogador.idade >= 22 && !(st.capitaes || []).includes(id)) {
    st.capitaes = [...(st.capitaes || []), id];
    t.destaques.push({ tipo: 'capitao', texto: virouIdolo ? `Ídolo do ${nome}: a torcida canta o seu nome e a braçadeira de capitão é sua` : `Ídolo da torcida, agora também capitão do ${nome}` });
  } else if (virouIdolo) t.destaques.push({ tipo: 'idolo', texto: `Ídolo do ${nome}: a torcida canta o seu nome` });
  if (depois === 'lenda' && antes !== 'lenda') {
    st.lendas = [...new Set([...(st.lendas || []), id])];
    t.destaques.push({ tipo: 'lenda', texto: `Lenda do ${nome}: a torcida já pede a camisa ${st.jogador.numero} aposentada` });
  }
}

function fecharTemporada(st, t) {
  const r = rngDe(st.seed, 'fechar', st.ano, st.clube);
  const j = st.jogador;
  const ef = (tipo) => st.efeitos.filter((e) => e.tipo === tipo).reduce((a, e) => a + e.valor, 0);
  st.mundo.tabelas = st.mundo.proxTabelas;
  // Estrelas jogam a temporada.
  for (const e of st.mundo.estrelas) statsEstrela(st, r, e, t);

  const eu = { id: 'eu', eu: true, nome: `${j.sobrenome}`, pais: j.pais, pos: j.pos, idade: j.idade, ovr: j.ovr, clube: st.clube,
    jogosT: t.jogos, golsT: t.gols + (t.sel.gols || 0), astT: t.ast + (t.sel.ast || 0), golsLigaT: t.golsLiga, astLigaT: t.astLiga, trofT: t.trofeus.map((x) => x.tipo) };
  const nota = (e) => notaTemporada({ ovr: e.ovr, pos: e.pos, gols: e.golsT, ast: e.astT, jogos: e.jogosT, trofeus: e.trofT, liga: ligaDe(st, e.clube),
    bonus: (e.eu ? ef('bola') + efTraco(j.traco, 'bola') + ((t.vitrine ?? 50) - 50) / 11 - st.premios.filter((p) => p.id === 'bola').length * 2.2 : 0) + normal(r) * 1.5 });
  const todos = [eu, ...st.mundo.estrelas];
  for (const p of todos) p.notaT = nota(p);
  const ordem = [...todos].sort((a, b) => b.notaT - a.notaT);
  const resumo = (p) => ({ nome: p.nome, pais: p.pais, clube: p.clube, pos: p.pos, eu: !!p.eu, rival: !!p.rival, gols: p.golsT, ast: p.astT, ovr: p.ovr });
  const ano = st.ano + 1;

  // Bola de Ouro (pódio).
  // Suspenso da votação: sai do pódio e o prêmio vai para o próximo da fila.
  const banido = st.flags.banidoBola && st.flags.banidoBola >= st.ano;
  const notaBola = (p) => p.notaT + (p.eu ? BOLA_EU.base + BOLA_EU.compensa * limitar(88 - j.ovr, 0, 6) - st.premios.filter((x) => x.id === 'bola').length * (BOLA_EU.cansaco - 2.2) : 0);
  const ordemBola = [...ordem].sort((a, b) => notaBola(b) - notaBola(a)).filter((p) => !(banido && p.eu));
  t.bola = ordemBola.slice(0, 3).map(resumo);
  const posBola = ordemBola.indexOf(eu);
  if (posBola === 0) premio(st, t, 'bola', `Bola de Ouro ${ano}`);
  else if (posBola === 1 || posBola === 2) premio(st, t, 'bola' + (posBola + 1), `${posBola + 1}º na Bola de Ouro ${ano}`);
  ordemBola[0].bolas = (ordemBola[0].bolas || 0) + (ordemBola[0].eu ? 0 : 1);

  // Seleção do Ano (4-3-3).
  const vagas = { GOL: 1, DEF: 4, MEI: 3, ATA: 3 };
  const sel = [];
  for (const [g, n] of Object.entries(vagas)) sel.push(...ordem.filter((p) => grupo(p.pos) === g).slice(0, n).map((p) => ({ ...resumo(p), grupo: g })));
  t.selecaoAno = sel;
  if (sel.some((p) => p.eu)) premio(st, t, 'selecaoAno', `Seleção do Ano ${ano}`);

  // Melhor jovem (até 21), Luva de Ouro, Chuteira de Ouro.
  const jovens = ordem.filter((p) => p.idade <= 21);
  if (jovens[0] === eu && eu.jogosT >= 20) premio(st, t, 'jovem', `Troféu Kopa ${ano}`);
  if (grupo(j.pos) === 'GOL') {
    const gks = ordem.filter((p) => grupo(p.pos) === 'GOL');
    if (gks[0] === eu) premio(st, t, 'luva', `Troféu Yashin ${ano}`);
  }
  if (CLUBES[st.clube].conf === 'UEFA') {
    const cand = [...todos.filter((p) => CLUBES[p.clube].conf === 'UEFA'), { nome: '—', golsLigaT: Math.round(25 + normal(r) * 3), clube: null }];
    const pts = (p) => (p.golsLigaT || 0) * (p.clube && LIGAS_TOP.has(ligaDe(st, p.clube)) ? 2 : 1.5);
    cand.sort((a, b) => pts(b) - pts(a));
    if (cand[0] === eu) premio(st, t, 'chuteira', `Chuteira de Ouro ${ano}`);
  }

  // Artilharia e assistências da liga do jogador.
  const L = LIGA[t.ligaId];
  const daLiga = todos.filter((p) => ligaDe(st, p.clube) === t.ligaId);
  const rf = rngDe(st.seed, 'figurantes', st.ano, t.ligaId);
  const idsL = idsDaLiga(st, t.ligaId);
  const tetoG = L.jogos * (0.58 + (L.div === 1 ? 0.04 : 0)) + normal(rf) * 3.5;
  const tetoA = L.jogos * 0.3 + normal(rf) * 2.2;
  const figurantes = [];
  for (let i = 0; i < 6; i++) {
    const pais = rf() < 0.6 ? L.pais : paisSorteado(rf);
    const clube = sortearPeso(rf, idsL, (id) => Math.pow(CLUBES[id].forca - 50, 2));
    figurantes.push({ nome: nomeInventado(rf, PAISES[pais] ? pais : 'BRA'), pais, clube, pos: escolha(rf, ['CA', 'PE', 'PD', 'MEI']),
      golsLigaT: Math.max(3, Math.round(tetoG - i * entre(rf, 1, 3))), astLigaT: 0 });
  }
  embaralhar(rf, figurantes).forEach((f, i) => { f.astLigaT = Math.max(2, Math.round(tetoA - i * entre(rf, 0.5, 2) - (f.pos === 'CA' ? 3 : 0))); });
  const rank = (campo) => [...daLiga, ...figurantes].sort((a, b) => (b[campo] || 0) - (a[campo] || 0)).slice(0, 5)
    .map((p) => ({ nome: p.nome, pais: p.pais, clube: p.clube, eu: !!p.eu, rival: !!p.rival, n: p[campo] || 0 }));
  t.artilharia = rank('golsLigaT');
  t.assistencias = rank('astLigaT');
  if (t.artilharia[0].eu && eu.golsLigaT > 0) premio(st, t, 'artilheiro', `Artilheiro ${artigoLiga(L.nome)} ${ano}`, `${eu.golsLigaT} gols`);
  if (t.assistencias[0].eu && eu.astLigaT > 0) premio(st, t, 'garcom', `Líder de assistências ${artigoLiga(L.nome)} ${ano}`, `${eu.astLigaT} assistências`);
  for (const f of figurantes) {
    f.ovr = Math.round(CLUBES[f.clube].forca + 3 + rf() * 6);
    f.notaT = notaTemporada({ ovr: f.ovr, pos: f.pos, gols: Math.round(f.golsLigaT * 1.25), ast: Math.round(f.astLigaT * 1.25), jogos: 40,
      trofeus: f.clube === t.campeaoLiga ? ['liga'] : [], liga: t.ligaId }) + normal(rf) * 1.5;
  }
  const craqueLiga = [...daLiga, ...figurantes].sort((a, b) => b.notaT - a.notaT)[0];
  if (craqueLiga === eu && t.papel === 'titular') premio(st, t, 'craqueLiga', `Craque ${artigoLiga(L.nome)} ${ano}`);
  const gEu = grupo(j.pos);
  if (gEu !== 'ATA' && t.papel === 'titular') {
    // Melhor da posição no campeonato: disputa com as estrelas da liga e três titulares fortes do setor.
    const posRep = { GOL: 'GOL', DEF: 'ZAG', MEI: 'MC' }[gEu];
    const fortes = [...idsDaLiga(st, t.ligaId)].sort((a, b) => CLUBES[b].forca - CLUBES[a].forca).slice(0, 6);
    const rivaisSetor = [0, 1, 2].map((i) => {
      const clube = fortes[(i * 2 + Math.floor(rf() * 2)) % fortes.length];
      const ovr = Math.round(CLUBES[clube].forca + 4 + rf() * 6);
      return { notaT: notaTemporada({ ovr, pos: posRep, gols: gEu === 'MEI' ? 6 : 2, ast: gEu === 'MEI' ? 8 : 2, jogos: 38,
        trofeus: clube === t.campeaoLiga ? ['liga'] : [], liga: t.ligaId }) + normal(rf) * 1.5 };
    });
    const melhor = [...daLiga.filter((p) => grupo(p.pos) === gEu), ...rivaisSetor].sort((a, b) => b.notaT - a.notaT)[0];
    const nomePremio = { GOL: 'Melhor goleiro', DEF: 'Melhor defensor', MEI: 'Melhor meio-campista' }[gEu];
    if (melhor === eu) premio(st, t, { GOL: 'goleiroLiga', DEF: 'defensorLiga', MEI: 'meioLiga' }[gEu], `${nomePremio} ${artigoLiga(L.nome)} ${ano}`);
  }
  if (t.sel.torneio && t.sel.torneio.tipo === 'copaMundo' && ['Campeão', 'Vice', 'Semifinal'].includes(t.sel.torneio.fase) && t.sel.titular) {
    const rivais = st.mundo.estrelas.filter((e) => e.pais === t.mundo.copaMundo).map((e) => e.notaT);
    if (eu.notaT + (t.sel.torneio.fase === 'Campeão' ? 4 : 0) > Math.max(0, ...rivais) + 2) premio(st, t, 'craqueCopa', `Bola de Ouro da ${t.sel.torneio.nome}`);
  }

  if (!t.emprestimo) st.seguidas = st.seguidas && st.seguidas.id === st.clube ? { id: st.clube, n: st.seguidas.n + 1 } : { id: st.clube, n: 1 };
  if (st.flags.despedida === st.clube && !st.flags.despedidaVista) {
    st.flags.despedidaVista = true;
    t.destaques.push({ tipo: 'despedida', texto: `De volta ao ${CLUBES[st.clube].nome}, onde tudo começou` });
  }

  // Troféus entram na vitrine.
  // A vitrine guarda a liga em que a taça foi ganha: cair ou subir depois não muda o peso dela.
  for (const tr of t.trofeus) st.trofeus.push({ ...tr, ano, clube: tr.tipo === 'copaMundo' || tr.tipo === 'contSel' ? null : st.clube, pais: st.paisSelecao, liga: t.ligaId });
  if (t.rebaixado) t.destaques.push({ tipo: 'rebaixado', texto: `${CLUBES[st.clube].nome} rebaixado` });
  if (t.acesso) t.destaques.push({ tipo: 'acesso', texto: `${CLUBES[st.clube].nome} conquista o acesso` });
  torcidaDaTemporada(st, t);
  t.manchete = mancheteDaTemporada(st, t, r);
  tecnicoDaTemporada(st, t);

  // Totais. Agora sim os clubes trocam de divisão.
  for (const [c, l] of st.ligaPendente || []) st.ligaDe[c] = l;
  delete st.ligaPendente;
  t.ovrDepois = 0;
  st.selecao.jogos += t.sel.jogos || 0; st.selecao.gols += t.sel.gols || 0; st.selecao.ast += t.sel.ast || 0; st.selecao.jsg = (st.selecao.jsg || 0) + (t.sel.jsg || 0);

  // Evolução do jogador.
  const minutos = PAPEIS[t.papel].fCresc;
  const ini = (grupo(j.pos) === 'GOL' ? 32 : 30) + (j.perfil === 'precoce' ? -1 : j.perfil === 'tardio' ? 1 : 0) + efTraco(j.traco, 'declinio') + ef('declinio');
  let g = crescimento(r, { ...j, inicioDeclinio: ini }, minutos) + ef('cresc');
  if (t.papel === 'reserva' && j.idade >= 24) g = Math.min(g, crescimento(r, { ...j, inicioDeclinio: ini }, minutos));
  // Lesão aleatória (rara).
  const chanceLesao = (j.traco === 'aco' ? 0.01 : 0.035) * (j.origem === 'bruto' ? 2.5 : 1);
  if (st.lesoes < (j.origem === 'bruto' ? 3 : 2) && r() < chanceLesao) {
    const les = escolha(r, LESOES);
    g -= les[1]; st.lesoes++;
    t.destaques.push({ tipo: 'lesao', texto: `${les[0]}: ${les[1]} de OVR` });
  }
  j.ovr = limitar(Math.round((j.ovr + g) * 10) / 10, 40, 99);
  if (j.idade < 18 && st.promessa && st.clube === st.promessa.clube) {
    // Na base, a estrutura do clube pesa no teto: o grande forma melhor, o pequeno dá jogo.
    const dp = { opcao: 0.6, rotacao: 0.3, titular: 0 }[st.promessa.papel] ?? 0;
    j.pot = limitar(j.pot + dp, 60, 99);
    t.potDelta = dp;
  } else if (j.idade <= 23 && (j.idade >= 18 || t.papel === 'titular')) {
    const dp = { titular: 0.7, rotacao: 0.1, opcao: 0, reserva: -0.4 }[t.papel];
    j.pot = limitar(j.pot + dp, 60, 99);
    t.potDelta = dp;
  }
  j.idade++;
  j.valor = valorMercado(j.ovr, j.idade) * (j.traco === 'midia' ? 1.3 : 1);
  t.ovrDepois = Math.round(j.ovr);
  t.valor = j.valor;
  t.campeaoLigaNome = CLUBES[t.campeaoLiga].nome;

  // Rival e estrelas envelhecem, trocam de clube, se aposentam.
  for (let i = 0; i < st.mundo.estrelas.length; i++) {
    const e = st.mundo.estrelas[i];
    const fMin = PAPEIS[papelDe(e.ovr - CLUBES[e.clube].forca)].fCresc;
    // Mesma regra do jogador: até os 18 todo mundo evolui igual; depois, quem não joga evolui menos.
    e.ovr = limitar(e.ovr + crescimento(r, e, e.idade < 19 ? 1 : fMin), 50, 97);
    e.idade++;
    if (e.rival) {
      e.gols += e.golsT; e.ast += e.astT; e.jogos += e.jogosT; e.titulos += e.trofT.length; e.jsg = (e.jsg || 0) + (e.jsgT || 0);
    }
    const c = CLUBES[e.clube];
    if ((e.ovr - c.forca >= 3 && r() < 0.5) || (c.forca - e.ovr >= 6 && r() < 0.5)) {
      // O rival pode acabar no seu clube (uma vez por carreira).
      const meu = CLUBES[st.clube];
      if (e.rival && !st.flags.rivalChegou && e.idade >= 21 && e.idade <= 31 && LIGA[ligaDe(st, st.clube)].div === 1 && meu.forca >= e.ovr - 6 && meu.forca <= e.ovr + 3 && r() < 0.25) {
        e.clube = st.clube; st.flags.rivalChegou = st.ano + 1;
        t.destaques.push({ tipo: 'rival', texto: `Seu rival ${e.nome} assinou com o ${meu.nome}` });
      } else e.clube = clubeParaEstrela(st, r, e.ovr, e.idade, e.clube);
    }
    if (!e.rival && ((e.idade >= 35 && (e.ovr < 80 || r() < 0.35)) || e.idade >= 39)) {
      const idade = inteiro(r, 18, 20);
      st.mundo.estrelas[i] = novaEstrela(st, r, e.pos, idade, inteiro(r, 74, 80), inteiro(r, 86, 94));
    }
  }
  t.rival = (() => { const e = st.mundo.estrelas[0]; return { nome: e.nome, pais: e.pais, ovr: Math.round(e.ovr), clube: e.clube, bolas: e.bolas, gols: e.gols, ast: e.ast, jsg: e.jsg || 0, titulos: e.titulos }; })();
  st.mundo.historico.push({ ano, bola: t.bola[0], campeaoLiga: t.campeaoLiga });

  // Efeitos passam.
  st.efeitos = st.efeitos.map((e) => ({ ...e, resta: e.resta - 1 })).filter((e) => e.resta > 0);
  if (t.papel === 'reserva' || t.papel === 'opcao') st.periodosReserva += 1 / st.k; else st.periodosReserva = 0;

  st.temporadas.push(t);
  st.ultimoBloco.push(st.temporadas.length - 1);
  st.ano++;
  st.blocoRestante--;
  // Fim de carreira.
  if (st.ultimaTemporada != null) encerrar(st, 'despedida');
  else if (j.idade >= IDADE_FIM) encerrar(st, 'idade');
  else if (j.idade >= 26 && j.ovr < 45) encerrar(st, 'forcada');
}
const LESOES = [['Lesão no ligamento do joelho', 6], ['Ruptura do tendão de Aquiles', 8], ['Fratura no pé', 3], ['Lesão muscular grave', 2], ['Lesão no tornozelo', 2]];

export const artigoLiga = (nome) => (['Brasileirão', 'Championship'].includes(nome) ? 'do ' : 'da ') + nome;
function premio(st, t, id, nome, det) {
  t.premios.push({ id, nome, det });
  st.premios.push({ id, nome, ano: st.ano + 1, det });
}

function encerrar(st, motivo) {
  st.fim = true; st.motivoFim = motivo; st.blocoRestante = 0;
  // Homenagens: lenda tem a camisa aposentada; ídolo ganha jogo de despedida.
  const leg = legadoTorcida(st);
  const lendas = leg.filter((x) => x.nivel === 'lenda');
  st.homenagens = (lendas.length ? lendas : leg.filter((x) => x.nivel === 'idolo').slice(0, 1)).map((x) => ({ clube: x.id, nivel: x.nivel }));
  st.nota = notaLenda(st);
  st.veredito = vereditoImprensa(st);
}

// ---------- nota de lenda ----------
const PONTOS_TROFEU = { liga: 4, liga2: 1, copa: 1.2, ucl: 9, liberta: 6, cont: 3, cont2: 2, mundial: 3, copaMundo: 14, contSel: 6, olimpico: 3 };
const PONTOS_PREMIO = { bola: 14, bola2: 2.5, bola3: 1.2, selecaoAno: 2.5, jovem: 2, luva: 4, chuteira: 4, artilheiro: 1.5, garcom: 1, craqueLiga: 1.5, craqueCopa: 5, goleiroLiga: 1.5, defensorLiga: 1.5, meioLiga: 1.5 };
export const FAIXAS = [[0, 'Anônimo'], [18, 'Profissional'], [32, 'Titular de respeito'], [46, 'Ídolo'], [60, 'Craque'], [74, 'Lenda'], [88, 'Imortal']];
// Faixa estimada do teto: larga aos 16, quase exata aos 24.
export function tetoEstimado(st) {
  const j = st.jogador;
  const m = Math.max(1, Math.round((24 - j.idade) * 0.9));
  const r = rngDe(st.seed, 'teto', j.idade);
  const centro = j.pot + (r() - 0.5) * m;
  const min = Math.max(Math.round(j.ovr), Math.round(centro - m));
  const max = Math.min(99, Math.max(min + 1, Math.round(centro + m)));
  return { min, max };
}

const tem = (st, tipo) => st.trofeus.some((t) => t.tipo === tipo);
const premios = (st, id) => st.premios.filter((p) => p.id === id).length;
export const METAS = [
  { id: 'convocado', nome: 'Camisa da seleção', texto: 'Seja convocado para a seleção.', ok: (st) => !!st.selecao.estreia },
  { id: 'titulo', nome: 'Primeira taça', texto: 'Ganhe o primeiro título.', ok: (st) => st.trofeus.length > 0 },
  { id: 'liga', nome: 'Campeão nacional', texto: 'Ganhe uma liga de primeira divisão.', ok: (st) => tem(st, 'liga') },
  { id: 'ucl', nome: 'Rei da Europa', texto: 'Ganhe a Champions League.', ok: (st) => tem(st, 'ucl') },
  { id: 'liberta', nome: 'Glória eterna', texto: 'Ganhe a Libertadores.', ok: (st) => tem(st, 'liberta') },
  { id: 'copa', nome: 'Campeão do mundo', texto: 'Ganhe a Copa do Mundo.', ok: (st) => tem(st, 'copaMundo') },
  { id: 'triplice', nome: 'Tríplice coroa', texto: 'Liga, copa nacional e o principal torneio continental na mesma temporada.',
    ok: (st) => st.temporadas.some((t) => { const x = t.trofeus.map((y) => y.tipo); return x.includes('liga') && x.includes('copa') && x.some((y) => ['ucl', 'liberta', 'cont'].includes(y)); }) },
  { id: 'bola', nome: 'Bola de Ouro', texto: 'Ganhe a Bola de Ouro.', ok: (st) => premios(st, 'bola') > 0 },
  { id: 'dinastia', nome: 'Dinastia', texto: 'Ganhe 3 Bolas de Ouro.', ok: (st) => premios(st, 'bola') >= 3 },
  { id: 'chuteira', nome: 'Chuteira de Ouro', texto: 'Seja o maior artilheiro das ligas europeias.', ok: (st) => premios(st, 'chuteira') > 0 },
  { id: 'muralha', nome: 'Muralha', texto: 'Ganhe o Troféu Yashin como goleiro.', ok: (st) => premios(st, 'luva') > 0 },
  { id: 'menino', nome: 'Menino de ouro', texto: 'Chegue a 85 de OVR com 21 anos ou menos.', ok: (st) => st.temporadas.some((t) => t.idade + 1 <= 21 && t.ovrDepois >= 85) },
  { id: 'estrela', nome: 'Estrela', texto: 'Chegue a 90 de OVR.', ok: (st) => st.temporadas.some((t) => t.ovrDepois >= 90) },
  { id: 'gols', nome: 'Faro de gol', texto: 'Marque 400 gols na carreira.', ok: (st) => totais(st).gols >= 400 },
  { id: 'garcom', nome: 'Garçom', texto: 'Dê 150 assistências na carreira.', ok: (st) => totais(st).ast >= 150 },
  { id: 'centenario', nome: 'Centenário', texto: 'Jogue 100 vezes pela seleção.', ok: (st) => st.selecao.jogos >= 100 },
  { id: 'continentes', nome: 'Volta ao mundo', texto: 'Jogue em clubes de 3 continentes.', ok: (st) => new Set(st.temporadas.map((t) => CLUBES[t.clube].conf)).size >= 3 },
  { id: 'umclube', nome: 'Ídolo de um clube só', texto: 'Jogue 15 temporadas ou mais sem nunca trocar de clube.',
    ok: (st) => st.temporadas.length >= 15 && st.temporadas.every((t) => t.clube === st.temporadas[0].clube) },
  { id: 'voltaporcima', nome: 'Volta por cima', texto: 'Seja rebaixado e depois ganhe uma liga de primeira divisão.',
    ok: (st) => { const i = st.temporadas.findIndex((t) => t.rebaixado); return i >= 0 && st.temporadas.slice(i + 1).some((t) => t.trofeus.some((x) => x.tipo === 'liga')); } },
  { id: 'frio', nome: 'Sangue frio', texto: 'Vença 4 lances decisivos na mesma carreira.', ok: (st) => (st.momentosVencidos || 0) >= 4 },
  { id: 'rival', nome: 'Maior que o rival', texto: 'Termine com mais Bolas de Ouro e mais títulos que o seu rival.',
    ok: (st) => { const r = st.mundo.estrelas[0]; return st.fim && premios(st, 'bola') > r.bolas && st.trofeus.length > r.titulos; } },
  { id: 'lenda', nome: 'Lenda', texto: 'Termine uma carreira com nota 74 ou mais.', ok: (st) => st.fim && st.nota && st.nota.nota >= 74 },
  { id: 'imortal', nome: 'Imortal', texto: 'Termine uma carreira com nota 88 ou mais.', ok: (st) => st.fim && st.nota && st.nota.nota >= 88 },
];
export function metasCumpridas(st) { return METAS.filter((m) => { try { return m.ok(st); } catch { return false; } }).map((m) => m.id); }

// O que a imprensa diz da carreira inteira, comparando com a expectativa da origem.
export function vereditoImprensa(st) {
  const im = st.imprensa || { bom: 0, ruim: 0, neutro: 0 };
  const n = Math.max(1, im.bom + im.ruim + im.neutro);
  const saldo = (im.bom - im.ruim) / n;
  const tom = saldo >= 0.2 ? 'bom' : saldo <= -0.12 ? 'ruim' : 'neutro';
  const origem = origemDe(st);
  const textos = {
    bom: { filho: 'Maior que o pai. O sobrenome agora é seu.', varzea: 'Do campo de terra à história. Ninguém apostava, e você provou que todos estavam errados.', europa: 'A aposta da academia virou realidade.', bruto: 'O diamante foi lapidado.', geral: 'Superou tudo o que esperavam de você.' },
    neutro: { filho: 'Honrou o sobrenome, sem apagar a sombra do pai.', varzea: 'Saiu da várzea e fez carreira de verdade.', europa: 'Carreira sólida, longe dos holofotes de casa.', bruto: 'Brilhou em parte. Fica a pergunta: e se?', geral: 'Correspondeu ao que se esperava.' },
    ruim: { filho: 'A sombra do pai foi grande demais.', varzea: 'Não conseguiu sair do anonimato.', europa: 'A promessa da academia não se cumpriu.', bruto: 'Talento de sobra, carreira de menos.', geral: 'Ficou devendo.' },
  };
  return { tom, titulo: tom === 'bom' ? 'Superou as expectativas' : tom === 'ruim' ? 'Ficou devendo' : 'Correspondeu', texto: textos[tom][origem || 'geral'], ...im };
}
// ---------- a história da carreira, em momentos ----------
const LANCE_HIST = { penalti: 'o pênalti', falta: 'a falta', cara: 'o cara a cara', cabeca: 'o cabeceio', passe: 'a assistência', carrinho: 'o carrinho', defesa: 'a defesa' };
const LANCE_PERDIDO = { penalti: 'o pênalti perdido', falta: 'a falta desperdiçada', cara: 'o cara a cara perdido', cabeca: 'o cabeceio perdido', passe: 'o passe que não chegou', carrinho: 'o carrinho que falhou', defesa: 'a defesa que não veio' };
const paraQuem = (m) => (m.sel ? artigoPais(m.meuId).replace(/^dos /, 'aos ').replace(/^do /, 'ao ').replace(/^da /, 'à ').replace(/^de /, 'a ') : `ao ${m.meuNome}`);
const maiuscula = (x) => x.charAt(0).toUpperCase() + x.slice(1);
function textoLance(m) {
  const rival = m.rival ? m.rival.nome : 'o rival';
  if (m.deixou) {
    const onde = !m.modo ? `na final ${artigoLiga(m.comp)}` : m.modo === 'selMM' ? `${(FASE_SEL[m.faseSel] || [])[2] || 'no mata-mata'} ${artigoLiga(m.comp)}` : { titulo: 'na briga pelo título', queda: 'contra a queda', acesso: 'na briga pelo acesso', direto: 'no confronto direto' }[m.modo] || '';
    return { texto: `Deixou ${m.tipo === 'falta' ? 'a falta' : 'o pênalti'} para o cobrador ${onde}, e ${m.venceu ? 'deu certo' : 'ele errou'}`, tom: m.venceu ? 'neutro' : 'ruim' };
  }
  if (m.modo === 'despedida') return m.venceu ? { texto: maiuscula(`${LANCE_HIST[m.tipo] || 'o lance'} de despedida, no último jogo`), tom: 'bom', peso: 6 } : { texto: 'O último jogo, aplaudido de pé', tom: 'neutro', peso: 5 };
  if (m.modo === 'selMM') {
    const fs = FASE_SEL[m.faseSel] || ['', 'a próxima fase', 'no mata-mata'];
    return m.venceu ? { texto: maiuscula(`${LANCE_HIST[m.tipo] || 'o lance'} que levou ${comArtigo(m.meuId)} para ${fs[1]} ${artigoLiga(m.comp)}`), tom: 'bom', peso: 3 }
      : { texto: maiuscula(`${LANCE_PERDIDO[m.tipo] || 'o lance perdido'} ${fs[2]} ${artigoLiga(m.comp)}`), tom: 'ruim', peso: 2 };
  }
  if (m.venceu) {
    const x = LANCE_HIST[m.tipo] || 'o lance';
    const t = !m.modo ? `${x} que deu ${artigoLiga(m.comp).replace(/^do /, 'o ').replace(/^da /, 'a ')} ${paraQuem(m)}`
      : { titulo: `${x} que deu o título ${artigoLiga(m.comp)} ${paraQuem(m)}`, queda: `${x} que salvou o ${m.meuNome} da queda`, acesso: `${x} do acesso do ${m.meuNome}`, rival: `${x} que venceu o duelo com ${rival}`, direto: `${x} no confronto direto contra o ${m.adversario}` }[m.modo];
    return { texto: maiuscula(t), tom: m.modo === 'direto' ? 'neutro' : 'bom', peso: m.modo === 'direto' ? 1 : 3 };
  }
  const x = LANCE_PERDIDO[m.tipo] || 'o lance perdido';
  const t = !m.modo ? `${x} na final ${artigoLiga(m.comp)}` : { titulo: `${x} na briga pelo título`, queda: `${x} contra a queda do ${m.meuNome}`, acesso: `${x} na briga pelo acesso`, rival: `${x} no duelo com ${rival}`, direto: `${x} no confronto direto` }[m.modo];
  return { texto: maiuscula(t), tom: 'ruim', peso: m.modo === 'direto' ? 1 : 2 };
}
const ORIGEM_INICIO = { filho: 'Filho de ex-craque, começou na base do', varzea: 'Revelado na várzea, ganhou a primeira chance no', europa: 'Saiu da academia europeia para a base do', bruto: 'Talento bruto, começou na base do' };
const TROFEU_HIST = { ucl: 3, liberta: 3, cont: 2, copaMundo: 4, contSel: 3, mundial: 2, liga: 2, olimpico: 2 };
export function historiaCarreira(st) {
  const itens = [];
  const add = (idade, texto, tom = 'neutro', peso = 1) => itens.push({ idade, texto, tom, peso });
  const t0 = st.temporadas[0];
  if (t0) add(16, `${ORIGEM_INICIO[st.jogador.origem] || 'Começou na base do'} ${CLUBES[t0.clube].nome}`, 'neutro', 9);
  const vistos = {}; let bolas = 0;
  for (const t of st.temporadas) {
    const lance = t.momentoResultado;
    if (lance) { const l = textoLance(lance); add(t.idade, l.texto, l.tom, l.peso || 2); }
    for (const p of t.premios) if (p.id === 'bola') { bolas++; add(t.idade, bolas === 1 ? 'A primeira Bola de Ouro' : `A ${bolas}ª Bola de Ouro`, 'bom', 4); }
    for (const tr of t.trofeus) {
      const tipo = tr.tipo === 'liga' && t.div !== 1 ? 'liga2' : tr.tipo;
      if (!TROFEU_HIST[tipo]) continue;
      // Torneio de seleção leva o ano no nome; a contagem usa o nome sem o ano.
      const chave = tipo === 'liga' ? 'liga' : tr.comp.replace(/ \d{4}$/, '');
      const n = (vistos[chave] = (vistos[chave] || 0) + 1);
      // O lance que decidiu esta mesma taça já conta a história dela.
      if (lance && lance.venceu && !lance.deixou && (!lance.modo || lance.modo === 'titulo') && lance.comp === tr.comp) continue;
      if (n > 1 && !['copaMundo', 'ucl', 'liberta', 'contSel'].includes(tipo)) continue;
      if (n > 1) { add(t.idade, `${n}º título ${artigoLiga(chave)}`, 'bom', 1.5); continue; }
      const quem = tipo === 'copaMundo' || tipo === 'contSel' || tipo === 'olimpico' ? ` com ${artigoPais(st.paisSelecao).replace(/^dos /, 'os ').replace(/^do /, 'o ').replace(/^da /, 'a ').replace(/^de /, '')}` : ` com o ${CLUBES[t.clube].nome}`;
      add(t.idade, `Campeão ${artigoLiga(tr.comp)}${quem}`, 'bom', TROFEU_HIST[tipo]);
    }
    for (const d of t.destaques) {
      if (d.tipo === 'capitao' || d.tipo === 'idolo' || d.tipo === 'lenda') add(t.idade, d.texto.split(':')[0], 'bom', d.tipo === 'lenda' ? 4 : 2);
      else if (d.tipo === 'estreia') add(t.idade, 'Primeira convocação para a seleção', 'bom', 1);
      else if (d.tipo === 'corte') add(t.idade, d.texto, 'ruim', 3);
      else if (d.tipo === 'rival') add(t.idade, d.texto, 'neutro', 1);
      else if (d.tipo === 'despedida') add(t.idade, d.texto, 'bom', 2);
      else if (d.tipo === 'rebaixado' && !vistos['queda:' + t.clube]) { vistos['queda:' + t.clube] = 1; add(t.idade, d.texto, 'ruim', 1); }
    }
    // Manchetes que contam a história (traição, fracasso, provocação) e não vieram de um lance.
    if (t.manchete && t.manchete.forte && /Mercenário|atravessa a rua|Não aguentou|desistiu|sem deixar saudade|provoca o ex-clube/.test(t.manchete.texto)) add(t.idade, t.manchete.texto.includes('"') ? t.manchete.texto : `“${t.manchete.texto}”`, 'ruim', 3);
  }
  // O Ouro Olímpico vem de um evento entre temporadas e vai direto para a vitrine.
  for (const tr of st.trofeus.filter((x) => x.tipo === 'olimpico')) {
    const tt = st.temporadas.find((x) => x.ano === tr.ano - 1) || st.temporadas.find((x) => x.ano === tr.ano);
    if (tt) add(tt.idade, `Ouro olímpico com ${artigoPais(tr.pais || st.paisSelecao).replace(/^dos /, 'os ').replace(/^do /, 'o ').replace(/^da /, 'a ').replace(/^de /, '')}`, 'bom', 3);
  }
  const fim = st.temporadas.length ? st.temporadas[st.temporadas.length - 1].idade + 1 : st.jogador.idade;
  for (const h of st.homenagens || []) {
    if (h.nivel === 'lenda') add(fim, `O ${CLUBES[h.clube].nome} aposentou a camisa ${st.jogador.numero}`, 'bom', 7);
    else add(fim, `Jogo de despedida no ${CLUBES[h.clube].nome}, com estádio lotado`, 'bom', 5);
  }
  if (st.fim) add(fim, st.motivoFim === 'voluntaria' ? 'Pendurou as chuteiras' : st.motivoFim === 'despedida' ? `Última temporada anunciada: fim de carreira aos ${fim}` : st.motivoFim === 'forcada' ? 'O corpo pediu para parar' : 'Aposentadoria aos 40', 'neutro', 9);
  // No máximo 14 momentos: os mais importantes ficam, na ordem da carreira.
  const escolhidos = itens.map((x, i) => ({ ...x, i })).sort((a, b) => b.peso - a.peso || a.i - b.i).slice(0, 14);
  return escolhidos.sort((a, b) => a.idade - b.idade || a.i - b.i).map(({ idade, texto, tom }) => ({ idade, texto, tom }));
}

// Clubes onde você deixou marca, do maior laço para o menor.
export function legadoTorcida(st) {
  const ordem = { lenda: 0, idolo: 1, querido: 2, traidor: 3 };
  return Object.keys(st.idolatria || {}).map((id) => ({ id, nivel: nivelIdolo(st, id), valor: Math.round(st.idolatria[id]) }))
    .concat(Object.keys(st.saidas || {}).filter((id) => st.saidas[id] === 'traidor' && !(id in (st.idolatria || {}))).map((id) => ({ id, nivel: 'traidor', valor: 0 })))
    .filter((x) => x.nivel).sort((a, b) => ordem[a.nivel] - ordem[b.nivel] || b.valor - a.valor);
}

export function notaLenda(st) {
  let p = 0;
  for (const t of st.trofeus) p += (PONTOS_TROFEU[t.tipo] || 1) * (t.tipo === 'liga' && !LIGAS_TOP.has(CLUBES[t.clube]?.liga) ? 0.6 : 1);
  for (const pr of st.premios) p += PONTOS_PREMIO[pr.id] || 0;
  const pico = Math.max(...st.temporadas.map((t) => t.ovrDepois), st.jogador.ovr);
  p += Math.max(0, pico - 62) * 1.1;
  const tot = totais(st);
  p += tot.gols / 25 + tot.ast / 40 + st.selecao.jogos / 15;
  // Ser ídolo ou lenda de um clube também conta na história.
  for (const id of Object.keys(st.idolatria || {})) { const nv = nivelIdolo(st, id); p += nv === 'lenda' ? 5 : nv === 'idolo' ? 2.5 : 0; }
  const nota = Math.round(100 * (1 - Math.exp(-p / 116)));
  const faixa = [...FAIXAS].reverse().find(([n]) => nota >= n)[1];
  return { nota, faixa, pontos: Math.round(p), pico };
}
export function totais(st) {
  const s = { jogos: 0, gols: 0, ast: 0, jsg: 0 };
  for (const t of st.temporadas) { s.jogos += t.jogos; s.gols += t.gols; s.ast += t.ast; s.jsg += t.jsg || 0; }
  return s;
}
export function contarTrofeus(st) {
  const m = new Map();
  for (const t of st.trofeus) { const nome = t.comp.replace(/ \d{4}$/, ''); const k = t.liga || nome; const x = m.get(k) || { comp: nome, tipo: t.tipo, liga: t.liga, n: 0, anos: [] }; x.n++; x.anos.push(t.ano); m.set(k, x); }
  const ordem = ['copaMundo', 'ucl', 'liberta', 'contSel', 'olimpico', 'mundial', 'cont', 'liga', 'cont2', 'copa', 'liga2'];
  return [...m.values()].sort((a, b) => ordem.indexOf(a.tipo) - ordem.indexOf(b.tipo) || b.n - a.n);
}
export function contarPremios(st) {
  const m = new Map();
  for (const p of st.premios) { const k = p.nome.replace(/ \d{4}$/, '').replace(/ da Copa do Mundo \d{4}/, ' da Copa do Mundo'); const x = m.get(k) || { nome: k, id: p.id, n: 0, anos: [] }; x.n++; x.anos.push(p.ano); m.set(k, x); }
  const ordem = ['bola', 'craqueCopa', 'bola2', 'bola3', 'chuteira', 'luva', 'jovem', 'selecaoAno', 'craqueLiga', 'goleiroLiga', 'defensorLiga', 'meioLiga', 'artilheiro', 'garcom'];
  return [...m.values()].sort((a, b) => ordem.indexOf(a.id) - ordem.indexOf(b.id));
}

// Bola de Ouro masculina da France Football, de 1956 a 2026 (não houve em 2020). Atualizado em 07/12/2026: Kane ganhou a de 2026.
export const BOLA_HISTORIA = {
  atualizado: '07/12/2026',
  ultimo: { nome: 'Harry Kane', ano: 2026 },
  maiores: [
    { nome: 'Lionel Messi', pais: 'ARG', n: 8 }, { nome: 'Cristiano Ronaldo', pais: 'POR', n: 5 },
    { nome: 'Johan Cruyff', pais: 'NED', n: 3 }, { nome: 'Michel Platini', pais: 'FRA', n: 3 }, { nome: 'Marco van Basten', pais: 'NED', n: 3 },
    { nome: 'Alfredo Di Stéfano', pais: 'ESP', n: 2 }, { nome: 'Franz Beckenbauer', pais: 'GER', n: 2 }, { nome: 'Kevin Keegan', pais: 'ENG', n: 2 },
    { nome: 'Karl-Heinz Rummenigge', pais: 'GER', n: 2 }, { nome: 'Ronaldo Fenômeno', pais: 'BRA', n: 2 },
  ],
  // 38 jogadores com uma Bola de Ouro cada.
  umaVez: ['Stanley Matthews', 'Raymond Kopa', 'Luis Suárez', 'Omar Sívori', 'Josef Masopust', 'Lev Yashin', 'Denis Law', 'Eusébio', 'Bobby Charlton',
    'Flórián Albert', 'George Best', 'Gianni Rivera', 'Gerd Müller', 'Oleg Blokhin', 'Allan Simonsen', 'Paolo Rossi', 'Igor Belanov', 'Ruud Gullit',
    'Lothar Matthäus', 'Jean-Pierre Papin', 'Roberto Baggio', 'Hristo Stoichkov', 'George Weah', 'Matthias Sammer', 'Zinédine Zidane', 'Rivaldo',
    'Luís Figo', 'Michael Owen', 'Pavel Nedvěd', 'Andriy Shevchenko', 'Ronaldinho', 'Fabio Cannavaro', 'Kaká', 'Luka Modrić', 'Karim Benzema',
    'Rodri', 'Ousmane Dembélé', 'Harry Kane'],
};
