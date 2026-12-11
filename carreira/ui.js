import * as M from './motor.js';
import { PAISES, PAISES_DESTAQUE, POSICOES } from './dados.js';

// ---------- utilidades ----------
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const folha = $('#folha');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const espera = (ms) => new Promise((ok) => setTimeout(ok, pulando ? 0 : ms));
const ler = (k, padrao) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? padrao; } catch { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* armazenamento cheio ou bloqueado */ } };
const vibrar = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* sem suporte */ } };
const CH = { carreira: 'pc-carreira:v1', recordes: 'pc-recordes:v1', prefs: 'pc-prefs:v1' };
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const temporada = (ano) => `${ano}/${String(ano + 1).slice(2)}`;
const valor = (v) => (v < 1 ? `€${Math.max(10, Math.round(v * 100) * 10)} mil` : `€${v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v)} mi`);
const abreviar = (nome) => { const p = nome.split(' '); return p.length > 1 ? `${p[0][0]}. ${p.slice(1).join(' ')}` : nome; };
const svg = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
let TROFEUS = {};
let CORES = {};
const CH_METAS = 'pc-metas:v1';
function coresDe(id) { return CORES[id] || ['#3a3f4b', '#f4f4f4']; }
function luz(hex) { const n = parseInt(hex.slice(1), 16); const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
const textoSobre = (hex) => (luz(hex) > 0.45 ? '#101218' : '#ffffff');
function aplicarCores(id) {
  const [c1, c2] = coresDe(id);
  const raiz = document.documentElement.style;
  raiz.setProperty('--c1', c1); raiz.setProperty('--c2', c2); raiz.setProperty('--c1t', textoSobre(c1));
}
const PADROES = {
  'atletico-mg-bra': 'listras', 'botafogo-bra': 'listras', 'juventus-ita': 'listras', 'newcastle-eng': 'listras', 'barcelona-esp': 'listras',
  'inter-de-milao-ita': 'listras', 'milan-ita': 'listras', 'atletico-de-madrid-esp': 'listras', 'athletic-bilbao-esp': 'listras', 'penarol-uru': 'listras',
  'gremio-bra': 'listras', 'fluminense-bra': 'listras', 'porto-por': 'listras', 'racing-arg': 'listras', 'estudiantes-arg': 'listras', 'club-brugge-bel': 'listras',
  'al-ittihad-ksa': 'listras', 'flamengo-bra': 'aros', 'sporting-por': 'aros', 'celtic-sco': 'aros', 'sao-paulo-bra': 'faixa-h', 'boca-juniors-arg': 'faixa-h',
  'vasco-bra': 'diagonal', 'river-plate-arg': 'diagonal', 'ajax-ned': 'faixa-v', 'paris-saint-germain-fra': 'faixa-v', 'velez-sarsfield-arg': 'chevron',
};
let idCamisa = 0;
// Camisa de costas, com caimento, gola, punhos e nome e número no padrão de uniforme.
function camisaClube(id, numero, nome) {
  const [c1, c2] = coresDe(id);
  return camisaDesenho(c1, c2, PADROES[id] || 'liso', numero, nome);
}
function camisaDesenho(c1, c2, padrao, numero, nome) {
  const u = `cm${++idCamisa}`;
  const corpo = 'M62 14 C76 24 124 24 138 14 L178 30 C189 45 196 66 200 94 L171 110 L160 78 C159 118 160 160 162 204 C122 211 78 211 38 204 C40 160 41 118 40 78 L29 110 L0 94 C4 66 11 45 22 30 Z';
  const desenho = {
    liso: '',
    listras: [0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 40}" y="0" width="20" height="220" fill="${c2}"/>`).join(''),
    aros: [0, 1, 2, 3, 4].map((i) => `<rect x="0" y="${30 + i * 40}" width="200" height="20" fill="${c2}"/>`).join(''),
    'faixa-h': `<rect x="0" y="92" width="200" height="34" fill="${c2}"/><rect x="0" y="92" width="200" height="4" fill="#111" opacity=".55"/><rect x="0" y="122" width="200" height="4" fill="#111" opacity=".55"/>`,
    'faixa-v': `<rect x="76" y="0" width="48" height="220" fill="${c2}"/><rect x="72" y="0" width="5" height="220" fill="#fff" opacity=".9"/><rect x="123" y="0" width="5" height="220" fill="#fff" opacity=".9"/>`,
    diagonal: `<path d="M150 10 L182 30 L40 210 L4 200 Z" fill="${c2}"/>`,
    chevron: `<path d="M40 18 L100 96 L160 18 L182 30 L100 132 L18 30 Z" fill="${c2}"/>`,
  }[padrao];
  const listrado = padrao !== 'liso';
  const tinta = listrado ? '#ffffff' : textoSobre(c1);
  const contorno = listrado ? '#101218' : luz(c1) > 0.5 ? c2 : 'rgba(0,0,0,.25)';
  const bordaClara = luz(c1) > 0.8 && !listrado;
  const fonte = "font-family='Archivo, system-ui, sans-serif'";
  return `<svg viewBox="0 0 200 214" aria-hidden="true"><defs>
    <clipPath id="${u}c"><path d="${corpo}"/></clipPath>
    <linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".22" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".07"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
    <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
    <pattern id="${u}t" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="4" fill="#fff" opacity=".045"/></pattern>
  </defs>
  <path d="${corpo}" fill="${c1}" ${bordaClara ? 'stroke="rgba(0,0,0,.12)" stroke-width="2"' : ''}/>
  <g clip-path="url(#${u}c)">${desenho}
    <path d="M40 78 L29 110 L0 94 C4 66 11 45 22 30 L62 14 C54 38 46 60 40 78 Z" fill="#000" opacity=".12"/>
    <path d="M160 78 L171 110 L200 94 C196 66 189 45 178 30 L138 14 C146 38 154 60 160 78 Z" fill="#000" opacity=".12"/>
    <path d="M0 94 L29 110 L32 101 L3 85 Z M200 94 L171 110 L168 101 L197 85 Z" fill="${c2}"/>
    <path d="M70 120 C80 150 76 180 70 205 M132 112 C124 145 128 178 136 205 M100 140 C104 165 101 188 100 206" stroke="#000" stroke-opacity=".09" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M86 118 C92 150 90 178 86 204" stroke="#fff" stroke-opacity=".07" stroke-width="7" fill="none" stroke-linecap="round"/>
    <rect width="200" height="214" fill="url(#${u}t)"/><rect width="200" height="214" fill="url(#${u}s)"/><rect width="200" height="214" fill="url(#${u}v)"/>
  </g>
  <path d="M62 14 C76 24 124 24 138 14 C132 30 68 30 62 14 Z" fill="${c2}"/><path d="M66 16 C80 25 120 25 134 16" stroke="#000" stroke-opacity=".25" stroke-width="1.5" fill="none"/>
  <text x="100" y="60" text-anchor="middle" ${fonte} font-size="17" font-weight="800" letter-spacing="1.5" fill="${tinta}" stroke="${contorno}" stroke-width="${listrado ? 3 : 0}" paint-order="stroke" ${nome.length > 7 ? 'textLength="104" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(nome.slice(0, 14).toUpperCase())}</text>
  <text x="100" y="164" text-anchor="middle" ${fonte} font-size="${String(numero).length > 1 ? 84 : 92}" font-weight="850" fill="${tinta}" stroke="${contorno}" stroke-width="${listrado ? 6 : 3}" paint-order="stroke" letter-spacing="-2">${numero}</text>
  </svg>`;
}
// Troféu real (imagem) quando existe; o desenho próprio fica de reserva.
function chaveTrofeu(x) {
  const base = String(x.comp || '').replace(/ \d{4}$/, '');
  if (x.tipo === 'liga' || x.tipo === 'liga2') return x.liga ? `liga:${x.liga}` : null;
  return `${x.tipo === 'copa' ? 'copa' : 'comp'}:${base}`;
}
function imgTrofeu(x, cls = '') {
  const e = TROFEUS[chaveTrofeu(x)];
  return e ? `<img class="tf ${cls}" src="${e.arquivo}" alt="${esc(String(x.comp || '').replace(/ \d{4}$/, ''))}" decoding="async">` : svg(ICONE_TROFEU[x.tipo] || 't-liga', cls);
}
function imgPremio(p, cls = '') {
  const e = TROFEUS[`premio:${p.id}`];
  return e ? `<img class="tf ${cls}" src="${e.arquivo}" alt="" decoding="async">` : svg(ICONE_PREMIO[p.id] || 'p-estrela', cls);
}
// As duas colunas de números depois de "Jogos" mudam conforme a posição.
const ROT_COL = { gols: ['G', 'Gols'], ast: ['A', 'Assist.'], jsg: ['JSG', 'Sem sofrer gol'] };
function colunas(pos) {
  if (pos === 'GOL') return ['jsg', 'ast'];
  if (pos === 'ZAG') return ['jsg', 'gols'];
  if (pos === 'LE' || pos === 'LD') return ['jsg', 'ast'];
  return ['gols', 'ast'];
}
const nivel = (o) => (o >= 88 ? 't-estrela' : o >= 80 ? 't-ouro' : o >= 70 ? 't-prata' : o >= 60 ? 't-bronze' : 't-base');
const nivelNota = (n) => (n >= 75 ? 't-estrela' : n >= 60 ? 't-ouro' : n >= 45 ? 't-prata' : n >= 30 ? 't-bronze' : 't-base');

let st = null;
let ESCUDOS = {};
let prefs = ler(CH.prefs, { modo: 'normal', veloc: 'normal', ultimo: null });
let pulando = false;
let mostradas = 0; // temporadas já reveladas no quadro
let ocupado = false;
let corrida = 0; // muda a cada troca de tela: fluxos antigos percebem e param
function limparTransito() {
  corrida++; ocupado = false; pulando = false;
  document.querySelectorAll('.pular, .festa').forEach((e) => e.remove());
}
// Confirmação em dois toques no próprio botão (no lugar de confirm()).
function confirmado(b, texto) {
  if (!b) return true;
  if (b.classList.contains('confirmar')) return true;
  const alvo = b.querySelector('span:last-child') || b;
  const original = alvo.textContent;
  alvo.textContent = texto; b.classList.add('confirmar'); vibrar(20);
  clearTimeout(b._t); b._t = setTimeout(() => { if (b.isConnected) { b.classList.remove('confirmar'); alvo.textContent = original; } }, 3500);
  return false;
}
const PC = matchMedia('(min-width: 1024px)');
// Aparelho com pouca memória ou poucos núcleos: corta efeitos caros de pintura.
const LEVE = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4;
if (LEVE) document.documentElement.classList.add('leve');
PC.addEventListener('change', () => { if (st && st.decisao && document.querySelector('.dock')) mostrarDecisao(); });

const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg-logo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#f0a312"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lg-logo)"/><path d="M16 6.5l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L16 20.5l-5.6 3.2 1.3-6.3-4.8-4.3 6.4-.7z" fill="#1a1204"/></svg>';
const IC = {
  trofeu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4h10v4a5 5 0 01-10 0zM7 6H4c0 3 1.5 4.5 3.5 4.7M17 6h3c0 3-1.5 4.5-3.5 4.7M12 13v4M8 20h8M9.5 17h5"/></svg>',
  mundo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',
  fechar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  dia: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffc940" stroke-width="2" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M12 12.5l1.1 2.2 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#ffc940" stroke="none"/></svg>',
  seguir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h12M13 7l5 5-5 5"/></svg>',
  codigo: '<svg viewBox="0 0 24 24" fill="none" stroke="#7aa7ff" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>',
};

// ---------- escudos, bandeiras, ícones ----------
function corDe(txt) { let h = 0; for (const c of txt) h = (h * 31 + c.charCodeAt(0)) >>> 0; return [h % 360, (h >> 9) % 360]; }
function escudo(id, tam = 36) {
  const c = M.CLUBES[id];
  if (!c) return `<span class="esc" style="width:${tam}px;height:${tam}px"></span>`;
  const e = ESCUDOS[id];
  if (e) return `<span class="esc" style="width:${tam}px;height:${tam}px"><img src="${e.arquivo}" alt="" loading="lazy" decoding="async" width="${tam}" height="${tam}"></span>`;
  const [h1, h2] = corDe(c.nome);
  const ini = c.nome.split(/[\s-]+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return `<span class="esc gerado" style="width:${tam}px;height:${tam}px;font-size:${tam * 0.36}px;background:linear-gradient(160deg,hsl(${h1} 55% 42%),hsl(${h2} 50% 24%))">${esc(ini)}</span>`;
}
function band(cod, w = 22) {
  const b = M.bandeira(cod);
  if (!b) return '';
  const h = Math.round(w * 0.68);
  return `<img class="band" src="bandeiras/${b}.png" alt="${esc(M.nomePais(cod))}" width="${w}" height="${h}" style="width:${w}px;height:${h}px">`;
}
const ICONE_TROFEU = { liga: 't-liga', liga2: 't-liga2', copa: 't-copa', ucl: 't-ucl', liberta: 't-liberta', cont: 't-cont', cont2: 't-cont2', mundial: 't-mundial', copaMundo: 't-copaMundo', contSel: 't-contSel', olimpico: 't-olimpico' };
const ICONE_PREMIO = { bola: 'p-bola', bola2: 'p-medalha', bola3: 'p-medalha3', selecaoAno: 'p-camisa', jovem: 'p-estrela', luva: 'p-luva', chuteira: 'p-chuteira', artilheiro: 'p-alvo', garcom: 'p-passe', craqueLiga: 'p-estrela', craqueCopa: 'p-bola', goleiroLiga: 'p-luva', defensorLiga: 'p-camisa', meioLiga: 'p-passe' };

// Ícones próprios (traço), no lugar de emojis.
const TRACOS_ICONE = {
  base: 'M12 21v-8 M12 13c0-4 3-7 7-7 0 4-3 7-7 7z M12 15c0-3-2-5-6-5 0 3 2 5 6 5z',
  mercado: 'M4 8h14l-3-3 M20 16H6l3 3',
  emprestimo: 'M21 4 3 11l7 3 3 7z M10 14 21 4',
  fimEmprestimo: 'M9 14 4 9l5-5 M4 9h10a6 6 0 0 1 0 12h-3',
  fimContrato: 'M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6',
  relogio: 'M12 7v5l3 2 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  mao: 'M3 12l4-4 4 2 3-2 7 6-4 4-5-3-2 2-3-1z',
  raio: 'M13 2 4 14h7l-1 8 9-12h-7z',
  fogo: 'M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-3-2 2-2 4-2 7 0 4 3 7 7 7z',
  casa: 'M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6',
  dinheiro: 'M3 7h18v10H3z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 10v4 M18 10v4',
  musica: 'M9 18V6l10-2v12 M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  alerta: 'M12 3l10 18H2z M12 10v5 M12 18v.5',
  prancheta: 'M8 4h8v3H8z M6 6h12v15H6z M9 13l2 2 4-4',
  folha: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15 M5 19l8-8',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  cruz: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  faixa: 'M4 8h16v8H4z M14.5 10.2a2.3 2.3 0 1 0 0 3.6',
  celular: 'M7 2h10v20H7z M11 18h2',
  passaporte: 'M6 3h12v18H6z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M9 17h6',
  estrela: 'M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z',
  caneta: 'M4 20l4-1 11-11-3-3L5 16z M14 7l3 3',
  bola: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7l4 3-1.5 5h-5L8 10z',
  tocha: 'M8 3l4 6 4-6 M12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
  halter: 'M3 9v6 M6 7v10 M18 7v10 M21 9v6 M6 12h12',
  cerebro: 'M12 5a3 3 0 0 0-5.5 1.7A3 3 0 0 0 4.5 12a3 3 0 0 0 2 5 3 3 0 0 0 5.5 1z M12 5a3 3 0 0 1 5.5 1.7 3 3 0 0 1 2 5.3 3 3 0 0 1-2 5 3 3 0 0 1-5.5 1z M12 5v13',
  pena: 'M20 4c-8 0-14 6-14 14v2h2c8 0 12-8 12-16z M6 18l7-7',
  controle: 'M6 9h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5 2l-2-2H9l-2 2a3 3 0 0 1-5-2v-2a4 4 0 0 1 4-4z M8 12v3 M6.5 13.5h3 M16 13h.5 M18 15h.5',
  maleta: 'M3 8h18v12H3z M9 8V5h6v3 M3 13h18',
  seta: 'M7 17 17 7 M10 7h7v7',
  escudo: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  cabeca: 'M9 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M17 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M13 12l2-2',
  luva: 'M7 21v-9l-2-3a1.5 1.5 0 0 1 2.5-1.8L9 9V4a1.5 1.5 0 0 1 3 0v5V3a1.5 1.5 0 0 1 3 0v6V5a1.5 1.5 0 0 1 3 0v9c0 4-2 7-5 7z',
  mira: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h.01',
  chuteira: 'M3 15c0-2 1-3 3-3l1-5h5l1 4c3 0 6 1 8 3 1 1 0 3-2 3H5c-1 0-2-1-2-2z M6 17v2 M10 17v2 M14 17v2 M18 17v2',
  alvo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h.01',
  olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  broto: 'M12 21v-8 M12 13c0-4 3-7 7-7 0 4-3 7-7 7z M12 15c0-3-2-5-6-5 0 3 2 5 6 5z',
  gelo: 'M12 2v20 M3 7l18 10 M3 17 21 7 M9 4l3 2 3-2 M9 20l3-2 3 2',
  medalha: 'M8 3l4 6 4-6 M12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 14v4',
};
function icone(nome, cls = 'ico-ev') {
  const d = TRACOS_ICONE[nome] || TRACOS_ICONE.estrela;
  return `<span class="${cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></span>`;
}
function aviso(titulo, texto = '', ms = 3200) {
  const a = $('#aviso');
  a.innerHTML = `<b>${esc(titulo)}</b>${texto ? `<span>${esc(texto)}</span>` : ''}`;
  a.classList.add('on');
  clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), ms);
}
function salvar() { if (st) gravar(CH.carreira, st); }
// O que já apareceu na tela: durante a revelação, a vitrine e o duelo não adiantam o que vem.
function visivel() {
  const ate = (st.temporadas[mostradas - 1]?.ano ?? 0) + 1;
  return { ...st, temporadas: st.temporadas.slice(0, mostradas), trofeus: st.trofeus.filter((t) => t.ano <= ate), premios: st.premios.filter((p) => p.ano <= ate) };
}
function topo(botoes = true) {
  const n = st ? visivel().trofeus.length : 0;
  return `<header class="topo"><div class="marca">${LOGO}<span>Rumo ao Estrelato</span></div>
    ${botoes ? `<button class="ib" data-acao="ver-vitrine" aria-label="Vitrine de troféus">${IC.trofeu}${n ? `<span class="badge num">${n}</span>` : ''}</button>
    <button class="ib" data-acao="ver-mundo" aria-label="O mundo e o seu rival">${IC.mundo}</button>
    <button class="ib" data-acao="ver-menu" aria-label="Menu">${IC.menu}</button>` : ''}</header>`;
}

