// Baixa os escudos dos clubes (Wikidata/Commons ou Wikipédia em inglês) e as bandeiras (flagcdn).
// Uso: node ferramentas/baixar-escudos.mjs          (pula o que já existe)
//      node ferramentas/baixar-escudos.mjs --forcar  (baixa tudo de novo)
// Gera escudos/indice.json e CREDITOS.md.
//
// As APIs da Wikimedia limitam clientes anônimos por minuto, então as consultas vão em lotes
// de até 50 títulos, no máximo 3 requisições simultâneas, com pausa por servidor e respeito
// ao Retry-After quando vem 429.

import { LIGAS, PAISES } from '../dados.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR_ESC = path.join(RAIZ, 'escudos');
const DIR_BAND = path.join(RAIZ, 'bandeiras');
const INDICE = path.join(DIR_ESC, 'indice.json');
const UA = 'PeloteiroCarreira/1.0 (jogo de futebol sem fins lucrativos)';
const LARGURA = 160;
const MAX_SIMULTANEAS = 3;
const LOTE = 50;
const FORCAR = process.argv.includes('--forcar');

// Exceções por slug. Campos possíveis:
//   titulo: título da Wikipédia em inglês a usar no lugar do de dados.js
//   arquivo: nome de arquivo exato (sem "File:") a usar como escudo
//   fonte: 'commons' | 'enwiki' (de onde vem o arquivo indicado em "arquivo"; padrão commons)
//   semLogoWikidata: true para ignorar o P154 (logo antigo ou errado no Wikidata)
//   refazer: true para baixar de novo mesmo que já exista
const EXCECOES = {
  'liverpool-eng': { semLogoWikidata: true }, // P154 é só o letreiro "L.F.C."
  'sporting-por': { semLogoWikidata: true },  // P154 é o primeiro símbolo histórico do clube
};

const PAIS_EN = {
  BRA: 'Brazil', ARG: 'Argentina', URU: 'Uruguay', COL: 'Colombia', CHI: 'Chile', PAR: 'Paraguay',
  ECU: 'Ecuador', PER: 'Peru', BOL: 'Bolivia', VEN: 'Venezuela', MEX: 'Mexico', USA: 'United States',
  CAN: 'Canada', ENG: 'England', ESP: 'Spain', FRA: 'France', GER: 'Germany', ITA: 'Italy',
  POR: 'Portugal', NED: 'Netherlands', BEL: 'Belgium', CRO: 'Croatia', TUR: 'Turkey', SUI: 'Switzerland',
  AUT: 'Austria', SCO: 'Scotland', GRE: 'Greece', KSA: 'Saudi Arabia', JPN: 'Japan',
};

// Itens do Wikidata aceitos como clube (P31 direto ou P279 um nível acima).
// Q476028 clube de futebol; Q847017 clube esportivo; Q2367225 clube poliesportivo; Q103229495 time de futebol feminino.
const CLASSES_CLUBE = new Set(['Q476028', 'Q847017', 'Q2367225', 'Q103229495', 'Q15944511']);

export function slug(nome, pais) {
  const base = nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return base + '-' + pais.toLowerCase();
}

// ---------- rede ----------
let ativas = 0;
const fila = [];
function limitar(fn) {
  return new Promise((ok, erro) => {
    const rodar = async () => {
      ativas++;
      try { ok(await fn()); } catch (e) { erro(e); } finally {
        ativas--;
        if (fila.length) fila.shift()();
      }
    };
    if (ativas < MAX_SIMULTANEAS) rodar(); else fila.push(rodar);
  });
}
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// Intervalo mínimo entre requisições por servidor; cresce quando o servidor devolve 429.
const ritmo = new Map(); // host -> { intervalo, proxima }
async function vez(host) {
  const r = ritmo.get(host) || { intervalo: host.includes('wiki') ? 400 : 50, proxima: 0 };
  ritmo.set(host, r);
  const agora = Date.now();
  const quando = Math.max(agora, r.proxima);
  r.proxima = quando + r.intervalo;
  if (quando > agora) await esperar(quando - agora);
}

