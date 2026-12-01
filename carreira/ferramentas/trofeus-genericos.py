"""Desenha, no mesmo acabamento metálico dos outros, os troféus que não têm silhueta própria.
São formas genéricas (taça de liga, copa com tampa, taça alta), não o troféu real.
Uso: python ferramentas/trofeus-genericos.py
"""
import json, re, unicodedata
from pathlib import Path

R = Path(__file__).resolve().parent.parent
LISTA = json.loads((R / 'ferramentas' / 'trofeus-lista.json').read_text(encoding='utf-8'))
INDICE_P = R / 'trofeus' / 'indice.json'
indice = json.loads(INDICE_P.read_text(encoding='utf-8'))

METAL = {
    'ouro': '<stop offset="0" stop-color="#fff6cf"/><stop offset=".35" stop-color="#f7cf55"/><stop offset=".65" stop-color="#d9a21b"/><stop offset="1" stop-color="#8f5d0c"/>',
    'prata': '<stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#e3e8ee"/><stop offset=".7" stop-color="#a9b3bf"/><stop offset="1" stop-color="#6c7683"/>',
}
FORMAS = {
    # taça com alças largas (ligas)
    'liga': ('M28 14h44v6c0 22-8 34-17 38v12h8l4 8H33l4-8h8V58c-9-4-17-16-17-38z M28 20h-10c0 16 8 22 14 24l-1-6c-4-2-7-6-7-12h5z M72 20h10c0 16-8 22-14 24l1-6c4-2 7-6 7-12h-5z', 'M30 78h40v16H30z', 112),
    # copa com tampa e alças finas (copas nacionais)
    'copa': ('M50 2a5 5 0 1 1 0 10 5 5 0 1 1 0-10z M38 14h24l-3 6H41z M33 20h34c0 20-6 30-13 34v14h7l3 7H36l3-7h7V54c-7-4-13-14-13-34z M33 24c-8 0-10 14 0 18l1-5c-4-2-4-8 0-9z M67 24c8 0 10 14 0 18l-1-5c4-2 4-8 0-9z', 'M32 75h36v18H32z', 108),
    # taça alta e fina (continentais)
    'continental': ('M36 8h28l-4 34c-1 8-4 12-8 14v16h8l3 8H37l3-8h8V56c-4-2-7-6-8-14z M40 14h-6c-6 10 0 22 6 22v-6c-3 0-5-8-2-12z M60 14h6c6 10 0 22-6 22v-6c3 0 5-8 2-12z', 'M34 80h32v16H34z', 112),
    # luva (Troféu Yashin)
    'luva': ('M30 98V60L20 44c-3-5 3-10 8-5l7 9V20c0-5 8-5 8 0v22V14c0-5 8-5 8 0v28V18c0-5 8-5 8 0v24V24c0-5 8-5 8 0v40c0 18-7 30-11 34z', 'M30 98h40v14H30z', 116),
    # bola sobre pedestal (Troféu Kopa, Bola de Ouro da Copa)
    'bola': ('M50 6a30 30 0 1 1 0 60 30 30 0 1 1 0-60z M44 66h12l3 14H41z', 'M34 80h32v24H34z', 108),
}

def slug(chave):
    s = unicodedata.normalize('NFD', chave.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def svg(pid, forma, metal):
    corpo, base, alt = FORMAS[forma]
    vb = {'liga': '15 11 70 85', 'copa': '20 0 60 95', 'continental': '25 6 50 92', 'luva': '16 8 60 106', 'bola': '18 4 64 102'}[forma]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><defs>
<linearGradient id="{pid}m" x1="0" y1="0" x2="1" y2="1">{METAL[metal]}</linearGradient>
<linearGradient id="{pid}w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b2f38"/><stop offset="1" stop-color="#15171c"/></linearGradient>
<linearGradient id="{pid}b" x1="0" y1="0" x2="1" y2="1"><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="{pid}s" x1="0" y1="0" x2="1" y2="0"><stop offset=".64" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<clipPath id="{pid}c"><path d="{corpo}"/></clipPath></defs>
<path d="{base}" fill="url(#{pid}w)"/><path d="{base}" fill="url(#{pid}s)"/>
<path d="{corpo}" fill="url(#{pid}m)"/>
<g clip-path="url(#{pid}c)"><rect width="100" height="{alt}" fill="url(#{pid}b)"/><rect width="100" height="{alt}" fill="url(#{pid}s)"/></g>
</svg>'''

feitos = []
for item in LISTA:
    ch = item['chave']
    if ch in indice and not indice[ch].get('generico'):
        continue
    t = item['tipo']
    if ch == 'premio:luva':
        forma, metal = 'luva', 'ouro'
    elif ch in ('premio:jovem', 'premio:craqueCopa'):
        forma, metal = 'bola', 'ouro'
    elif t == 'liga':
        forma, metal = 'liga', 'ouro' if item.get('divisao', 1) == 1 else 'prata'
    elif t == 'copa':
        forma, metal = 'copa', 'prata'
    else:
        forma, metal = 'continental', 'prata'
    nome = slug(ch)
    (R / 'trofeus' / f'{nome}.svg').write_text(svg(nome.replace('-', ''), forma, metal), encoding='utf-8')
    indice[ch] = {'arquivo': f'trofeus/{nome}.svg', 'pagina': 'desenho genérico', 'fonte': 'proprio', 'licenca': 'desenho feito para o jogo', 'autor': '—', 'url': '', 'generico': True}
    feitos.append(ch)
with open(INDICE_P, 'w', encoding='utf-8', newline='\n') as f:
    json.dump(indice, f, ensure_ascii=False, indent=1)
print(len(feitos), 'genéricos:', ', '.join(feitos))
