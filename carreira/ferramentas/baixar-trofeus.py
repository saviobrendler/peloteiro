# Gera os troféus do jogo como ilustrações vetoriais chapadas (SVG): baixa uma imagem do troféu real
# (Wikimedia Commons ou, sem imagem livre, Wikipédia em inglês), tira o fundo, separa de 2 a 4 tons com
# k-means nas cores reais, vetoriza cada tom com potrace e grava trofeus/<slug>.svg.
# Gera trofeus/indice.json e reescreve a seção "## Troféus" no fim de CREDITOS.md.
#
# Requisitos: Python 3.10+ e pip install "rembg[cpu]" pillow scipy scikit-image scikit-learn potracer resvg-py
# (resvg-py só para a folha de contato).
# O modelo do rembg é baixado uma vez para ~/.u2net na primeira execução.
#
# Uso: python ferramentas/baixar-trofeus.py            (processa tudo; reaproveita os originais já baixados)
#      python ferramentas/baixar-trofeus.py --so liga:BRA1 copa:FA Cup   (só essas chaves)
#      python ferramentas/baixar-trofeus.py --folha folha.png             (também monta uma folha de contato)
#
# A escolha de cada foto foi feita à mão, olhando o resultado (ver ESCOLHAS abaixo). Itens sem foto boa
# ficam fora do índice e o jogo usa o desenho próprio como reserva.
#
# Limites da Wikimedia: consultas em lote (até 50 títulos), uma requisição por vez com intervalo mínimo,
# respeito ao Retry-After em 429, User-Agent sem dados pessoais.

import io, json, os, re, sys, tempfile, time, unicodedata, urllib.error, urllib.parse, urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
DIR_SAIDA = RAIZ / 'trofeus'
INDICE = DIR_SAIDA / 'indice.json'
LISTA = RAIZ / 'ferramentas' / 'trofeus-lista.json'
CREDITOS = RAIZ / 'CREDITOS.md'
CACHE = Path(tempfile.gettempdir()) / 'peloteiro-trofeus-originais'
UA = 'PeloteiroCarreira/1.0 (jogo de futebol sem fins lucrativos)'
API = {'commons': 'https://commons.wikimedia.org/w/api.php', 'enwiki': 'https://en.wikipedia.org/w/api.php'}
PAGINA = {'commons': 'https://commons.wikimedia.org/wiki/File:', 'enwiki': 'https://en.wikipedia.org/wiki/File:'}
ALTURA = 480          # altura de trabalho do recorte antes de vetorizar
LARGURA_FONTE = 1280  # largura padrão de miniatura da Wikimedia (evita gerar tamanhos novos no servidor)
INTERVALO = {'upload.wikimedia.org': 3.0}  # segundos entre requisições ao mesmo servidor (padrão 1 s)
NAO_LIVRE = 'não livre (uso para identificação)'

