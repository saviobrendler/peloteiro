// Eventos de carreira. Cada opção mostra as chances antes da escolha e devolve o que aconteceu.
// quando(st, a) decide se o evento pode aparecer. "a" é a caixa de ferramentas do motor.

const sim = (a, p, ok, falha) => (a.sorte(p) ? ok() : falha());

// Texto do lance conforme a posição: goleiro não faz gol; defensor raramente.
const lance = (a, gol, goleiro, defensor = gol) => (a.grupo() === 'GOL' ? goleiro : a.grupo() === 'DEF' ? defensor : gol);

export const EVENTOS = [
  {
    id: 'madrugada', titulo: 'Treino na madrugada', icone: 'relogio', peso: 60,
    texto: 'O preparador físico propõe treinos extras às 5 da manhã durante a temporada inteira.',
    opcoes: [
      { rotulo: 'Topar o desafio', detalhe: '65%: +3 OVR · 35%: −2 OVR', aplicar: (a) => sim(a, 0.65, () => (a.ovr(3), 'Valeu cada madrugada: +3 de OVR.'), () => (a.ovr(-2), 'O corpo cobrou a conta: −2 de OVR.')) },
      { rotulo: 'Manter a rotina', detalhe: 'Nada muda', aplicar: () => 'Rotina mantida.' },
    ],
  },
  {
    id: 'mentor', titulo: 'Um mentor no vestiário', icone: 'mao', peso: 70,
    quando: (st) => st.jogador.idade <= 22,
    texto: 'O veterano mais respeitado do elenco se oferece para te ensinar tudo o que sabe.',
    opcoes: [
      { rotulo: 'Aceitar a mentoria', detalhe: '+2 de potencial e evolução extra por 2 temporadas', aplicar: (a) => { a.pot(2); a.efeito('cresc', 1, 2); return 'Você absorveu tudo: potencial maior.'; } },
      { rotulo: 'Seguir no seu ritmo', detalhe: 'Nada muda', aplicar: () => 'Você preferiu aprender sozinho.' },
    ],
  },
  {
    id: 'rival', titulo: 'Proposta do maior rival', icone: 'raio', peso: 45,
    quando: (st, a) => a.clube().div === 1 && a.papel() === 'titular' && !!a.clubeRival(),
    texto: (st, a) => (a.classicoNaLiga() ? `O ${a.nomeClube(a.clubeRival())}, arquirrival do ${a.clube().nome}, oferece o dobro do salário para você trocar de lado.` : `O ${a.nomeClube(a.clubeRival())} oferece o dobro do salário para você trocar de lado.`),
    opcoes: [
      { rotulo: 'Trocar de lado', detalhe: 'Vai para o rival: a torcida antiga não esquece e a imprensa critica', aplicar: (a) => { const antigo = a.clube().id; a.mudarPara(a.clubeRival()); a.flag('traidor', antigo); return 'Assinou com o rival. Seu nome virou palavrão no antigo estádio.'; } },
      { rotulo: 'Ficar e virar ídolo', detalhe: 'Time mais forte por 2 temporadas', aplicar: (a) => { a.efeito('titulo', 1.5, 2); a.idolatria(a.clube().id, 15); a.flag('idolo', a.clube().id); return 'A torcida cantou seu nome por 90 minutos.'; } },
    ],
  },
  {
    id: 'reencontro', titulo: 'Reencontro com o ex-clube', icone: 'fogo', peso: 200,
    quando: (st, a) => a.tem('traidor') && st.flags.traidor !== st.clube,
    texto: (st, a) => `Jogo contra o ${a.nomeClube(st.flags.traidor)}. A torcida preparou vaias e um mosaico contra você.`,
    opcoes: [
      { rotulo: 'Decidir o jogo e provocar', detalhe: '60%: vira herói, +1 OVR · 40%: confusão e suspensão', aplicar: (a) => { a.flag('traidor', false); return sim(a, 0.6, () => (a.ovr(1), lance(a, 'Gol, provocação e manchete no mundo inteiro.', 'Defesa decisiva, provocação e manchete no mundo inteiro.')), () => (a.efeito('jogos', -0.35, 1), 'Briga generalizada. Gancho longo.')); } },
      { rotulo: 'Não comemorar', detalhe: 'Respeito das duas torcidas', aplicar: (a) => { a.flag('traidor', false); return lance(a, 'Gol sem comemoração. Até os rivais aplaudiram.', 'Defesa decisiva sem comemoração. Até os rivais aplaudiram.'); } },
    ],
  },
  {
    id: 'volta-idolo', titulo: 'O ídolo pode voltar', icone: 'casa', peso: 150,
    quando: (st, a) => { if (st.jogador.idade < 29) return false; if (typeof st.flags.idolo !== 'string' || st.flags.idolo === st.clube) { const x = (st.idolos || []).find((id) => id !== st.clube && st.saidas[id] === 'idolo'); if (x) st.flags.idolo = x; } return typeof st.flags.idolo === 'string' && st.flags.idolo !== st.clube && (st.saidas || {})[st.flags.idolo] !== 'traidor'; },
    texto: (st, a) => `O ${a.nomeClube(st.flags.idolo)}, onde você virou ídolo, quer você de volta.`,
    opcoes: [
      { rotulo: 'Voltar para casa', detalhe: 'Festa no aeroporto e time mais forte por 2 temporadas', aplicar: (a, st) => { const id = a.flagValor('idolo'); a.mudarPara(id); a.efeito('titulo', 1.5, 2); a.flag('idolo', false); return 'Estádio lotado só para a apresentação.'; } },
      { rotulo: 'Seguir a carreira', detalhe: 'Nada muda', aplicar: (a) => { a.flag('idolo', false); return 'A porta continua aberta.'; } },
    ],
  },
  {
    id: 'arabia', titulo: 'Contrato astronômico', icone: 'dinheiro', peso: 55,
    quando: (st) => st.jogador.idade >= 28 && st.jogador.ovr >= 74 && !st.clube.endsWith('-ksa'),
    texto: (st, a) => 'Um clube da Arábia Saudita oferece o maior salário da sua vida.',
    opcoes: [
      { rotulo: 'Aceitar a fortuna', detalhe: 'Vai para a Saudi Pro League e some da Bola de Ouro', aplicar: (a) => { a.mudarPara(a.clubeArabe()); a.efeito('bola', -10, 4); return 'Contrato assinado. Sua conta bancária agradece.'; } },
      { rotulo: 'Continuar na vitrine', detalhe: 'Nada muda', aplicar: () => 'O dinheiro pode esperar. A história não.' },
    ],
  },
  {
    id: 'festa', titulo: 'Festa na véspera do clássico', icone: 'musica', peso: 50, polemica: true,
    texto: 'Os amigos de infância organizaram uma festa na noite antes do maior jogo do ano.',
    opcoes: [
      { rotulo: 'Ir à festa', detalhe: '50%: ninguém fica sabendo · 50%: afastado por meia temporada', aplicar: (a) => sim(a, 0.5, () => 'Ninguém ficou sabendo. Por enquanto.', () => (a.efeito('jogos', -0.45, 1), 'A foto vazou. Afastado pelo clube.')) },
      { rotulo: 'Ficar em casa', detalhe: '+1 OVR', aplicar: (a) => (a.ovr(1), 'Noite de sono e atuação de gala: +1 de OVR.') },
    ],
  },
  {
    id: 'aposta', titulo: 'Proposta suspeita', icone: 'alerta', peso: 35, polemica: true,
    quando: (st) => st.jogador.idade >= 20,
    texto: 'Um conhecido sugere que você force um cartão amarelo num jogo. Ele cuida do resto.',
    opcoes: [
      { rotulo: 'Recusar e denunciar', detalhe: 'Reputação limpa: mais votos na Bola de Ouro', aplicar: (a) => (a.efeito('bola', 3, 2), 'Você foi elogiado publicamente pela federação.') },
      { rotulo: 'Aceitar', detalhe: '60%: nada acontece · 40%: suspenso e fora dos prêmios', aplicar: (a) => sim(a, 0.6, () => 'Passou despercebido. Mas a consciência pesa.', () => { a.efeito('jogos', -0.85, 1); a.flag('banidoBola', a.ano() + 1); return 'Investigação, suspensão e nome na lama.'; }) },
    ],
  },
  {
    id: 'tecnico', titulo: 'Técnico novo, função nova', icone: 'prancheta', peso: 55,
    texto: 'O técnico recém-chegado quer você jogando numa função diferente.',
    opcoes: [
      { rotulo: 'Aceitar a nova função', detalhe: 'Titular por 2 temporadas · −2 OVR agora', aplicar: (a) => { a.ovr(-2); a.efeito('papel', 8, 2); return 'Adaptação dura, mas a vaga é sua.'; } },
      { rotulo: 'Bater de frente', detalhe: '40%: técnico demitido, você vira titular · 60%: banco', aplicar: (a) => sim(a, 0.4, () => (a.efeito('papel', 5, 1), `O técnico caiu. ${a.trocarTecnico(70)} assume, e você ganhou a queda de braço.`), () => (a.efeito('papel', -8, 1), 'Você foi parar no banco.')) },
    ],
  },
  {
    id: 'nutricionista', titulo: 'Carreira longa', icone: 'folha', peso: 50,
    quando: (st) => st.jogador.idade >= 27,
    texto: 'Um nutricionista de atletas de elite promete prolongar o seu auge.',
    opcoes: [
      { rotulo: 'Contratar', detalhe: 'O declínio começa 1 ano depois', aplicar: (a) => (a.efeito('declinio', 1, 30), 'Dieta nova, corpo novo.') },
      { rotulo: 'Dispensar', detalhe: 'Nada muda', aplicar: () => 'Churrasco liberado.' },
    ],
  },
  {
    id: 'documentario', titulo: 'Documentário', icone: 'camera', peso: 40,
    quando: (st) => st.jogador.ovr >= 76,
    texto: 'Uma plataforma de streaming quer filmar um ano inteiro da sua vida.',
    opcoes: [
      { rotulo: 'Liberar as câmeras', detalhe: 'Mais votos na Bola de Ouro · 35%: distração, −2 OVR', aplicar: (a) => { a.efeito('bola', 4, 2); return sim(a, 0.35, () => (a.ovr(-2), 'Virou sucesso, mas tirou o seu foco: −2 de OVR.'), () => 'Sucesso mundial. Todo mundo sabe quem você é.'); } },
      { rotulo: 'Preservar a privacidade', detalhe: 'Nada muda', aplicar: () => 'Sem câmeras no vestiário.' },
    ],
  },
  {
    id: 'joelho', titulo: 'Dor no joelho', icone: 'cruz', peso: 35,
    texto: 'Uma dor que não passa. Os médicos dão duas opções.',
    opcoes: [
      { rotulo: 'Operar agora', detalhe: '−3 OVR e menos jogos, volta 100%', aplicar: (a) => { a.ovr(-3); a.efeito('jogos', -0.4, 1); return 'Cirurgia bem-sucedida. Recuperação longa.'; } },
      { rotulo: 'Jogar no sacrifício', detalhe: '55%: tudo certo · 45%: lesão grave, −7 OVR', aplicar: (a) => sim(a, 0.55, () => 'Infiltração e foco. O joelho aguentou.', () => (a.ovr(-7), 'Rompeu o ligamento. Temporada perdida.')) },
    ],
  },
  {
    id: 'capitao', titulo: 'A braçadeira', icone: 'faixa', peso: 55,
    quando: (st, a) => st.jogador.idade >= 25 && a.papel() === 'titular',
    texto: 'O técnico quer que você seja o novo capitão do time.',
    opcoes: [
      { rotulo: 'Aceitar a braçadeira', detalhe: 'Time mais forte por 2 temporadas', aplicar: (a) => (a.efeito('titulo', 1, 2), 'Capitão. O vestiário agora é seu.') },
      { rotulo: 'Recusar', detalhe: 'Foco só no seu jogo: +1 OVR', aplicar: (a) => (a.ovr(1), 'Liderança pelo exemplo: +1 de OVR.') },
    ],
  },
  {
    id: 'post', titulo: 'Post antigo viralizou', icone: 'celular', peso: 45, polemica: true,
    texto: 'Uma postagem sua de anos atrás voltou à tona e a torcida quer explicações.',
    opcoes: [
      { rotulo: 'Pedir desculpas', detalhe: 'Caso encerrado', aplicar: () => 'Desculpas aceitas. Vida que segue.' },
      { rotulo: 'Bancar o que disse', detalhe: '50%: a torcida compra a briga · 50%: afastado meia temporada', aplicar: (a) => sim(a, 0.5, () => (a.efeito('titulo', 0.8, 1), 'A torcida fechou com você.'), () => (a.efeito('jogos', -0.5, 1), 'O clube te afastou.')) },
    ],
  },
  {
    id: 'avo', titulo: 'Passaporte novo', icone: 'passaporte', peso: 60,
    quando: (st, a) => !st.selecao.estreia && st.jogador.idade <= 24 && st.jogador.idade >= 19 && !!a.paisAvo(),
    texto: (st, a) => `Descobriram que seu avô nasceu em ${a.pais(a.paisAvo())}. A federação de lá quer você.`,
    opcoes: [
      { rotulo: 'Aceitar o convite', detalhe: 'Troca de seleção para sempre', aplicar: (a) => { a.trocarSelecao(a.paisAvo()); return `Agora você defende ${a.pais(a.paisAvo())}.`; } },
      { rotulo: 'Esperar a seleção do seu país', detalhe: 'Nada muda', aplicar: () => 'Seu sonho é a camisa do seu país.' },
    ],
  },
  {
    id: 'casa', titulo: 'Saudade de casa', icone: 'casa', peso: 45,
    quando: (st, a) => st.jogador.idade >= 27 && !a.emCasa() && !!a.clubeCasa(),
    texto: 'Sua família pede que você volte a jogar perto de casa.',
    opcoes: [
      { rotulo: 'Voltar para o seu país', detalhe: 'Vai para um grande do seu país', aplicar: (a) => { a.mudarPara(a.clubeCasa()); a.efeito('titulo', 0.8, 2); return 'De volta às origens.'; } },
      { rotulo: 'Ficar onde está', detalhe: 'Nada muda', aplicar: () => 'A carreira vem primeiro, por enquanto.' },
    ],
  },
  {
    id: 'gigante', titulo: 'O gigante bateu na porta', icone: 'estrela', peso: 70,
    quando: (st, a) => st.jogador.ovr >= 81 && a.clube().forca < st.jogador.ovr && !!a.clubeGigante(),
    texto: (st, a) => 'Um dos maiores clubes do mundo quer você. Seu clube não quer vender.',
    opcoes: [
      { rotulo: 'Forçar a saída', detalhe: '65%: vai para o gigante · 35%: fica e a torcida vaia, −2 OVR', aplicar: (a) => sim(a, 0.65, () => { const id = a.clubeGigante(); a.mudarPara(id); return `Negócio fechado com o ${a.nomeClube(id)}.`; }, () => (a.ovr(-2), 'O clube segurou. O clima azedou.')) },
      { rotulo: 'Esperar a hora certa', detalhe: '+1 OVR e respeito do clube', aplicar: (a) => (a.ovr(1), 'Paciência. A chance vai voltar.') },
    ],
  },
  {
    id: 'joia', titulo: 'Concorrência de 18 anos', icone: 'raio', peso: 50,
    quando: (st, a) => st.jogador.idade >= 24 && a.papel() === 'titular',
    texto: 'O clube contratou a maior promessa do continente para a sua posição.',
    opcoes: [
      { rotulo: 'Treinar em dobro', detalhe: '70%: +2 OVR · 30%: −1 OVR', aplicar: (a) => sim(a, 0.7, () => (a.ovr(2), 'A vaga continua sua: +2 de OVR.'), () => (a.ovr(-1), 'Excesso de carga: −1 de OVR.')) },
      { rotulo: 'Pedir para sair', detalhe: 'Troca por um clube do mesmo nível', aplicar: (a) => { const id = a.clubeParecido(); a.mudarPara(id); return `Você se transferiu para o ${a.nomeClube(id)}.`; } },
    ],
  },
  {
    id: 'vitalicio', titulo: 'Contrato até o fim', icone: 'caneta', peso: 40,
    quando: (st, a) => st.jogador.idade >= 29 && a.clube().forca >= 76 && !st.emprestimo,
    texto: 'O clube oferece um contrato até o último dia da sua carreira.',
    opcoes: [
      { rotulo: 'Assinar', detalhe: 'Nunca mais será dispensado e vira símbolo do clube', aplicar: (a) => { a.flag('vitalicio', a.clube().id); a.efeito('titulo', 0.6, 3); return 'Assinatura no centro do gramado.'; } },
      { rotulo: 'Manter a liberdade', detalhe: 'Nada muda', aplicar: () => 'Você quer deixar portas abertas.' },
    ],
  },
  {
    id: 'cobrador', titulo: 'Cobrador oficial', icone: 'bola', peso: 45,
    quando: (st) => st.jogador.pos !== 'GOL',
    texto: 'O técnico quer você como cobrador oficial de pênaltis e faltas.',
    opcoes: [
      { rotulo: 'Assumir a responsabilidade', detalhe: 'A próxima final pode ficar nos seus pés', aplicar: (a) => (a.momento(), 'A bola é sua.') },
      { rotulo: 'Deixar com outro', detalhe: 'Nada muda', aplicar: () => 'Menos pressão, mais sono.' },
    ],
  },
  {
    id: 'olimpiada', titulo: 'Jogos Olímpicos', icone: 'tocha', peso: 70,
    quando: (st) => st.jogador.idade >= 20 && st.jogador.idade <= 23,
    texto: (st, a) => `A seleção olímpica ${a.artigo(st.paisSelecao)} te convocou.`,
    opcoes: [
      { rotulo: 'Disputar a Olimpíada', detalhe: (st, a) => `Chance de ouro: ${Math.round(a.chanceOuro() * 100)}% · perde a pré-temporada, −1 OVR`,
        aplicar: (a) => { a.ovr(-1); return sim(a, a.chanceOuro(), () => (a.trofeu('Ouro Olímpico', 'olimpico'), 'Medalha de ouro no peito!'), () => 'Sem medalha de ouro desta vez.'); } },
      { rotulo: 'Ficar no clube', detalhe: '+1 OVR com a pré-temporada completa', aplicar: (a) => (a.ovr(1), 'Pré-temporada completa: +1 de OVR.') },
    ],
  },
  {
    id: 'personal', titulo: 'Treinador particular', icone: 'halter', peso: 50,
    texto: 'Um treinador particular famoso quer trabalhar com você.',
    opcoes: [
      { rotulo: 'Contratar', detalhe: '70%: evolução extra por 2 temporadas · 30%: nada', aplicar: (a) => sim(a, 0.7, () => (a.efeito('cresc', 1, 2), 'Método novo, resultado rápido.'), () => 'Não deu liga.') },
      { rotulo: 'Ficar com a comissão do clube', detalhe: 'Nada muda', aplicar: () => 'Você confia no clube.' },
    ],
  },
  {
    id: 'crise', titulo: 'Salários atrasados', icone: 'alerta', peso: 40,
    quando: (st, a) => a.clube().forca <= 80,
    texto: 'O clube atrasou quatro meses de salário e pede paciência ao elenco.',
    opcoes: [
      { rotulo: 'Ficar e ajudar o clube', detalhe: 'Vira ídolo e o time se fecha por 2 temporadas', aplicar: (a) => { a.efeito('titulo', 1, 2); a.flag('idolo', a.clube().id); return 'O elenco fechou com você.'; } },
      { rotulo: 'Rescindir', detalhe: 'Troca por um clube do mesmo nível', aplicar: (a) => { const id = a.clubeParecido(); a.mudarPara(id); return `Rescisão e contrato novo com o ${a.nomeClube(id)}.`; } },
    ],
  },
  {
    id: 'psicologo', titulo: 'Cabeça no lugar', icone: 'cerebro', peso: 45,
    texto: 'Um psicólogo do esporte se oferece para trabalhar a sua cabeça nos jogos grandes.',
    opcoes: [
      { rotulo: 'Começar a terapia', detalhe: 'Momentos decisivos ficam mais fáceis', aplicar: (a) => (a.flag('frio'), 'Respira. Mira. Bate.') },
      { rotulo: 'Não precisa', detalhe: 'Nada muda', aplicar: () => 'Você confia no seu instinto.' },
    ],
  },
  {
    id: 'tatuagem', titulo: 'Aposta no vestiário', icone: 'pena', peso: 35,
    quando: (st, a) => a.clube().div === 1,
    texto: 'Você perdeu uma aposta com o elenco: tem que tatuar o escudo do clube.',
    opcoes: [
      { rotulo: 'Tatuar o escudo', detalhe: 'A torcida te adota: +1 OVR', aplicar: (a) => { a.ovr(1); a.flag('idolo', a.clube().id); return 'A foto da tatuagem rodou o país.'; } },
      { rotulo: 'Pagar o churrasco', detalhe: 'Nada muda', aplicar: () => 'Churrasco pago, pele intacta.' },
    ],
  },
  {
    id: 'carga', titulo: 'O corpo pede calma', icone: 'cruz', peso: 70,
    quando: (st) => st.jogador.idade >= 32,
    texto: 'O departamento médico sugere reduzir a sua carga de jogos.',
    opcoes: [
      { rotulo: 'Jogar menos', detalhe: 'Menos jogos, declínio mais lento', aplicar: (a) => { a.efeito('jogos', -0.25, 2); a.efeito('declinio', 1, 30); return 'Gestão de carga ativada.'; } },
      { rotulo: 'Jogar tudo', detalhe: '60%: tudo certo · 40%: lesão, −3 OVR', aplicar: (a) => sim(a, 0.6, () => 'Ferro velho não enferruja.', () => (a.ovr(-3), 'A coxa não aguentou: −3 de OVR.')) },
    ],
  },
  {
    id: 'empresario', titulo: 'Empresário famoso', icone: 'maleta', peso: 45,
    quando: (st) => st.jogador.idade <= 30,
    texto: 'Um dos empresários mais poderosos do futebol quer te representar.',
    opcoes: [
      { rotulo: 'Assinar com ele', detalhe: 'Propostas de clubes maiores nas próximas janelas', aplicar: (a) => (a.flag('empresario'), 'Seu telefone não para de tocar.') },
      { rotulo: 'Manter quem te trouxe até aqui', detalhe: 'Nada muda', aplicar: () => 'Lealdade acima de tudo.' },
    ],
  },
  {
    id: 'capa', titulo: 'Capa de videogame', icone: 'controle', peso: 40,
    quando: (st) => st.jogador.ovr >= 84,
    texto: 'Você foi escolhido para a capa do videogame de futebol mais vendido do ano.',
    opcoes: [
      { rotulo: 'Posar para a capa', detalhe: 'Mais votos na Bola de Ouro por 2 temporadas', aplicar: (a) => (a.efeito('bola', 3, 2), 'Seu rosto está em todo lugar.') },
      { rotulo: 'Recusar', detalhe: 'Nada muda', aplicar: () => 'Discrição é o seu estilo.' },
    ],
  },
// ---------- escolhas ligadas à posição ----------
  {
    id: 'falso9', titulo: 'Falso 9', icone: 'seta', peso: 80,
    quando: (st, a) => a.pos() === 'CA' && st.jogador.idade >= 21,
    texto: 'O técnico quer você recuando para armar o jogo em vez de ficar na área.',
    opcoes: [
      { rotulo: 'Virar meia-atacante', detalhe: 'Muda para MEI: mais assistências, menos gols', aplicar: (a) => (a.mudarPosicao('MEI'), 'Agora você é o cérebro do ataque.') },
      { rotulo: 'Continuar centroavante', detalhe: '+20% de gols por 2 temporadas', aplicar: (a) => (a.efeito('gols', 0.2, 2), 'Seu lugar é dentro da área.') },
    ],
  },
  {
    id: 'ponta-para-centro', titulo: 'A velocidade está caindo', icone: 'seta', peso: 90,
    quando: (st, a) => ['PE', 'PD'].includes(a.pos()) && st.jogador.idade >= 28,
    texto: 'Sem a explosão de antes, o técnico sugere jogar mais por dentro, perto do gol.',
    opcoes: [
      { rotulo: 'Virar centroavante', detalhe: 'Muda para CA: mais gols e declínio 1 ano depois', aplicar: (a) => { a.mudarPosicao('CA'); a.efeito('declinio', 1, 30); return 'Faro de gol aguçado. A carreira ganha fôlego.'; } },
      { rotulo: 'Virar meia', detalhe: 'Muda para MEI: mais assistências e declínio 1 ano depois', aplicar: (a) => { a.mudarPosicao('MEI'); a.efeito('declinio', 1, 30); return 'Visão de jogo no lugar da velocidade.'; } },
      { rotulo: 'Continuar na ponta', detalhe: '50%: nada muda · 50%: −2 OVR na briga com os mais jovens', aplicar: (a) => sim(a, 0.5, () => 'Ainda dá para driblar todo mundo.', () => (a.ovr(-2), 'Os laterais já não ficam para trás: −2 de OVR.')) },
    ],
  },
  {
    id: 'meia-recua', titulo: 'Ditar o ritmo de trás', icone: 'prancheta', peso: 85,
    quando: (st, a) => ['MEI', 'MC', 'ME', 'MD'].includes(a.pos()) && st.jogador.idade >= 29,
    texto: 'O técnico quer você mais recuado, como o organizador do time.',
    opcoes: [
      { rotulo: 'Virar volante', detalhe: 'Muda para VOL: declínio 2 anos depois, menos gols', aplicar: (a) => { a.mudarPosicao('VOL'); a.efeito('declinio', 2, 30); return 'O time passa a girar em volta de você.'; } },
      { rotulo: 'Ficar mais à frente', detalhe: '+15% de assistências por 2 temporadas', aplicar: (a) => (a.efeito('ast', 0.15, 2), 'O último passe continua sendo seu.') },
    ],
  },
  {
    id: 'lateral-ala', titulo: 'Lateral ou ala?', icone: 'seta', peso: 80,
    quando: (st, a) => ['LE', 'LD'].includes(a.pos()) && st.jogador.idade <= 26,
    texto: 'O novo esquema pede um ala que ataque o tempo todo.',
    opcoes: [
      { rotulo: 'Virar ala ofensivo', detalhe: (st, a) => `Muda para ${a.pos() === 'LE' ? 'ME' : 'MD'}: mais gols e assistências · −1 OVR na adaptação`, aplicar: (a) => { a.mudarPosicao(a.pos() === 'LE' ? 'ME' : 'MD'); a.ovr(-1); return 'Corredor inteiro para você.'; } },
      { rotulo: 'Seguir na defesa', detalhe: '+1 OVR e vaga garantida', aplicar: (a) => { a.ovr(1); a.efeito('papel', 3, 1); return 'Solidez antes de tudo.'; } },
    ],
  },
  {
    id: 'lateral-zagueiro', titulo: 'Terceiro zagueiro', icone: 'escudo', peso: 85,
    quando: (st, a) => ['LE', 'LD'].includes(a.pos()) && st.jogador.idade >= 29,
    texto: 'Com a experiência, você pode fechar a defesa como zagueiro.',
    opcoes: [
      { rotulo: 'Virar zagueiro', detalhe: 'Muda para ZAG: declínio 2 anos depois', aplicar: (a) => { a.mudarPosicao('ZAG'); a.efeito('declinio', 2, 30); return 'Leitura de jogo vale mais que fôlego.'; } },
      { rotulo: 'Continuar na lateral', detalhe: 'Nada muda', aplicar: () => 'O corredor ainda é seu.' },
    ],
  },
  {
    id: 'zagueiro-area', titulo: 'Bola parada', icone: 'cabeca', peso: 75,
    quando: (st, a) => a.pos() === 'ZAG',
    texto: 'O auxiliar quer você subindo em todos os escanteios e faltas.',
    opcoes: [
      { rotulo: 'Ir para a área adversária', detalhe: 'Gols em dobro por 2 temporadas · 30%: contra-ataque, −1 OVR', aplicar: (a) => { a.efeito('gols', 1, 2); return sim(a, 0.3, () => (a.ovr(-1), 'Gols, mas alguns contra-ataques doeram: −1 de OVR.'), () => 'Cabeçadas certeiras e muitos gols.'); } },
      { rotulo: 'Guardar a defesa', detalhe: '+1 OVR e time mais sólido', aplicar: (a) => { a.ovr(1); a.efeito('titulo', 0.5, 2); return 'Ninguém passa.'; } },
    ],
  },
  {
    id: 'marcar-craque', titulo: 'Anular o craque', icone: 'escudo', peso: 70,
    quando: (st, a) => ['VOL', 'ZAG', 'LE', 'LD', 'MC'].includes(a.pos()) && a.papel() !== 'reserva',
    texto: 'Na decisão, a missão é marcar o melhor jogador do adversário em todo lugar.',
    opcoes: [
      { rotulo: 'Aceitar a missão', detalhe: 'Time mais forte por 1 temporada · 35%: expulsão e suspensão', aplicar: (a) => { a.efeito('titulo', 1.5, 1); return sim(a, 0.35, () => (a.efeito('jogos', -0.3, 1), 'Missão cumprida, mas o vermelho veio.'), () => 'O craque não tocou na bola.'); } },
      { rotulo: 'Jogar o seu jogo', detalhe: 'Nada muda', aplicar: () => 'Cada um no seu quadrado.' },
    ],
  },
  {
    id: 'goleiro-libero', titulo: 'Goleiro-líbero', icone: 'luva', peso: 85,
    quando: (st, a) => a.pos() === 'GOL',
    texto: 'O técnico quer você jogando adiantado, saindo com a bola nos pés.',
    opcoes: [
      { rotulo: 'Topar o estilo moderno', detalhe: '65%: +3 OVR e mais assistências · 35%: falha num clássico, −2 OVR', aplicar: (a) => sim(a, 0.65, () => { a.ovr(3); a.efeito('ast', 2, 2); return 'Lançamentos de 60 metros viraram sua marca.'; }, () => (a.ovr(-2), 'Uma saída errada virou meme: −2 de OVR.')) },
      { rotulo: 'Ficar embaixo das traves', detalhe: '+1 OVR', aplicar: (a) => (a.ovr(1), 'Reflexo puro.') },
    ],
  },
  {
    id: 'goleiro-penaltis', titulo: 'Especialista em pênaltis', icone: 'luva', peso: 70,
    quando: (st, a) => a.pos() === 'GOL',
    texto: 'O preparador de goleiros montou um banco de dados de todos os batedores.',
    opcoes: [
      { rotulo: 'Estudar todos os batedores', detalhe: 'Defesas decisivas ficam mais fáceis', aplicar: (a) => (a.flag('frio'), 'Você sabe para onde cada um bate.') },
      { rotulo: 'Confiar no instinto', detalhe: 'Nada muda', aplicar: () => 'Goleiro de reflexo não precisa de planilha.' },
    ],
  },
  {
    id: 'faltas', titulo: 'Cobrador de faltas', icone: 'mira', peso: 75,
    quando: (st, a) => ['CA', 'PE', 'PD', 'MEI', 'MC', 'ME', 'MD'].includes(a.pos()),
    texto: 'Ficar uma hora a mais todo dia treinando faltas pode mudar a sua carreira.',
    opcoes: [
      { rotulo: 'Treinar faltas todo dia', detalhe: '+25% de gols por 3 temporadas · 20%: lesão muscular, −2 OVR', aplicar: (a) => { a.efeito('gols', 0.25, 3); return sim(a, 0.2, () => (a.ovr(-2), 'Golaços, mas a coxa reclamou: −2 de OVR.'), () => 'Falta perto da área virou meio gol.'); } },
      { rotulo: 'Poupar o corpo', detalhe: 'Nada muda', aplicar: () => 'Descanso também é treino.' },
    ],
  },
  {
    id: 'perna-ruim', titulo: 'A perna ruim', icone: 'chuteira', peso: 60,
    quando: (st, a) => a.pos() !== 'GOL' && st.jogador.idade <= 27,
    texto: (st) => `Os marcadores já sabem que você só usa a ${st.jogador.pe === 'E' ? 'canhota' : 'direita'}.`,
    opcoes: [
      { rotulo: 'Treinar a outra perna', detalhe: '70%: +2 OVR e +1 de teto · 30%: nada', aplicar: (a) => sim(a, 0.7, () => { a.ovr(2); a.pot(1); return 'Agora você é imprevisível.'; }, () => 'Não deu tempo de evoluir.') },
      { rotulo: 'Afiar o ponto forte', detalhe: '+1 OVR', aplicar: (a) => (a.ovr(1), 'Todo mundo sabe, ninguém para.') },
    ],
  },
  {
    id: 'centroavante-forca', titulo: 'Ganhar corpo', icone: 'halter', peso: 65,
    quando: (st, a) => a.pos() === 'CA' && st.jogador.idade <= 24,
    texto: 'Os zagueiros te empurram. O preparador sugere ganhar massa muscular.',
    opcoes: [
      { rotulo: 'Ganhar massa', detalhe: '65%: +2 OVR e +15% de gols por 2 temporadas · 35%: perde velocidade, −2 OVR', aplicar: (a) => sim(a, 0.65, () => { a.ovr(2); a.efeito('gols', 0.15, 2); return 'Agora quem empurra é você.'; }, () => (a.ovr(-2), 'Ficou forte e lento: −2 de OVR.')) },
      { rotulo: 'Continuar leve e rápido', detalhe: 'Nada muda', aplicar: () => 'Velocidade é a sua arma.' },
    ],
  },
  {
    id: 'polivalente', titulo: 'Coringa do elenco', icone: 'prancheta', peso: 60,
    quando: (st, a) => a.papel() !== 'titular' && a.pos() !== 'GOL' && st.jogador.idade >= 19,
    texto: 'O técnico promete minutos se você aceitar jogar em qualquer posição.',
    opcoes: [
      { rotulo: 'Ser o coringa', detalhe: 'Mais minutos por 2 temporadas · −1 OVR', aplicar: (a) => { a.efeito('papel', 4, 2); a.ovr(-1); return 'Você entra em todo jogo, em qualquer lugar.'; } },
      { rotulo: 'Brigar pela sua posição', detalhe: 'Nada muda', aplicar: () => 'Você quer a vaga, não um remendo.' },
    ],
  },
// ---------- mais variedade ----------
  {
    id: 'oferta-china', titulo: 'Proposta do Japão', icone: 'dinheiro', peso: 35,
    quando: (st, a) => st.jogador.idade >= 26 && st.jogador.idade <= 31 && st.jogador.ovr < 82 && st.jogador.pais !== 'JPN' && a.clube().liga !== 'JPN1',
    texto: 'Um clube japonês oferece um salário três vezes maior, mas longe dos holofotes.',
    opcoes: [
      { rotulo: 'Recusar e seguir competindo', detalhe: '+1 OVR com a motivação', aplicar: (a) => (a.ovr(1), 'A vitrine vale mais que o dinheiro.') },
      { rotulo: 'Aceitar e ir para o Japão', detalhe: 'Vai para a J1 League e some da Bola de Ouro por 3 temporadas', aplicar: (a) => { a.mudarPara(a.clubeDaLiga('JPN1')); a.efeito('bola', -10, 3); return 'Você negociou uma saída em grande estilo, mas ficou longe dos holofotes.'; } },
    ],
  },
  {
    id: 'idioma', titulo: 'Novo idioma', icone: 'celular', peso: 45,
    quando: (st, a) => !a.emCasa(),
    texto: 'No clube estrangeiro, o vestiário fala outra língua e você se sente isolado.',
    opcoes: [
      { rotulo: 'Fazer aulas todos os dias', detalhe: '+1 OVR e time mais unido', aplicar: (a) => { a.ovr(1); a.efeito('titulo', 0.5, 2); return 'Em seis meses você já fazia piada no vestiário.'; } },
      { rotulo: 'Deixar para depois', detalhe: '30%: queda de rendimento, −1 OVR', aplicar: (a) => sim(a, 0.3, () => (a.ovr(-1), 'A adaptação demorou: −1 de OVR.'), () => 'O futebol fala por você.') },
    ],
  },
  {
    id: 'ex-tecnico', titulo: 'O antigo treinador chama', icone: 'prancheta', peso: 40,
    quando: (st) => st.clubesPassados.length >= 1 && st.jogador.idade >= 23,
    texto: 'O técnico que mais confiou em você assumiu um gigante e quer te levar junto.',
    opcoes: [
      { rotulo: 'Seguir o treinador', detalhe: 'Vai para um clube mais forte e titular por 2 temporadas', aplicar: (a) => { const id = a.clubeGigante() || a.clubeParecido(); a.mudarPara(id); a.efeito('papel', 5, 2); const tec = a.levarTecnico(); return tec ? `Reencontro com ${tec} no ${a.nomeClube(id)}.` : `Reencontro no ${a.nomeClube(id)}.`; } },
      { rotulo: 'Ficar onde está', detalhe: 'Nada muda', aplicar: () => 'Gratidão não é contrato.' },
    ],
  },
  {
    id: 'filho', titulo: 'Pai pela primeira vez', icone: 'casa', peso: 40,
    quando: (st) => st.jogador.idade >= 24 && st.jogador.idade <= 34,
    texto: 'Seu primeiro filho vai nascer na semana da semifinal.',
    opcoes: [
      { rotulo: 'Estar no parto', detalhe: 'Perde o jogo, mas a torcida entende: +1 OVR na volta', aplicar: (a) => (a.ovr(1), 'Você voltou leve e decisivo.') },
      { rotulo: 'Jogar a semifinal', detalhe: 'Time mais forte na temporada · a família não esquece', aplicar: (a) => (a.efeito('titulo', 1, 1), lance(a, 'Gol dedicado ao filho, comemorado de longe.', 'Pênalti defendido e dedicado ao filho, comemorado de longe.')) },
    ],
  },
  {
    id: 'clausula', titulo: 'Cláusula de rescisão', icone: 'caneta', peso: 45,
    quando: (st) => st.jogador.ovr >= 78 && st.jogador.idade <= 28,
    texto: 'O clube quer renovar, mas o seu empresário sugere uma multa baixa para facilitar uma saída.',
    opcoes: [
      { rotulo: 'Multa baixa', detalhe: 'Propostas de clubes maiores nas próximas janelas', aplicar: (a) => (a.flag('empresario'), 'Os grandes já anotaram o valor.') },
      { rotulo: 'Multa alta e salário maior', detalhe: 'Mais respeito no clube: time mais forte por 2 temporadas', aplicar: (a) => (a.efeito('titulo', 0.7, 2), 'Você virou o rosto do projeto.') },
    ],
  },
  {
    id: 'calor', titulo: 'Jogos na altitude', icone: 'alerta', peso: 35,
    quando: (st, a) => ['CONMEBOL'].includes(a.clube().conf),
    texto: 'Sequência de jogos fora de casa na altitude e no calor extremo.',
    opcoes: [
      { rotulo: 'Jogar todos', detalhe: '60%: herói da classificação · 40%: desgaste, −2 OVR', aplicar: (a) => sim(a, 0.6, () => (a.efeito('titulo', 1, 1), 'Você carregou o time morro acima.'), () => (a.ovr(-2), 'O corpo cobrou: −2 de OVR.')) },
      { rotulo: 'Ser poupado', detalhe: 'Nada muda', aplicar: () => 'Gestão inteligente.' },
    ],
  },
  {
    id: 'braco-direito', titulo: 'Parceria de ataque', icone: 'mao', peso: 45,
    quando: (st, a) => a.grupo() === 'ATA' || a.grupo() === 'MEI',
    texto: 'O clube contratou um jogador que combina perfeitamente com você em campo.',
    opcoes: [
      { rotulo: 'Jogar para ele', detalhe: '+30% de assistências por 2 temporadas', aplicar: (a) => (a.efeito('ast', 0.3, 2), 'Tabelas que viraram vídeo no mundo todo.') },
      { rotulo: 'Ele que jogue para você', detalhe: '+20% de gols por 2 temporadas', aplicar: (a) => (a.efeito('gols', 0.2, 2), 'Dupla de ouro, e o artilheiro é você.') },
    ],
  },
  {
    id: 'pressao', titulo: 'Pressão da torcida', icone: 'fogo', peso: 40,
    quando: (st, a) => a.papel() === 'titular' && st.jogador.idade >= 22,
    texto: 'Depois de três jogos ruins, a torcida pede você no banco.',
    opcoes: [
      { rotulo: 'Responder em campo', detalhe: '55%: +2 OVR · 45%: vai mesmo para o banco', aplicar: (a) => sim(a, 0.55, () => (a.ovr(2), lance(a, 'Dois gols e a torcida cantou seu nome.', 'Três defesas difíceis e a torcida cantou seu nome.', 'Partida perfeita e a torcida cantou seu nome.')), () => (a.efeito('papel', -6, 1), 'O técnico cedeu à pressão.')) },
      { rotulo: 'Pedir para descansar', detalhe: 'Menos jogos por meia temporada', aplicar: (a) => (a.efeito('jogos', -0.2, 1), 'Cabeça fresca para voltar.') },
    ],
  },
  {
    id: 'seletiva', titulo: 'Convite para jogos amistosos', icone: 'passaporte', peso: 45,
    quando: (st) => !st.selecao.estreia && st.jogador.idade >= 20 && st.jogador.ovr >= 70,
    texto: 'O técnico da seleção quer te ver de perto num período de treinos.',
    opcoes: [
      { rotulo: 'Ir e se mostrar', detalhe: 'Mais perto da convocação por 2 temporadas · −1 OVR na pré-temporada', aplicar: (a) => { a.efeito('selecao', 3, 2); a.ovr(-1); return 'O técnico anotou o seu nome.'; } },
      { rotulo: 'Focar no clube', detalhe: '+1 OVR', aplicar: (a) => (a.ovr(1), 'A seleção vem com o tempo.') },
    ],
  },
  {
    id: 'reality', titulo: 'Lado empresário', icone: 'maleta', peso: 30,
    quando: (st) => st.jogador.idade >= 25,
    texto: 'Amigos propõem abrir uma rede de academias com o seu nome.',
    opcoes: [
      { rotulo: 'Investir', detalhe: '60%: sucesso e mais visibilidade · 40%: dor de cabeça, −1 OVR', aplicar: (a) => sim(a, 0.6, () => (a.efeito('bola', 2, 2), 'Seu nome virou marca.'), () => (a.ovr(-1), 'Processos e reuniões tiraram o seu foco.')) },
      { rotulo: 'Só futebol por enquanto', detalhe: 'Nada muda', aplicar: () => 'Negócios depois da aposentadoria.' },
    ],
  },
  {
    id: 'clássico', titulo: 'Semana de clássico', icone: 'raio', peso: 45,
    quando: (st, a) => a.clube().div === 1,
    texto: 'O maior clássico do país é no domingo e a imprensa pergunta se você vai provocar o rival.',
    opcoes: [
      { rotulo: 'Provocar na entrevista', detalhe: '50%: decide o jogo e vira ídolo · 50%: some em campo, −1 OVR', aplicar: (a) => sim(a, 0.5, () => { a.flag('idolo', a.clube().id); return lance(a, 'Gol e comemoração na frente da torcida rival.', 'Defesa no último lance e comemoração na frente da torcida rival.'); }, () => (a.ovr(-1), 'A provocação voltou contra você.')) },
      { rotulo: 'Respeitar o adversário', detalhe: 'Nada muda', aplicar: () => 'Elegância também ganha jogo.' },
    ],
  },
  {
    id: 'mentorar', titulo: 'O garoto da base', icone: 'mao', peso: 50,
    quando: (st) => st.jogador.idade >= 30,
    texto: 'Uma joia de 17 anos joga na sua posição e pede conselhos.',
    opcoes: [
      { rotulo: 'Ensinar tudo', detalhe: 'Time mais forte por 2 temporadas · você perde espaço aos poucos', aplicar: (a) => { a.efeito('titulo', 1, 2); a.efeito('papel', -2, 2); return 'O garoto vai longe, e todos sabem quem o formou.'; } },
      { rotulo: 'Defender a sua vaga', detalhe: '+1 OVR', aplicar: (a) => (a.ovr(1), 'O lugar ainda é seu.') },
    ],
  },
];