async function buscar(url, tipo = 'json') {
  const host = new URL(url).host;
  for (let tentativa = 0; tentativa < 8; tentativa++) {
    await vez(host);
    const r = await limitar(() => fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } }));
    if (r.status === 429 || r.status >= 500) {
      const ra = Number(r.headers.get('retry-after'));
      const espera = (ra > 0 ? ra * 1000 : 5000 * 2 ** tentativa) + 500;
      const rt = ritmo.get(host);
      rt.intervalo = Math.min(rt.intervalo * 2, 7000);
      rt.proxima = Math.max(rt.proxima, Date.now() + espera);
      console.warn(`  ${r.status} em ${host}; aguardando ${Math.round(espera / 1000)} s (intervalo agora ${rt.intervalo} ms)`);
      await r.arrayBuffer().catch(() => {});
      continue;
    }
    if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
    if (tipo === 'json') return r.json();
    return { buf: Buffer.from(await r.arrayBuffer()), tipo: r.headers.get('content-type') || '' };
  }
  throw new Error(`desisti depois de 8 tentativas: ${url}`);
}

const api = (host, params) => buscar(`https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', ...params }));
const emLotes = (lista, n = LOTE) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));

// ---------- Wikipédia / Wikidata ----------
// Devolve Map(tituloPedido -> {titulo, qid, imagem} | null)
async function paginasEn(titulos) {
  const res = new Map();
  for (const lote of emLotes([...new Set(titulos)])) {
    const d = await api('en.wikipedia.org', {
      action: 'query', titles: lote.join('|'), redirects: '1', prop: 'pageprops|pageimages', piprop: 'name', pilicense: 'any', pilimit: 'max',
    });
    const q = d.query || {};
    const norm = new Map((q.normalized || []).map((x) => [x.from, x.to]));
    const redir = new Map((q.redirects || []).map((x) => [x.from, x.to]));
    const porTitulo = new Map((q.pages || []).map((p) => [p.title, p]));
    for (const t of lote) {
      let final = norm.get(t) || t;
      final = redir.get(final) || final;
      const p = porTitulo.get(final);
      res.set(t, !p || p.missing || p.invalid ? null : {
        titulo: p.title,
        qid: p.pageprops?.wikibase_item || null,
        imagem: p.pageimage || p.pageprops?.page_image || p.pageprops?.page_image_free || null,
      });
    }
  }
  return res;
}

const cacheEntidades = new Map();
async function entidades(qids) {
  const faltam = [...new Set(qids)].filter((q) => q && !cacheEntidades.has(q));
  for (const lote of emLotes(faltam)) {
    const d = await api('www.wikidata.org', { action: 'wbgetentities', ids: lote.join('|'), props: 'claims' });
    for (const q of lote) cacheEntidades.set(q, d.entities?.[q] || null);
  }
}

function valores(e, prop) {
  return (e?.claims?.[prop] || []).filter((c) => c.mainsnak?.datavalue && c.rank !== 'deprecated');
}

function logoWikidata(e) {
  const cs = valores(e, 'P154');
  if (!cs.length) return null;
  const atuais = cs.filter((c) => !c.qualifiers?.P582);
  const pref = cs.find((c) => c.rank === 'preferred') || atuais[atuais.length - 1] || cs[cs.length - 1];
  return pref.mainsnak.datavalue.value;
}

async function ehClube(qid) {
  await entidades([qid]);
  const p31 = valores(cacheEntidades.get(qid), 'P31').map((c) => c.mainsnak.datavalue.value.id);
  if (p31.some((q) => CLASSES_CLUBE.has(q))) return true;
  await entidades(p31);
  return p31.some((q) => valores(cacheEntidades.get(q), 'P279').some((c) => CLASSES_CLUBE.has(c.mainsnak.datavalue.value.id)));
}

async function buscarPagina(nome, pais) {
  const d = await api('en.wikipedia.org', {
    action: 'query', list: 'search', srsearch: `${nome} football club ${PAIS_EN[pais] || ''}`, srlimit: '1',
  });
  const r = d.query?.search?.[0];
  if (!r) return null;
  const p = (await paginasEn([r.title])).get(r.title);
  if (!p?.qid || !(await ehClube(p.qid))) return null;
  return p;
}

const limparHtml = (s) => (s || '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

// Devolve Map(arquivo -> {url, licenca, autor} | null)
async function infoArquivos(host, arquivos) {
  const res = new Map();
  for (const lote of emLotes([...new Set(arquivos)])) {
    const d = await api(host, {
      action: 'query', titles: lote.map((a) => 'File:' + a).join('|'), prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime', iiurlwidth: String(LARGURA), iiextmetadatafilter: 'LicenseShortName|Artist',
    });
    const q = d.query || {};
    const norm = new Map((q.normalized || []).map((x) => [x.from, x.to]));
    const porTitulo = new Map((q.pages || []).map((p) => [p.title, p]));
    for (const a of lote) {
      const t = 'File:' + a;
      const ii = porTitulo.get(norm.get(t) || t)?.imageinfo?.[0];
      res.set(a, ii ? {
        url: ii.thumburl || ii.url,
        licenca: limparHtml(ii.extmetadata?.LicenseShortName?.value),
        autor: limparHtml(ii.extmetadata?.Artist?.value),
      } : null);
    }
  }
  return res;
}

function arquivoSuspeito(nome) {
  return /stadium|estadio|estádio|stadion|stade|arena|team|squad|players|\.jpe?g$/i.test(nome);
}
const temMiniaturaPng = (nome) => /\.(svg|png)$/i.test(nome);

// Reduz para LARGURA px e passa para paleta de 256 cores com Pillow, se houver
// (a API arredonda a miniatura para 250 px; a paleta deixa o PNG cerca de 4x menor).
function reduzir(arq) {
  const cod = [
    'import sys', 'from PIL import Image', 'p=sys.argv[1];w=int(sys.argv[2])', 'im=Image.open(p)',
    "if im.width>w or im.mode!='P':",
    "  im=im.convert('RGBA')",
    '  if im.width>w: im=im.resize((w,max(1,round(im.height*w/im.width))),Image.LANCZOS)',
    '  im.quantize(256,method=Image.Quantize.FASTOCTREE).save(p,optimize=True)',
  ].join('\n');
  for (const py of ['python', 'python3', 'py']) {
    const r = spawnSync(py, ['-I', '-c', cod, arq, String(LARGURA)], { encoding: 'utf8' });
    if (r.status === 0) return true;
    if (r.error?.code !== 'ENOENT') return false;
  }
  return false;
}

function extensao(url, tipo) {
  const m = url.split('?')[0].match(/\.(png|jpe?g|gif|webp)$/i);
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
  if (/png/.test(tipo)) return 'png';
  if (/jpe?g/.test(tipo)) return 'jpg';
  return 'png';
}

// ---------- principal: clubes ----------
fs.mkdirSync(DIR_ESC, { recursive: true });
fs.mkdirSync(DIR_BAND, { recursive: true });

const indiceAntigo = fs.existsSync(INDICE) ? JSON.parse(fs.readFileSync(INDICE, 'utf8')) : {};
const indice = {};
const faltaram = [];
const trocas = [];
const avisos = [];

const clubes = [];
for (const l of LIGAS) for (const [nome, , titulo] of l.clubes) {
  const s = slug(nome, l.pais);
  const exc = EXCECOES[s] || {};
  const antigo = indiceAntigo[s];
  if (!FORCAR && !exc.refazer && antigo && fs.existsSync(path.join(RAIZ, antigo.arquivo))) { indice[s] = antigo; continue; }
  clubes.push({ s, nome, pais: l.pais, titulo: exc.titulo || titulo, exc });
}
console.log(`${clubes.length} clubes a processar (${Object.keys(indice).length} já prontos)`);

// a) páginas
const pags = await paginasEn(clubes.map((c) => c.titulo));
for (const c of clubes) c.pag = pags.get(c.titulo);
// b) busca para as páginas inexistentes
for (const c of clubes.filter((c) => !c.pag && !c.exc.arquivo)) {
  try {
    c.pag = await buscarPagina(c.nome, c.pais);
    if (c.pag) trocas.push(`${c.s}: "${c.titulo}" -> "${c.pag.titulo}"`);
  } catch (e) { avisos.push(`${c.s}: busca falhou (${e.message})`); }
}
// c) logo no Wikidata
await entidades(clubes.map((c) => c.pag?.qid).filter(Boolean));
for (const c of clubes) {
  if (c.exc.arquivo) { c.arquivo = c.exc.arquivo; c.fonte = c.exc.fonte || 'commons'; continue; }
  if (!c.pag) { faltaram.push(`${c.s} (página não encontrada: ${c.titulo})`); continue; }
  let logo = !c.exc.semLogoWikidata && c.pag.qid ? logoWikidata(cacheEntidades.get(c.pag.qid)) : null;
  const imgOk = c.pag.imagem && !arquivoSuspeito(c.pag.imagem) ? c.pag.imagem : null;
  // O P154 às vezes aponta para foto (jogo, torcida) ou para formato que não gera miniatura PNG.
  if (logo && arquivoSuspeito(logo) && !/logo|escudo|emblem|crest|badge|brasão|wappen|scudetto/i.test(logo)) {
    avisos.push(`${c.s}: logo do Wikidata ignorado, parece foto (${logo})`);
    logo = null;
  }
  if (logo && /wordmark|text logo|temporary/i.test(logo)) {
    avisos.push(`${c.s}: logo do Wikidata é só o nome escrito (${logo}); tentei a imagem da página`);
    if (imgOk) logo = null;
  }
  if (logo && !temMiniaturaPng(logo) && imgOk && temMiniaturaPng(imgOk)) {
    avisos.push(`${c.s}: logo do Wikidata em formato sem PNG (${logo}); usei a imagem da página (${imgOk})`);
    logo = null;
  }
  if (logo) { c.arquivo = logo; c.fonte = 'commons'; continue; }
  // d) imagem da página da Wikipédia em inglês
  if (imgOk) { c.arquivo = imgOk; c.fonte = 'enwiki'; continue; }
  if (c.pag.imagem) avisos.push(`${c.s}: imagem da página ignorada (${c.pag.imagem})`);
  faltaram.push(`${c.s} (sem logo no Wikidata nem imagem aproveitável em "${c.pag.titulo}")`);
}
const comArquivo = clubes.filter((c) => c.arquivo);
const infos = {
  commons: await infoArquivos('commons.wikimedia.org', comArquivo.filter((c) => c.fonte === 'commons').map((c) => c.arquivo)),
  enwiki: await infoArquivos('en.wikipedia.org', comArquivo.filter((c) => c.fonte === 'enwiki').map((c) => c.arquivo)),
};

// e) baixar miniaturas
await Promise.all(comArquivo.map(async (c) => {
  const info = infos[c.fonte].get(c.arquivo);
  if (!info) { faltaram.push(`${c.s} (arquivo sem imageinfo: ${c.arquivo})`); return; }
  try {
    const { buf, tipo } = await buscar(info.url, 'bin');
    const ext = extensao(info.url, tipo);
    const rel = `escudos/${c.s}.${ext}`;
    for (const e of ['png', 'jpg', 'gif', 'webp']) {
      const velho = path.join(DIR_ESC, `${c.s}.${e}`);
      if (e !== ext && fs.existsSync(velho)) fs.unlinkSync(velho);
    }
    fs.writeFileSync(path.join(RAIZ, rel), buf);
    if (ext !== 'png') avisos.push(`${c.s}: miniatura veio como ${ext} (${c.arquivo})`);
    else reduzir(path.join(RAIZ, rel));
    indice[c.s] = {
      arquivo: rel,
      pagina: c.pag?.titulo || c.titulo,
      fonte: c.fonte,
      licenca: c.fonte === 'enwiki' ? 'não livre (uso para identificação)' : (info.licenca || 'ver página do arquivo'),
      autor: info.autor || '',
      arquivoOrigem: c.arquivo,
    };
    console.log(`ok  ${c.s}  [${c.fonte}] ${c.arquivo}`);
  } catch (e) { faltaram.push(`${c.s} (erro ao baixar: ${e.message})`); }
}));

// ---------- bandeiras ----------
const codigos = [...new Set(Object.values(PAISES).map((p) => p[1]))];
let bandNovas = 0;
await Promise.all(codigos.map(async (c) => {
  const dest = path.join(DIR_BAND, `${c}.png`);
  if (!FORCAR && fs.existsSync(dest)) return;
  try {
    const { buf } = await buscar(`https://flagcdn.com/w80/${c}.png`, 'bin');
    fs.writeFileSync(dest, buf);
    bandNovas++;
  } catch (e) { avisos.push(`bandeira ${c}: ${e.message}`); }
}));