# Escolha por chave. Campos:
#   arquivo: nome do arquivo (sem "File:")
#   fonte:   'commons' (padrão) ou 'enwiki' (arquivo local da Wikipédia em inglês, em geral não livre)
#   corte:   (esq, topo, dir, baixo) em frações da imagem original, aplicado antes de remover o fundo
#   modelo:  modelo do rembg (padrão MODELO)
#   alfa:    True se o arquivo já tem fundo transparente (não passa pelo rembg)
#   partes:  quantos pedaços separados manter (padrão 1: só o maior objeto)
#   fundo:   'preto' quando o arquivo já vem recortado sobre preto chapado (usa o preto como máscara, sem rembg)
#   apagar:  lista de retângulos (frações da imagem original) a deixar transparentes (mãos, pessoas)
#   linhas:  lista de ((x0, y0), (x1, y1), espessura) em frações, para apagar fios/suportes finos
#   metal:   ouro, prata ou bronze (cor do corpo do troféu real)
#   base:    (início, tipo) base escura ou de madeira, com corte horizontal na fração da altura indicada
#   verdes:  "auto" para as faixas verdes da Copa do Mundo
#   sem_cores: cores tiradas da silhueta antes de alisar (fitas vermelhas/azuis)
#   fecho, liso, furo_min, pedaco_min, tolerancia: ajustes do alisamento do contorno
#   largura: largura da miniatura a baixar (padrão LARGURA_FONTE), para fotos em que o troféu é pequeno
ESCOLHAS = {
    'liga:BRA1': {'arquivo': 'BrasileiraoA2014-.png', 'metal': 'ouro'},
    'copa:Copa do Brasil': {'arquivo': '12.11.2025 - Troféu Copa do Brasil - Flamengo (2).jpg', 'corte': (0.25, 0, 0.92, 1),
                            'largura': 1920, 'metal': 'prata'},
    'liga:BRA2': {'arquivo': 'BrasileiraoB2014-.png', 'metal': 'prata'},
    'liga:ARG1': {'arquivo': 'Copa liga profesional trofeo.png', 'fonte': 'enwiki', 'fundo': 'preto', 'metal': 'prata'},
    'liga:URU1': {'arquivo': 'Silueta trofeo Campeonato Uruguayo.png', 'metal': 'prata', 'base': (0.72, 'escura')},
    'liga:COL1': {'arquivo': 'PrimeraA2020-.png', 'metal': 'ouro'},
    'liga:CHI1': {'arquivo': 'Trofeo Primera División Chile.png', 'fundo': 'preto', 'metal': 'prata',
                  'sem_cores': ['vermelho'], 'base': (0.82, 'madeira')},
    'liga:PAR1': {'arquivo': 'CopaDePrimeraAPF2016-.png', 'metal': 'ouro', 'base': (0.89, 'escura')},
    'liga:ECU1': {'arquivo': 'Football of Ecuador - LigaPro Trophy.svg', 'metal': 'prata'},
    'liga:PER1': {'arquivo': 'Trofeoperu.svg', 'metal': 'prata'},
    'liga:MEX1': {'arquivo': 'Liga MX Trophy.jpg', 'metal': 'prata', 'base': (0.84, 'escura')},
    'liga:MLS': {'arquivo': 'Philip F. Anschutz Trophy (updated).jpg', 'fonte': 'enwiki', 'metal': 'prata'},
    'copa:US Open Cup': {'arquivo': 'Lamarhunt.png', 'metal': 'prata'},
    'liga:ENG1': {'arquivo': 'Premier league trophy icon.png', 'metal': 'prata'},
    'copa:FA Cup': {'arquivo': 'FA Cup.png', 'metal': 'prata'},
    'liga:ENG2': {'arquivo': 'Football league championship cup.svg', 'metal': 'prata'},
    'liga:ESP1': {'arquivo': 'Trofeo de La Liga 9900.jpg', 'metal': 'prata', 'base': (0.6, 'escura'), 'furo_min': 0.05},
    'copa:Copa do Rei': {'arquivo': 'Copa del Rey 2010.jpg', 'corte': (0.2, 0.02, 0.76, 0.95),
                         'apagar': [(0.2, 0, 0.4, 0.115)], 'metal': 'prata', 'base': (0.7, 'escura'), 'furo_min': 0.05},
    'liga:ITA1': {'arquivo': 'Coppa Campioni d’Italia.jpg', 'metal': 'ouro'},
    'copa:Coppa Italia': {'arquivo': 'Coppa Italia trophy icon.jpg', 'metal': 'ouro'},
    'liga:GER1': {'arquivo': 'Meisterschale.png', 'metal': 'prata'},
    'copa:Copa da Alemanha': {'arquivo': '2018-09-17 Eintracht Frankfurt Golf Open DFB Pokal-8909.jpg', 'metal': 'ouro'},
    'liga:FRA1': {'arquivo': 'Ligue 1 Trophy 2024.png', 'fundo': 'preto', 'corte': (0.07, 0.016, 0.95, 0.967),
                  'metal': 'ouro', 'furo_min': 0.05},  # o corte tira a moldura branca do arquivo
    'copa:Copa da França': {'arquivo': 'Coupe de France trophy.png', 'metal': 'prata'},
    'copa:Taça de Portugal': {'arquivo': 'Taça de Portugal Trophy.png', 'metal': 'prata', 'base': (0.72, 'madeira')},
    'liga:NED1': {'arquivo': 'Landskampioen Schaal.png', 'metal': 'prata'},
    'copa:Copa da Holanda': {'arquivo': 'KNVB Trophy.png', 'metal': 'prata'},
    'liga:TUR1': {'arquivo': 'Spor Toto Süper Lig 2018-2019 Sezonu Kupası.jpg', 'corte': (0.3, 0.05, 0.95, 0.475),
                  'metal': 'prata'},
    'copa:Copa da Turquia': {'arquivo': '2010-11 Turkish Cup.jpg', 'metal': 'prata'},
    'copa:Copa da Escócia': {'arquivo': 'Scottish cup.jpg', 'metal': 'prata'},
    'liga:AUT1': {'arquivo': 'Österreichischer Meisterteller 1.JPG', 'metal': 'ouro'},
    'copa:Copa da Áustria': {'arquivo': 'ÖFB-Cup seit 2004.jpg', 'metal': 'prata'},
    'liga:GRE1': {'arquivo': 'Greece Super League.svg', 'metal': 'prata'},
    'copa:Copa do Rei Saudita': {'arquivo': 'كأس خادم الحرمين الشريفين.png', 'metal': 'ouro'},
    'comp:Champions League': {'arquivo': 'Trofeo UEFA Champions League.jpg', 'metal': 'prata'},
    'comp:Europa League': {'arquivo': 'Europa league trophy.jpg', 'apagar': [(0, 0, 0.47, 1), (0.47, 0, 1, 0.345)],
                           'metal': 'prata'},
    'comp:Libertadores': {'arquivo': 'Troféu da Copa Libertadores no Allianz Parque em 2016.jpg',
                          'corte': (0.3, 0.07, 0.68, 0.70), 'metal': 'prata', 'base': (0.62, 'madeira')},
    'comp:Sul-Americana': {'arquivo': 'CopaSulamericana2002-.png', 'metal': 'prata', 'base': (0.8, 'escura'), 'furo_min': 0.004},
    'comp:Copa do Mundo de Clubes da FIFA': {'arquivo': 'CWC Trophy 2025.png', 'metal': 'ouro', 'base': (0.8, 'escura')},
    'comp:Copa do Mundo': {'arquivo': 'FIFA World Cup Trophy at National Football Museum, Manchester 02.jpg',
                           'metal': 'ouro', 'verdes': 'auto'},
    'comp:Eurocopa': {'arquivo': 'Coupe Henri Delaunay 2017.jpg', 'metal': 'prata'},
    'comp:Copa América': {'arquivo': 'Copa america trofeo.jpg', 'metal': 'prata', 'base': (0.8, 'escura')},
    'comp:Copa Ouro': {'arquivo': 'CONCACAF - Gold Cup.svg', 'metal': 'ouro'},
    'comp:Copa da Ásia': {'arquivo': 'Asian cup trophy 2019-.png', 'metal': 'prata'},
    'comp:Copa Africana de Nações': {'arquivo': 'Trophée CAN (1).jpg', 'corte': (0.25, 0.08, 0.45, 0.455),
                                     'largura': 3840, 'metal': 'ouro'},
    'comp:Ouro Olímpico': {'arquivo': 'Gold medal.svg', 'metal': 'ouro'},
    'premio:bola': {'arquivo': "Zinedine Zidane's 1998 Ballon d'Or trophy, Real Madrid Museum, Santiago Bernabéu, Madrid, "
                               "Spain (Ank Kumar, Infosys Limited) 01.jpg",
                    'metal': 'ouro', 'base': (0.64, 'escura')},
    'premio:chuteira': {'arquivo': '2011 ESM European Golden Shoe Award CR7 Museum.jpg', 'metal': 'ouro', 'fecho': 0.01, 'liso': 0.007},
}

