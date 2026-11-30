"""Gera escudos/cores.json: duas cores (principal, detalhe) por clube.
Tira as cores do escudo e usa as cores reais de camisa para os clubes mais conhecidos,
porque o escudo nem sempre tem a cor do uniforme (ex.: Real Madrid joga de branco).
Uso: python ferramentas/cores-clubes.py
"""
import colorsys
import json
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
INDICE = json.loads((RAIZ / 'escudos' / 'indice.json').read_text(encoding='utf-8'))

# Cores de camisa (principal, detalhe) dos clubes em que o escudo engana ou que mais aparecem.
CAMISAS = {
    'flamengo-bra': ('#c8102e', '#111111'), 'palmeiras-bra': ('#006437', '#ffffff'), 'corinthians-bra': ('#f4f4f4', '#111111'),
    'sao-paulo-bra': ('#f4f4f4', '#d50000'), 'santos-bra': ('#f4f4f4', '#111111'), 'fluminense-bra': ('#7a1b2f', '#00643c'),
    'botafogo-bra': ('#111111', '#f4f4f4'), 'vasco-bra': ('#111111', '#f4f4f4'), 'gremio-bra': ('#0d80bf', '#111111'),
    'internacional-bra': ('#d50000', '#f4f4f4'), 'cruzeiro-bra': ('#0033a0', '#f4f4f4'), 'atletico-mg-bra': ('#111111', '#f4f4f4'),
    'bahia-bra': ('#0050a0', '#e0001a'), 'athletico-pr-bra': ('#c8102e', '#111111'), 'fortaleza-bra': ('#0b3d91', '#d50000'),
    'ceara-bra': ('#111111', '#f4f4f4'), 'sport-bra': ('#c8102e', '#111111'), 'vitoria-bra': ('#c8102e', '#111111'),
    'coritiba-bra': ('#00543c', '#f4f4f4'), 'chapecoense-bra': ('#00843d', '#f4f4f4'), 'bragantino-bra': ('#f4f4f4', '#d50000'),
    'mirassol-bra': ('#f7d116', '#007a3d'), 'juventude-bra': ('#00843d', '#f4f4f4'), 'remo-bra': ('#002a6b', '#f4f4f4'),
    'goias-bra': ('#00843d', '#f4f4f4'), 'river-plate-arg': ('#f4f4f4', '#d50000'), 'boca-juniors-arg': ('#003da5', '#f7c600'),
    'racing-arg': ('#6cace4', '#f4f4f4'), 'independiente-arg': ('#d50000', '#f4f4f4'), 'san-lorenzo-arg': ('#002b7f', '#cf142b'),
    'estudiantes-arg': ('#d50000', '#f4f4f4'), 'velez-sarsfield-arg': ('#f4f4f4', '#0033a0'), 'penarol-uru': ('#f7c600', '#111111'),
    'nacional-uru': ('#f4f4f4', '#0033a0'), 'real-madrid-esp': ('#f4f4f4', '#c9a227'), 'barcelona-esp': ('#a50044', '#004d98'),
    'atletico-de-madrid-esp': ('#cb3524', '#f4f4f4'), 'athletic-bilbao-esp': ('#d50000', '#f4f4f4'), 'sevilla-esp': ('#f4f4f4', '#d50000'),
    'valencia-esp': ('#f4f4f4', '#111111'), 'real-betis-esp': ('#00954c', '#f4f4f4'), 'villarreal-esp': ('#ffe667', '#005187'),
    'real-sociedad-esp': ('#0067b1', '#f4f4f4'), 'manchester-city-eng': ('#6cabdd', '#1c2c5b'), 'manchester-united-eng': ('#da291c', '#111111'),
    'liverpool-eng': ('#c8102e', '#f4f4f4'), 'arsenal-eng': ('#ef0107', '#f4f4f4'), 'chelsea-eng': ('#034694', '#f4f4f4'),
    'tottenham-eng': ('#f4f4f4', '#132257'), 'newcastle-eng': ('#111111', '#f4f4f4'), 'aston-villa-eng': ('#670e36', '#95bfe5'),
    'west-ham-eng': ('#7a263a', '#1bb1e7'), 'everton-eng': ('#003399', '#f4f4f4'), 'bayern-de-munique-ger': ('#dc052d', '#f4f4f4'),
    'borussia-dortmund-ger': ('#fde100', '#111111'), 'bayer-leverkusen-ger': ('#e32221', '#111111'), 'rb-leipzig-ger': ('#f4f4f4', '#dd0741'),
    'juventus-ita': ('#111111', '#f4f4f4'), 'inter-de-milao-ita': ('#0068a8', '#111111'), 'milan-ita': ('#fb090b', '#111111'),
    'napoli-ita': ('#12a0d7', '#f4f4f4'), 'roma-ita': ('#8e1f2f', '#f0bc42'), 'lazio-ita': ('#87d8f7', '#f4f4f4'),
    'paris-saint-germain-fra': ('#004170', '#da291c'), 'olympique-de-marseille-fra': ('#f4f4f4', '#2faee0'), 'lyon-fra': ('#f4f4f4', '#1d3fa5'),
    'monaco-fra': ('#e51b22', '#f4f4f4'), 'benfica-por': ('#e20e0e', '#f4f4f4'), 'porto-por': ('#003893', '#f4f4f4'),
    'sporting-por': ('#008057', '#f4f4f4'), 'ajax-ned': ('#f4f4f4', '#d2122e'), 'psv-ned': ('#ed1c24', '#f4f4f4'),
    'feyenoord-ned': ('#e4002b', '#f4f4f4'), 'galatasaray-tur': ('#a90432', '#fdb912'), 'fenerbahce-tur': ('#163962', '#ffed00'),
    'besiktas-tur': ('#111111', '#f4f4f4'), 'celtic-sco': ('#018749', '#f4f4f4'), 'rangers-sco': ('#1b458f', '#f4f4f4'),
    'al-hilal-ksa': ('#005bab', '#f4f4f4'), 'al-nassr-ksa': ('#fcd116', '#1f2d65'), 'al-ittihad-ksa': ('#fcd116', '#111111'),
    'inter-miami-usa': ('#f7b5cd', '#231f20'), 'la-galaxy-usa': ('#00245d', '#ffd200'), 'america-mex': ('#ffd200', '#002b5c'),
    'chivas-mex': ('#cd1041', '#f4f4f4'), 'cruz-azul-mex': ('#0047ab', '#f4f4f4'), 'monterrey-mex': ('#002b5c', '#f4f4f4'),
    'tigres-mex': ('#fdb913', '#003da5'), 'colo-colo-chi': ('#f4f4f4', '#111111'), 'atletico-nacional-col': ('#00843d', '#f4f4f4'),
    'millonarios-col': ('#0033a0', '#f4f4f4'), 'olimpia-par': ('#f4f4f4', '#111111'), 'cerro-porteno-par': ('#0033a0', '#d50000'),
    'ldu-quito-ecu': ('#f4f4f4', '#0033a0'), 'barcelona-sc-ecu': ('#fcd116', '#111111'), 'universitario-per': ('#f5f0dc', '#7a1b2f'),
    'alianza-lima-per': ('#0b2a5b', '#f4f4f4'), 'club-brugge-bel': ('#0076c0', '#111111'), 'anderlecht-bel': ('#4b2e83', '#f4f4f4'),
    'olympiacos-gre': ('#d50000', '#f4f4f4'), 'panathinaikos-gre': ('#00843d', '#f4f4f4'), 'dinamo-zagreb-cro': ('#0033a0', '#f4f4f4'),
    'rb-salzburg-aut': ('#f4f4f4', '#dd0741'), 'young-boys-sui': ('#fcd116', '#111111'), 'basel-sui': ('#d50000', '#0033a0'),
}


