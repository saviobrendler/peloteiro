"""Acha escudos com fundo branco opaco (quadrado branco atrás do escudo) e torna esse fundo transparente.
Só mexe no branco ligado aos cantos da imagem; o branco de dentro do escudo fica.
Uso: python ferramentas/limpar-fundo-escudos.py [--aplicar]
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

PASTA = Path(__file__).resolve().parent.parent / 'escudos'
aplicar = '--aplicar' in sys.argv


def claro(p):
    return p[3] > 230 and p[0] > 238 and p[1] > 238 and p[2] > 238


achados = []
for arq in sorted(PASTA.glob('*.png')):
    img = Image.open(arq).convert('RGBA')
    w, h = img.size
    cantos = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]
    if sum(claro(img.getpixel(c)) for c in cantos) < 3:
        continue
    achados.append(arq.name)
    if aplicar:
        for c in cantos:
            if claro(img.getpixel(c)):
                ImageDraw.floodfill(img, c, (255, 255, 255, 0), thresh=28)
        img.save(arq, optimize=True)
print(('corrigidos' if aplicar else 'com fundo branco') + f': {len(achados)}', achados)
