# Rumo ao Estrelato

Simulador de carreira de futebol rápido, para celular. O jogador começa aos 16 anos e vai até os 40, com uma decisão a cada temporada no modo Intensa, a cada 2 no Normal e a cada 3 no Expressa.

## O que tem

| Item | Quantidade |
|---|---|
| Clubes reais | 413, em 31 ligas |
| Seleções | 47 |
| Eventos de carreira | 28 |

**Competições:** Champions, Libertadores, Copa do Mundo, Mundial de Clubes, Eurocopa e Copa América.

**Prêmios individuais:**
- Bola de Ouro com pódio
- Seleção do Ano
- Artilheiro e líder de assistências da liga
- Chuteira de Ouro, Luva de Ouro e Melhor Jovem
- Craque do campeonato

**O que o jogo tem de próprio:**
- Um rival que corre a carreira ao lado do seu jogador.
- Momentos decisivos: um pênalti na final, ou uma defesa, se você for goleiro.
- Cartas de estilo no começo da carreira.
- Nota de lenda de 0 a 100.
- A Carreira do Dia e um link de desafio, para comparar com amigos no mesmo mundo.
- Cartão de compartilhar em PNG.
- Funciona sem internet, como app instalado.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `dados.js` | Ligas, clubes, seleções, competições e nomes inventados |
| `motor.js` | Simulação, sem tocar na tela. A mesma semente com as mesmas escolhas dá a mesma carreira |
| `eventos.js` | Eventos de carreira com as chances visíveis |
| `ui.js`, `estilo.css`, `index.html` | Interface |
| `escudos/`, `bandeiras/` | Imagens. Origem e licença em `CREDITOS.md` |
| `ferramentas/baixar-escudos.mjs` | Baixa os escudos da Wikipédia e do Wikimedia Commons |
| `testes/simular.mjs` | Joga centenas de carreiras para achar erros e medir o equilíbrio |
| `testes/celular.mjs` | Joga uma carreira pela interface num iPhone emulado e salva as capturas |

## Rodar

Sirva a pasta `peloteiro/` com qualquer servidor estático e abra `/carreira/`. Os testes rodam assim:

```
node testes/simular.mjs 300 normal
node testes/celular.mjs http://127.0.0.1:5352/carreira/ capturas
```

Nomes e escudos de clubes pertencem aos seus donos e aparecem só para identificação. Os jogadores do jogo são inventados.