// ---------- índice e créditos ----------
const ordenado = Object.fromEntries(Object.keys(indice).sort().map((k) => [k, indice[k]]));
fs.writeFileSync(INDICE, JSON.stringify(ordenado, null, 1) + '\n', 'utf8');

const esc = (t) => String(t || '').replace(/\|/g, '\\|');
const linhas = [
  '# Créditos',
  '',
  'Escudos e nomes dos clubes são marcas dos respectivos clubes, usados só para identificação. O jogo não é afiliado a nenhum clube, liga ou federação.',
  '',
  '## Bandeiras',
  '',
  'Bandeiras nacionais de [flagcdn](https://flagcdn.com) (domínio público).',
  '',
  '## Escudos',
  '',
  'Origem **commons**: Wikimedia Commons, pelo logotipo (P154) do Wikidata, com a licença do próprio arquivo. Origem **enwiki**: imagem do artigo da Wikipédia em inglês, em geral arquivo não livre, usado só para identificar o clube.',
];
for (const l of LIGAS) {
  const doLiga = l.clubes.map(([nome]) => [nome, indice[slug(nome, l.pais)]]).filter(([, e]) => e);
  if (!doLiga.length) continue;
  linhas.push('', `### ${l.nome || l.id} (${l.pais})`, '', '| Clube | Origem | Arquivo | Licença | Autor |', '|---|---|---|---|---|');
  for (const [nome, e] of doLiga) {
    const host = e.fonte === 'commons' ? 'commons.wikimedia.org' : 'en.wikipedia.org';
    const link = `[${e.arquivoOrigem}](https://${host}/wiki/File:${encodeURIComponent(e.arquivoOrigem.replace(/ /g, '_'))})`;
    linhas.push(`| ${esc(nome)} | ${e.fonte} | ${esc(link)} | ${esc(e.licenca)} | ${esc(e.autor) || '—'} |`);
  }
}
linhas.push('');
fs.writeFileSync(path.join(RAIZ, 'CREDITOS.md'), linhas.join('\n'), 'utf8');

// ---------- resumo ----------
const total = LIGAS.reduce((a, l) => a + l.clubes.length, 0);
const porFonte = Object.values(indice).reduce((a, e) => ((a[e.fonte] = (a[e.fonte] || 0) + 1), a), {});
console.log(`\nEscudos: ${Object.keys(indice).length} de ${total}`, porFonte);
console.log(`Bandeiras: ${codigos.length} códigos, ${bandNovas} baixadas agora`);
if (trocas.length) console.log('\nTrocas de página por busca:\n  ' + trocas.join('\n  '));
if (faltaram.length) console.log('\nFaltaram:\n  ' + faltaram.join('\n  '));
if (avisos.length) console.log('\nAvisos:\n  ' + avisos.join('\n  '));
