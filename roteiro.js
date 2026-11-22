/* =====================================================================
   ROTEIRO DO TELÃO
   Aqui fica SÓ o conteúdo. Para mudar textos, tempos ou ordem das cenas,
   mexa neste arquivo. O "motor" que roda tudo está em app.js.

   Cada cena (item da lista ROTEIRO) pode ter:
   - id:          nome da cena (só para você se organizar)
   - visual:      desenho que aparece (nome de svg.js) ou uma lista deles
                  Opções: 'sistema', 'feto', 'transicao', 'deus', 'onda',
                          'fotos', 'jovem', 'planeta', 'contagem', 'explosao'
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
   ===================================================================== */


/* ---------------------------------------------------------------------
   FOTOS DA "GERAÇÃO"
   Quando tiver as fotos, coloque o caminho de cada uma aqui. Exemplo:
   const FOTOS = ['img/foto1.jpg', 'img/foto2.jpg'];
   Enquanto a lista estiver vazia, o telão mostra silhuetas em SVG.
   --------------------------------------------------------------------- */
const FOTOS = [];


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
    visual: 'sistema',
    duracao: 3500,
    linhas: []
  },

  {
    // Voz de Deus (imagem)
    id: 'voz-de-deus-abertura',
    visual: 'deus',
    linhas: [
      {
        texto: '“Antes de existir uma história, existe uma vida, existe um propósito. Antes que alguém possa conhecer o mundo, eu já conheço quem está sendo formado.”'
      }
    ]
  },

  {
    // Telão: aparece o feto
    id: 'feto',
    visual: 'feto',
    linhas: [
      { texto: '“Eu te vejo quando ainda não há palavras.”' },
      { texto: '“Eu te vejo quando ainda não há escolhas.”' },
      { texto: '“Eu vejo: uma vida tomando forma pouco a pouco.”' }
    ]
  },

  {
    // Telão: transição do feto para o corpo (scanner).
    // O scanner começa em 1,5s e leva 7s; os textos acompanham esse tempo.
    id: 'feto-para-jovem',
    visual: 'transicao',
    duracao: 14000,
    linhas: [
      { texto: '“E então aquilo que era apenas uma possibilidade ganha um rosto.”', atraso: 1500 },
      { texto: '“Uma identidade, Um nome.”', atraso: 8000 }
    ]
  },


  /* ===== CRIAÇÃO DOS 4 JOVENS =====
     Cada jovem aparece com nome, idade, sexo e missão.
     A voz de Deus (off) entra um pouco depois do cartão aparecer. */

  {
    id: 'jovem-1',
    visual: 'jovem',
    jovem: JOVENS[0],
    duracao: 8000,
    linhas: [
      { texto: '“Uma vida, uma história, um propósito.”', atraso: 2500 }
    ]
  },

  {
    id: 'jovem-2',
    visual: 'jovem',
    jovem: JOVENS[1],
    duracao: 8000,
    linhas: [
      { texto: '“Uma nova história começa.”', atraso: 2500 }
    ]
  },

  {
    id: 'jovem-3',
    visual: 'jovem',
    jovem: JOVENS[2],
    duracao: 8000,
    linhas: [
      { texto: '“Histórias diferentes, caminhos diferentes, mas o mesmo criador.”', atraso: 2500 }
    ]
  },

  {
    id: 'jovem-4',
    visual: 'jovem',
    jovem: JOVENS[3],
    duracao: 9000,
    linhas: [
      { texto: '“E ainda há mais uma vida, mais um nome, mais uma história para começar.”', atraso: 2500 }
    ]
  },


  /* ===== DEUS NO TELÃO ===== */

  {
    id: 'deus-no-telao',
    visual: 'deus',
    visualFundo: true,
    posicao: 'centro',
    linhas: [
      { texto: '“4 vidas.”', estilo: 'destaque' },
      { texto: '“4 histórias.”', estilo: 'destaque' },
      { texto: '“4 caminhos que acabam de começar.”', estilo: 'destaque' },
      { texto: '“Mas eles não são os únicos.”', estilo: 'destaque' },
      { texto: '“Porque enquanto vocês olham para esses 4…”', estilo: 'destaque' }
    ]
  },

  {
    // Telão: várias fotos
    id: 'geracao-fotos',
    visual: 'fotos',
    posicao: 'centro',
    duracao: 7000,
    linhas: [
      { texto: 'UMA GERAÇÃO INTEIRA ESTÁ SENDO CRIADA.', estilo: 'destaque', atraso: 3000 }
    ]
  },

  {
    // Voz de Deus (off)
    id: 'voz-missao',
    visual: 'onda',
    linhas: [
      { texto: '“E cada um deles recebeu uma missão.”' }
    ]
  },


  /* ===== DESTINO: PLANETA 30 CPO =====
     "planeta: [início, fim]" controla o tamanho do planeta, que vai
     crescendo de uma cena para a outra (preparando a chegada). */

  {
    id: 'destino',
    visual: 'planeta',
    planeta: [0.5, 0.7],
    posicao: 'centro',
    duracao: 6000,
    linhas: [
      { texto: 'O DESTINO DE VOCÊS É PARA O PLANETA 30º CPO', estilo: 'alerta' }
    ]
  },


  /* ===== CONTAGEM REGRESSIVA ===== */

  { id: 'contagem-5', visual: ['planeta', 'contagem'], planeta: [0.7, 0.85], numero: 5, duracao: 1000, linhas: [] },
  { id: 'contagem-4', visual: ['planeta', 'contagem'], planeta: [0.85, 1.0], numero: 4, duracao: 1000, linhas: [] },
  { id: 'contagem-3', visual: ['planeta', 'contagem'], planeta: [1.0, 1.2], numero: 3, duracao: 1000, linhas: [] },
  { id: 'contagem-2', visual: ['planeta', 'contagem'], planeta: [1.2, 1.5], numero: 2, duracao: 1000, linhas: [] },
  { id: 'contagem-1', visual: ['planeta', 'contagem'], planeta: [1.5, 2.2], numero: 1, duracao: 1000, linhas: [] },


  /* ===== EXPLOSÃO =====
     Clarão, bola de fogo, ondas de choque e faíscas; a tela treme.
     O planeta continua do tamanho em que a contagem parou e some no clarão. */

  {
    id: 'explosao',
    visual: ['planeta', 'explosao'],
    planeta: [2.2, 2.6],
    duracao: 5000,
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
