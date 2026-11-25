/* =====================================================================
   ROTEIRO DO TELÃO
   Aqui fica SÓ o conteúdo. Para mudar textos, tempos ou ordem das cenas,
   mexa neste arquivo. O "motor" que roda tudo está em app.js.

   Cada cena (item da lista ROTEIRO) pode ter:
   - id:          nome da cena (só para você se organizar)
   - visual:      desenho que aparece (nome de svg.js) ou uma lista deles
                  Opções: 'sistema', 'feto', 'transicao', 'deus', 'onda',
                          'fotos', 'jovem', 'planeta', 'contagem', 'explosao', 'multidao'
                  ('deus' = rosto de Cristo em low-poly, imagens/rosto-cristo.svg)
   - visualFundo: true = deixa o desenho mais apagado, para o texto brilhar
   - posicao:     onde o texto fica: 'baixo' (padrão) ou 'centro'
   - linhas:      lista de falas/textos. Cada uma tem:
                    texto:  o que aparece
                    estilo: 'fala' (padrão), 'destaque' ou 'alerta' (vermelho)
                    atraso: (opcional) em milissegundos, quando entra na cena
                    tempo:  (opcional) quanto tempo ela "ocupa" antes da próxima
   - duracao:     (opcional) tempo total da cena em milissegundos.
                  Se não colocar, é calculado pelo tamanho dos textos.
   - narracao:    (opcional) áudio da cena: { arquivo: 'audio/x.m4a', em: 12.5 }
                  "em" = em que segundo do áudio esta cena começa.
                  "ate" (opcional) = segundo do áudio em que o trecho para.
                  "atraso" (opcional) = ms depois do início da cena para tocar.
                  Cenas seguidas com o mesmo arquivo tocam o áudio sem cortes.
                  Cena sem "narracao" para o áudio.
   ===================================================================== */


/* ---------------------------------------------------------------------
   FOTOS DA "GERAÇÃO" (o mural de fotos)
   As fotos ficam em imagens/geracao/ com nomes 01.jpg, 02.jpg, 03.jpg...
   O mural tem um quadradinho para cada foto (nenhuma se repete), em 6 linhas.
   Para colocar mais: salve as novas com o próximo número e aumente
   QUANTIDADE_DE_FOTOS. Se a lista ficar vazia, aparecem silhuetas.
   --------------------------------------------------------------------- */
// Volume da música Elohim (0 a 1). O arquivo é ~20 dB mais alto que as narrações.
const VOLUME_DA_MUSICA = 0.3;

const QUANTIDADE_DE_FOTOS = 60;

const FOTOS = [];
for (let n = 1; n <= QUANTIDADE_DE_FOTOS; n++) {
  FOTOS.push('imagens/geracao/' + (n < 10 ? '0' + n : n) + '.jpg');
}


/* ---------------------------------------------------------------------
   OS 4 JOVENS
   Preencha nome, idade e sexo reais. A missão já vem do roteiro.
   Se tiver a foto de cada um, coloque o caminho em "foto".
   --------------------------------------------------------------------- */
const JOVENS = [
  {
    numero: 1,
    nome: 'Felipe Casimiro Carlesse',
    idade: '15',
    sexo: 'Masculino',
    missao: 'RECRUTAR TRIPULANTES',
    foto: 'imagens/jovens/Felipe.jpeg'
  },
  {
    numero: 2,
    nome: 'Geovanna Campos de Oliveira Teles',
    idade: '20',
    sexo: 'Feminino',
    missao: 'PERMANECER ATÉ O CÉU',
    foto: 'imagens/jovens/Geovanna.jpeg'
  },
  {
    numero: 3,
    nome: 'Igor da Silva Borges',
    idade: '14',
    sexo: 'Masculino',
    missao: 'ATENDER O SEU CHAMADO',
    foto: 'imagens/jovens/Igor.jpeg'
  },
  {
    numero: 4,
    nome: 'Katia Aparecida Bezerra Borges',
    idade: '24',
    sexo: 'Feminino',
    missao: 'SE ENTREGAR VERDADEIRAMENTE',
    foto: 'imagens/jovens/Katia.jpeg'
  }
];


/* ---------------------------------------------------------------------
   AS CENAS
   --------------------------------------------------------------------- */
