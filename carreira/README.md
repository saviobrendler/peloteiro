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
- Lances decisivos, pelo menos 3 por carreira (até os 20, 24 e 28 anos). Podem ser uma final, a última rodada (título, queda ou acesso), um confronto direto ou o clássico contra o time do rival.
- Cada posição tem o seu lance: atacante bate pênalti, falta, sai cara a cara ou cabeceia; meia escolhe o companheiro e acerta a força do passe; zagueiro dá o carrinho no tempo certo (cedo ele passa, tarde é pênalti); goleiro defende. O estilo escolhido muda quais lances aparecem.
- O goleiro só evita o gol se segurar ou espalmar. A bola pode bater na trave e entrar, ou raspar nele e entrar.
- Pressão: uma final de Copa do Mundo é mais difícil que um confronto direto. A faixa certa encolhe e a barra treme. Sangue frio alivia, a vaia do ex-clube piora.
- Escolhas rápidas no meio do ciclo (jogar no sacrifício, treino extra, entrevista, rival provocando), com efeito na temporada.
- Origem (último passo da criação): filho de ex-craque, revelado na várzea, academia na Europa ou talento bruto. Muda a base, a evolução, a pressão e a expectativa da imprensa. `node testes/origens.mjs` compara as quatro.
- Imprensa: uma manchete por temporada, comparando o que você entregou com o que a sua origem prometia. Crítica com expectativa alta tira votos e aumenta a pressão do ano seguinte. No fim, o veredito da carreira.
- Torcidas: idolatria de 0 a 100 por clube (minutos, títulos, lances, prêmios). Querido a partir de 35; ídolo a partir de 70, com 2 títulos (ou um continental) e 3 temporadas, e aí vem a braçadeira; lenda a partir de 95, com 6 títulos e 10 temporadas.
- Clássicos reais (cerca de 75 duplas, em `motor.js`): ir para o rival de quem te viu jogar ou te amava vira traição, com manchete de "mercenário", vaia em todo reencontro e etiqueta de aviso na proposta. Jogar contra um ex-clube vira escolha rápida (comemorar ou não).
- Quem bate: em pênalti e falta decisivos (fora do duelo com o rival) você pode deixar para o cobrador oficial (74% no pênalti, 38% na falta). Sem glória; se ele errar, a torcida cobra e, com expectativa média ou alta, sai a manchete "fugiu da responsabilidade".
- Treino: a primeira vez de cada tipo de lance neste aparelho vem antes um treino que não vale nada, com uma frase explicando a mecânica (`prefs.treinos`).
- Sua história: na tela final, até 14 momentos da carreira em ordem (lances, Bolas de Ouro, primeiros títulos, ídolo e lenda, traição), montados por `historiaCarreira` em `motor.js`.
- Peso dos títulos: liga e copa fora das ligas fortes (as 5 grandes da Europa, Brasileirão e argentino) valem menos para a torcida e para a imprensa; continental fora da UEFA e da CONMEBOL também.
- Rival no continental: se o time dele está na mesma Champions, Libertadores ou competição secundária, o duelo pode acontecer na fase de liga ou de grupos; se os dois chegam ao mata-mata, ele cai na fase em que um eliminou o outro (cerca de metade dos duelos).
- Técnico: cada clube tem um, com confiança de 0 a 100 em você (soma ou tira até 2,5 na briga por posição). Ele reavalia você a cada temporada, cai depois de campanha ruim e gera escolhas rápidas: técnico novo (ganhar no treino ou mostrar quem manda), sem espaço (cobrar em público, conversar ou pedir para ser negociado) e fora da lista (treinar calado ou ir à diretoria).
- Copa do Mundo: quem briga por vaga decide como jogar até a lista (no máximo duas vezes por carreira); a lista sai como aviso, e uma lesão na reta final pode cortar você. No mata-mata da seleção, o jogo da eliminação pode virar lance: vencer leva o país uma fase adiante.
- Fim de carreira: a partir dos 33, dá para parar na hora ou anunciar a última temporada, que é jogada no clube atual, com o time jogando por você e um lance de despedida garantido. Lenda tem a camisa aposentada; sem lenda, o maior ídolo ganha jogo de despedida (os dois entram na história).
- Memória: quem sai cedo é vaiado no reencontro; sair cedo de clube grande sem virar titular vira manchete de fracasso; aos 33 o clube da base faz uma proposta de despedida; o rival pode assinar com o seu clube.
- Contratos com condição. A cláusula de desempenho dá +2 na briga por posição, mas o clube te negocia se você não virar titular. O contrato longo também dá +2, mas prende você na janela seguinte.
- Bola de Ouro alcançável: cerca de 35% das carreiras bem jogadas ganham pelo menos uma.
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