// ---------- capa ----------
function linhaDemo(idade, clube, ovr, j, g, a, trofeus = []) {
  return `<div class="q-linha cheia"><span class="q-idade num">${idade}</span><span class="q-clube">${escudo(clube, 22)}<b>${esc(M.CLUBES[clube]?.nome || '')}</b><span class="tr">${trofeus.map((t) => imgTrofeu(t)).join('')}</span></span><span class="ovr-pill ${nivel(ovr)}">${ovr}</span><span class="q-n">${j}</span><span class="q-n">${g}</span><span class="q-n">${a}</span></div>`;
}
function telaCapa(manterRolagem = false) {
  limparTransito();
  if (!manterRolagem) window.scrollTo(0, 0);
  const rec = ler(CH.recordes, { historico: [], dias: {} });
  const salvo = st && !st.fim ? st : null;
  const encerrada = st && st.fim ? st : null;
  const notaDia = rec.dias?.[hoje()];
  const o = (n) => `style="order:${n}"`;
  app.innerHTML = `${topo(false)}
  <section class="capa">
    <div class="capa-a">
      <h1 ${o(1)}>Rumo ao Estrelato</h1>
      <p class="lead" ${o(2)}>Comece na base aos 16 anos e decida cada passo até os 40. Clubes reais, Champions, Libertadores, Copa do Mundo e um rival brigando com você pela Bola de Ouro.</p>
      ${salvo ? `<button class="cartao" ${o(4)} data-acao="continuar">${salvo.clube ? escudo(salvo.clube, 44) : `<span class="ic">${LOGO}</span>`}<span><b>Continuar carreira</b><small>${esc(salvo.jogador.sobrenome)}, ${salvo.jogador.idade} anos, OVR ${Math.round(salvo.jogador.ovr)}</small></span><span class="seta">${IC.seguir}</span></button>` : ''}
      ${encerrada ? `<button class="cartao" ${o(4)} data-acao="ver-fim">${icone('medalha', 'ic')}<span><b>Ver a última carreira</b><small>${esc(encerrada.jogador.sobrenome)}, nota ${encerrada.nota?.nota ?? '–'} (${esc(encerrada.nota?.faixa || '')})</small></span><span class="seta">${IC.seguir}</span></button>` : ''}
      <div class="seg" ${o(5)} role="group" aria-label="Ritmo da carreira">${Object.entries(M.MODOS).map(([k, m]) => `<button data-acao="modo" data-modo="${k}" aria-pressed="${prefs.modo === k}">${m.nome}</button>`).join('')}</div>
      <div class="seg-legenda" ${o(6)}>${M.MODOS[prefs.modo].texto}</div>
      <button class="btn btn-primario" ${o(7)} data-acao="nova">${salvo ? 'Começar outra carreira' : 'Começar carreira'}</button>
    </div>
    <div class="capa-b">
      <div class="vitrine-demo" ${o(3)} aria-hidden="true">
        <div class="q-cab"><span>Idade</span><span>Clube</span><span>OVR</span><span>J</span><span>G</span><span>A</span></div>
        ${linhaDemo(16, 'santos-bra', 52, 21, 4, 2)}
        ${linhaDemo(20, 'benfica-por', 74, 88, 31, 14, [{ comp: 'Liga Portugal', tipo: 'liga', liga: 'POR1' }])}
        ${linhaDemo(24, 'real-madrid-esp', 89, 104, 71, 29, [{ comp: 'Champions League', tipo: 'ucl' }])}
      </div>
      <button class="cartao" ${o(8)} data-acao="dia"><span class="ic">${IC.dia}</span><span><b>Carreira do Dia</b><small>${notaDia != null ? `Sua melhor nota hoje: ${notaDia}. Dá para superar?` : 'O mesmo mundo para todos hoje. Quem chega mais longe?'}</small></span><span class="seta">${IC.seguir}</span></button>
      <div class="recordes" ${o(9)}>
        <div><small>Melhor nota</small><b class="num">${rec.melhor ? rec.melhor.nota : '–'}</b></div>
        <div><small>Carreiras</small><b class="num">${rec.total || 0}</b></div>
        <div><small>Bolas de Ouro</small><b class="num">${rec.bolas || 0}</b></div>
      </div>
      <button class="cartao" ${o(10)} data-acao="ver-metas">${icone('medalha', 'ic')}<span><b>Metas de carreira</b><small>${ler(CH_METAS, []).length} de ${M.METAS.length} cumpridas. Cada carreira pode render novas.</small></span><span class="seta">${IC.seguir}</span></button>
      <button class="cartao" ${o(10)} data-acao="codigo"><span class="ic">${IC.codigo}</span><span><b>Recebeu um desafio?</b><small>Cole o link para jogar no mesmo mundo.</small></span><span class="seta">${IC.seguir}</span></button>
    </div>
    <p class="rodape" ${o(11)}>Nomes e escudos de clubes pertencem aos seus donos e aparecem só para identificação. O jogo não tem ligação com clubes, ligas ou federações. Os outros jogadores são inventados.</p>
  </section>`;
}

// ---------- criação ----------
let cri = null;
function novaCriacao(extra = {}) {
  tirarDocas(); document.documentElement.style.setProperty('--dock', '0px'); document.getElementById('aviso').classList.remove('on');
  const u = prefs.ultimo || {};
  cri = { passo: 0, sobrenome: u.sobrenome || '', numero: u.numero || 10, pe: u.pe || 'D', pais: u.pais || null, pos: u.pos || null, traco: null, origem: null, busca: '', modo: prefs.modo, ...extra };
  if (!cri.seed) cri.seed = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  telaCriacao();
}
function camisaCriacao(c) { return camisaDesenho('#f4f5f7', '#ffc940', 'liso', c.numero, c.sobrenome || 'SOBRENOME'); }
const PASSOS = ['Quem é você?', 'Nacionalidade', 'Posição', 'Seu estilo', 'Sua origem'];
function telaCriacao() {
  const c = cri;
  let corpo = ''; let pode = false; let rotulo = 'Continuar';
  if (c.passo === 0) {
    pode = c.sobrenome.trim().length >= 2;
    corpo = `<p class="sub">${c.dia ? 'Carreira do Dia: o mesmo mundo para todos hoje.' : c.desafio ? 'Desafio aceito. Você vai jogar no mesmo mundo de quem te chamou.' : 'O nome e o número que vão estar nas costas da camisa.'}</p>
      <div class="camisa" id="c-camisa">${camisaCriacao(c)}</div>
      <label class="rotulo" for="sobrenome">Sobrenome</label>
      <input id="sobrenome" class="entrada" maxlength="14" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(c.sobrenome)}" placeholder="Ex.: Sampaio">
      <div class="linha2">
        <div><span class="rotulo">Número</span><div class="passo-num"><button data-acao="num" data-d="-1" aria-label="Diminuir número">−</button><b class="num" id="v-num">${c.numero}</b><button data-acao="num" data-d="1" aria-label="Aumentar número">+</button></div></div>
        <div><span class="rotulo">Perna boa</span><div class="seg"><button data-acao="pe" data-pe="E" aria-pressed="${c.pe === 'E'}">Canhota</button><button data-acao="pe" data-pe="D" aria-pressed="${c.pe === 'D'}">Destra</button></div></div>
      </div>`;
  } else if (c.passo === 1) {
    pode = !!c.pais;
    const todos = Object.keys(PAISES);
    const termo = c.busca.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    const lista = (termo ? todos : [...PAISES_DESTAQUE, ...todos.filter((p) => !PAISES_DESTAQUE.includes(p)).sort((a, b) => PAISES[a][0].localeCompare(PAISES[b][0]))])
      .filter((p) => !termo || PAISES[p][0].toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').includes(termo));
    corpo = `<p class="sub">Define onde você começa e qual seleção pode te convocar.</p>
      <input class="busca" id="busca" placeholder="Buscar país" value="${esc(c.busca)}" autocomplete="off">
      <div class="lista-paises">${lista.length ? lista.map((p) => `<button class="pais" data-acao="pais" data-p="${p}" aria-pressed="${c.pais === p}">${band(p, 40)}<span>${esc(PAISES[p][0])}</span></button>`).join('') : '<p class="sub" style="grid-column:1/-1;text-align:center;padding:24px">Nenhum país com esse nome.</p>'}</div>`;
  } else if (c.passo === 2) {
    pode = !!c.pos;
    corpo = `<p class="sub">Ela decide gols, assistências e com quem você disputa os prêmios.</p>
      <div class="campinho">
        <span class="lin" style="left:4%;right:4%;top:50%;height:0;border-width:2px 0 0"></span>
        <span class="lin" style="left:50%;top:50%;width:28%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%)"></span>
        <span class="lin" style="left:24%;right:24%;top:-2px;height:15%;border-radius:0 0 4px 4px"></span>
        <span class="lin" style="left:24%;right:24%;bottom:-2px;height:15%;border-radius:4px 4px 0 0"></span>
        ${Object.entries(POSICOES).map(([k, p]) => `<button class="pos-btn" style="left:${p.x}%;top:${p.y}%" data-acao="pos" data-p="${k}" aria-pressed="${c.pos === k}" aria-label="${p.nome}">${k}</button>`).join('')}</div>
      <p class="pos-legenda">${c.pos ? POSICOES[c.pos].nome : 'Toque numa posição'}</p>`;
  } else if (c.passo === 4) {
    pode = !!c.origem; rotulo = 'Começar carreira';
    corpo = `<p class="sub">A sua história antes dos 16. Ela decide onde você começa e o que a imprensa espera de você.</p>
      <div class="tracos">${Object.entries(M.ORIGENS).map(([k, o]) => `<button class="traco origem" data-acao="origem" data-o="${k}" aria-pressed="${c.origem === k}">${icone(o.icone, 'ic')}<span><b>${esc(o.nome)}</b><small>${esc(o.texto)}</small>
        <span class="o-lista">${o.pros.map((x) => `<i class="o-mais">${esc(x)}</i>`).join('')}${o.contras.map((x) => `<i class="o-menos">${esc(x)}</i>`).join('')}</span>
        <span class="o-exp e-${o.expectativa}">Expectativa ${esc(M.EXPECTATIVA[o.expectativa].toLowerCase())}</span></span></button>`).join('')}</div>`;
  } else {
    if (c.traco && !M.tracosOferecidos(c.seed, c.pos).includes(c.traco)) c.traco = null;
    pode = !!c.traco;
    const ops = M.tracosOferecidos(c.seed, c.pos);
    corpo = `<p class="sub">Três estilos de ${esc(POSICOES[c.pos].nome.toLowerCase())}. Escolha um: ele vale para a carreira inteira.</p>
      <div class="tracos">${ops.map((k) => { const t = M.TRACOS[k]; return `<button class="traco" data-acao="traco" data-t="${k}" aria-pressed="${c.traco === k}">${icone(t.icone, 'ic')}<span><b>${t.nome}</b><small>${t.texto}</small></span></button>`; }).join('')}</div>`;
  }
  app.innerHTML = `${topo(false)}<section class="criacao"><div class="progresso"><i style="width:${((c.passo + 1) / PASSOS.length) * 100}%"></i></div><h2>${PASSOS[c.passo]}</h2>${corpo}</section>
    <div class="barra-acao"><div><button class="btn btn-contorno" data-acao="${c.passo ? 'recuar' : 'voltar-capa'}">Voltar</button><button class="btn btn-primario" id="b-av" data-acao="${c.passo === PASSOS.length - 1 ? 'comecar' : 'avancar'}" ${pode ? '' : 'disabled'}>${rotulo}</button></div></div>`;
  window.scrollTo(0, 0);
  const inp = $('#sobrenome');
  if (inp) {
    inp.addEventListener('input', () => {
      c.sobrenome = inp.value.replace(/[^\p{L}\s'.-]/gu, '').toUpperCase().slice(0, 14);
      if (inp.value.toUpperCase() !== c.sobrenome) inp.value = c.sobrenome;
      $('#c-camisa').innerHTML = camisaCriacao(c);
      $('#b-av').disabled = c.sobrenome.trim().length < 2;
    });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && c.sobrenome.trim().length >= 2) { inp.blur(); c.passo = 1; telaCriacao(); } });
    if (!c.sobrenome) setTimeout(() => inp.focus({ preventScroll: true }), 250);
  }
  const busca = $('#busca');
  if (busca) busca.addEventListener('input', () => { c.busca = busca.value; const pos = busca.selectionStart; telaCriacao(); const b = $('#busca'); b.focus(); b.setSelectionRange(pos, pos); });
}
function comecar() {
  const c = cri;
  prefs.ultimo = { sobrenome: c.sobrenome, numero: c.numero, pe: c.pe, pais: c.pais, pos: c.pos };
  gravar(CH.prefs, prefs);
  st = M.novaCarreira({ sobrenome: c.sobrenome, numero: c.numero, pe: c.pe, pais: c.pais, pos: c.pos, modo: c.modo, seed: c.seed, traco: c.traco, origem: c.origem });
  st.ui = { dia: c.dia ? hoje() : null, desafio: !!c.desafio };
  mostradas = 0;
  salvar();
  telaCarreira();
}