MODELO = 'isnet-general-use'


def slug(chave):
    s = unicodedata.normalize('NFD', chave)
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


# ---------- rede ----------
_ultimo = {}


def baixar(url, binario=True):
    host = urllib.parse.urlparse(url).netloc
    for tentativa in range(8):
        espera = _ultimo.get(host, 0) + INTERVALO.get(host, 1.0) - time.time()
        if espera > 0:
            time.sleep(espera)
        _ultimo[host] = time.time()
        req = urllib.request.Request(url, headers={'User-Agent': UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                dados = r.read()
            return dados if binario else json.loads(dados)
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                ra = e.headers.get('Retry-After')
                t = int(ra) if ra and ra.isdigit() else min(120, 10 * 2 ** tentativa)
                print(f'  HTTP {e.code}; esperando {t}s', flush=True)
                time.sleep(t)
                continue
            raise
        except (urllib.error.URLError, TimeoutError) as e:
            print(f'  rede: {e}; tentando de novo', flush=True)
            time.sleep(5 * (tentativa + 1))
    raise RuntimeError('desisti de ' + url)


def limpar_html(s):
    s = re.sub(r'<[^>]+>', '', s or '')
    s = s.replace('&amp;', '&').replace('&#039;', "'").replace('&quot;', '"').replace('&nbsp;', ' ')
    return re.sub(r'\s+', ' ', s).strip()


def info_em_lote(fonte, arquivos):
    """imageinfo + extmetadata de até 50 arquivos por requisição."""
    saida = {}
    arquivos = sorted(set(arquivos))
    for i in range(0, len(arquivos), 50):
        lote = arquivos[i:i + 50]
        q = {'action': 'query', 'format': 'json', 'formatversion': '2', 'prop': 'imageinfo',
             'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': LARGURA_FONTE,
             'iiextmetadatafilter': 'LicenseShortName|Artist|Credit|UsageTerms|NonFree',
             'titles': '|'.join('File:' + a for a in lote)}
        r = baixar(API[fonte] + '?' + urllib.parse.urlencode(q), binario=False)
        norm = {n['to']: n['from'] for n in r.get('query', {}).get('normalized', [])}
        for p in r.get('query', {}).get('pages', []):
            if p.get('missing') and not p.get('imageinfo'):
                continue
            ii = (p.get('imageinfo') or [{}])[0]
            md = ii.get('extmetadata') or {}
            titulo = norm.get(p['title'], p['title'])[5:]
            saida[titulo] = {
                'repo': p.get('imagerepository', ''),
                'url': ii.get('url'), 'thumb': ii.get('thumburl'), 'w': ii.get('width'), 'h': ii.get('height'),
                'licenca': limpar_html((md.get('LicenseShortName') or {}).get('value')),
                'autor': limpar_html((md.get('Artist') or {}).get('value')),
                'naoLivre': bool((md.get('NonFree') or {}).get('value')),
                'pagina': ii.get('descriptionurl'),
            }
    return saida


# ---------- imagem ----------
_sessao = {}


def remover_fundo(img, modelo):
    from rembg import new_session, remove
    if modelo not in _sessao:
        _sessao[modelo] = new_session(modelo)
    return remove(img, session=_sessao[modelo], post_process_mask=True)


def tem_transparencia(img):
    if img.mode not in ('RGBA', 'LA', 'PA'):
        return False
    a = np.asarray(img.getchannel('A'))
    return (a < 128).mean() > 0.03


def chave_preta(img):
    """Para arquivos já recortados sobre preto chapado: o que é quase preto vira transparente."""
    from scipy import ndimage
    rgb = np.asarray(img).astype(np.float32)
    v = rgb.max(axis=2)
    alfa = np.clip((v - 10) / 22, 0, 1)           # 10 ou menos: fundo; 32 ou mais: opaco
    alfa = ndimage.uniform_filter(alfa, 2)
    saida = img.convert('RGBA')
    saida.putalpha(Image.fromarray((alfa * 255).astype(np.uint8)))
    return saida


def limpar_alfa(img, partes):
    """Mantém só os maiores pedaços opacos (tira restos de fundo soltos) e zera semitransparência fraca."""
    from scipy import ndimage
    a = np.array(img.getchannel('A'))
    a[a < 24] = 0
    rot, n = ndimage.label(a > 96)
    if n > 1:
        tam = ndimage.sum(np.ones_like(a), rot, index=range(1, n + 1))
        manter = set((np.argsort(tam)[::-1][:partes] + 1).tolist())
        # também mantém pedaços grandes (>= 15% do maior), ex.: alças separadas pela máscara
        maior = tam.max()
        manter |= {i + 1 for i, t in enumerate(tam) if t >= 0.15 * maior}
        mascara = np.isin(rot, list(manter))
        # inclui a borda suave em volta dos pedaços mantidos
        mascara = ndimage.binary_dilation(mascara, iterations=3)
        a[~mascara] = 0
    img = img.copy()
    img.putalpha(Image.fromarray(a))
    return img


def preparar(bruto, op):
    img = Image.open(io.BytesIO(bruto))
    img.load()
    if img.mode == 'P' and 'transparency' in img.info:
        img = img.convert('RGBA')
    W, H = img.size
    e, t, d, b = op.get('corte') or (0, 0, 1, 1)
    caixa = (round(e * W), round(t * H), round(d * W), round(b * H))
    img = img.crop(caixa)
    if op.get('alfa') or (op.get('alfa') is None and tem_transparencia(img)):
        img = img.convert('RGBA')
    elif op.get('fundo') == 'preto':
        img = chave_preta(img.convert('RGB'))
    else:
        img = remover_fundo(img.convert('RGB'), op.get('modelo', MODELO))
    if op.get('remover_cor'):
        r0, g0, b0, tol = op['remover_cor']
        rgba = np.array(img.convert('RGBA'))
        dist = np.abs(rgba[..., :3].astype(int) - np.array([r0, g0, b0])).max(axis=2)
        rgba[dist <= tol, 3] = 0
        img = Image.fromarray(rgba)
    for (e2, t2, d2, b2) in op.get('apagar', []):
        x0, y0 = round(e2 * W) - caixa[0], round(t2 * H) - caixa[1]
        x1, y1 = round(d2 * W) - caixa[0], round(b2 * H) - caixa[1]
        a = img.getchannel('A')
        a.paste(0, (max(0, x0), max(0, y0), max(0, x1), max(0, y1)))
        img.putalpha(a)
    for (xa, ya), (xb, yb), larg in op.get('linhas', []):
        a = img.getchannel('A')
        ImageDraw.Draw(a).line([(xa * W - caixa[0], ya * H - caixa[1]), (xb * W - caixa[0], yb * H - caixa[1])],
                               fill=0, width=max(1, round(larg * W)))
        img.putalpha(a)
    img = limpar_alfa(img, op.get('partes', 1))
    caixa = img.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    if not caixa:
        raise RuntimeError('nada sobrou depois de remover o fundo')
    img = img.crop(caixa)
    w, h = img.size
    img = img.resize((max(1, round(w * ALTURA / h)), ALTURA), Image.LANCZOS)
    return img


# ---------- vetor ----------
# Estilo único para todos: uma silhueta lisa num metal (ouro, prata ou bronze), base escura ou de madeira
# opcional com corte horizontal limpo, faixa de brilho diagonal, sombra no terço direito e filete claro no topo.
METAIS = {
    'ouro': [(0, '#fff6cf'), (0.35, '#f7cf55'), (0.65, '#d9a21b'), (1, '#8f5d0c')],
    'prata': [(0, '#ffffff'), (0.35, '#e3e8ee'), (0.7, '#a9b3bf'), (1, '#6c7683')],
    'bronze': [(0, '#ffd9b0'), (0.5, '#d08a4a'), (1, '#8a4a1c')],
}
BASES = {
    'escura': [(0, '#2b2f38'), (1, '#15171c')],
    'madeira': [(0, '#6b4426'), (1, '#3d2614')],
}
VERDE = [(0, '#3fbf74'), (1, '#0f6b3a')]


def _grad(gid, paradas, x1=0, y1=0, x2=1, y2=1):
    s = ''.join(f'<stop offset="{p[0]:g}" stop-color="{p[1]}"' + (f' stop-opacity="{p[2]:g}"' if len(p) > 2 else '') + '/>'
                for p in paradas)
    return f'<linearGradient id="{gid}" x1="{x1:g}" y1="{y1:g}" x2="{x2:g}" y2="{y2:g}">{s}</linearGradient>'


def silhueta(img, op):
    """Máscara do troféu: sem fitas (cores removidas), sem furinhos, contorno bem liso."""
    from scipy import ndimage
    from skimage.color import rgb2lab
    arr = np.asarray(img.convert('RGBA')).astype(np.float32) / 255
    h, w = arr.shape[:2]
    m = arr[..., 3] > 0.5
    if op.get('sem_cores'):
        lab = rgb2lab(arr[..., :3])
        tira = np.zeros_like(m)
        if 'vermelho' in op['sem_cores']:
            tira |= (lab[..., 1] > 28) & (lab[..., 1] > lab[..., 2] * 0.6)
        if 'azul' in op['sem_cores']:
            tira |= lab[..., 2] < -22
        if 'verde' in op['sem_cores']:
            tira |= lab[..., 1] < -18
        tira = ndimage.binary_dilation(tira, iterations=2)
        m &= ~tira
        m = ndimage.binary_opening(m, iterations=max(1, round(h * op.get('abertura', 0.008))))
    r = max(1, round(h * op.get('fecho', 0.012)))
    m = np.pad(m, r + 2)
    m = ndimage.binary_closing(m, structure=np.ones((3, 3)), iterations=r)[r + 2:-r - 2, r + 2:-r - 2]
    m = ndimage.gaussian_filter(m.astype(np.float32), h * op.get('liso', 0.009)) > 0.5
    # só os maiores pedaços (fitas e restos soltos somem)
    rot, n = ndimage.label(m)
    if n > 1:
        tam = ndimage.sum(np.ones_like(rot), rot, range(1, n + 1))
        m = np.isin(rot, [i + 1 for i, t in enumerate(tam) if t >= tam.max() * op.get('pedaco_min', 0.08)])
    # furos pequenos fecham; ficam só os vazados grandes (entre alças, por exemplo)
    furos, nf = ndimage.label(~m & ndimage.binary_fill_holes(m))
    if nf:
        tf = ndimage.sum(np.ones_like(furos), furos, range(1, nf + 1))
        for i, t in enumerate(tf):
            if t < m.sum() * op.get('furo_min', 0.012):
                m[furos == i + 1] = True
    return m


def vetorizar(img, op):
    import potrace
    m = silhueta(img, op)
    ys, xs = np.nonzero(m)
    y_ini, y_fim = ys.min(), ys.max() + 1
    m = m[y_ini:y_fim, xs.min():xs.max() + 1]
    h, w = m.shape
    if op.get('verdes') == 'auto':
        # faixas verdes reais (Copa do Mundo): linhas em que boa parte do troféu é verde
        from skimage.color import rgb2lab
        lab = rgb2lab(np.asarray(img.convert('RGB')).astype(np.float32) / 255)[y_ini:y_fim, xs.min():xs.max() + 1]
        verde = (lab[..., 1] < -12) & m
        linhas = verde.sum(axis=1) > 0.3 * np.maximum(m.sum(axis=1), 1)
        faixas, ini = [], None
        for y, v in enumerate(np.r_[linhas, False]):
            if v and ini is None:
                ini = y
            elif not v and ini is not None:
                if y - ini > h * 0.01:
                    faixas.append((ini / h, y / h))
                ini = None
        op = {**op, 'verdes': faixas}
    esc = 100 / h
    pad = 1.5                                  # folga para o filete não encostar na borda do viewBox

    def ponto(p):
        return f'{p.x * esc + pad:.1f},{p.y * esc + pad:.1f}'

    caminho = potrace.Bitmap(~m).trace(turdsize=int(m.sum() * 0.002), alphamax=1.25, opticurve=True,
                                       opttolerance=op.get('tolerancia', 1.6))
    d = []
    for curva in caminho.curves:
        d.append('M' + ponto(curva.start_point))
        for seg in curva.segments:
            if seg.is_corner:
                d.append('L' + ponto(seg.c) + 'L' + ponto(seg.end_point))
            else:
                d.append('C' + ponto(seg.c1) + ' ' + ponto(seg.c2) + ' ' + ponto(seg.end_point))
        d.append('Z')
    d = ''.join(d)
    W, H = w * esc + 2 * pad, 100 + 2 * pad
    i = op.get('_id', 't')
    defs = [f'<path id="{i}-p" d="{d}"/>', f'<clipPath id="{i}-c"><use href="#{i}-p"/></clipPath>',
            _grad(f'{i}-m', METAIS[op.get('metal', 'prata')]),
            _grad(f'{i}-h', [(0.3, '#fff', 0), (0.42, '#fff', 0.35), (0.54, '#fff', 0)], 0, 0, 1, 0.6),
            _grad(f'{i}-s', [(0.62, '#000', 0), (1, '#000', 0.25)], 0, 0, 1, 0),
            _grad(f'{i}-t', [(0, '#fff', 0.15), (0.35, '#fff', 0)], 0, 0, 0, 1)]
    corpo = [f'<use href="#{i}-p" fill="url(#{i}-m)"/>', f'<g clip-path="url(#{i}-c)">']
    if op.get('base'):
        y0, tipo = op['base']
        defs.append(_grad(f'{i}-b', BASES[tipo], 0, 0, 0, 1))
        yb = pad + 100 * y0
        corpo.append(f'<rect x="0" y="{yb:.1f}" width="{W:.1f}" height="{H - yb:.1f}" fill="url(#{i}-b)"/>')
    if op.get('verdes'):
        defs.append(_grad(f'{i}-v', VERDE, 0, 0, 0, 1))
        for y0, y1 in op['verdes']:
            corpo.append(f'<rect x="0" y="{pad + 100 * y0:.1f}" width="{W:.1f}" height="{100 * (y1 - y0):.1f}" '
                         f'fill="url(#{i}-v)"/>')
    corpo += [f'<rect width="{W:.1f}" height="{H:.1f}" fill="url(#{i}-h)"/>',
              f'<rect width="{W:.1f}" height="{H:.1f}" fill="url(#{i}-s)"/>',
              f'<use href="#{i}-p" fill="none" stroke="url(#{i}-t)" stroke-width="1.2"/>', '</g>']
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {H:.1f}">'
            f'<defs>{"".join(defs)}</defs>{"".join(corpo)}</svg>\n')


def rasterizar(svg, altura):
    import resvg_py
    png = resvg_py.svg_to_bytes(svg_string=svg, height=altura)
    return Image.open(io.BytesIO(bytes(png))).convert('RGBA')


def folha_contato(itens, destino):
    """Folha com todos os troféus sobre o fundo do jogo (#0b0c10) em 180, 64 e 24 px de altura."""
    cols, cw, ch = 6, 305, 215
    linhas = (len(itens) + cols - 1) // cols
    folha = Image.new('RGB', (cols * cw, linhas * ch), (11, 12, 16))
    d = ImageDraw.Draw(folha)
    try:
        f = ImageFont.truetype('arial.ttf', 12)
    except OSError:
        f = ImageFont.load_default()
    for i, (chave, caminho) in enumerate(itens):
        x, y = (i % cols) * cw, (i // cols) * ch
        svg = Path(caminho).read_text(encoding='utf-8')
        g = rasterizar(svg, 180)
        if g.width > 200:
            g = rasterizar(svg, int(180 * 200 / g.width))
        folha.paste(g, (x + 6 + (200 - g.width) // 2, y + 6 + (180 - g.height) // 2), g)
        m = rasterizar(svg, 64)
        if m.width > 80:
            m = rasterizar(svg, int(64 * 80 / m.width))
        folha.paste(m, (x + 214 + (80 - m.width) // 2, y + 20), m)
        p = rasterizar(svg, 24)
        folha.paste(p, (x + 214 + (80 - p.width) // 2, y + 120), p)
        d.text((x + 6, y + ch - 20), chave[:40], fill=(230, 230, 230), font=f)
    folha.save(destino)


# ---------- créditos ----------
def escrever_creditos(lista, indice):
    nomes = {i['chave']: i['nome'] + (f" ({i['pais']})" if i.get('pais') else '') for i in lista}
    linhas = ['## Troféus', '',
              'Os troféus do jogo (trofeus/*.svg) são ilustrações vetoriais derivadas das imagens abaixo, da Wikimedia '
              'Commons ou, quando não há imagem livre, da Wikipédia em inglês (uso para identificação). Em cada uma o fundo '
              'foi removido e só o contorno do troféu foi redesenhado, liso, num acabamento metálico padrão (ouro, prata ou bronze) com base opcional. As obras derivadas '
              'de imagens CC BY-SA seguem a mesma licença da imagem de origem. Itens sem imagem usam um desenho próprio do jogo.', '',
              '| Troféu | Origem | Imagem de origem | Licença | Autor |', '|---|---|---|---|---|']
    for chave in [i['chave'] for i in lista]:
        e = indice.get(chave)
        if not e:
            continue
        autor = (e['autor'] or '—').replace('|', '/')
        linhas.append(f"| {nomes[chave]} | {e['fonte']} | [{e['pagina']}]({e['url']}) | {e['licenca']} | {autor} |")
    texto = CREDITOS.read_text(encoding='utf-8') if CREDITOS.exists() else '# Créditos\n'
    texto = re.split(r'\n## Troféus\n', texto)[0].rstrip('\n')
    # LF, como o resto do arquivo (gerado por baixar-escudos.mjs). Se aquele script rodar de novo,
    # ele reescreve CREDITOS.md sem esta seção: rode este depois para recolocá-la.
    with open(CREDITOS, 'w', encoding='utf-8', newline='\n') as f:
        f.write(texto + '\n\n' + '\n'.join(linhas) + '\n')


# Troféus desenhados à mão (não são gerados nem sobrescritos por este script).
MANUAIS = {'comp:Libertadores', 'liga:GER1', 'liga:NED1', 'liga:AUT1'}


def main():
    args = sys.argv[1:]
    so = None
    folha = None
    if '--folha' in args:
        folha = args[args.index('--folha') + 1]
    if '--so' in args:
        so = set(' '.join(args[args.index('--so') + 1:]).split(' --')[0].split(','))
        so = {s.strip() for s in so}
    lista = json.loads(LISTA.read_text(encoding='utf-8'))
    DIR_SAIDA.mkdir(exist_ok=True)
    CACHE.mkdir(exist_ok=True)
    indice = json.loads(INDICE.read_text(encoding='utf-8')) if INDICE.exists() else {}
    # remove do índice o que não tem mais escolha
    indice = {k: v for k, v in indice.items() if k in ESCOLHAS or k in MANUAIS}

    alvo = [i['chave'] for i in lista if i['chave'] in ESCOLHAS and i['chave'] not in MANUAIS and (so is None or i['chave'] in so)]
    por_fonte = {}
    for chave in alvo:
        op = ESCOLHAS[chave]
        por_fonte.setdefault(op.get('fonte', 'commons'), []).append(op['arquivo'])
    infos = {f: info_em_lote(f, arqs) for f, arqs in por_fonte.items()}

    for chave in alvo:
        op = ESCOLHAS[chave]
        fonte = op.get('fonte', 'commons')
        info = infos[fonte].get(op['arquivo'].replace('_', ' '))
        if not info or not info.get('url'):
            print(f'{chave}: arquivo não encontrado ({op["arquivo"]})', flush=True)
            continue
        larg = op.get('largura', LARGURA_FONTE)
        url = info['url']
        if (info.get('w') or 0) > larg and info.get('thumb'):
            url = info['thumb'].replace(f'/{LARGURA_FONTE}px-', f'/{larg}px-')
        if op['arquivo'].lower().endswith('.svg'):      # SVG: usa a renderização PNG da própria Wikimedia
            larg = op.get('largura', 500)
            url = info['thumb'].replace(f'/{LARGURA_FONTE}px-', f'/{larg}px-')
        local = CACHE / (slug(f"{fonte}-{op['arquivo']}-{larg}") + Path(urllib.parse.urlparse(url).path).suffix)
        if not local.exists():
            local.write_bytes(baixar(url))
        try:
            img = preparar(local.read_bytes(), op)
        except Exception as e:
            print(f'{chave}: falhou ({e})', flush=True)
            continue
        destino = DIR_SAIDA / (slug(chave) + '.svg')
        svg = vetorizar(img, {**op, '_id': slug(chave)})
        with open(destino, 'w', encoding='utf-8', newline='\n') as f:
            f.write(svg)
        tam_kb = len(svg.encode()) / 1024
        livre = not info['naoLivre'] and 'fair use' not in (info['licenca'] or '').lower()
        indice[chave] = {
            'arquivo': f'trofeus/{destino.name}',
            'pagina': op['arquivo'].replace('_', ' '),
            'fonte': fonte if info['repo'] != 'shared' else 'commons',
            'licenca': (info['licenca'] or 'ver página') if livre else NAO_LIVRE,
            'autor': info['autor'] or '',
            'url': info['pagina'] or PAGINA[fonte] + urllib.parse.quote(op['arquivo'].replace(' ', '_')),
        }
        print(f'{chave}: ok {tam_kb:.1f} KB ({indice[chave]["licenca"]})', flush=True)

    ordem = [i['chave'] for i in lista]
    indice = {k: indice[k] for k in ordem if k in indice}
    with open(INDICE, 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(indice, ensure_ascii=False, indent=1) + '\n')
    # apaga imagens que não estão mais no índice
    usados = {Path(v['arquivo']).name for v in indice.values()}
    for f in list(DIR_SAIDA.glob('*.webp')) + list(DIR_SAIDA.glob('*.svg')):
        if f.name not in usados:
            f.unlink()
    escrever_creditos(lista, indice)
    print(f'{len(indice)} de {len(lista)} troféus no índice', flush=True)
    if folha:
        folha_contato([(k, RAIZ / v['arquivo']) for k, v in indice.items()], folha)
        print('folha:', folha)


if __name__ == '__main__':
    main()