def hexa(rgb):
    return '#%02x%02x%02x' % tuple(int(v) for v in rgb)


def cores_do_escudo(caminho):
    img = Image.open(caminho).convert('RGBA')
    img.thumbnail((96, 96))
    px = [p[:3] for p in img.getdata() if p[3] > 200]
    if not px:
        return ('#3a3f4b', '#f4f4f4')
    base = Image.new('RGB', (len(px), 1))
    base.putdata(px)
    pal = base.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    paleta = pal.getpalette()[:18]
    contagem = sorted(pal.getcolors(), reverse=True)
    cores = []
    for n, i in contagem:
        rgb = paleta[i * 3:i * 3 + 3]
        h, l, s = colorsys.rgb_to_hls(*(c / 255 for c in rgb))
        cores.append((n / len(px), rgb, h, l, s))
    vivas = [c for c in cores if c[4] > 0.28 and 0.12 < c[3] < 0.88 and c[0] > 0.06]
    neutras = [c for c in cores if c not in vivas]
    principal = vivas[0] if vivas else cores[0]
    resto = [c for c in vivas[1:] if abs(c[2] - principal[2]) > 0.08 or abs(c[3] - principal[3]) > 0.25]
    if resto:
        detalhe = resto[0][1]
    else:
        detalhe = (17, 17, 17) if principal[3] > 0.55 else (244, 244, 244)
        claras = [c for c in neutras if c[3] > 0.8]
        if claras and principal[3] < 0.55:
            detalhe = (244, 244, 244)
    return (hexa(principal[1]), hexa(detalhe))


def main():
    saida = {}
    for slug, e in INDICE.items():
        if slug in CAMISAS:
            saida[slug] = list(CAMISAS[slug])
            continue
        try:
            saida[slug] = list(cores_do_escudo(RAIZ / e['arquivo']))
        except Exception as erro:  # escudo ilegível: cor neutra
            print('falhou', slug, erro)
            saida[slug] = ['#3a3f4b', '#f4f4f4']
    faltando = [s for s in CAMISAS if s not in INDICE]
    if faltando:
        print('chaves de camisa sem escudo (confira o nome):', faltando)
    (RAIZ / 'escudos' / 'cores.json').write_text(json.dumps(saida, ensure_ascii=False, indent=0), encoding='utf-8')
    print(len(saida), 'clubes com cores')


if __name__ == '__main__':
    main()