// ---------- carreira: jogador e quadro ----------
function fotoDe(n) {
  // Estado do jogador depois das n primeiras temporadas (para acompanhar a revelação).
  if (!n) { const t = st.temporadas[0]; const o = t ? Math.round(t.ovrAntes) : Math.round(st.jogador.ovr); return { ovr: o, idade: 16, clube: st.clube, valor: M.valorMercado(o, 16), rival: null }; }
  const t = st.temporadas[n - 1];
  const clube = n === st.temporadas.length ? st.clube : t.clube;
  // Laço com a torcida do clube atual, como estava depois da última temporada mostrada.
  const ult = [...st.temporadas.slice(0, n)].reverse().find((x) => x.clube === clube);
  const torcida = ult && ult.torcida && ult.torcida !== 'traidor' ? ult.torcida : null;
  return { ovr: t.ovrDepois, idade: t.idade + 1, clube, valor: t.valor, rival: t.rival, torcida, capitao: torcida && ['idolo', 'lenda'].includes(torcida) && (st.capitaes || []).includes(clube) };
}
const ROT_TORCIDA = { querido: 'Querido', idolo: 'Ídolo', lenda: 'Lenda' };
let ovrNoTile = null;
function jogadorHTML(f) {
  const j = st.jogador;
  const d = ovrNoTile == null ? 0 : f.ovr - ovrNoTile;
  ovrNoTile = f.ovr;
  const r = f.rival;
  const teto = M.tetoEstimado(st);
  const x = (v) => Math.max(0, Math.min(100, ((v - 40) / 59) * 100));
  return `<section class="carta ${nivel(f.ovr)}">
      <div class="carta-ovr"><b class="num">${f.ovr}</b><span>${j.pos}</span>${band(st.paisSelecao, 24)}${d ? `<em class="delta">${d > 0 ? '+' : ''}${d}</em>` : ''}</div>
      <div class="carta-camisa">${f.clube ? camisaClube(f.clube, j.numero, j.sobrenome) : ''}</div>
      <div class="carta-info">
        <b class="carta-nome">${esc(j.sobrenome)}</b>
        <span class="carta-clube">${f.clube ? escudo(f.clube, 20) + `<span>${esc(M.CLUBES[f.clube].nome)}</span>` : '<span>Sem clube</span>'}</span>
        <span class="carta-dados">${f.idade} anos · ${valor(f.valor)}${f.torcida ? `<span class="tc tc-${f.torcida}">${f.capitao ? 'Capitão · ' : ''}${ROT_TORCIDA[f.torcida]}</span>` : ''}</span>
        ${M.TRACOS[j.traco] ? `<span class="carta-estilo">${icone(M.TRACOS[j.traco].icone, 'ico-mini')}${esc(M.TRACOS[j.traco].nome)}</span>` : ''}
        <button class="carta-teto" data-acao="ajuda-teto" aria-label="Teto: até onde o seu OVR pode chegar. Toque para saber mais."><small>Teto</small><i class="trilho"><i class="faixa-teto" style="left:${x(teto.min)}%;width:${Math.max(2, x(teto.max) - x(teto.min))}%"></i><i class="atual" style="left:${x(f.ovr)}%"></i></i><b class="num">${teto.min === teto.max ? teto.max : `${teto.min}–${teto.max}`}</b><i class="ajuda" aria-hidden="true">?</i></button>
      </div>
    </section>
    ${r ? `<button class="rival" data-acao="ver-mundo"><span class="tag">Rival</span>${band(r.pais, 18)}<span class="r-nome">${esc(r.nome)}</span>${escudo(r.clube, 20)}<span class="mini-ovr num ${nivel(r.ovr)}">${r.ovr}</span>${r.bolas ? `<span class="r-bolas">${svg('p-bola')}${r.bolas}</span>` : ''}<span class="r-seta" aria-hidden="true">›</span></button>` : ''}`;
}
function blocosAte(n) {
  const g = [];
  for (let i = 0; i < n; i++) (g[Math.floor(i / st.k)] ||= []).push(i);
  return g;
}
function linhaBloco(idade, idxs, nova) {
  const ts = idxs.map((i) => st.temporadas[i]);
  const t0 = ts[0];
  const soma = (f) => ts.reduce((a, t) => a + f(t), 0);
  const cols = colunas(st.jogador.pos);
  const icones = [...ts.flatMap((t) => t.trofeus.map((x) => imgTrofeu(x))), ...ts.flatMap((t) => t.premios.filter((p) => p.id === 'bola').map((p) => imgPremio(p)))];
  const tr = icones.slice(0, 2).join('') + (icones.length > 2 ? `<span class="emp">+${icones.length - 2}</span>` : '');
  const n = (v) => `<span class="q-n ${v ? '' : 'z'}">${v}</span>`;
  const marcas = (icones.length ? `<span class="bd t num">${icones.length}</span>` : '') + (t0.emprestimo ? '<span class="bd e">E</span>' : '');
  const conta = {}; for (const t of ts) conta[t.papel] = (conta[t.papel] || 0) + 1;
  const papel = Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0];
  return `<button class="q-linha cheia ${nova ? 'nova' : ''}" data-acao="ver-bloco" data-i="${idxs.join(',')}"><span class="q-idade num">${idade}</span>
    <span class="q-clube"><span class="q-esc">${escudo(t0.clube, 22)}${marcas}</span><span class="q-nome"><b>${esc(M.CLUBES[t0.clube].nome)}</b><small class="papel-chip p-${papel}">${M.PAPEIS[papel].curto}</small></span><span class="tr">${tr}</span></span>
    <span class="ovr-pill num ${nivel(Math.round(t0.ovrAntes))}">${Math.round(t0.ovrAntes)}</span>${n(soma((t) => t.jogos))}${cols.map((c) => n(soma((t) => t[c] || 0))).join('')}</button>`;
}
const AVISOS = { tecnico: 'Técnico novo', copaLista: 'Na lista da Copa!', corte: 'Cortado da Copa', foraCopa: 'Fora da Copa', estreia: 'Convocado!', acesso: 'Acesso!', lesao: 'Lesão', rebaixado: 'Rebaixamento', capitao: 'Capitão!', idolo: 'Ídolo!', lenda: 'Lenda do clube!', rival: 'Rival no vestiário', despedida: 'De volta para casa' };
function textoEspera() {
  if (st.momento) return st.momento.fase && st.momento.fase !== 'Final' ? 'Jogo decisivo…' : 'Final decisiva…';
  const d = st.decisao;
  if (!d) return 'Jogando…';
  if (d.tipo === 'evento' || d.tipo === 'rapida') return d.titulo;
  if (d.tipo === 'base' || d.tipo === 'mercado' || d.tipo === 'fimContrato') return 'Escolhendo clube…';
  return 'Decisão de carreira…';
}
function quadroHTML(n, { atual = true, nova = -1 } = {}) {
  const blocos = blocosAte(n);
  const k = st.k;
  const total = Math.ceil((M.IDADE_FIM - 16) / k);
  const cols = colunas(st.jogador.pos);
  let linhas = '';
  for (let b = 0; b < total; b++) {
    const idade = 16 + b * k;
    if (blocos[b]) linhas += linhaBloco(idade, blocos[b], b === nova);
    else if (atual && b === blocos.length && !st.fim) {
      const o = fotoDe(n).ovr;
      linhas += `<div class="q-linha atual"><span class="q-idade num">${idade}</span><span class="q-clube"><span class="esperando">${esc(textoEspera())}</span></span><span class="ovr-pill num ${nivel(o)}">${o}</span><span></span><span></span><span></span></div>`;
    } else if (!st.fim && b <= blocos.length + 2) linhas += `<div class="q-linha vazia"><span class="q-idade num">${idade}</span></div>`;
  }
  const ts = st.temporadas.slice(0, n);
  const sj = ts.reduce((a, t) => a + (t.sel.jogos || 0), 0), sg = ts.reduce((a, t) => a + (t.sel.gols || 0), 0), sa = ts.reduce((a, t) => a + (t.sel.ast || 0), 0), sz = ts.reduce((a, t) => a + (t.sel.jsg || 0), 0);
  const titulosSel = ts.flatMap((t) => t.trofeus.filter((x) => x.tipo === 'copaMundo' || x.tipo === 'contSel').map((x) => imgTrofeu(x))).slice(0, 3).join('');
  return `<div class="q-cab"><span>Idade</span><span>Clube</span><span>OVR</span><span>J</span><span>${ROT_COL[cols[0]][0]}</span><span>${ROT_COL[cols[1]][0]}</span></div>${linhas}
    <div class="q-linha q-sel cheia"><span class="q-idade">${band(st.paisSelecao, 22)}</span><span class="q-clube"><b>${esc(M.nomePais(st.paisSelecao))}</b>${sj ? '' : '<span class="emp">sem convocação</span>'}<span class="tr">${titulosSel}</span></span><span></span><span class="q-n ${sj ? '' : 'z'}">${sj}</span>${cols.map((c) => { const v = { gols: sg, ast: sa, jsg: sz }[c]; return `<span class="q-n ${v ? '' : 'z'}">${v}</span>`; }).join('')}</div>`;
}
// Troca só os filhos que mudaram: os escudos e linhas iguais não são recriados a cada temporada.
function trocarFilhos(alvo, html) {
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  const novos = [...tpl.content.children]; const velhos = [...alvo.children];
  const soltos = [...tpl.content.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  if (soltos || novos.length !== velhos.length) { alvo.replaceChildren(...tpl.content.childNodes); return; }
  novos.forEach((n, i) => { if (!n.isEqualNode(velhos[i])) velhos[i].replaceWith(n); });
}
const topoFeito = new WeakMap();
function desenhar(nova = -1) {
  const f = fotoDe(mostradas);
  if (f.clube) aplicarCores(f.clube);
  trocarFilhos($('#cab-jogador'), jogadorHTML(f));
  trocarFilhos($('#quadro'), quadroHTML(mostradas, { nova }));
  const t = $('.topo'); const h = topo(true);
  if (t && topoFeito.get(t) !== h) { t.outerHTML = h; topoFeito.set($('.topo'), h); }
}
function rolarParaAtual() {
  const alvo = $('#quadro .q-linha.nova') || $('#quadro .q-linha.atual');
  if (alvo) alvo.scrollIntoView({ behavior: pulando ? 'auto' : 'smooth', block: 'nearest' });
}

function telaCarreira() {
  limparTransito(); ovrNoTile = null;
  if (mostradas > st.temporadas.length) mostradas = st.temporadas.length;
  app.innerHTML = `${topo(true)}<div class="carreira"><aside class="lado"><div id="cab-jogador"></div><div class="slot-decisao" id="slot-decisao"></div></aside><section class="quadro" id="quadro"></section></div>`;
  desenhar();
  dica('teto', 'Barra de teto', 'Até onde o seu OVR pode chegar. Toque para rever.');
  fluxo();
}
// Dicas que aparecem uma única vez neste aparelho.
function dica(id, titulo, texto) {
  prefs.dicas = prefs.dicas || {};
  if (prefs.dicas[id]) return false;
  prefs.dicas[id] = true; gravar(CH.prefs, prefs);
  aviso(titulo, texto, 5200);
  return true;
}

// ---------- comemoração ----------
const PREMIOS_FESTA = ['bola', 'bola2', 'bola3', 'selecaoAno', 'chuteira', 'luva', 'jovem', 'craqueCopa', 'artilheiro', 'garcom', 'craqueLiga', 'goleiroLiga', 'defensorLiga', 'meioLiga'];
function festa(t) {
  const premios = t.premios.filter((p) => PREMIOS_FESTA.includes(p.id));
  if (!t.trofeus.length && !premios.length) return Promise.resolve();
  return new Promise((ok) => {
    const icones = [...t.trofeus.map((x) => imgTrofeu(x)), ...premios.map((p) => imgPremio(p))].slice(0, 3);
    const titulo = t.trofeus.length ? (t.trofeus.length === 1 ? `Campeão: ${t.trofeus[0].comp}` : `${t.trofeus.length} títulos na temporada`) : premios[0].nome.replace(/ \d{4}$/, '');
    const linhas = [...(t.trofeus.length > 1 ? [t.trofeus.map((x) => x.comp).join(', ')] : []), ...premios.map((p) => p.nome.replace(/ \d{4}$/, '') + (p.det ? ` (${p.det})` : ''))].filter((x, i) => t.trofeus.length || i > 0);
    const el = document.createElement('div');
    el.className = 'festa'; el.setAttribute('role', 'status');
    el.innerHTML = `<div class="festa-corpo"><div class="trofeus-f">${icones.join('')}</div><small>${temporada(t.ano)} · ${esc(M.CLUBES[t.clube].nome)}</small><h3>${esc(titulo)}</h3>${linhas.length ? `<p>${esc(linhas.join(' · '))}</p>` : ''}</div>`;
    document.body.appendChild(el);
    vibrar([40, 50, 90]);
    let feito = false;
    const fechar = () => { if (feito) return; feito = true; el.remove(); ok(); };
    el.addEventListener('click', fechar);
    setTimeout(fechar, pulando ? 0 : prefs.veloc === 'rapido' ? 1300 : 2100);
  });
}

// Leitor de tela: uma frase curta por temporada revelada (no modo acelerado, só a última).
function anunciar(t) {
  const el = $('#anuncio'); if (!el) return;
  const c = colunas(st.jogador.pos);
  const nums = c.map((k) => `${t[k] || 0} ${ROT_COL[k][1].toLowerCase()}`).join(', ');
  const tit = t.trofeus.length ? `. Títulos: ${t.trofeus.map((x) => x.comp).join(', ')}` : '';
  const pr = t.premios.length ? `. Prêmios: ${t.premios.map((p) => p.nome).join(', ')}` : '';
  el.textContent = `${temporada(t.ano)}, ${M.CLUBES[t.clube].nome}: ${t.jogos} jogos, ${nums}. OVR ${t.ovrDepois}${tit}${pr}.`;
}

// ---------- fluxo ----------
async function revelar() {
  const minha = corrida;
  const botao = document.createElement('button');
  botao.className = 'pular'; botao.textContent = 'Toque para acelerar'; botao.dataset.acao = 'pular';
  document.body.appendChild(botao);
  document.documentElement.style.setProperty('--dock', '76px');
  while (mostradas < st.temporadas.length) {
    const i = mostradas;
    mostradas++;
    desenhar(Math.floor(i / st.k));
    rolarParaAtual();
    const t = st.temporadas[i];
    anunciar(t);
    for (const d of t.destaques) if (AVISOS[d.tipo]) aviso(AVISOS[d.tipo], d.texto, 2600);
    if (t.manchete?.forte && !t.destaques.some((d) => AVISOS[d.tipo])) aviso('Manchete', t.manchete.texto, 3000);
    await espera(prefs.veloc === 'rapido' ? 380 : 750);
    if (minha !== corrida) return false;
    await festa(t);
    if (minha !== corrida) return false;
  }
  botao.remove();
  document.documentElement.style.setProperty('--dock', '0px');
  desenhar();
  return true;
}
async function fluxo() {
  if (ocupado) return; ocupado = true;
  const minha = corrida;
  try {
    if (mostradas < st.temporadas.length) {
      if (!(await revelar())) return;
      dica('temporada', 'Toque numa temporada', 'Cada linha abre os detalhes daquele ano.');
    }
    if (minha !== corrida) return;
    pulando = false;
    if (st.momento) {
      desenhar(); rolarParaAtual();
      // O resultado entra no estado salvo na hora: recarregar a página não repete o lance.
      const m = st.momento;
      // Pênalti e falta: você pode deixar para o cobrador oficial.
      const quem = M.podeDeixar(m) ? await escolherCobranca(m) : 'bater';
      if (minha !== corrida) return;
      if (quem === 'bater') {
        // Primeira vez deste tipo de lance neste aparelho: um treino que não vale nada.
        prefs.treinos = prefs.treinos || [];
        if (!prefs.treinos.includes(m.tipo) && TIT_LANCE[m.tipo]) {
          prefs.treinos.push(m.tipo); gravar(CH.prefs, prefs);
          await jogarMomento(treinoDe(m));
          if (minha !== corrida) return;
        }
        await jogarMomento(m, (ok) => { st = M.resolverMomento(st, ok); salvar(); });
      }
      if (minha !== corrida) return;
      ocupado = false; return fluxo();
    }
    checarMetas(st.fim);
    if (st.fim) { registrarFim(); salvar(); await espera(400); if (minha !== corrida) return; ocupado = false; return telaFim(); }
    desenhar();
    mostrarDecisao();
    rolarParaAtual();
  } finally { if (minha === corrida) ocupado = false; }
}

// ---------- decisão ----------
const NOME_PAPEL = { titular: 'Titular', rotacao: 'Rotação', opcao: 'Banco', reserva: 'Fora dos planos' };
// O que a torcida lembra de você naquele clube (ou do rival dele).
function memoriaOferta(o) {
  if (o.tipo === 'ficar') return null;
  const c = (o.chips || []).find((x) => /^Rival do |^Torcida te odeia|^Volta do ídolo/.test(x.t));
  if (!c) return null;
  if (c.t.startsWith('Rival do ')) { const nome = c.t.slice(9); return { t: c.t, cls: 'c-rival', aviso: `Arquirrival do ${nome}: a torcida do ${nome} e a imprensa vão te chamar de traidor.` }; }
  if (c.t.startsWith('Torcida')) return { t: c.t, cls: 'c-rival', aviso: 'Você traiu essa torcida. Ela não esqueceu.' };
  return { t: c.t, cls: 'c-volta', aviso: 'A torcida te espera de braços abertos.' };
}
function barrasOferta(o) {
  const p = o.perfil || M.perfilOferta(st, o.clube);
  const barra = (rot, v, cls) => `<span class="br"><small>${rot}</small><i><i class="${cls}" style="width:${Math.max(8, v)}%"></i></i></span>`;
  return `<span class="papel ${p.papel}">${NOME_PAPEL[p.papel]}</span><span class="cont">${p.continental ? esc(p.continental) : '&nbsp;'}</span>
    <span class="barras">${barra('Minutos', p.minutos, 'b-min')}${barra('Títulos', p.titulos, 'b-tit')}${barra('Vitrine', p.vitrine, 'b-vit')}</span>`;
}
function barraChance(txt) {
  // Só valem as porcentagens que são chances ("65%: ..."); "+25% de gols" não é chance.
  let ps = [...String(txt).matchAll(/(\d+)%:/g)].map((m) => Number(m[1]));
  if (!ps.length) return '';
  if (ps.length === 1) ps = [100 - ps[0], ps[0]];
  return `<span class="chance" aria-hidden="true"><i class="ok" style="flex:${ps[0]}"></i><i class="mal" style="flex:${ps[1]}"></i></span>`;
}
function mostrarDecisao() {
  const d = st.decisao; if (!d) return;
  tirarDocas();
  const ico = icone(['evento', 'estilo', 'rapida'].includes(d.tipo) ? d.icone : d.tipo);
  let corpo = '';
  if (['evento', 'estilo', 'rapida'].includes(d.tipo)) {
    corpo = `<div class="escolhas">${d.opcoes.map((o, i) => `<button class="escolha" data-acao="escolher" data-i="${i}"><b>${esc(o.titulo)}</b>${barraChance(o.sub)}<small>${esc(o.sub)}</small></button>`).join('')}</div>`;
  } else {
    const clubes = d.opcoes.map((o, i) => [o, i]).filter(([o]) => o.tipo !== 'aposentar' && o.tipo !== 'despedida');
    const apos = d.opcoes.findIndex((o) => o.tipo === 'aposentar');
    const desp = d.opcoes.findIndex((o) => o.tipo === 'despedida');
    // Só reserva a segunda linha quando algum cartão precisa dela, para todos ficarem alinhados sem sobrar espaço.
    const extras = [clubes.length > 3 ? 'muitas' : '', clubes.some(([o]) => o.rotulo.length > 17) ? 'rot2' : '', clubes.some(([o]) => o.titulo.length > (clubes.length > 3 ? 14 : 10)) ? 'tit2' : '',
      clubes.some(([o]) => M.infoClube(st, o.clube).ligaNome.length > 13) ? 'liga2' : '', clubes.some(([o]) => (o.perfil || M.perfilOferta(st, o.clube)).continental) ? 'tem-cont' : '', clubes.some(([o]) => o.contrato || memoriaOferta(o)) ? 'tem-cond' : ''].join(' ');
    corpo = `<div class="ofertas ${extras}">${clubes.map(([o, i]) => `<button class="oferta ${o.tipo === 'ficar' ? 'ficar' : ''}" data-acao="marcar-oferta" data-i="${i}" aria-pressed="false" data-conf="${esc(o.tipo === 'ficar' ? 'Continuar no clube' : `Assinar com ${o.titulo}`)}" data-cond="${o.contrato ? esc(`${M.CONTRATOS[o.contrato].titulo}: ${M.CONTRATOS[o.contrato].texto}`) : memoriaOferta(o) ? esc(memoriaOferta(o).aviso) : ''}"><span class="o-rot">${esc(o.rotulo)}</span><span class="o-tit">${esc(o.titulo)}</span>${escudo(o.clube, 48)}<span class="o-liga">${band(o.pais || M.infoClube(st, o.clube).pais, 16)}${esc(M.infoClube(st, o.clube).ligaNome)}</span>${barrasOferta(o)}<span class="o-cond ${o.contrato ? 'c-' + o.contrato : memoriaOferta(o) ? memoriaOferta(o).cls : ''}">${o.contrato ? esc(M.CONTRATOS[o.contrato].chip) : memoriaOferta(o) ? esc(memoriaOferta(o).t) : '&nbsp;'}</span></button>`).join('')}</div>
      <p class="cond-txt" hidden></p>
      <button class="btn btn-ouro assinar" data-acao="confirmar-oferta" disabled>Toque num clube para escolher</button>
      `;
    const btnApos = apos >= 0 ? `<button class="aposentar-btn" data-acao="aposentar-pedir" data-i="${apos}">${icone('chuteira', 'ico-mini')}<span>Parar agora</span></button>` : '';
    const btnDesp = desp >= 0 ? `<button class="aposentar-btn despedida-btn" data-acao="despedida-pedir" data-i="${desp}">${icone('estrela', 'ico-mini')}<span>Última temporada</span></button>` : '';
    if (btnApos && btnDesp) corpo = `<div class="fim-btns">${btnDesp}${btnApos}</div><p class="fim-dica">A última temporada é no clube atual, com jogo de despedida.</p>` + corpo;
    else if (btnApos) corpo = btnApos.replace('Parar agora', 'Pendurar as chuteiras') + corpo;
  }
  const html = `<div class="dock" role="dialog" aria-label="${esc(d.titulo)}"><div><h3>${ico}<span>${esc(d.titulo)}</span></h3><div class="dock-meta num">${st.jogador.idade} anos · OVR ${Math.round(st.jogador.ovr)}${d.tipo === 'rapida' ? '<span class="chip-rapida">Escolha rápida</span>' : ''}</div><p>${esc(d.texto)}</p>${corpo}${!['evento', 'estilo', 'rapida'].includes(d.tipo) && st.ui?.vistoBarras !== true && d.opcoes.filter((o) => o.tipo !== 'aposentar').length <= 3 ? '<p class="legenda-barras">Minutos fazem você evoluir e chegar ao teto. Títulos enchem a vitrine. Vitrine pesa na Bola de Ouro e na convocação.</p>' : ''}</div></div>`;
  const slot = $('#slot-decisao');
  if (PC.matches && slot) {
    slot.innerHTML = html; slot.firstElementChild.classList.add('embutido');
    document.documentElement.style.setProperty('--dock', '0px');
  } else {
    document.body.insertAdjacentHTML('beforeend', html);
    const dock = $('body > .dock');
    const ajustar = () => document.documentElement.style.setProperty('--dock', `${dock.offsetHeight}px`);
    roDock?.disconnect();
    ajustar(); roDock = new ResizeObserver(() => { if (dock.isConnected) ajustar(); }); roDock.observe(dock);
  }
  vibrar(12);
}
// Remove a doca de decisão e desliga o observador de altura dela.
let roDock = null;
function tirarDocas() { roDock?.disconnect(); roDock = null; document.querySelectorAll('.dock').forEach((d) => d.remove()); }
async function escolher(i) {
  if (ocupado || !st.decisao) return;
  if (!['evento', 'estilo', 'rapida'].includes(st.decisao.tipo)) st.ui = { ...(st.ui || {}), vistoBarras: (st.ui?.vistoBarras || 0) + 1 >= 2 ? true : (st.ui?.vistoBarras || 0) + 1 };
  vibrar(18);
  tirarDocas();
  document.documentElement.style.setProperty('--dock', '0px');
  st = M.escolher(st, Number(i));
  salvar();
  if (st.resultadoEvento) { aviso(st.resultadoEvento.titulo, st.resultadoEvento.texto, 4200); const minha = corrida; await espera(1200); if (minha !== corrida) return; }
  fluxo();
}

// ---------- momento decisivo ----------
const NEON = ['#c6ff3d', '#ff5ec4', '#26d0ff', '#ff8a1f', '#9b6bff', '#ffe14d'];
const neonDe = (txt) => NEON[[...String(txt)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % NEON.length];
function goleiroSVG(cor) {
  // Pés na origem: o corpo inteiro gira e salta em volta deles.
  return `<g class="pernas"><path d="M-12 -46 L-3 -46 L-11 -8 L-21 -8 Z" fill="#20242c"/><path d="M3 -46 L12 -46 L21 -8 L11 -8 Z" fill="#20242c"/>
      <path d="M-11 -24 L-20 -9 L-11 -9 Z" fill="${cor}" opacity=".9"/><path d="M11 -24 L20 -9 L11 -9 Z" fill="${cor}" opacity=".9"/>
      <path d="M-25 -9 h15 a3 3 0 0 1 3 3 v4 h-20 Z" fill="#0b0c10"/><path d="M10 -9 h15 l2 7 h-20 v-4 a3 3 0 0 1 3 -3 Z" fill="#0b0c10"/></g>
    <path d="M-17 -60 h34 l3 17 h-15 l-5 -5 l-5 5 h-15 Z" fill="#14161c"/>
    <path d="M-19 -96 Q0 -103 19 -96 L22 -58 Q0 -54 -22 -58 Z" fill="url(#gk-kit)"/>
    <path d="M-6 -99 Q0 -95 6 -99 L4 -93 Q0 -91 -4 -93 Z" fill="#000" opacity=".25"/>
    <text x="0" y="-70" text-anchor="middle" font-family="Archivo, system-ui" font-size="15" font-weight="850" fill="#0b0c10" opacity=".55">1</text>
    <g class="bracos-pe"><path d="M-18 -94 Q-30 -84 -38 -66" stroke="url(#gk-kit)" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M18 -94 Q30 -84 38 -66" stroke="url(#gk-kit)" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="-39" cy="-62" r="6" fill="#f2f4f7"/><circle cx="39" cy="-62" r="6" fill="#f2f4f7"/><circle cx="-39" cy="-62" r="6" fill="url(#luz-luva)"/><circle cx="39" cy="-62" r="6" fill="url(#luz-luva)"/></g>
    <g class="bracos-voo" style="display:none"><path d="M-16 -96 Q-22 -112 -24 -130" stroke="url(#gk-kit)" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M16 -96 Q22 -112 24 -130" stroke="url(#gk-kit)" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="-25" cy="-135" r="6.5" fill="#f2f4f7"/><circle cx="25" cy="-135" r="6.5" fill="#f2f4f7"/></g>
    <rect x="-5" y="-106" width="10" height="9" rx="3" fill="#c98d63"/>
    <circle cx="0" cy="-116" r="11" fill="#d9a074"/><path d="M-11 -118 Q-10 -130 0 -129 Q11 -130 11 -117 Q6 -123 -1 -122 Q-7 -122 -11 -118 Z" fill="#2a1a10"/>`;
}
// Jogador de linha visto de longe, pés na origem.
const PELES = ['#d9a074', '#8d5a3b', '#f0c9a0', '#6b4128'];
function bonecoSVG([c1, c2], num, pele) {
  return `<ellipse cx="0" cy="2" rx="17" ry="4" fill="#000" opacity=".4"/>
    <path d="M-8 -34 L-2 -34 L-4 0 L-11 0 Z M2 -34 L8 -34 L11 0 L4 0 Z" fill="#1b1f27"/>
    <path d="M-9 -12 h6 v4 h-6 Z M3 -12 h6 v4 h-6 Z" fill="${c1}" opacity=".9"/>
    <path d="M-12 -38 h24 l1 8 h-26 Z" fill="${c2}"/>
    <path d="M-14 -74 Q0 -79 14 -74 L15 -36 Q0 -33 -15 -36 Z" fill="${c1}"/>
    <path d="M-14 -74 Q0 -79 14 -74 L15 -36 Q0 -33 -15 -36 Z" fill="url(#barr-s)"/>
    <path d="M-13 -70 Q-15 -56 -9 -40 M13 -70 Q15 -56 9 -40" stroke="#000" stroke-opacity=".18" stroke-width="5" stroke-linecap="round" fill="none"/>
    <text x="0" y="-49" text-anchor="middle" font-family="Archivo, system-ui" font-size="14" font-weight="900" fill="${textoSobre(c1)}" opacity=".9">${num}</text>
    <circle cx="0" cy="-84" r="8.5" fill="${pele}"/>
    <path d="M-8.5 -86 Q-8 -94 0 -93.5 Q8 -94 8.5 -85 Q4 -90 -1 -89.5 Q-5 -89.5 -8.5 -86 Z" fill="#20140c"/>`;
}
// Barreira de quatro jogadores do adversário, com a camisa dele; lado 1 cobre a metade direita do gol.
function barreiraSVG(cores, lado) {
  const xs = lado > 0 ? [212, 238, 264, 290] : [110, 136, 162, 188];
  return `<g id="barreira">${xs.map((x, i) => `<g transform="translate(${x} 592)">${bonecoSVG(cores, [8, 22, 3, 17][i], PELES[i])}</g>`).join('')}</g>`;
}
// Passe: três companheiros na área, cada um numa situação; o marcado tem um zagueiro colado.
const POS_COMP = [{ x: 98, y: 560 }, { x: 200, y: 592 }, { x: 302, y: 562 }];
const SIT_COMP = { livre: { rot: 'Livre', chance: 0.74, centro: 0.62, zona: 0.08, cor: '#c6ff3d' }, meia: { rot: 'Na meia-lua', chance: 0.5, centro: 0.45, zona: 0.15, cor: '#ffe14d' }, marcado: { rot: 'Marcado', chance: 0.3, centro: 0.55, zona: 0.12, cor: '#ff6b6b' } };
function companheirosSVG(meu, adv, sits) {
  const comps = POS_COMP.map((p, i) => {
    const s = SIT_COMP[sits[i]];
    const marcador = sits[i] === 'marcado' ? `<g transform="translate(${p.x + 24} ${p.y - 6}) scale(.8)">${bonecoSVG(adv, 4, PELES[3])}</g>` : '';
    return `${marcador}<g class="alvo comp" data-a="${i}" transform="translate(${p.x} ${p.y}) scale(.82)">
      <ellipse cx="0" cy="2" rx="27" ry="8" fill="none" stroke="${s.cor}" stroke-width="3"/>
      ${bonecoSVG(meu, [9, 10, 11][i], PELES[(i + 1) % 4])}
      <g transform="translate(0 25)"><rect x="-48" y="-13" width="96" height="25" rx="12.5" fill="rgba(6,14,10,.92)" stroke="${s.cor}" stroke-width="2"/><text y="5" text-anchor="middle" font-family="Archivo, system-ui" font-size="14" font-weight="800" fill="#fff">${s.rot}</text></g></g>`;
  });
  return `<g transform="translate(250 548) scale(.74)">${bonecoSVG(adv, 5, PELES[2])}</g><g transform="translate(150 546) scale(.74)">${bonecoSVG(adv, 6, PELES[0])}</g>${comps.join('')}`;
}
// Cabeceio: você na área, com um zagueiro deles colado.
function cabeceioSVG(meu, adv) {
  return `<g transform="translate(244 606) scale(.8)">${bonecoSVG(adv, 3, PELES[3])}</g><g id="cabeceador" transform="translate(206 610) scale(.8)">${bonecoSVG(meu, 9, PELES[1])}</g>`;
}
// Carrinho: o atacante deles vem com a bola; seu zagueiro espera do lado.
function duelSVG(meu, adv) {
  return `<g id="atacante" transform="translate(200 676)">${bonecoSVG(adv, 9, PELES[1])}</g><g id="zagueiro" transform="translate(40 660)">${bonecoSVG(meu, 4, PELES[0])}</g>`;
}
function bolaSVG() {
  return `<circle r="20" fill="url(#bola-g)"/><path d="M0 -8 L7.6 -2.5 L4.7 6.5 L-4.7 6.5 L-7.6 -2.5 Z" fill="#20242c"/>
    <path d="M0 -8 L0 -19 M7.6 -2.5 L18 -6 M4.7 6.5 L11 15 M-4.7 6.5 L-11 15 M-7.6 -2.5 L-18 -6" stroke="#20242c" stroke-width="2"/>
    <path d="M-15 -12 L-9 -17 M14 -13 L9 -17 M17 6 L19 0 M-17 6 L-19 0 M-4 19 L4 19" stroke="#20242c" stroke-width="3.5" stroke-linecap="round"/>
    <circle r="20" fill="url(#bola-luz)"/>`;
}
// Cantos do gol onde dá para mirar (coordenadas da cena).
const CANTOS = [{ x: 106, y: 410, lado: -1, alto: true }, { x: 294, y: 410, lado: 1, alto: true }, { x: 106, y: 482, lado: -1, alto: false }, { x: 294, y: 482, lado: 1, alto: false }];
const ALVOS_CARA = [{ x: 112, y: 484, lado: -1, alto: false }, { x: 200, y: 384, lado: 0, alto: true, cavadinha: true }, { x: 288, y: 484, lado: 1, alto: false }];
// Onde a bola começa: na falta e no passe mais longe; no cara a cara, mais perto.
const ORIGEM = { penalti: 624, defesa: 624, falta: 648, cara: 584, cabeca: 612, passe: 662, carrinho: 640 };
let BOLA0 = { x: 200, y: 624 };
const TIT_LANCE = { penalti: 'Pênalti <em>decisivo</em>', falta: 'Falta <em>decisiva</em>', cara: 'Cara a <em>cara</em>', cabeca: 'Cabeceio <em>decisivo</em>', passe: 'Passe <em>decisivo</em>', carrinho: 'Desarme <em>decisivo</em>', defesa: 'Defesa <em>decisiva</em>' };
const APOSTA_LANCE = { penalti: 'O título depende do seu chute.', falta: 'O título depende do seu chute.', cara: 'O título depende do seu chute.', cabeca: 'O título depende do seu cabeceio.', passe: 'O título depende do seu passe.', carrinho: 'O título depende do seu desarme.', defesa: 'O título depende da sua defesa.' };
const DICA_LANCE = {
  penalti: 'Toque em um <em>canto</em> para mirar, ajuste a <em>força</em> e chute!',
  falta: 'A barreira fecha um lado. Toque num <em>canto</em> e pare a <em>força</em> na faixa.',
  cara: 'Você saiu na cara do gol! Escolha <em>onde bater</em> e acerte a <em>força</em>.',
  cabeca: 'Escanteio! Escolha o <em>canto</em> e cabeceie no <em>tempo certo</em>.',
  passe: 'Escolha o <em>companheiro</em> e acerte a <em>força do passe</em>.',
  carrinho: 'O atacante vem em velocidade. Espere o <em>momento certo</em> do bote.',
};
const BARRA_LANCE = { cabeca: 'Tempo do salto', carrinho: 'Tempo do bote', passe: 'Força do passe' };
const LEMA_LANCE = { penalti: 'Mais precisão, maior chance de gol!', falta: 'Canto certo e força na medida!', cara: 'Goleiro saiu? Tente a cavadinha!', cabeca: 'Subir no tempo certo vale o título!', passe: 'Quem está livre pede um passe mais preciso!', carrinho: 'Cedo, ele passa. Tarde, é pênalti!' };
const BOTAO_LANCE = { penalti: 'Chutar', falta: 'Bater falta', cara: 'Finalizar', cabeca: 'Cabecear', passe: 'Passar', carrinho: 'Dar o carrinho' };
// O gol fica entre x 66 e 334, travessão em y 374 e linha do gol em y 513.
function cenaMomento(m, coresA, coresB, corGk, ladoBarreira, alvos, extras = '', tipo = m.tipo) {
  const faixas = [348, 360, 374, 391, 412, 437, 467, 503, 545, 594, 652, 720, 800, 900, 1500];
  const grama = faixas.slice(0, -1).map((y, i) => `<rect x="-700" y="${y}" width="1800" height="${faixas[i + 1] - y}" fill="${i % 2 ? '#1c6a3b' : '#237a41'}"/>`).join('');
  const flashes = Array.from({ length: 22 }, (_, i) => `<circle class="flash" cx="${-180 + ((i * 71 + 17) % 760)}" cy="${120 + ((i * 37) % 190)}" r="1.7" style="animation-delay:${(i * 0.37) % 3}s"/>`).join('');
  const led = 'RUMO AO ESTRELATO · '.repeat(14);
  const alvosSVG = alvos.filter((a) => a.comp === undefined).map((a, i) => `<g class="alvo" data-a="${i}" transform="translate(${a.x} ${a.y})"><g class="alvo-in">
      <circle r="27" fill="#c6ff3d" opacity=".12"/><circle r="22" fill="none" stroke="#d7ff5c" stroke-width="2.5"/><circle r="15" fill="none" stroke="#ffe14d" stroke-width="1.5" opacity=".7"/>
      <path d="M-7 0 H7 M0 -7 V7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g></g>`).join('');
  const gkX = tipo === 'falta' ? 200 - ladoBarreira * 62 : 200;
  return `<svg class="cena" viewBox="0 280 400 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060f"/><stop offset=".6" stop-color="#0a1633"/><stop offset="1" stop-color="#10204a"/></linearGradient>
    <pattern id="torcida" width="9" height="8" patternUnits="userSpaceOnUse"><rect width="9" height="8" fill="#0a0f1e"/><circle cx="2" cy="3" r="1.7" fill="${coresA[0]}"/><circle cx="6.5" cy="2.5" r="1.6" fill="${coresA[1]}" opacity=".8"/><circle cx="4.5" cy="6.5" r="1.7" fill="${coresB[0]}" opacity=".85"/><circle cx="8.5" cy="6.5" r="1.4" fill="#cfd6dc" opacity=".35"/></pattern>
    <linearGradient id="sombraArq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060f" stop-opacity=".85"/><stop offset=".6" stop-color="#03060f" stop-opacity=".3"/><stop offset="1" stop-color="#03060f" stop-opacity=".5"/></linearGradient>
    <radialGradient id="refletor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="#d6e6ff" stop-opacity=".5"/><stop offset="1" stop-color="#cfe3ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="facho" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dbe9ff" stop-opacity=".2"/><stop offset="1" stop-color="#dbe9ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="ledG" x1="0" x2="1"><stop offset="0" stop-color="${coresA[0]}"/><stop offset=".5" stop-color="#0b0c10"/><stop offset="1" stop-color="${coresA[0]}"/></linearGradient>
    <pattern id="redeP" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 V8 M0 0 H8" stroke="#eef3f8" stroke-width=".8" opacity=".6"/></pattern>
    <linearGradient id="trave" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e4e9ef"/><stop offset="1" stop-color="#9aa4b1"/></linearGradient>
    <radialGradient id="vinheta" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
    <radialGradient id="luzCampo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7dff9a" stop-opacity=".16"/><stop offset="1" stop-color="#7dff9a" stop-opacity="0"/></radialGradient>
    <linearGradient id="gk-kit" x1="0" x2="1"><stop offset="0" stop-color="${corGk}"/><stop offset=".7" stop-color="${corGk}"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <radialGradient id="luz-luva" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>
    <linearGradient id="barr-s" x1="0" x2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <filter id="desfoque" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="0.9"/></filter>
    <radialGradient id="bola-g" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e9edf2"/><stop offset="1" stop-color="#9ca6b3"/></radialGradient>
    <radialGradient id="bola-luz" cx=".35" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>
  </defs>
  <rect x="-700" y="-1200" width="1800" height="1560" fill="url(#ceu)"/>
  <rect x="-700" y="96" width="1800" height="26" fill="#02040a"/>
  <path d="M-700 122 H1100" stroke="#24304a" stroke-width="2"/>
  <path d="M-700 128 Q200 108 1100 128 L1100 236 Q200 214 -700 236 Z" fill="url(#torcida)"${LEVE ? '' : ' filter="url(#desfoque)"'} opacity=".8"/>
  <path d="M-700 128 Q200 108 1100 128 L1100 236 Q200 214 -700 236 Z" fill="url(#sombraArq)"/>
  <path d="M-700 236 Q200 214 1100 236" stroke="#000" stroke-opacity=".6" stroke-width="5" fill="none"/>
  <path d="M-700 244 Q200 218 1100 244 L1100 330 L-700 330 Z" fill="url(#torcida)"${LEVE ? '' : ' filter="url(#desfoque)"'}/>
  <path d="M-700 244 Q200 218 1100 244 L1100 330 L-700 330 Z" fill="url(#sombraArq)"/>
  <g class="flashes">${flashes}</g>
  <polygon points="-40,150 20,150 230,350 120,350" fill="url(#facho)"/><polygon points="380,150 440,150 280,350 170,350" fill="url(#facho)"/>
  <circle cx="-10" cy="160" r="54" fill="url(#refletor)"/><circle cx="410" cy="160" r="54" fill="url(#refletor)"/>
  <rect x="-700" y="330" width="1800" height="18" fill="url(#ledG)"/>
  <text x="0" y="343" font-family="Archivo, system-ui" font-size="10" font-weight="800" fill="#fff" opacity=".85" letter-spacing="1.5" class="led">${led}</text>
  ${grama}
  <ellipse cx="200" cy="560" rx="330" ry="150" fill="url(#luzCampo)"/>
  <path d="M-700 513 H1100" stroke="#fff" stroke-opacity=".75" stroke-width="2.5"/>
  <path d="M18 513 L-6 556 H406 L382 513" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>
  <path d="M-170 513 L-300 690 H700 L570 513" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none"/>
  ${tipo === 'penalti' || tipo === 'defesa' ? `<ellipse cx="200" cy="${BOLA0.y + 4}" rx="7" ry="3" fill="#fff" opacity=".7"/>` : ''}
  <g id="rede">
    <polygon points="70,376 330,376 306,364 94,364" fill="url(#redeP)"/>
    <polygon points="94,364 306,364 306,496 94,496" fill="url(#redeP)"/>
    <polygon points="70,376 94,364 94,496 70,510" fill="url(#redeP)"/><polygon points="330,376 306,364 306,496 330,510" fill="url(#redeP)"/>
    <path d="M94 364 H306 V496 H94 Z" fill="none" stroke="#dfe6ee" stroke-opacity=".5" stroke-width="1.5"/>
    <path d="M70 510 L94 496 M330 510 L306 496" stroke="#dfe6ee" stroke-opacity=".5" stroke-width="1.5"/>
  </g>
  <g id="gk" transform="translate(${gkX} 510)"><ellipse id="gk-sombra" cx="0" cy="2" rx="34" ry="5" fill="#000" opacity=".35"/><g id="gk-corpo"><g class="respira">${goleiroSVG(corGk)}</g></g></g>
  <path d="M66 513 V374 H334 V513" fill="none" stroke="url(#trave)" stroke-width="8" stroke-linejoin="round"/>
  <path d="M66 513 V374 H334 V513" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2" transform="translate(2 2)"/>
  <g class="alvos">${alvosSVG}</g>
  ${extras}
  <path id="traj" d="" fill="none" stroke="#ffe14d" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="9 8" opacity="0"/>
  <circle id="onda" cx="200" cy="420" r="2" fill="none" stroke="#fff" stroke-width="2" opacity="0"/>
  <ellipse id="anel" cx="${BOLA0.x}" cy="${BOLA0.y + 18}" rx="40" ry="11" fill="none" stroke="#c6ff3d" stroke-width="3" opacity=".9"/>
  <ellipse id="sombra-bola" cx="${BOLA0.x}" cy="${BOLA0.y + 18}" rx="22" ry="6" fill="#000" opacity=".4"/>
  <g id="bola" transform="translate(${BOLA0.x} ${BOLA0.y})">${bolaSVG()}</g>
  <rect x="-700" y="-1200" width="1800" height="2700" fill="url(#vinheta)" pointer-events="none"/>
  </svg>`;
}
const LOURO = '<svg class="louro" viewBox="0 0 24 44" aria-hidden="true"><path d="M17 42 C7 34 5 20 12 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><g fill="currentColor"><ellipse cx="9.5" cy="34" rx="2.4" ry="5" transform="rotate(-50 9.5 34)"/><ellipse cx="7" cy="26" rx="2.3" ry="5" transform="rotate(-25 7 26)"/><ellipse cx="7.5" cy="18" rx="2.2" ry="4.6" transform="rotate(-5 7.5 18)"/><ellipse cx="10" cy="10.5" rx="2" ry="4.2" transform="rotate(15 10 10.5)"/><ellipse cx="14" cy="31" rx="2.1" ry="4.4" transform="rotate(35 14 31)"/><ellipse cx="13" cy="22.5" rx="2" ry="4.2" transform="rotate(40 13 22.5)"/><ellipse cx="13.5" cy="14.5" rx="1.9" ry="4" transform="rotate(45 13.5 14.5)"/></g></svg>';
const ICM = {
  taca: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 0 1-10 0z M7 5H4a3 3 0 0 0 3 5 M17 5h3a3 3 0 0 1-3 5 M12 13v4 M8 21h8 M9 17h6v4H9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  relogio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l2.5 2 M10 2h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11 M12 10V8.5a1.5 1.5 0 0 1 3 0V11 M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.6-2.2L3.6 15.4a1.6 1.6 0 0 1 2.4-2.1L9 16V11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 6.5a5 5 0 0 1 7-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".6"/></svg>',
  raio: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 5 13.5h6L9.5 22 19 9.5h-6.2z" fill="currentColor"/></svg>',
  alvo: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12l7-7 M16 4h3v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  pino: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#0b0c10"/></svg>',
  bola: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5l4 2.9-1.5 4.6h-5L8 10.4z" fill="currentColor"/><path d="M12 7.5V3 M16 10.4l4.3-1.4 M14.5 15l2.7 3.6 M9.5 15l-2.7 3.6 M8 10.4 3.7 9" stroke="currentColor" stroke-width="1.6"/></svg>',
};
function animar(dur, passo) {
  return new Promise((ok) => {
    const ini = performance.now();
    const f = (agora) => { const t = Math.min(1, (agora - ini) / dur); passo(t); if (t < 1) requestAnimationFrame(f); else ok(); };
    requestAnimationFrame(f);
  });
}
const suave = (t) => 1 - Math.pow(1 - t, 3);
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
// Sorteio fixo por lance: o mesmo lance mostra sempre o mesmo placar, relógio e barreira.
function sorteioLance(m) {
  let h = [...`${m.comp}|${m.adversario}|${st.ano}|${m.tipo}`].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  return () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
}
function escudoLance(id, sel) {
  return sel ? `<span class="pl-band">${band(id, 34)}</span>` : escudo(id, 36);
}
// ---------- treino e cobrança ----------
const EXPLICA_TREINO = {
  penalti: 'Toque num canto do gol e pare a força dentro da faixa clara.',
  falta: 'Toque num canto. Baixo, no lado da barreira, ela bloqueia; por cima dela, acerte a força.',
  cara: 'O goleiro sai em você: escolha um canto ou a cavadinha, depois a força.',
  cabeca: 'Escolha o canto e toque quando a marca passar pela faixa: é o tempo do cabeceio.',
  passe: 'Escolha um companheiro. O livre tem mais chance de gol, mas pede um passe mais preciso.',
  carrinho: 'Toque quando a marca passar pela faixa. Cedo demais, ele passa por você; tarde demais, é pênalti.',
  defesa: 'Quando os botões aparecerem, escolha o lado antes de o tempo acabar.',
};
function treinoDe(m) {
  return { ...m, treino: true, titulo: null, comp: 'Treino', fase: 'Não vale nada', aposta: 'É só para sentir o lance.', pressao: 0.1, facil: true, rival: null, torcida: null, desfecho: ['Pegou o jeito!', 'No jogo é diferente'] };
}
function escolherCobranca(m) {
  return new Promise((resolve) => {
    const falta = m.tipo === 'falta';
    const chance = Math.round(M.CHANCE_COBRADOR[m.tipo] * 100);
    const el = document.createElement('div');
    el.className = 'pre-lance';
    el.innerHTML = `<div class="pl-card" role="dialog" aria-label="Quem bate?">
      <small>${esc(m.comp)} · ${esc(m.fase || 'Final')}</small>
      <h3>${falta ? 'Falta perigosa' : 'Pênalti'} contra ${esc(m.sel || m.k === 'sel' ? M.artigoPais(m.advId).replace(/^dos /, 'os ').replace(/^do /, 'o ').replace(/^da /, 'a ').replace(/^de /, '') : `o ${m.adversario}`)}</h3>
      <p>${esc(m.aposta || APOSTA_LANCE[m.tipo])} Quem bate?</p>
      <div class="pl-ops">
        <button class="pl-op bater" data-v="bater"><b>Eu bato</b><span>O lance é seu: vira herói se fizer, vira manchete se errar.</span></button>
        <button class="pl-op deixar" data-v="deixar"><b>Deixo para o cobrador</b><span>${chance}% de chance${falta ? ' de gol' : ''}. Sem glória, e a cobrança vem se ele errar.</span></button>
      </div><div class="pl-res" aria-live="polite"></div></div>`;
    document.body.appendChild(el);
    vibrar([30, 40, 30]);
    el.querySelectorAll('.pl-op').forEach((b) => b.addEventListener('click', async () => {
      if (b.dataset.v === 'bater') { el.remove(); resolve('bater'); return; }
      el.querySelector('.pl-ops').remove();
      const res = el.querySelector('.pl-res');
      res.innerHTML = `<p class="pl-espera">O cobrador ajeita a bola…</p>`;
      const ano = st.pendente?.ano;
      st = M.resolverMomento(st, false, { deixou: true }); salvar();
      const t = st.temporadas.find((x) => x.ano === ano && x.momentoResultado) || {};
      const ok = !!t.momentoResultado?.venceu;
      await espera(1400);
      const desfecho = m.desfecho || ['Campeão!', 'Vice'];
      vibrar(ok ? [60, 50, 120] : 200);
      res.innerHTML = `<b class="pl-final ${ok ? 'ok' : 'nao'}">${ok ? (falta ? 'Gol de falta!' : 'Gol!') : falta ? 'Parou na barreira' : 'Ele perdeu!'}</b><span class="pl-sub ${ok ? 'ok' : 'nao'}">${esc(ok ? desfecho[0] : desfecho[1])}</span>
        <button class="btn btn-primario toque">Continuar</button>`;
      const an = document.getElementById('anuncio'); if (an) an.textContent = res.textContent;
      res.querySelector('button').addEventListener('click', () => { el.remove(); resolve('deixou'); });
      res.querySelector('button').focus({ preventScroll: true });
    }));
  });
}
function jogarMomento(m, aoDecidir) {
  return new Promise((resolve) => {
    const tipo = TIT_LANCE[m.tipo] ? m.tipo : 'penalti';
    const defesa = tipo === 'defesa', falta = tipo === 'falta', passe = tipo === 'passe', carrinho = tipo === 'carrinho', cabeca = tipo === 'cabeca', cara = tipo === 'cara';
    // Cabeceio e carrinho são de tempo: a marca corre uma vez só. Os outros são de força: a marca vai e volta.
    const varredura = cabeca || carrinho;
    BOLA0 = { x: 200, y: ORIGEM[tipo] };
    const sel = !!m.sel || m.k === 'sel';
    const meuId = m.meuId || st.clube;
    const meuNome = m.meuNome || (sel ? M.nomePais(meuId) : M.CLUBES[meuId]?.nome || '');
    const fase = m.fase || 'Final';
    const desfecho = m.desfecho || ['Campeão!', 'Vice'];
    const pressao = limitar(m.pressao ?? 0.5, 0, 1);
    const coresA = sel ? ['#ffd84a', '#14161c'] : coresDe(meuId);
    const coresB = sel ? ['#ffffff', '#9aa4b1'] : coresDe(m.advId);
    const corGk = defesa || carrinho ? neonDe(meuId) : neonDe(m.adversario);
    const rs = sorteioLance(m);
    const ladoBarreira = rs() < 0.5 ? 1 : -1;
    const distancia = 18 + Math.floor(rs() * 20) / 2;
    const sits = ['livre', 'meia', 'marcado'].map((s) => [s, rs()]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    // Pênalti de final pode vir na disputa; o seu chute (ou a sua defesa) é o que falta.
    const disputa = (tipo === 'penalti' || defesa) && fase === 'Final' && (defesa || rs() < 0.5);
    const gols = disputa ? 1 : [0, 1, 1, 2][Math.floor(rs() * 4)];
    const seg = 88 * 60 + Math.floor(rs() * 330);
    const relogio = `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
    const pens = defesa ? { adv: [1, 0, 1, 1, null], meu: [1, 1, 0, 1, 1] } : { adv: [1, 1, 0, 1, 1], meu: [1, 1, 1, 1, null] };
    const alvos = defesa || carrinho ? [] : cara ? ALVOS_CARA : passe ? POS_COMP.map((p, i) => ({ x: p.x, y: p.y - 52, lado: 0, comp: i })) : CANTOS;
    const aposta = m.aposta || APOSTA_LANCE[tipo];
    const rival = m.rival ? `Seu rival ${m.rival.nome} está do outro lado.` : '';
    const torcida = m.torcida === 'vaia' ? 'A torcida do seu ex-clube vaia cada toque seu.' : m.torcida === 'aplauso' ? 'A torcida do seu ex-clube te aplaude de pé.' : '';
    const nivelP = pressao < 0.35 ? 1 : pressao < 0.6 ? 2 : pressao < 0.82 ? 3 : 4;
    const rotP = `<span class="pr-p">Pressão </span>${['baixa', 'média', 'alta', 'máxima'][nivelP - 1]}`;
    const pontos = (lista) => lista.map((v) => `<i class="${v === 1 ? 'ok' : v === 0 ? 'nao' : 'vez'}">${v === 1 ? '✓' : v === 0 ? '✕' : ''}</i>`).join('');
    const placar = `<div class="placar ${disputa ? 'com-pens' : ''}">
        <div class="pl-time adv">${escudoLance(m.advId, sel)}<span>${esc(m.adversario)}</span></div>
        <div class="pl-centro"><b class="num">${gols} – ${gols}</b></div>
        <div class="pl-time meu"><span>${esc(meuNome)}</span>${escudoLance(meuId, sel)}</div>
        <div class="pl-info">${disputa ? 'Disputa de pênaltis' : `${ICM.relogio}<span class="num">${relogio}</span>`}</div>
        ${disputa ? `<div class="pl-pens"><span>${pontos(pens.adv)}</span><span>${pontos(pens.meu)}</span></div>` : ''}
      </div>`;
    const extras = falta ? barreiraSVG(coresB, ladoBarreira) : passe ? companheirosSVG(coresA, coresB, sits) : carrinho ? duelSVG(coresA, coresB) : cabeca ? cabeceioSVG(coresA, coresB) : '';
    const el = document.createElement('div');
    el.className = `momento m-${tipo}${m.treino ? " treino" : ""}`;
    el.style.setProperty('--tr', `${(pressao * 2.4).toFixed(2)}px`);
    document.getElementById('aviso').classList.remove('on');
    el.innerHTML = `${cenaMomento(m, coresA, coresB, corGk, ladoBarreira, alvos, extras, tipo)}
      <div class="momento-topo">
        <div class="m-comp">${ICM.taca}<span><i></i><b>${esc(m.comp)}</b><i></i></span></div>
        <div class="m-fase">${esc(fase)}</div>
        <h2 class="${tipo === 'cabeca' || tipo === 'carrinho' || m.titulo ? 'longo' : ''}">${LOURO}<span>${m.titulo || TIT_LANCE[tipo]}</span>${LOURO}</h2>
        <div class="vs">Contra ${esc(m.adversario)}. ${esc(aposta)}</div>
        ${m.treino ? `<div class="m-clima treino">${ICM.mao}<span>${esc(EXPLICA_TREINO[tipo])}</span></div>` : rival || torcida ? `<div class="m-clima ${m.torcida === 'vaia' ? 'vaia' : ''}">${ICM.raio}<span>${esc([rival, torcida].filter(Boolean).join(' '))}</span></div>` : ''}
        ${placar}
      </div>
      <div class="res-caixa"><div class="res" id="res"></div><div class="res-sub" id="res-sub"></div></div><div class="flash-tela" id="flash"></div>
      <div class="momento-base">
        ${falta ? `<div class="m-chips"><div class="m-chip dist">${ICM.pino}<span><small>Distância do gol</small><b class="num">${String(distancia.toFixed(1)).replace('.', ',')} m</b></span></div></div>` : ''}
        <div class="balao" id="dica">${ICM.mao}<span>${defesa ? 'Prepare-se…' : DICA_LANCE[tipo]}</span></div>
        ${defesa ? `<div class="pr-def"><span class="pr pr-${nivelP}">${rotP}</span></div><div class="cronometro"><i id="crono" style="transform:scaleX(1)"></i></div><div class="lados" id="lados" style="visibility:hidden"><button data-l="0">Esquerda</button><button data-l="1">Meio</button><button data-l="2">Direita</button></div>`
          : `<div class="forca"><span class="raio">${ICM.raio}</span><div class="fb"><small><span>${BARRA_LANCE[tipo] || 'Força do chute'}</span><span class="pr pr-${nivelP}">${rotP}</span></small><div class="barra ${pressao > 0.3 ? 'treme' : ''}"><i class="zona" id="zona"></i><i class="marca" id="marca"></i></div></div></div>
        <div class="m-lema">${ICM.alvo}<span>${LEMA_LANCE[tipo]}</span></div>
        <button class="btn btn-ouro toque chutar" id="chutar">${ICM.bola}<span>${BOTAO_LANCE[tipo]}</span></button>`}
      </div>`;
    document.body.appendChild(el);
    vibrar([40, 60, 40]);
    const q = (s) => el.querySelector(s);
    const svg = q('.cena');
    const gk = q('#gk-corpo'), gkG = q('#gk'), bola = q('#bola'), sombra = q('#sombra-bola'), anel = q('#anel'), dica = q('#dica'), traj = q('#traj');
    const gkX0 = Number(gkG.getAttribute('transform').match(/translate\(([-\d.]+)/)[1]);
    const dizer = (html) => { dica.innerHTML = html ? `${ICM.mao}<span>${html}</span>` : ''; dica.classList.toggle('vazio', !html); };
    // Enquadra a cena: o gol logo abaixo do placar e a bola logo acima dos controles.
    const enquadrar = () => {
      const caixa = el.getBoundingClientRect(); const W = caixa.width, H = caixa.height;
      const yTopo = q('.placar').getBoundingClientRect().bottom - caixa.top + 2;
      const chips = q('.m-chips');
      const rc = chips && chips.getBoundingClientRect();
      const yBola = rc && rc.height ? rc.top + rc.height / 2 - caixa.top : q('.momento-base').getBoundingClientRect().top - caixa.top - 32;
      const s = Math.min(Math.max(0.3, (yBola - yTopo) / (BOLA0.y - 330)), W / 300, 2.2);
      const vbW = W / s, vbH = H / s;
      svg.setAttribute('viewBox', `${(200 - vbW / 2).toFixed(1)} ${(330 - yTopo / s).toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`);
    };
    enquadrar();
    const ro = new ResizeObserver(enquadrar); ro.observe(el);
    const led = q('.led'); let ledVivo = true;
    const rolar = () => { if (!ledVivo) return; led.setAttribute('x', -700 - ((performance.now() / 40) % 160)); requestAnimationFrame(rolar); };
    requestAnimationFrame(rolar);
    const fim = (ok, texto) => {
      vibrar(ok ? [60, 50, 120] : 200); dizer('');
      const res = q('#res'); res.textContent = texto; res.className = `res on ${ok ? 'ok' : 'nao'} ${texto.length > 13 ? 'longo' : ''}`;
      const sub = q('#res-sub'); sub.textContent = ok ? desfecho[0] : desfecho[1]; sub.className = `res-sub on ${ok ? 'ok' : 'nao'}`;
      const an = document.getElementById('anuncio'); if (an) an.textContent = `${texto} ${sub.textContent}`;
      q('#chutar')?.remove(); q('.lados')?.remove(); q('.cronometro')?.remove(); q('.pr-def')?.remove(); q('.forca')?.remove(); q('.m-lema')?.remove(); q('.m-chips')?.remove();
      if (aoDecidir) aoDecidir(ok);
      const b = document.createElement('button'); b.className = 'btn btn-primario toque'; b.textContent = m.treino ? 'Agora valendo' : 'Continuar'; b.disabled = true;
      q('.momento-base').appendChild(b);
      setTimeout(() => { b.disabled = false; b.focus({ preventScroll: true }); }, 600);
      b.onclick = () => { ledVivo = false; ro.disconnect(); el.remove(); resolve(ok); };
    };
    // Goleiro mergulha até o ponto (x, y) da cena; sem ponto, só dá um passo no meio.
    const mergulho = (tx, ty, rapido = 1) => {
      const dx = limitar((tx - gkX0) * 0.72, -110, 110); const ang = dx < -30 ? -78 : dx > 30 ? 78 : 0; const dy = ty < 440 ? -34 : -8;
      if (ang) { q('.bracos-pe').style.display = 'none'; q('.bracos-voo').style.display = ''; }
      const sombraGk = q('#gk-sombra');
      return animar(360 / rapido, (t) => {
        const e = suave(t);
        gk.setAttribute('transform', `translate(${dx * e} ${dy * Math.sin(Math.PI * Math.min(1, e * 1.2))}) rotate(${ang * e} 0 -58)`);
        sombraGk.setAttribute('cx', dx * e); sombraGk.setAttribute('rx', 34 + 26 * e * (ang ? 1 : 0));
      });
    };
    // Tamanho da bola conforme a distância até a câmera.
    const escalaY = (y) => limitar(0.45 + (y - 470) / (624 - 470) * 0.55, 0.42, 1);
    const porBola = (x, y, s, giro = 0) => bola.setAttribute('transform', `translate(${x} ${y}) scale(${s}) rotate(${giro})`);
    const caminho = (de, tx, ty, arco) => ({ cx: (de.x + tx) / 2, cy: Math.min(de.y, ty) + (de.y - ty) * 0.35 - arco });
    const ponto = (de, c, tx, ty, u) => ({ x: (1 - u) * (1 - u) * de.x + 2 * (1 - u) * u * c.cx + u * u * tx, y: (1 - u) * (1 - u) * de.y + 2 * (1 - u) * u * c.cy + u * u * ty });
    const ARCO = { falta: 70, cabeca: 8, passe: 18 };
    const chute = (tx, ty, { dur = 460, ate = 1, de = BOLA0, arco = ARCO[tipo] ?? 20 } = {}) => {
      const c = caminho(de, tx, ty, arco); const s0 = escalaY(de.y);
      anel.setAttribute('opacity', 0); traj.setAttribute('opacity', 0);
      return animar(dur * ate, (t) => {
        const u = suave(t) * ate; const p = ponto(de, c, tx, ty, u);
        porBola(p.x, p.y, s0 + (0.45 - s0) * u, u * 600);
        sombra.setAttribute('cx', de.x + (tx - de.x) * u); sombra.setAttribute('cy', de.y + 18 + (510 - de.y - 18) * u); sombra.setAttribute('rx', 22 * s0 - (22 * s0 - 10) * u); sombra.setAttribute('opacity', 0.4 - 0.2 * u);
      });
    };
    const golFeito = (tx, ty) => {
      el.classList.add('tremer'); q('#flash').classList.add('on');
      const onda = q('#onda'); onda.setAttribute('cx', tx); onda.setAttribute('cy', ty);
      animar(500, (t) => { onda.setAttribute('r', 4 + 44 * t); onda.setAttribute('opacity', 0.8 * (1 - t)); });
      const rede = q('#rede');
      animar(450, (t) => { const s = 1 + Math.sin(Math.PI * t) * 0.05; rede.setAttribute('transform', `translate(${tx} ${ty}) scale(${s}) translate(${-tx} ${-ty})`); });
    };
    const rebote = (x0, y0, lado, alto = false) => animar(520, (t) => {
      const x = x0 + lado * 130 * t, y = y0 + (alto ? -90 * t : 140 * t * t - 40 * t);
      porBola(x, y, 0.45, t * 720);
      if (alto) bola.setAttribute('opacity', 1 - t);
    });
    // Como termina a finalização. O goleiro só evita o gol se segurar ou espalmar;
    // a bola pode bater na trave e entrar, ou raspar nele e entrar.
    const GOLS = ['gol', 'gol-trave', 'gol-raspao'];
    const PEGOU = ['segurou', 'espalmou', 'gol-raspao'];
    const finalizacao = async (r, alvo, { de = BOLA0, arco, gkPara = null, chuteDur = 460 } = {}) => {
      const tx = alvo.x, ty = alvo.y; const lado = alvo.lado || (tx < 200 ? -1 : 1);
      const poste = lado < 0 ? 66 : 334; const op = { de, arco, dur: chuteDur };
      if (PEGOU.includes(r)) mergulho(tx, ty, 1.05);
      else if (gkPara) mergulho(gkPara.x, gkPara.y);
      else mergulho(gkX0, 500, 0.6);
      switch (r) {
        case 'gol': await chute(tx, ty, op); golFeito(tx, ty); return 'Gooool!';
        case 'gol-trave':
          await chute(poste, ty, op);
          await animar(240, (t) => porBola(poste - lado * 40 * t, ty + 22 * t, 0.45, 600 + t * 300));
          golFeito(poste - lado * 40, ty + 22); return 'Na trave… e entrou!';
        case 'gol-raspao':
          await chute(tx, ty, op);
          await animar(220, (t) => porBola(tx - lado * 22 * t, ty + 26 * t, 0.45, 600 + t * 200));
          golFeito(tx - lado * 22, ty + 26); return 'Raspou no goleiro e entrou!';
        case 'segurou':
          await chute(tx, ty, op);
          await animar(240, (t) => porBola(tx + (gkX0 - tx) * 0.12 * t, ty + 10 * t, 0.45 - 0.05 * t, 600));
          return 'Segurou firme!';
        case 'espalmou': await chute(tx, ty, op); await rebote(tx, ty, lado * 0.6, true); return 'Espalmou!';
        case 'trave': await chute(poste, ty, op); await rebote(poste, ty, lado); return 'Na trave!';
        case 'fora': { const fx = lado < 0 ? 40 : 360; await chute(fx, ty, op); await rebote(fx, ty, lado * 0.5, true); return 'Pra fora!'; }
        case 'cima': await chute(tx, 350, op); await rebote(tx, 350, lado * 0.3, true); return 'Por cima!';
        default: return '';
      }
    };
    const sorte = Math.random;
    const bonus = limitar((m.ovr - 80) * 0.01, -0.1, 0.1);
    // Goleiro alcançou? Se sim: segura, espalma ou a bola raspa nele e entra.
    const goleiroPega = (alcance, fraco) => {
      if (sorte() >= alcance) return null;
      if (sorte() < (fraco ? 0.06 : 0.15)) return 'gol-raspao';
      return sorte() < (fraco ? 0.75 : 0.4) ? 'segurou' : 'espalmou';
    };
    const golLimpo = (lado) => (lado && sorte() < 0.1 ? 'gol-trave' : 'gol');
    const ladoGk = (l) => (l === 0 ? null : { x: l < 0 ? 106 : 294, y: 450 });

    if (defesa) {
      q('.alvos').style.display = 'none';
      const lado = Math.floor(Math.random() * 3);
      const acerto = Math.min(0.85, 0.45 + Math.max(0, m.ovr - 70) * 0.015 + (m.facil ? 0.12 : 0));
      const mostrado = Math.random() < acerto ? lado : [0, 1, 2].filter((v) => v !== lado)[Math.floor(Math.random() * 2)];
      const janela = Math.max(1100, (m.facil ? 2000 : 1500) * (1 - 0.25 * pressao));
      let escolhido = null;
      setTimeout(() => {
        dizer(`O batedor olha para <em>${['a esquerda', 'o meio', 'a direita'][mostrado]}</em>…`);
        q('#lados').style.visibility = 'visible';
        const crono = q('#crono'); crono.style.transition = `transform ${janela}ms linear`; requestAnimationFrame(() => { crono.style.transform = 'scaleX(0)'; });
        const decide = async (l) => {
          if (escolhido !== null) return; escolhido = l;
          q('#lados').style.visibility = 'hidden';
          const alvo = { x: [106, 200, 294][lado], y: lado === 1 ? 470 : 432, lado: [-1, 0, 1][lado] };
          let r;
          if (l === lado) r = sorte() < 0.12 ? 'gol-raspao' : sorte() < 0.5 ? 'segurou' : 'espalmou';
          else r = sorte() < 0.08 ? 'trave' : golLimpo(alvo.lado);
          const texto = await finalizacao(r, alvo, { gkPara: { x: [110, 200, 290][l], y: l === 1 ? 480 : 430 } });
          const ok = !GOLS.includes(r);
          fim(ok, ok ? (r === 'trave' ? 'Na trave! Salvo!' : texto) : r === 'gol-raspao' ? 'Tocou, mas entrou…' : 'Gol deles…');
        };
        el.querySelectorAll('#lados button').forEach((b) => { b.onclick = () => decide(Number(b.dataset.l)); });
        setTimeout(() => decide(1), janela);
      }, 1100);
      return;
    }

    // Barra: faixa certa para cada lance, menor e mais nervosa quando a pressão sobe.
    const faixa = (c, w) => { const ww = w * (m.facil ? 1.3 : 1) * (1 - 0.3 * pressao); return [c - ww, c + ww]; };
    const ZONAS = { penalti: faixa(0.7, 0.16), falta: faixa(0.5 + (distancia - 18) / 9.5 * 0.25, 0.11), cara: faixa(0.5, 0.15), cabeca: faixa(0.72, 0.09), carrinho: faixa(0.66, 0.09), passe: faixa(0.5, 0.15) };
    let zona = ZONAS[tipo];
    const mostrarZona = () => { q('#zona').style.cssText = `left:${zona[0] * 100}%;width:${(zona[1] - zona[0]) * 100}%`; };
    mostrarZona();
    const marca = q('#marca');
    const periodo = (1.5 + Math.max(0, m.ovr - 60) * 0.03) * (m.facil ? 1.35 : 1) / (1 + 0.45 * pressao);
    const duracao = (2.4 + Math.max(0, m.ovr - 60) * 0.025) * (m.facil ? 1.2 : 1) / (1 + 0.35 * pressao);
    const tremor = (t) => 0.045 * pressao * (Math.sin(t * 17) + 0.6 * Math.sin(t * 41));
    let alvo = null; let vivo = true; let forca = 0; let inicio = varredura ? null : performance.now(); let acabou = false;
    const t0 = performance.now();
    const passo = {};
    const pulso = (agora) => {
      if (!vivo) return;
      const seg2 = (agora - t0) / 1000;
      if (!varredura) {
        const f = (seg2 / periodo) % 1;
        forca = limitar((f < 0.5 ? f * 2 : 2 - f * 2) + tremor(seg2), 0, 1);
      } else if (inicio !== null) {
        const u = (agora - inicio) / 1000 / duracao;
        forca = limitar(u + tremor(seg2) * 0.6, 0, 1.1);
        passo.varre?.(u);
        if (u >= 1.08 && !acabou) { acabou = true; resolver(1.1); }
      }
      marca.style.left = `${limitar(forca, 0, 1) * 100}%`;
      requestAnimationFrame(pulso);
    };
    requestAnimationFrame(pulso);
    const desenharTraj = () => {
      if (!alvo) return;
      const de = cabeca ? CABECA : BOLA0;
      const c = caminho(de, alvo.x, passe ? alvo.y + 52 : alvo.y, passe ? 30 : ARCO[tipo] ?? 20);
      traj.setAttribute('d', `M${de.x} ${de.y - 14} Q${c.cx} ${c.cy} ${alvo.x} ${passe ? alvo.y + 46 : alvo.y}`);
      traj.setAttribute('opacity', 0.95);
    };
    // Cabeceio: o escanteio só sai depois de escolher o canto; a bola cruza a área enquanto a marca corre.
    const CABECA = { x: 206, y: 538 };
    if (cabeca) {
      porBola(-190, 500, 0.4); sombra.setAttribute('opacity', 0); anel.setAttribute('opacity', 0);
      passo.varre = (u) => {
        const k = Math.min(u / 0.72, 1.4);
        const x = -190 + (CABECA.x + 190) * k, y = 500 + (CABECA.y - 500) * k - Math.sin(Math.min(k, 1) * Math.PI) * 70;
        porBola(x, y, 0.4 + 0.24 * Math.min(k, 1), u * 500);
      };
    }
    // Carrinho: o atacante vem com a bola; seu zagueiro espera do lado.
    const atac = q('#atacante'), zag = q('#zagueiro');
    const posAtac = (u) => ({ x: 200 + Math.sin(u * 5) * 8, y: 676 - 96 * Math.min(u, 1.1) });
    if (carrinho) {
      sombra.setAttribute('opacity', 0); anel.setAttribute('opacity', 0);
      const pA = posAtac(0); atac.setAttribute('transform', `translate(${pA.x} ${pA.y})`); porBola(pA.x + 14, pA.y - 2, 0.62);
      passo.varre = (u) => { const p = posAtac(u); atac.setAttribute('transform', `translate(${p.x} ${p.y})`); porBola(p.x + 14, p.y - 2, 0.62, u * 900); };
      setTimeout(() => { if (vivo) { inicio = performance.now(); dizer('Agora! Dê o <em>bote</em> quando a marca entrar na faixa.'); } }, 1000);
    }
    const escolherAlvo = (i) => {
      alvo = alvos[i];
      el.querySelectorAll('.alvo').forEach((a) => a.classList.toggle('on', Number(a.dataset.a) === i));
      el.querySelectorAll('.alvo').forEach((a) => a.classList.toggle('off', Number(a.dataset.a) !== i));
      if (passe) { const s = SIT_COMP[sits[i]]; zona = faixa(s.centro, s.zona); mostrarZona(); }
      desenharTraj(); vibrar(10);
      if (cabeca && inicio === null) { inicio = performance.now(); dizer('Lá vem o cruzamento! <em>Cabeceie</em> quando a marca entrar na faixa.'); }
      else if (!cabeca) dizer(passe ? `Passe para o camisa ${[9, 10, 11][i]}: pare a <em>força</em> na faixa marcada.` : 'Agora pare a <em>força</em> na faixa marcada e chute!');
    };
    const pontoCena = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.addEventListener('pointerup', (e) => {
      if (!vivo || !alvos.length) return;
      const p = pontoCena(e);
      let melhor = -1, dist = 1e9;
      alvos.forEach((a, i) => { const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < dist) { dist = d; melhor = i; } });
      if (melhor >= 0 && dist < 120) escolherAlvo(melhor);
    });
    // Resultado de cada tipo de lance a partir da força (ou do tempo) p.
    const resolver = async (p) => {
      vivo = false; q('#chutar').disabled = true; dizer('');
      el.querySelectorAll('.alvo').forEach((a) => { if (!(passe && a.classList.contains('on'))) a.classList.add('off'); });
      traj.setAttribute('opacity', 0);
      const dentro = p >= zona[0] && p <= zona[1];
      const acima = p - zona[1], abaixo = zona[0] - p;
      const erro = dentro ? 0 : Math.max(acima, abaixo);
      let r, ok, texto;
      if (tipo === 'penalti') {
        const gkLado = sorte() < 0.45 ? -1 : sorte() < 0.82 ? 1 : 0;
        if (alvo.alto && acima > 0.06) r = 'cima';
        else if (!alvo.alto && acima > 0.1) r = sorte() < 0.5 ? 'trave' : 'fora';
        else if (acima > 0.02 && sorte() < 0.4) r = sorte() < 0.45 ? 'gol-trave' : 'trave';
        else r = goleiroPega(gkLado === alvo.lado ? (alvo.alto ? 0.5 : 0.75) * (dentro ? 1 : 1.25) - bonus : abaixo > 0.12 ? 0.45 : 0.03, abaixo > 0.12) || golLimpo(alvo.lado);
        texto = await finalizacao(r, alvo, { gkPara: ladoGk(gkLado) });
      } else if (falta) {
        const atras = alvo.lado === ladoBarreira;
        if (acima > 0.05) r = 'cima';
        else if (atras && (abaixo > 0 || (!alvo.alto && sorte() < 0.8))) r = 'barreira';
        else if (acima > 0.01 && sorte() < 0.4) r = sorte() < 0.45 ? 'gol-trave' : 'trave';
        else r = goleiroPega(atras ? (alvo.alto ? 0.3 : 0.4) - bonus : (alvo.alto ? 0.5 : 0.68) * (dentro ? 1 : 1.25) - bonus, abaixo > 0.1) || golLimpo(alvo.lado);
        if (r === 'barreira') {
          const xb = ladoBarreira > 0 ? 240 : 160;
          await chute(xb, 540, { dur: 420, ate: 0.62 }); await rebote(xb, 548, -ladoBarreira); texto = 'Na barreira!';
        } else texto = await finalizacao(r, alvo, { gkPara: { x: alvo.x * 0.45 + gkX0 * 0.55, y: alvo.y + 20 } });
      } else if (cara) {
        const gkLado = sorte() < 0.7 ? (sorte() < 0.5 ? -1 : 1) : 0;
        // O goleiro sai do gol e fecha o ângulo.
        animar(260, (t) => gkG.setAttribute('transform', `translate(${gkX0} ${510 + 26 * t}) scale(${1 + 0.12 * t})`));
        if (alvo.cavadinha) r = acima > 0.04 ? 'cima' : abaixo > 0.05 || gkLado === 0 ? 'segurou' : 'gol';
        else if (acima > 0.1) r = sorte() < 0.5 ? 'trave' : 'fora';
        else r = goleiroPega(gkLado === alvo.lado ? 0.6 * (dentro ? 1 : 1.25) - bonus : gkLado === 0 ? 0.35 : 0.05, abaixo > 0.12) || golLimpo(alvo.lado);
        texto = await finalizacao(r, alvo, { arco: alvo.cavadinha ? 120 : 14, chuteDur: alvo.cavadinha ? 640 : 420, gkPara: ladoGk(gkLado) });
      } else if (cabeca) {
        const gkLado = sorte() < 0.5 ? -1 : 1;
        const cab = q('#cabeceador');
        animar(220, (t) => cab.setAttribute('transform', `translate(206 ${610 - 16 * Math.sin(Math.PI * t)}) scale(.8)`));
        if (erro > 0.14) {
          r = 'furou';
          await animar(380, (t) => porBola(CABECA.x + 150 * t, CABECA.y + 30 * t, 0.64, 500 + t * 300)); texto = 'Não alcançou a bola…';
        } else {
          if (erro > 0) r = sorte() < 0.45 ? (alvo.alto ? 'cima' : 'fora') : goleiroPega(0.6, true) || golLimpo(alvo.lado);
          else r = goleiroPega(gkLado === alvo.lado ? (alvo.alto ? 0.45 : 0.65) - bonus : 0.06, false) || golLimpo(alvo.lado);
          texto = await finalizacao(r, alvo, { de: CABECA, arco: 8, chuteDur: 400, gkPara: ladoGk(gkLado) });
        }
      } else if (passe) {
        const i = alvo.comp; const s = SIT_COMP[sits[i]]; const c = POS_COMP[i];
        const pe = { x: c.x + 8, y: c.y - 4 };
        if (erro > 0.1) {
          r = 'cortou';
          await chute((BOLA0.x + pe.x) / 2, (BOLA0.y + pe.y) / 2 - 10, { arco: 30, dur: 320 }); await rebote((BOLA0.x + pe.x) / 2, (BOLA0.y + pe.y) / 2, pe.x < 200 ? -1 : 1);
          texto = p > zona[1] ? 'Passe forte demais…' : 'A zaga cortou…';
        } else {
          await chute(pe.x, pe.y, { arco: 30, dur: 420 });
          const destino = CANTOS[Math.floor(sorte() * 4)];
          const ch = s.chance * (erro > 0 ? 0.6 : 1) + bonus;
          r = sorte() < ch ? (sorte() < 0.12 ? 'gol-trave' : sorte() < 0.15 ? 'gol-raspao' : 'gol') : ['segurou', 'espalmou', 'espalmou', 'fora', 'trave'][Math.floor(sorte() * 5)];
          texto = await finalizacao(r, destino, { de: pe, arco: 16, chuteDur: 420, gkPara: ladoGk(destino.lado > 0 ? -1 : 1) });
          if (GOLS.includes(r)) texto = `Assistência! ${texto}`;
        }
      } else if (carrinho) {
        const pA = posAtac(Math.min(p, 1.05));
        const desliza = (x, y) => animar(300, (t) => zag.setAttribute('transform', `translate(${40 + (x - 40) * t} ${660 + (y - 660) * t}) rotate(${-72 * Math.min(1, t * 1.6)})`));
        if (dentro) {
          await desliza(pA.x - 10, pA.y + 4); await rebote(pA.x + 14, pA.y - 2, -1); r = 'desarme'; ok = true; texto = 'Desarmou!';
        } else if (abaixo > 0 || p > 1.05) {
          // Cedo (ou não foi): o atacante passa e finaliza contra o seu goleiro.
          if (abaixo > 0) await desliza(pA.x - 70, pA.y + 20);
          await animar(240, (t) => { atac.setAttribute('transform', `translate(${pA.x + 50 * t} ${pA.y - 20 * t})`); porBola(pA.x + 14 + 50 * t, pA.y - 22 * t, 0.62); });
          const destino = CANTOS[Math.floor(sorte() * 4)];
          r = goleiroPega(0.3 + bonus, false) || golLimpo(destino.lado);
          const t2 = await finalizacao(r, destino, { de: { x: pA.x + 64, y: pA.y - 20 }, arco: 14, chuteDur: 380, gkPara: ladoGk(sorte() < 0.5 ? -1 : 1) });
          ok = !GOLS.includes(r); texto = ok ? `Ele passou, mas o goleiro ${t2 === 'Segurou firme!' ? 'segurou' : t2 === 'Espalmou!' ? 'espalmou' : 'se salvou'}!` : 'Ele passou e marcou…';
        } else {
          // Tarde: pênalti contra.
          await desliza(pA.x + 4, pA.y + 6);
          dizer('Pênalti para eles…'); vibrar(120); await espera(700); dizer('');
          atac.style.display = 'none'; zag.style.display = 'none';
          porBola(BOLA0.x, 624, 1); BOLA0 = { x: 200, y: 624 };
          const destino = CANTOS[Math.floor(sorte() * 4)];
          r = goleiroPega(0.24 + bonus, false) || golLimpo(destino.lado);
          await finalizacao(r, destino, { de: { x: 200, y: 624 }, gkPara: ladoGk(sorte() < 0.5 ? -1 : 1) });
          ok = !GOLS.includes(r); texto = ok ? 'Pênalti, mas o goleiro pegou!' : 'Pênalti convertido…';
        }
      }
      if (ok === undefined) ok = GOLS.includes(r);
      fim(ok, texto);
    };
    const chutar = () => {
      if (!vivo || performance.now() - t0 < 300) return;
      if (carrinho && inicio === null) return;
      if (alvos.length && !alvo) {
        dizer(passe ? 'Toque num <em>companheiro</em> primeiro.' : 'Toque num <em>canto do gol</em> primeiro.');
        el.querySelector('.alvos').classList.add('chama'); setTimeout(() => el.querySelector('.alvos')?.classList.remove('chama'), 900); vibrar(30); return;
      }
      if (cabeca && inicio === null) return;
      acabou = true;
      resolver(forca);
    };
    q('#chutar').onclick = chutar;
  });
}

// ---------- folhas ----------
let focoAntes = null;
function abrirFolha(titulo, html) {
  if (folha.hidden) focoAntes = document.activeElement;
  folha.innerHTML = `<div class="folha-corpo" role="dialog" aria-modal="true" aria-labelledby="folha-titulo"><div class="alca"></div><div class="folha-cab"><h3 id="folha-titulo">${titulo}</h3><button class="ib" data-acao="fechar" aria-label="Fechar">${IC.fechar}</button></div>${html}</div>`;
  folha.hidden = false;
  folha.querySelector('[data-acao="fechar"]')?.focus({ preventScroll: true });
}
function fecharFolha() {
  folha.hidden = true; folha.innerHTML = '';
  // O foco volta para o botão que abriu a janela, se ele ainda estiver na tela.
  if (focoAntes && focoAntes.isConnected) focoAntes.focus({ preventScroll: true });
  focoAntes = null;
}

function linhaComp(nome, fase, campeaoId, tipoTrofeu, ehSel, liga) {
  if (!fase) return '';
  const campeao = fase === 'Campeão';
  const ruim = ['Fase inicial', 'Fase de liga', 'Fase de grupos', 'Não se classificou', '16 avos'].includes(fase);
  const quem = !campeao && campeaoId ? `<span class="quem-c"><small>campeão</small>${ehSel ? band(campeaoId, 18) : escudo(campeaoId, 18)}</span>` : '';
  return `<div class="comp">${campeao ? imgTrofeu({ comp: nome, tipo: tipoTrofeu, liga }) : ''}<span class="n">${esc(nome)}</span><span class="f ${campeao ? 'campeao' : ruim ? '' : 'bom'}">${esc(campeao ? 'Campeão' : fase)}${quem}</span></div>`;
}
function temporadaHTML(t) {
  const gol = st.jogador.pos === 'GOL';
  const d = t.ovrDepois - Math.round(t.ovrAntes);
  const tipoCont = (k) => (t.trofeus.find((x) => x.comp === t[k]?.nome) || {}).tipo || (k === 'cont2' ? 'cont2' : 'cont');
  const comps = [
    `<div class="comp">${t.posicao === 1 ? imgTrofeu({ comp: t.liga, tipo: t.div === 1 ? 'liga' : 'liga2', liga: t.ligaId }) : ''}<span class="n">${esc(t.liga)}</span><span class="f ${t.posicao === 1 ? 'campeao' : t.rebaixado ? 'ruim' : t.posicao <= 4 ? 'bom' : ''}">${t.posicao === 1 ? 'Campeão' : `${t.posicao}º de ${t.nTabela}`}${t.posicao !== 1 ? `<span class="quem-c"><small>campeão</small>${escudo(t.campeaoLiga, 18)}</span>` : ''}</span></div>`,
    t.copa ? linhaComp(t.copa.nome, t.copa.fase, t.copa.campeao, 'copa') : '',
    t.cont ? linhaComp(t.cont.nome, t.cont.fase, t.cont.campeao, tipoCont('cont')) : '',
    t.cont2 ? linhaComp(t.cont2.nome, t.cont2.fase, t.cont2.campeao, 'cont2') : '',
    t.mundial ? linhaComp(t.mundial.nome, t.mundial.fase, t.mundial.campeao, 'mundial') : '',
    t.sel.convocado ? `<div class="comp"><span class="n">Seleção ${band(t.sel.pais, 18)}</span><span class="f">${t.sel.jogos} jogos, ${colunas(st.jogador.pos)[0] === 'jsg' ? `${t.sel.jsg || 0} sem sofrer gol` : `${t.sel.gols} gols`}${t.sel.titular ? '' : ' (reserva)'}</span></div>` : '',
    t.sel.torneio ? linhaComp(t.sel.torneio.nome, t.sel.torneio.fase, t.sel.torneio.campeao, t.sel.torneio.tipo, true) : '',
  ].join('');
  const pil = [...t.premios.map((p) => `<span class="pilula">${imgPremio(p)}${esc(p.nome.replace(/ \d{4}$/, ''))}${p.det ? ` · ${esc(p.det)}` : ''}</span>`)].join('');
  const dest = [...(t.momentoResultado ? [{ bom: t.momentoResultado.venceu, texto: (() => { const r = t.momentoResultado; const jogo = !r.fase || r.fase === 'Final' ? 'a final' : 'o jogo'; if (r.modo === 'despedida') return r.venceu ? 'Você fechou a carreira com o lance de despedida.' : 'O lance de despedida não saiu, mas o estádio te aplaudiu de pé.';
    if (r.modo === 'selMM' && !r.deixou) { const de = { '16 avos de final': 'dos 16 avos de final', 'Oitavas de final': 'das oitavas de final', 'Quartas de final': 'das quartas de final', Semifinal: 'da semifinal' }[r.fase] || 'do mata-mata'; return r.venceu ? `Você levou a seleção adiante no lance decisivo ${de}.` : `A seleção caiu no lance decisivo ${de}.`; } if (r.deixou) return r.venceu ? `Você deixou a cobrança para o cobrador oficial, e ele decidiu ${jogo}.` : `Você deixou a cobrança para o cobrador oficial, e ele errou.`; if (r.rival) return r.venceu ? `Você venceu o duelo com ${r.rival.nome} no lance decisivo.` : `${r.rival.nome} levou a melhor no lance decisivo.`; return r.venceu ? `Você decidiu ${jogo} no lance decisivo.` : `O lance decisivo d${jogo} não saiu como você queria.`; })() }] : []),
    ...t.destaques.map((x) => ({ bom: ['acesso', 'estreia', 'capitao', 'idolo', 'lenda', 'despedida', 'copaLista'].includes(x.tipo), ruim: ['lesao', 'rebaixado', 'corte', 'foraCopa'].includes(x.tipo), texto: x.texto }))]
    .map((x) => `<div class="destaque ${x.bom ? 'bom' : x.ruim ? 'ruim' : ''}">${esc(x.texto)}</div>`).join('');
  return `<div class="bloco">${t.manchete ? `<div class="manchete m-${t.manchete.tom}"><small>Manchete</small><b>${esc(t.manchete.texto)}</b></div>` : ''}
    <div class="mini-stats"><div><small>Jogos</small><b class="num">${t.jogos}</b></div>${colunas(st.jogador.pos).map((c) => `<div><small>${ROT_COL[c][1]}</small><b class="num">${t[c] || 0}</b></div>`).join('')}<div><small>OVR</small><b class="num ${d > 0 ? 'mais' : d < 0 ? 'menos' : ''}">${t.ovrDepois}</b></div></div>
    <div class="comps">${comps}</div>${pil ? `<div class="pilulas">${pil}</div>` : ''}${dest}</div>`;
}
function xiHTML(sel) {
  const ordem = { DEF: { LE: 0, ZAG: 1, LD: 2 }, MEI: { ME: 0, VOL: 1, MC: 1, MEI: 1, MD: 2 }, ATA: { PE: 0, CA: 1, PD: 2 } };
  const lugares = { GOL: [[50, 89]], DEF: [[14, 69], [37, 73], [63, 73], [86, 69]], MEI: [[22, 46], [50, 51], [78, 46]], ATA: [[18, 21], [50, 15], [82, 21]] };
  let html = '';
  for (const g of ['GOL', 'DEF', 'MEI', 'ATA']) {
    sel.filter((p) => p.grupo === g).sort((a, b) => (ordem[g]?.[a.pos] ?? 1) - (ordem[g]?.[b.pos] ?? 1)).forEach((p, k) => {
      const [x, y] = lugares[g][k] || [50, 50];
      html += `<div class="j ${p.eu ? 'eu' : ''}" style="left:${x}%;top:${y}%"><div class="bola">${escudo(p.clube, 26)}</div><span>${esc(p.eu ? st.jogador.sobrenome : abreviar(p.nome))}</span></div>`;
    });
  }
  return `<div class="xi">${html}</div>`;
}
function podioHTML(bola) {
  const ordem = [bola[1], bola[0], bola[2]];
  return `<div class="podio">${ordem.map((p, k) => `<div class="p${[2, 1, 3][k]}"><div class="quem ${p.eu ? 'eu' : ''}">${band(p.pais, 22)}${esc(p.eu ? st.jogador.sobrenome : abreviar(p.nome))}${p.rival ? ' (rival)' : ''}<small>${esc(M.CLUBES[p.clube]?.nome || '')}</small></div><div class="deg">${[2, 1, 3][k]}</div></div>`).join('')}</div>`;
}
function rankHTML(lista) {
  return `<div class="lista">${lista.map((p, k) => `<div class="item ${p.eu ? 'eu' : ''} ${p.rival ? 'rival-i' : ''}"><span class="pos">${k + 1}</span>${escudo(p.clube, 28)}<span class="i-t"><b>${band(p.pais, 18)}<span>${esc(p.eu ? st.jogador.sobrenome : p.nome)}</span></b><small>${esc(M.CLUBES[p.clube]?.nome || '')}${p.rival ? ' · seu rival' : ''}</small></span><span class="valor num">${p.n}</span></div>`).join('')}</div>`;
}
// Por que jogou o que jogou: OVR no começo do ano contra o nível do elenco.
function motivoPapel(t) {
  const ovr = Math.round(t.ovrAntes);
  const elenco = t.elenco ?? M.CLUBES[t.clube].forca;
  const base = {
    titular: `Seu OVR (${ovr}) estava no nível do elenco (${elenco}) ou acima: vaga garantida.`,
    rotacao: `Seu OVR (${ovr}) estava um pouco abaixo do nível do elenco (${elenco}): você revezou com os titulares.`,
    opcao: `Seu OVR (${ovr}) estava bem abaixo do nível do elenco (${elenco}): você entrou pouco.`,
    reserva: `Seu OVR (${ovr}) estava muito abaixo do nível do elenco (${elenco}): quase não jogou. Um empréstimo ou um clube menor dá mais minutos.`,
  }[t.papel];
  const a = t.ajustePapel || {};
  if (a.promessa) return `Seu OVR (${ovr}) ainda estava abaixo do nível do elenco (${elenco}), mas o clube da base prometeu ${t.papel === 'titular' ? 'vaga de titular' : 'espaço na rotação'} até os 18 anos e cumpriu.`;
  if (a.base) return `Seu OVR (${ovr}) já dava para brigar por vaga num elenco de nível ${elenco}, mas antes dos 18 anos o clube poupa o garoto: você ficou como opção no banco.`;
  const tc = t.tecnico ? `O técnico ${t.tecnico.nome} ${M.ROT_CONFIANCA[M.nivelConfianca(t.tecnico.confianca)]}${a.tecnico >= 0.5 ? ', e isso te deu espaço.' : a.tecnico <= -0.5 ? ', e isso te tirou espaço.' : '.'}` : '';
  const extra = [a.jovem ? 'Por ser jovem, o técnico te deu uma chance a mais.' : '', tc, a.outros > 0 ? 'Seu estilo e os acontecimentos do ano ajudaram.' : a.outros < 0 ? 'Os acontecimentos do ano tiraram espaço.' : ''].filter(Boolean).join(' ');
  return extra ? `${base} ${extra}` : base;
}
function verBloco(idxs, sel = idxs[idxs.length - 1]) {
  const t = st.temporadas[sel];
  const abas = idxs.length > 1 ? `<div class="seg temporadas-seg">${idxs.map((i) => `<button data-acao="ver-bloco" data-i="${idxs.join(',')}" data-s="${i}" aria-pressed="${i === sel}">${temporada(st.temporadas[i].ano)}</button>`).join('')}</div>` : '';
  abrirFolha(`${escudo(t.clube, 30)}<span>${esc(M.CLUBES[t.clube].nome)}</span>`, `${abas}
    <p class="sub" style="margin:-4px 0 12px;font-size:14px">${temporada(t.ano)}, ${t.idade} anos, ${M.PAPEIS[t.papel].nome.toLowerCase()}${t.emprestimo ? ', emprestado' : ''}</p>
    <div class="motivo-papel p-${t.papel}"><b>${M.PAPEIS[t.papel].nome}</b><span>${esc(motivoPapel(t))}</span></div>
    ${temporadaHTML(t)}
    <h4>Bola de Ouro ${t.ano + 1}</h4>${podioHTML(t.bola)}
    <h4>Seleção do Ano</h4>${xiHTML(t.selecaoAno)}
    <h4>Artilharia ${esc(M.artigoLiga(t.liga))}</h4>${rankHTML(t.artilharia)}
    <h4>Assistências ${esc(M.artigoLiga(t.liga))}</h4>${rankHTML(t.assistencias)}`);
}
function vitrineHTML() {
  const v = visivel();
  const tr = M.contarTrofeus(v); const pr = M.contarPremios(v);
  const grade = tr.length ? `<div class="grade-trofeus">${tr.map((x) => `<div class="trofeu">${x.n > 1 ? `<span class="xn num">${x.n}×</span>` : ''}${imgTrofeu(x)}<small>${esc(x.comp)}</small><span class="anos">${x.anos.slice(0, 6).join(', ')}${x.anos.length > 6 ? '…' : ''}</span></div>`).join('')}</div>` : '<div class="vazio">Nenhum título ainda. Os troféus aparecem aqui.</div>';
  const premios = pr.length ? `<div class="premios-lista">${pr.map((p) => `<div class="pl">${imgPremio(p)}<b class="num">${p.n}×</b><span>${esc(p.nome)}<small>${p.anos.slice(0, 8).join(', ')}</small></span></div>`).join('')}</div>` : '<div class="vazio">Nenhum prêmio individual ainda.</div>';
  return { grade, premios, n: v.trofeus.length };
}
function verVitrine() {
  const v = vitrineHTML();
  abrirFolha(`Vitrine <span class="sub" style="font-size:15px;font-stretch:100%;font-weight:600">${v.n} ${v.n === 1 ? 'título' : 'títulos'}</span>`, `${v.grade}<h4>Prêmios individuais</h4><div class="bloco">${v.premios}</div>`);
}
function historiaHTML() {
  const h = M.historiaCarreira(st);
  return `<ol class="historia">${h.map((x) => `<li class="h-${x.tom}"><span class="h-idade num">${x.idade}</span><span class="h-txt">${esc(x.texto)}</span></li>`).join('')}</ol>`;
}
const ROT_LEGADO = { lenda: 'Lenda', idolo: 'Ídolo', querido: 'Querido', traidor: 'Traidor' };
function imprensaHTML() {
  const v = st.veredito || M.vereditoImprensa(st);
  const leg = M.legadoTorcida(st).slice(0, 5);
  const exp = M.EXPECTATIVA[M.expectativaDe(st)];
  return `<div class="veredito v-${v.tom}"><small>Expectativa ${esc(exp.toLowerCase())}</small><b>${esc(v.titulo)}</b><span>${esc(v.texto)}</span><em class="num">${v.bom} ${v.bom === 1 ? 'manchete boa' : 'manchetes boas'} · ${v.ruim} ${v.ruim === 1 ? 'crítica' : 'críticas'}</em></div>
    ${leg.length ? `<div class="legado">${leg.map((x) => `<div class="leg-linha">${escudo(x.id, 22)}<span>${esc(M.CLUBES[x.id].nome)}</span><b class="tc tc-${x.nivel}">${ROT_LEGADO[x.nivel]}${x.nivel === 'lenda' ? ` · camisa ${st.jogador.numero} aposentada` : ''}</b></div>`).join('')}</div>` : '<div class="vazio">Nenhuma torcida te adotou de verdade.</div>'}`;
}
function duelo() {
  const v = visivel(); const f = fotoDe(mostradas);
  const r = { ...st.mundo.estrelas[0], ...(f.rival || {}) }; const tot = M.totais(v);
  const c = colunas(st.jogador.pos)[0];
  const eu = [v.premios.filter((p) => p.id === 'bola').length, v.trofeus.length, tot[c] || 0, Math.round(f.ovr)];
  const ele = [r.bolas, r.titulos, r[c] || 0, Math.round(r.ovr)];
  const rot = ['Bolas de Ouro', 'Títulos', ROT_COL[c][1], 'OVR atual'];
  // Duelos em campo: lances decisivos contra o time dele.
  if (st.duelos && mostradas >= st.temporadas.length) { eu.push(st.duelos.v); ele.push(st.duelos.d); rot.push('Duelos em campo'); }
  return `<div class="duelo"><div class="quem">${band(st.paisSelecao, 20)}<span>${esc(st.jogador.sobrenome)}</span></div><div class="rot">x</div><div class="quem">${band(r.pais, 20)}<span>${esc(abreviar(r.nome))}</span></div>
    ${rot.map((x, k) => `<div class="lado ${eu[k] > ele[k] ? 'ganha' : ''}"><b class="num">${eu[k]}</b></div><div class="rot">${x}</div><div class="lado ${ele[k] > eu[k] ? 'ganha' : ''}"><b class="num">${ele[k]}</b></div>`).join('')}</div>`;
}
function verMundo() {
  const r = st.mundo.estrelas[0];
  const hist = [...st.temporadas.slice(0, mostradas)].reverse().map((t) => { const b = t.bola[0]; return `<div class="item ${b.eu ? 'eu' : ''} ${b.rival ? 'rival-i' : ''}"><span class="pos num" style="width:40px;font-size:14px">${t.ano + 1}</span>${escudo(b.clube, 28)}<span class="i-t"><b>${band(b.pais, 18)}<span>${esc(b.eu ? st.jogador.sobrenome : b.nome)}</span></b><small>${esc(M.CLUBES[b.clube]?.nome || '')}${b.rival ? ' · seu rival' : ''}</small></span></div>`; }).join('');
  abrirFolha('O mundo', `<div class="bloco">${duelo()}<p class="sub" style="font-size:13px;margin:12px 0 0;line-height:1.45">${esc(r.nome)} tem a sua idade, joga como ${esc(POSICOES[r.pos].nome.toLowerCase())}. Clube atual: ${esc(M.CLUBES[r.clube].nome)}.</p></div>
    <h4>Bola de Ouro, ano a ano</h4><div class="lista">${hist || '<div class="vazio">A primeira Bola de Ouro sai no fim da primeira temporada.</div>'}</div>`);
}
function verMenu() {
  abrirFolha('Menu', `<h4 style="margin-top:0">Ritmo da revelação</h4><div class="seg"><button data-acao="veloc" data-v="normal" aria-pressed="${prefs.veloc !== 'rapido'}">Normal</button><button data-acao="veloc" data-v="rapido" aria-pressed="${prefs.veloc === 'rapido'}">Rápido</button></div>
    <div style="display:grid;gap:8px;margin-top:20px"><button class="btn btn-sec" data-acao="ir-capa">Voltar ao início</button><button class="btn btn-texto" style="width:100%" data-acao="desistir">Abandonar esta carreira</button></div>
    <p class="sub" style="font-size:13px;text-align:center">A carreira fica salva neste aparelho.</p>`);
}

// ---------- metas ----------
function checarMetas(silencioso = false) {
  const feitas = new Set(ler(CH_METAS, []));
  const novas = M.metasCumpridas(st).filter((id) => !feitas.has(id));
  if (!novas.length) return;
  for (const id of novas) feitas.add(id);
  gravar(CH_METAS, [...feitas]);
  st.ui = { ...(st.ui || {}), metasNovas: [...(st.ui?.metasNovas || []), ...novas] };
  salvar();
  const nomes = novas.map((id) => M.METAS.find((m) => m.id === id).nome);
  if (!silencioso) aviso(novas.length === 1 ? 'Meta cumprida' : `${novas.length} metas cumpridas`, nomes.join(', '), 3600);
}
function metasHTML(destacar = []) {
  const feitas = new Set(ler(CH_METAS, []));
  return `<div class="metas">${M.METAS.map((m) => `<div class="meta ${feitas.has(m.id) ? 'feita' : ''} ${destacar.includes(m.id) ? 'nova' : ''}">${icone('estrela', 'selo')}<span><b>${esc(m.nome)}</b><small>${esc(m.texto)}</small></span>${destacar.includes(m.id) ? '<span class="chip ouro">Nova</span>' : ''}</div>`).join('')}</div>`;
}
function verMetas() {
  const n = ler(CH_METAS, []).length;
  abrirFolha(`Metas de carreira <span class="sub" style="font-size:15px;font-stretch:100%;font-weight:600">${n} de ${M.METAS.length}</span>`, metasHTML());
}

// ---------- fim ----------
function registrarFim() {
  if (st.ui?.registrado) return;
  st.ui = { ...(st.ui || {}), registrado: true };
  const rec = ler(CH.recordes, { historico: [], dias: {}, total: 0, bolas: 0 });
  const n = st.nota;
  const item = { nota: n.nota, faixa: n.faixa, nome: st.jogador.sobrenome, pais: st.jogador.pais, pos: st.jogador.pos, data: hoje(), seed: st.seed, modo: st.modo };
  rec.total = (rec.total || 0) + 1;
  rec.bolas = (rec.bolas || 0) + st.premios.filter((p) => p.id === 'bola').length;
  if (!rec.melhor || n.nota > rec.melhor.nota) { rec.melhor = item; st.ui.recorde = true; }
  rec.historico = [item, ...(rec.historico || [])].slice(0, 20);
  if (st.ui.dia) { rec.dias = rec.dias || {}; rec.dias[st.ui.dia] = Math.max(rec.dias[st.ui.dia] || 0, n.nota); }
  gravar(CH.recordes, rec);
}
function telaFim() {
  limparTransito();
  $('.dock')?.remove(); document.documentElement.style.setProperty('--dock', '0px');
  mostradas = st.temporadas.length;
  const n = st.nota; const tot = M.totais(st); const j = st.jogador;
  const v = vitrineHTML();
  const motivo = st.motivoFim === 'despedida' ? `Despediu-se aos ${j.idade} anos` : st.motivoFim === 'voluntaria' ? `Pendurou as chuteiras aos ${j.idade} anos` : st.motivoFim === 'forcada' ? `O corpo parou aos ${j.idade} anos` : 'Aposentadoria aos 40 anos';
  const gol = j.pos === 'GOL';
  const circ = (2 * Math.PI * 52).toFixed(1);
  const tamNome = Math.max(18, Math.min(30, Math.round(30 * 8 / Math.max(8, j.sobrenome.length))));
  const o = (n) => `style="order:${n}"`;
  app.innerHTML = `${topo(false)}<section class="fim">
    <div class="fim-a">
      <div class="fim-cab ${nivelNota(n.nota)}" ${o(1)}><div><small>${esc(motivo)}</small><h2 style="font-size:${tamNome}px">${esc(j.sobrenome)}</h2><span class="faixa">${esc(n.faixa)}</span>${M.TRACOS[j.traco] ? `<div class="carta-estilo fim-estilo">${icone(M.TRACOS[j.traco].icone, 'ico-mini')}${esc(M.TRACOS[j.traco].nome)}</div>` : ''}${M.ORIGENS[j.origem] ? `<div class="carta-estilo fim-estilo fim-origem">${icone(M.ORIGENS[j.origem].icone, 'ico-mini')}${esc(M.ORIGENS[j.origem].nome)}</div>` : ''}${st.ui?.recorde ? '<div class="recorde">Novo recorde pessoal</div>' : ''}</div>
        <div class="nota-anel"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="9"/><circle id="anel-nota" cx="60" cy="60" r="52" fill="none" stroke="#ffc940" stroke-width="9" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" style="transition:stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)"/></svg><div class="v"><b class="num" id="nota-v">0</b><small>nota</small></div></div></div>
      <div class="resumo-num" ${o(2)}><div><small>Jogos</small><b class="num">${tot.jogos}</b></div>${colunas(j.pos).map((c) => `<div><small>${ROT_COL[c][1]}</small><b class="num">${tot[c] || 0}</b></div>`).join('')}<div><small>Auge</small><b class="num">${n.pico}</b></div></div>
      <div class="secao" ${o(6)}><h4>Bola de Ouro na história</h4>${historiaBolaHTML(st.premios.filter((p) => p.id === 'bola').length)}</div>
      <div class="secao" ${o(2)}><h4>Sua história</h4>${historiaHTML()}</div>
      <div class="secao" ${o(6)}><h4>Imprensa e torcidas</h4>${imprensaHTML()}</div>
      <div class="secao" ${o(6)}><h4>Você x seu rival</h4>${duelo()}</div>
      <button class="btn btn-primario" ${o(7)} data-acao="nova">Nova carreira</button>
      <div class="par-botoes" ${o(8)}><button class="btn btn-sec" data-acao="compartilhar">Compartilhar cartão</button><button class="btn btn-sec" data-acao="desafiar">Desafiar alguém</button></div>
      <button class="btn btn-texto" style="width:100%;order:10" data-acao="ir-capa">Início</button>
    </div>
    <div class="fim-b">
      <div class="secao" ${o(3)}><h4>Carreira</h4><div class="quadro">${quadroHTML(st.temporadas.length, { atual: false })}</div></div>
      <div class="secao" ${o(4)}><h4>Vitrine, ${v.n} ${v.n === 1 ? 'título' : 'títulos'}</h4>${v.grade}</div>
      <div class="secao" ${o(5)}><h4>Prêmios individuais</h4>${v.premios}</div>
      <div class="secao" ${o(5)}><h4>Metas cumpridas nesta carreira</h4>${(st.ui?.metasNovas || []).length ? metasHTML(st.ui.metasNovas).replace('<div class="metas">', '<div class="metas so-novas">') : `<div class="vazio">Nenhuma meta nova. Você já tem ${ler(CH_METAS, []).length} de ${M.METAS.length}.</div>`}</div>
    </div>
  </section>`;
  window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    $('#anel-nota').style.strokeDashoffset = (2 * Math.PI * 52 * (1 - n.nota / 100)).toFixed(1);
    contar($('#nota-v'), n.nota);
  });
  if (n.nota >= 60) confete();
  vibrar([50, 40, 50, 40, 120]);
}
// Compara as suas Bolas de Ouro com os maiores vencedores reais.
const POR_EXTENSO = ['Nenhuma', 'Uma', 'Duas', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'];
function listaNomes(ns) { return ns.length <= 1 ? ns.join('') : `${ns.slice(0, -1).join(', ')} e ${ns[ns.length - 1]}`; }
function historiaBolaHTML(n) {
  const H = M.BOLA_HISTORIA;
  const todos = [...H.maiores, ...H.umaVez.map((nome) => ({ nome, n: 1 }))];
  const acima = todos.filter((p) => p.n > n); const iguais = todos.filter((p) => p.n === n);
  const abaixoMaior = Math.max(0, ...todos.filter((p) => p.n < n).map((p) => p.n));
  const passou = todos.filter((p) => p.n === abaixoMaior && p.n < n && p.n >= 2);
  const qtd = POR_EXTENSO[n] || String(n);
  let nivel, frase;
  if (n > 8) { nivel = 'topo'; frase = `${qtd} Bolas de Ouro: você passou Messi (8) e é o maior vencedor da história.`; }
  else if (n === 8) { nivel = 'topo'; frase = 'Oito Bolas de Ouro: empatado com Messi no topo da história.'; }
  else if (n === 0) { nivel = 'atras'; frase = `Nenhuma Bola de Ouro. ${todos.length} jogadores já ganharam, e a sua carreira ficou fora dessa lista.`; }
  else {
    nivel = n >= 3 ? 'maiores' : 'meio';
    const empate = n === 1 ? `ao lado de ${iguais.length} nomes como Zidane, Ronaldinho e ${H.ultimo.nome}` : `empatado com ${listaNomes(iguais.map((p) => p.nome))}`;
    const frente = passou.length ? ` Você passou ${listaNomes(passou.map((p) => p.nome))}.` : '';
    const atras = acima.length <= 5 ? `Só ${listaNomes(acima.map((p) => p.nome))} ${acima.length === 1 ? 'tem' : 'têm'} mais.` : `Ainda atrás de ${acima.length} jogadores.`;
    frase = `${qtd} ${n === 1 ? 'Bola' : 'Bolas'} de Ouro${iguais.length ? `: ${empate}` : ''}.${frente} ${atras}`;
  }
  const rotulo = { topo: 'Maior da história', maiores: 'Entre os maiores', meio: 'No meio da lista', atras: 'Ficou para trás' }[nivel];
  // Ranking curto: os 5 maiores, os grupos de 2 e de 1, e você no seu lugar.
  const linhas = [...H.maiores.filter((p) => p.n >= 3).map((p) => ({ t: p.nome, pais: p.pais, n: p.n })),
    { t: `${H.maiores.filter((p) => p.n === 2).length} jogadores, como Ronaldo Fenômeno`, n: 2 }, { t: `${H.umaVez.length} jogadores, o último foi ${H.ultimo.nome} em ${H.ultimo.ano}`, n: 1 }];
  const eu = { t: st.jogador.sobrenome, pais: st.paisSelecao, n, eu: true };
  const pos = linhas.findIndex((l) => l.n < n);
  if (n > 0) linhas.splice(pos < 0 ? linhas.length : pos, 0, eu);
  const lista = linhas.map((l) => `<div class="hb-linha ${l.eu ? 'eu' : ''}"><span class="hb-n num">${l.n}</span>${l.pais ? band(l.pais, 18) : ''}<span class="hb-t">${esc(l.t)}</span></div>`).join('');
  return `<div class="historia-bola ${nivel}"><span class="hb-selo">${rotulo}</span><p>${esc(frase)}</p><div class="hb-lista">${lista}</div><small class="hb-fonte">Bola de Ouro da France Football, 1956 a ${H.ultimo.ano}. Dados de ${H.atualizado}.</small></div>`;
}
function contar(el, alvo) {
  const ini = performance.now();
  const passo = (agora) => { const p = Math.min(1, (agora - ini) / 1400); el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
function confete() {
  const c = document.createElement('canvas'); c.className = 'confete'; document.body.appendChild(c);
  const ctx = c.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cores = ['#ffc940', '#ffe07a', '#34d399', '#ffffff', '#7aa7ff'];
  const ps = Array.from({ length: 110 }, () => ({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3, r: Math.random() * 6, c: cores[Math.floor(Math.random() * cores.length)], w: 6 + Math.random() * 6 }));
  const ini = performance.now();
  const passo = (agora) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) { p.x += p.vx; p.y += p.vy; p.r += 0.1; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -2, p.w, 4); ctx.restore(); }
    if (agora - ini < 3500) requestAnimationFrame(passo); else c.remove();
  };
  requestAnimationFrame(passo);
}

// ---------- compartilhar ----------
function linkDesafio() { return `${location.origin}${location.pathname}?c=${encodeURIComponent(st.seed)}&m=${st.modo}`; }
async function imagemSimbolo(id, tam) {
  const sym = document.getElementById(id); const defs = document.querySelector('svg defs');
  const txt = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${sym.getAttribute('viewBox')}" width="${tam}" height="${tam}"><defs>${defs.innerHTML}</defs>${sym.innerHTML}</svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt);
  await img.decode().catch(() => {}); return img;
}
async function imagemArquivo(src) { const img = new Image(); img.src = src; await img.decode().catch(() => {}); return img; }
const CORES_NIVEL = { 't-base': ['#6b7280', '#3f4450', '#fff'], 't-bronze': ['#e0975a', '#9a5523', '#fff'], 't-prata': ['#eef1f5', '#9aa4b4', '#151820'], 't-ouro': ['#ffe07a', '#e7a414', '#2a1c00'], 't-estrela': ['#fff1a6', '#ff8a1f', '#2a1200'] };
async function imagemSVG(txt) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(txt.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  await img.decode().catch(() => {}); return img;
}
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
}
async function gerarCartao() {
  const W = 1080, H = 1350; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  await document.fonts?.ready;
  const n = st.nota; const j = st.jogador; const tot = M.totais(st);
  // Clube da vida: onde jogou mais temporadas.
  const conta = {}; for (const t of st.temporadas) conta[t.clube] = (conta[t.clube] || 0) + 1;
  const clubeVida = Object.entries(conta).sort((x, y) => y[1] - x[1])[0]?.[0] || st.clube;
  const [c1] = coresDe(clubeVida);
  const F = (peso, tam) => `${peso} ${tam}px Archivo, system-ui, sans-serif`;
  const T = (txt, x, y, f, cor = '#f3f4f6', alin = 'left') => { g.font = f; g.fillStyle = cor; g.textAlign = alin; g.fillText(txt, x, y); };
  const caixa = (x, y, w, h, r, cor) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  // Texto com largura máxima: diminui a fonte até caber e só então corta.
  const Tcabe = (txt, x, y, peso, tam, max, cor = '#f3f4f6', alin = 'left') => {
    let t = tam; g.font = F(peso, t);
    while (g.measureText(txt).width > max && t > tam * 0.62) { t -= 1; g.font = F(peso, t); }
    let s2 = txt; while (g.measureText(s2 + (s2 === txt ? '' : '…')).width > max && s2.length > 3) s2 = s2.slice(0, -1);
    T(s2 === txt ? txt : s2 + '…', x, y, F(peso, t), cor, alin);
  };
  g.fillStyle = '#0b0c10'; g.fillRect(0, 0, W, H);
  const fundo = g.createRadialGradient(140, 140, 40, 140, 140, 1100); fundo.addColorStop(0, c1 + 'aa'); fundo.addColorStop(0.55, c1 + '22'); fundo.addColorStop(1, '#0b0c1000');
  g.fillStyle = fundo; g.fillRect(0, 0, W, H);
  const logo = await imagemArquivo('icones/icone.svg'); if (logo.naturalWidth) g.drawImage(logo, 72, 60, 60, 60);
  T('Rumo ao Estrelato', 150, 102, F(800, 36));
  // Carta: camisa, nome, nota.
  caixa(72, 160, 936, 430, 48, 'rgba(20,22,28,.82)');
  const camisa = await imagemSVG(camisaClube(clubeVida, j.numero, j.sobrenome));
  if (camisa.naturalWidth || camisa.width) g.drawImage(camisa, 100, 200, 340, 364);
  const [a, b, tx] = CORES_NIVEL[nivelNota(n.nota)];
  const gr = g.createLinearGradient(470, 200, 700, 420); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.beginPath(); g.roundRect(470, 200, 220, 230, 36); g.fill();
  T('NOTA', 580, 262, F(700, 28), tx, 'center');
  T(String(n.nota), 580, 392, F(850, 128), tx, 'center');
  const fl = await imagemArquivo(`bandeiras/${M.bandeira(st.paisSelecao)}.png`);
  if (fl.naturalWidth) { g.save(); g.beginPath(); g.roundRect(720, 212, 66, 44, 8); g.clip(); g.drawImage(fl, 720, 212, 66, 44); g.restore(); }
  T(j.pos, 806, 248, F(800, 32), '#b9cfff');
  Tcabe(n.faixa, 720, 320, 800, 40, 262, '#ffc940');
  if (M.TRACOS[j.traco]) Tcabe(M.TRACOS[j.traco].nome, 720, 366, 600, 27, 262, '#c9cfda');
  if (M.ORIGENS[j.origem]) Tcabe(M.ORIGENS[j.origem].nome, 720, 404, 600, 25, 262, '#9fb0c8');
  const ver = st.veredito || M.vereditoImprensa(st);
  Tcabe(ver.titulo, 720, 442, 800, 25, 262, ver.tom === 'bom' ? '#34d399' : ver.tom === 'ruim' ? '#ff8a7a' : '#c9cfda');
  Tcabe(j.sobrenome, 470, 512, 850, 64, 510);
  const esc0 = ESCUDOS[clubeVida]; if (esc0) { const im = await imagemArquivo(esc0.arquivo); if (im.naturalWidth) g.drawImage(im, 470, 534, 40, 40); }
  const laco = M.nivelIdolo(st, clubeVida);
  const rotLaco = laco === 'lenda' ? 'Lenda · ' : laco === 'idolo' ? 'Ídolo · ' : '';
  Tcabe(`${rotLaco}${conta[clubeVida] > 1 ? conta[clubeVida] + ' temporadas' : '1 temporada'} · ${M.CLUBES[clubeVida].nome}`, esc0 ? 520 : 470, 564, laco === 'lenda' || laco === 'idolo' ? 750 : 600, 28, esc0 ? 460 : 510, laco === 'lenda' || laco === 'idolo' ? '#ffc940' : '#c9cfda');
  // Números.
  const nums = [['Jogos', tot.jogos], ...colunas(j.pos).map((c) => [ROT_COL[c][1] === 'Sem sofrer gol' ? 'Sem sofrer' : ROT_COL[c][1], tot[c] || 0]), ['Títulos', st.trofeus.length]];
  nums.forEach(([r, v], k) => { const x = 72 + k * 240; caixa(x, 616, 216, 140, 32, '#14161c'); T(String(v), x + 108, 700, F(850, 60), '#f3f4f6', 'center'); T(r, x + 108, 736, F(600, 25), '#9298a6', 'center'); });
  // Troféus e prêmios.
  const tr = M.contarTrofeus(st); const pr = M.contarPremios(st).filter((p) => ['bola', 'chuteira', 'luva', 'craqueCopa', 'selecaoAno'].includes(p.id));
  const itens = [...pr.filter((p) => p.id === 'bola').map((p) => [TROFEUS['premio:bola']?.arquivo || 'p-bola', p.n, 'Bola de Ouro']),
    ...tr.map((x) => [TROFEUS[chaveTrofeu(x)]?.arquivo || ICONE_TROFEU[x.tipo], x.n, x.comp]),
    ...pr.filter((p) => p.id !== 'bola').map((p) => [TROFEUS[`premio:${p.id}`]?.arquivo || ICONE_PREMIO[p.id], p.n, p.nome])].slice(0, 6);
  const linhasT = Math.max(1, Math.ceil(itens.length / 3));
  const altT = 40 + linhasT * 170;
  caixa(72, 782, 936, altT, 40, '#14161c');
  if (!itens.length) T('Sem títulos, mas com história', W / 2, 782 + altT / 2 + 12, F(600, 34), '#9298a6', 'center');
  for (let k = 0; k < itens.length; k++) {
    const [id, qtd, nomeT] = itens[k]; const col = k % 3, lin = Math.floor(k / 3);
    const colunas = Math.min(3, itens.length); const larg = 900 / colunas;
    const x = 104 + col * larg, y = 812 + lin * 170;
    if (id.includes('/')) { const img = await imagemArquivo(id); if (img.naturalWidth) { const h = 120, w = Math.min(110, img.naturalWidth * h / img.naturalHeight); g.drawImage(img, x + (110 - w) / 2, y, w, h); } }
    else { const img = await imagemSimbolo(id, 110); g.drawImage(img, x, y, 110, 110); }
    T(`${qtd}×`, x + 124, y + 64, F(850, 50), '#ffc940');
    Tcabe(nomeT, x + 124, y + 100, 600, 24, larg - 140, '#9298a6');
  }
  const clubes = [...new Set(st.temporadas.map((t) => t.clube))].slice(0, 9);
  const yEsc = Math.round((782 + altT + 1262) / 2) - 36;
  for (let k = 0; k < clubes.length; k++) { const e = ESCUDOS[clubes[k]]; if (!e) continue; const img = await imagemArquivo(e.arquivo); if (img.naturalWidth) g.drawImage(img, W / 2 - clubes.length * 46 + k * 92 + 10, yEsc, 72, 72); }
  T(location.host || 'rumo ao estrelato', W / 2, 1300, F(600, 26), '#5c6272', 'center');
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
async function compartilhar() {
  aviso('Gerando o cartão…', '', 1600);
  const blob = await gerarCartao();
  const arq = new File([blob], `estrelato-${st.jogador.sobrenome.toLowerCase()}.png`, { type: 'image/png' });
  const texto = `Fiz nota ${st.nota.nota} (${st.nota.faixa}) no Rumo ao Estrelato. Encara o mesmo mundo? ${linkDesafio()}`;
  try { if (navigator.canShare && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq], text: texto }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = arq.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  aviso('Cartão baixado');
}
async function desafiar() {
  const texto = `Encara a minha carreira? Fiz nota ${st.nota.nota}. Mesmo mundo, mesmas chances: ${linkDesafio()}`;
  try { if (navigator.share) { await navigator.share({ text: texto }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(texto); aviso('Link do desafio copiado'); } catch { abrirFolha('Desafio', `<p class="sub">Copie e envie:</p><textarea class="entrada" style="height:120px;font-size:14px;text-transform:none;padding:12px">${esc(texto)}</textarea>`); }
}

// ---------- ações ----------
const acoes = {
  modo: (d) => { prefs.modo = d.modo; gravar(CH.prefs, prefs); telaCapa(true); },
  nova: (d, b) => { if (st && !st.fim && !confirmado(b, 'Toque de novo: a carreira atual será apagada')) return; fecharFolha(); novaCriacao(); },
  'ver-fim': () => telaFim(),
  continuar: () => { mostradas = st.temporadas.length; telaCarreira(); },
  dia: () => novaCriacao({ seed: 'dia-' + hoje(), dia: true, modo: 'normal' }),
  codigo: () => abrirFolha('Desafio', `<p class="sub" style="margin-top:0">Cole o link ou o código que te mandaram.</p><input class="busca" id="cod" autocomplete="off" placeholder="Link ou código" style="background-image:none;padding-left:18px"><button class="btn btn-primario" data-acao="usar-codigo">Jogar neste mundo</button>`),
  'usar-codigo': () => {
    const v = $('#cod').value.trim(); if (!v) return;
    // Aceita o link, a mensagem inteira que foi compartilhada ou só o código.
    const mc = v.match(/[?&]c=([^&\s]+)/); const mm = v.match(/[?&]m=(\w+)/);
    let seed = v; try { if (mc) seed = decodeURIComponent(mc[1]); } catch { seed = mc[1]; }
    const modo = mm && Object.hasOwn(M.MODOS, mm[1]) ? mm[1] : Object.hasOwn(M.MODOS, prefs.modo) ? prefs.modo : 'normal';
    fecharFolha(); novaCriacao({ seed: seed.slice(0, 80), desafio: true, modo });
  },
  'voltar-capa': () => telaCapa(),
  num: (d) => { cri.numero = ((cri.numero - 1 + Number(d.d) + 99) % 99) + 1; $('#v-num').textContent = cri.numero; $('#c-camisa').innerHTML = camisaCriacao(cri); },
  pe: (d) => { cri.pe = d.pe; document.querySelectorAll('[data-acao="pe"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pe === cri.pe)); },
  avancar: () => { if (cri.passo === 0 && cri.sobrenome.trim().length < 2) return; cri.passo++; telaCriacao(); },
  recuar: () => { cri.passo--; telaCriacao(); },
  pais: (d) => { cri.pais = d.p; vibrar(10); document.querySelectorAll('.pais').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === cri.pais)); $('#b-av').disabled = false; },
  pos: (d) => { if (cri.pos !== d.p) cri.traco = null; cri.pos = d.p; vibrar(10); document.querySelectorAll('.pos-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === cri.pos)); $('.pos-legenda').textContent = POSICOES[cri.pos].nome; $('#b-av').disabled = false; },
  traco: (d) => { cri.traco = d.t; vibrar(10); document.querySelectorAll('.traco').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === cri.traco)); $('#b-av').disabled = false; },
  origem: (d) => { cri.origem = d.o; vibrar(10); document.querySelectorAll('.origem').forEach((b) => b.setAttribute('aria-pressed', b.dataset.o === cri.origem)); $('#b-av').disabled = false; },
  comecar: () => comecar(),
  escolher: (d) => escolher(d.i),
  'marcar-oferta': (d, b) => {
    if (b.getAttribute('aria-pressed') === 'true') { escolher(d.i); return; }
    b.closest('.ofertas').querySelectorAll('.oferta').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const cond = b.closest('.dock').querySelector('.cond-txt');
    if (cond) { cond.textContent = b.dataset.cond || ''; cond.hidden = !b.dataset.cond; }
    const c = b.closest('.dock').querySelector('.assinar');
    c.disabled = false; c.dataset.i = d.i; c.textContent = b.dataset.conf;
    c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    vibrar(10);
  },
  'confirmar-oferta': (d) => { if (d.i != null) escolher(d.i); },
  'ajuda-teto': () => aviso('Teto', 'Até onde o seu OVR pode chegar. Cai se ficar no banco.', 5200),
  'aposentar-pedir': (d, b) => { if (confirmado(b, b.closest('.fim-btns') ? 'Toque de novo' : 'Toque de novo para se aposentar')) escolher(d.i); },
  'despedida-pedir': (d, b) => { if (confirmado(b, 'Toque de novo')) escolher(d.i); },
  pular: () => { pulando = true; },
  'ver-bloco': (d) => verBloco(d.i.split(',').map(Number), d.s ? Number(d.s) : undefined),
  'ver-vitrine': () => verVitrine(),
  'ver-mundo': () => verMundo(),
  'ver-menu': () => verMenu(),
  'ver-metas': () => verMetas(),
  fechar: () => fecharFolha(),
  veloc: (d) => { prefs.veloc = d.v; gravar(CH.prefs, prefs); folha.querySelectorAll('[data-acao="veloc"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === prefs.veloc)); },
  'ir-capa': () => { fecharFolha(); $('.dock')?.remove(); document.documentElement.style.setProperty('--dock', '0px'); telaCapa(); },
  desistir: (d, b) => {
    if (!confirmado(b, 'Toque de novo para abandonar')) return;
    st = null; localStorage.removeItem(CH.carreira); fecharFolha(); $('.dock')?.remove(); document.documentElement.style.setProperty('--dock', '0px'); telaCapa();
  },
  compartilhar: () => compartilhar(),
  desafiar: () => desafiar(),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-acao]');
  if (!b) { if (e.target === folha) fecharFolha(); return; }
  const f = acoes[b.dataset.acao];
  if (f) f(b.dataset, b);
});
document.addEventListener('keydown', (e) => {
  if (folha.hidden) return;
  if (e.key === 'Escape') { fecharFolha(); return; }
  if (e.key !== 'Tab') return;
  // Com a janela aberta, o Tab circula só dentro dela.
  const focaveis = [...folha.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent !== null);
  if (!focaveis.length) return;
  const [primeiro, ultimo] = [focaveis[0], focaveis[focaveis.length - 1]];
  if (!folha.contains(document.activeElement)) { e.preventDefault(); primeiro.focus(); }
  else if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
});

// ---------- início ----------
async function iniciar() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  const json = (u) => fetch(u).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  [ESCUDOS, TROFEUS, CORES] = await Promise.all([json('escudos/indice.json'), json('trofeus/indice.json'), json('escudos/cores.json')]);
  st = ler(CH.carreira, null);
  if (st && st.v !== M.VERSAO) st = null;
  if (st) mostradas = st.temporadas.length;
  // Carreira que terminou enquanto a página estava fechada: registra agora.
  if (st && st.fim && !st.ui?.registrado) { checarMetas(true); registrarFim(); salvar(); }
  const q = new URLSearchParams(location.search);
  if (q.get('c')) {
    const modo = Object.hasOwn(M.MODOS, q.get('m') || '') ? q.get('m') : 'normal';
    history.replaceState(null, '', location.pathname);
    return novaCriacao({ seed: q.get('c').slice(0, 80), desafio: true, modo });
  }
  telaCapa();
}
if (location.hash === '#teste') window.__teste = { abrir: (x) => { st = x; mostradas = x.temporadas.length; telaCarreira(); }, criar: () => novaCriacao(), momento: (m) => jogarMomento(m), camisa: (id, n, nome) => camisaClube(id, n, nome), usarCarreira: (x) => { st = x; }, gerarCartao: async () => { const b = await gerarCartao(); return new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }); } };
iniciar();