const ROTEIRO = [

  /* ===== ABERTURA: A CRIAÇÃO E A MISSÃO ===== */

  {
    // Visual tecnológico, parecido com um sistema de criação
    id: 'abertura',
    // Sons: sistema ligando, radar e dados (o telão não começa mudo)
    sons: [['ligar', 0], ['ping', 1300], ['linha', 2200], ['ping', 2900]],
    visual: 'sistema',
    duracao: 3500,
    linhas: []
  },

  /* ===== NARRAÇÃO 1 (audio/narracao-tela-1.m4a, ~32s) =====
     Um áudio só, do "Antes de existir uma história" até "Um nome".
     Ele toca sem cortes pelas 3 cenas abaixo. Em cada cena,
     "narracao.em" diz em que segundo do áudio a cena começa, e o
     "atraso" de cada legenda foi ajustado para entrar junto com a voz.
     Tempos da voz no áudio (segundos):
       0,4–11,1  Antes de existir... sendo formado.
      12,2–14,6  Eu te vejo... palavras.
      15,5–17,6  Eu te vejo... escolhas.
      18,1–20,9  Eu vejo: uma vida...
      21,6–27,2  E então aquilo... ganha um rosto.
      28,3–30,3  Uma identidade, Um nome.
     Se a legenda estiver adiantada/atrasada, mexa no "atraso" dela. */

  {
    // Voz de Deus (imagem) — o áudio começa aqui (segundo 0)
    id: 'voz-de-deus-abertura',
    // Som: brilho suave quando o rosto aparece
    sons: [['brilho', 0]],
    visual: 'deus',
    narracao: { arquivo: 'audio/narracao-tela-1.m4a', em: 0 },
    duracao: 11700,
    linhas: [
      {
        texto: '“Antes de existir uma história, existe uma vida, existe um propósito. Antes que alguém possa conhecer o mundo, eu já conheço quem está sendo formado.”',
        atraso: 300
      }
    ]
  },

  {
    // Telão: aparece o feto (começa no segundo 11,7 do áudio)
    id: 'feto',
    // Som: coração batendo baixinho, por baixo da voz
    sons: [['coracao', 0, 9.7]],
    visual: 'feto',
    narracao: { arquivo: 'audio/narracao-tela-1.m4a', em: 11.7 },
    duracao: 9700,
    linhas: [
      { texto: '“Eu te vejo quando ainda não há palavras.”', atraso: 400 },
      { texto: '“Eu te vejo quando ainda não há escolhas.”', atraso: 3700 },
      { texto: '“Eu vejo: uma vida tomando forma pouco a pouco.”', atraso: 6400 }
    ]
  },

  {
    // Telão: transição do feto para o corpo (scanner). Começa no segundo 21,4 do áudio.
    // O scanner começa em 1,5s e leva 7s; o áudio termina ~9s depois do início da cena.
    id: 'feto-para-jovem',
    // Sons: scanner descendo (1,5s a 8,5s) e o corpo de luz acendendo, que preenche o silêncio do fim
    sons: [['varredura', 1500, 7], ['luz', 8500, 5.5]],
    visual: 'transicao',
    narracao: { arquivo: 'audio/narracao-tela-1.m4a', em: 21.4 },
    duracao: 14000,
    linhas: [
      { texto: '“E então aquilo que era apenas uma possibilidade ganha um rosto.”', atraso: 100 },
      { texto: '“Uma identidade, Um nome.”', atraso: 6900 }
    ]
  },


  /* ===== CRIAÇÃO DOS 4 JOVENS =====
     Cada jovem aparece com nome, idade, sexo e missão.
     A voz de Deus (off) entra um pouco depois do cartão aparecer.

     NARRAÇÃO 2 (audio/narracao-jovens.m4a, ~15s): as 4 falas em sequência.
     Cada cartão toca SÓ o seu pedaço ("em" até "ate"), começando
     "atraso" ms depois que o cartão aparece (junto com a legenda).
     Tempos da voz no áudio (segundos):
        0,0–2,3   Uma vida, uma história, um propósito.
        3,4–4,5   Uma nova história começa.
        5,0–8,2   Histórias diferentes... o mesmo criador.
        9,4–14,1  E ainda há mais uma vida... para começar. */

  {
    id: 'jovem-1',
    // Sons: cartão entrando, dados aparecendo, missão confirmada; ping depois da voz
    sons: [['whoosh', 0], ['alvo', 300], ['linha', 600], ['linha', 900], ['confirmado', 1300], ['ping', 6000]],
    visual: 'jovem',
    jovem: JOVENS[0],
    narracao: { arquivo: 'audio/narracao-jovens.m4a', em: 0, ate: 2.7, atraso: 2500 },
    duracao: 8000,
    linhas: [
      { texto: '“Uma vida, uma história, um propósito.”', atraso: 2500 }
    ]
  },

  {
    id: 'jovem-2',
    // Sons: cartão entrando, dados aparecendo, missão confirmada; ping depois da voz
    sons: [['whoosh', 0], ['alvo', 300], ['linha', 600], ['linha', 900], ['confirmado', 1300], ['ping', 6000]],
    visual: 'jovem',
    jovem: JOVENS[1],
    narracao: { arquivo: 'audio/narracao-jovens.m4a', em: 3.2, ate: 4.8, atraso: 2300 },
    duracao: 8000,
    linhas: [
      { texto: '“Uma nova história começa.”', atraso: 2500 }
    ]
  },

  {
    id: 'jovem-3',
    // Sons: cartão entrando, dados aparecendo, missão confirmada; ping depois da voz
    sons: [['whoosh', 0], ['alvo', 300], ['linha', 600], ['linha', 900], ['confirmado', 1300], ['ping', 6000]],
    visual: 'jovem',
    jovem: JOVENS[2],
    narracao: { arquivo: 'audio/narracao-jovens.m4a', em: 4.85, ate: 8.7, atraso: 2350 },
    duracao: 8000,
    linhas: [
      { texto: '“Histórias diferentes, caminhos diferentes, mas o mesmo criador.”', atraso: 2500 }
    ]
  },

  {
    id: 'jovem-4',
    // Sons: cartão entrando, dados aparecendo, missão confirmada
    sons: [['whoosh', 0], ['alvo', 300], ['linha', 600], ['linha', 900], ['confirmado', 1300]],
    visual: 'jovem',
    jovem: JOVENS[3],
    narracao: { arquivo: 'audio/narracao-jovens.m4a', em: 9.2, ate: 15.1, atraso: 2300 },
    duracao: 9000,
    linhas: [
      { texto: '“E ainda há mais uma vida, mais um nome, mais uma história para começar.”', atraso: 2500 }
    ]
  },


  /* ===== NARRAÇÃO 3 (audio/narracao-4-vidas.m4a, ~28s) =====
     Do "4 vidas" até a contagem regressiva (a explosão vem logo depois).
     Tempos da voz no áudio (segundos):
        0,0   4 vidas.               11,0   Uma geração inteira...
        1,36  4 histórias.           14,36  E cada um deles recebeu uma missão.
        2,61  4 caminhos...          17,02  O destino de vocês... 30º CPO
        5,73  Mas eles não são...    21,45 / 22,95 / 24,14 / 25,39 / 26,76
        7,64  Porque enquanto...            contagem 5, 4, 3, 2, 1
     Deus, fotos e missão tocam cada uma o seu pedaço ("em" até "ate").
     Do destino até a explosão o áudio é contínuo: a duração de cada
     número da contagem segue o ritmo da voz. */

  /* ===== DEUS NO TELÃO ===== */

  {
    // A voz começa 0,8s depois que o rosto aparece
    id: 'deus-no-telao',
    // Som: brilho suave quando o rosto aparece
    sons: [['brilho', 0]],
    visual: 'deus',
    visualFundo: true,
    posicao: 'centro',
    narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 0, ate: 10.4, atraso: 800 },
    duracao: 11200,
    linhas: [
      { texto: '“4 vidas.”', estilo: 'destaque', atraso: 800 },
      { texto: '“4 histórias.”', estilo: 'destaque', atraso: 2150 },
      { texto: '“4 caminhos que acabam de começar.”', estilo: 'destaque', atraso: 3400 },
      { texto: '“Mas eles não são os únicos.”', estilo: 'destaque', atraso: 6500 },
      { texto: '“Porque enquanto vocês olham para esses 4…”', estilo: 'destaque', atraso: 8400 }
    ]
  },

  {
    // Telão: várias fotos. A frase entra quando a grade já encheu (3s).
    id: 'geracao-fotos',
    // Som: tiquezinhos enquanto o mural de fotos enche
    sons: [['mural', 0]],
    visual: 'fotos',
    posicao: 'centro',
    narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 10.4, ate: 13.8, atraso: 2400 },
    duracao: 7000,
    linhas: [
      { texto: 'UMA GERAÇÃO INTEIRA ESTÁ SENDO CRIADA.', estilo: 'destaque', atraso: 3000 }
    ]
  },

  {
    // Voz de Deus (off)
    id: 'voz-missao',
    visual: 'onda',
    narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 13.8, ate: 16.6 },
    duracao: 3600,
    linhas: [
      { texto: '“E cada um deles recebeu uma missão.”', atraso: 550 }
    ]
  },


  /* ===== DESTINO: PLANETA 30 CPO =====
     "planeta: [início, fim]" controla o tamanho do planeta, que vai
     crescendo de uma cena para a outra (preparando a chegada).
     Daqui até a explosão o áudio toca sem cortes. */

  {
    id: 'destino',
    // Sons: planeta chegando e o alerta do destino
    sons: [['whoosh', 0], ['alerta', 350]],
    visual: 'planeta',
    planeta: [0.5, 0.7],
    posicao: 'centro',
    narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 16.6 },
    duracao: 4850,
    linhas: [
      { texto: 'O DESTINO DE VOCÊS É PARA O PLANETA 30º CPO', estilo: 'alerta', atraso: 400 }
    ]
  },


  /* ===== CONTAGEM REGRESSIVA =====
     Cada número aparece junto com a voz falando ele. */

  { id: 'contagem-5', visual: ['planeta', 'contagem'], planeta: [0.7, 0.85], numero: 5, efeito: 'contagem', narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 21.45 }, duracao: 1500, linhas: [] },
  { id: 'contagem-4', visual: ['planeta', 'contagem'], planeta: [0.85, 1.0], numero: 4, efeito: 'contagem', narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 22.95 }, duracao: 1190, linhas: [] },
  { id: 'contagem-3', visual: ['planeta', 'contagem'], planeta: [1.0, 1.2], numero: 3, efeito: 'contagem', narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 24.14 }, duracao: 1250, linhas: [] },
  { id: 'contagem-2', visual: ['planeta', 'contagem'], planeta: [1.2, 1.5], numero: 2, efeito: 'contagem', narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 25.39 }, duracao: 1370, linhas: [] },
  { id: 'contagem-1', visual: ['planeta', 'contagem'], planeta: [1.5, 2.2], numero: 1, efeito: 'contagem', narracao: { arquivo: 'audio/narracao-4-vidas.m4a', em: 26.76 }, duracao: 1000, linhas: [] },


  /* ===== EXPLOSÃO =====
     Clarão, bola de fogo, ondas de choque e faíscas; a tela treme.
     O planeta continua do tamanho em que a contagem parou e some no clarão. */

  {
    id: 'explosao',
    visual: ['planeta', 'explosao'],
    planeta: [2.2, 2.6],
    efeito: 'explosao',
    // A música começa junto com o estouro (volume: 0 a 1; ela é bem mais alta que a narração)
    narracao: { arquivo: 'audio/musica-elohim.mp3', em: 0, volume: VOLUME_DA_MUSICA },
    duracao: 5000,
    linhas: []
  },

  /* ===== MULTIDÃO + MÚSICA "ELOHIM" =====
     Depois da explosão, as pessoas azuis passam em loop (video/multidao.mp4,
     feito a partir do eloim.GIF) até a música acabar (2min50s no total;
     5s já tocaram na explosão, então esta cena dura o resto: 165,4s). */
  {
    id: 'multidao',
    visual: 'multidao',
    narracao: { arquivo: 'audio/musica-elohim.mp3', em: 5, volume: VOLUME_DA_MUSICA },
    duracao: 165400,
    linhas: []
  },

  {
    // Fim do trecho: tela calma depois da explosão
    id: 'fim-do-trecho',
    visual: 'nenhum',
    duracao: 1800,
    linhas: []
  }
];
