/* =====================================================================
   DESENHOS (SVG) DO TELÃO
   Cada item de VISUAIS é uma função que devolve o "desenho" de uma cena.
   O nome da função é o mesmo usado no campo "visual" do roteiro.js.
   Tudo é código (SVG), sem imagem, então fica leve e fluido no telão.
   ===================================================================== */


/* ---------------------------------------------------------------------
   Função auxiliar: protege textos para não quebrar o HTML
   (por exemplo, se alguém escrever "<" em um nome).
   --------------------------------------------------------------------- */
function esc(texto) {
  return String(texto).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}


/* ---------------------------------------------------------------------
   Silhueta de uma pessoa (cabeça + ombros).
   Usada no lugar das fotos enquanto elas não existem.
   --------------------------------------------------------------------- */
function silhueta() {
  return '<svg class="silhueta" viewBox="0 0 100 100" role="img" aria-label="Silhueta de jovem">' +
    '<circle cx="50" cy="34" r="16"></circle>' +
    '<path d="M18 92 C18 66 32 56 50 56 C68 56 82 66 82 92 Z"></path>' +
    '</svg>';
}


/* ---------------------------------------------------------------------
   Os desenhos
   --------------------------------------------------------------------- */
const VISUAIS = {

  /* Nenhum desenho: tela só com o fundo */
  nenhum: function () {
    return '';
  },


  /* SISTEMA DE CRIAÇÃO: anéis girando, como um painel tecnológico */
  sistema: function () {
    // Marquinhas ao redor do anel grande (60 traços, como um relógio)
    let marcas = '';
    for (let i = 0; i < 60; i++) {
      const tamanho = (i % 5 === 0) ? -164 : -172;
      marcas += '<line x1="0" y1="-180" x2="0" y2="' + tamanho + '" transform="rotate(' + (i * 6) + ')"></line>';
    }

    return '<svg class="svg-central" viewBox="-200 -200 400 400" aria-hidden="true">' +
      '<g class="anel anel-lento">' +
      '<circle r="190" class="tracejado"></circle>' + marcas +
      '</g>' +
      '<g class="anel anel-rapido">' +
      '<circle r="140" class="tracejado-fino"></circle>' +
      '<path d="M0 -140 A140 140 0 0 1 99 -99" class="arco"></path>' +
      '</g>' +
      '<circle r="90" class="linha-azul pulsar"></circle>' +
      '<line x1="-60" y1="0" x2="60" y2="0" class="linha-azul"></line>' +
      '<line x1="0" y1="-60" x2="0" y2="60" class="linha-azul"></line>' +
      '<circle r="6" class="ponto"></circle>' +
      '</svg>';
  },


  /* FETO: desenho animado vindo de feto-svg.js (flutua, bate como coração, com brilho e partículas) */
  feto: function () {
    return '<div class="feto-animado">' + SVG_FETO + '</div>';
  },


  /* TRANSIÇÃO (scanner): uma linha de luz desce devagar sobre o feto.
     Acima da linha já aparece o corpo de luz (corpo-svg.js), abaixo ainda está o feto.
     O feto fica no MESMO lugar e tamanho da cena anterior, então a troca é contínua.
     Tempos do scanner: variáveis --scan-atraso e --scan-dur em style.css (.transicao). */
  transicao: function () {
    return '<div class="transicao">' +
      '<div class="transicao-camada transicao-feto">' + SVG_FETO + '</div>' +
      '<div class="transicao-camada transicao-corpo">' + SVG_CORPO + '</div>' +
      '<div class="transicao-scan" aria-hidden="true"></div>' +
      '</div>';
  },


  /* DEUS: o rosto de Cristo em low-poly (imagens/rosto-cristo.svg),
     o mesmo da Voz de Deus da Parte 2. Ele surge, "respira" devagar
     e as bordas de baixo (ombros) somem num degradê. */
  deus: function () {
    return '<div class="rosto-deus">' +
      '<div class="rosto-halo"></div>' +
      '<img class="rosto-cristo" src="imagens/rosto-cristo.svg" alt="" draggable="false">' +
      '</div>';
  },


  /* ONDA DE VOZ (voz off): barras que sobem e descem como um áudio */
  onda: function () {
    let barras = '';
    for (let i = 0; i < 31; i++) {
      // Número "aleatório" fixo entre 0 e 1 para cada barra
      const variacao = ((i * 137) % 100) / 100;
      const atraso = (variacao * 0.9).toFixed(2);
      const duracao = (0.7 + variacao * 0.8).toFixed(2);
      barras += '<rect x="' + (i * 14 - 217) + '" y="-60" width="8" height="120" rx="4" ' +
        'style="animation-delay:' + atraso + 's; animation-duration:' + duracao + 's"></rect>';
    }
    return '<svg class="svg-onda" viewBox="-220 -80 440 160" aria-hidden="true">' + barras + '</svg>';
  },


  /* FOTOS: grade que vai se enchendo, formando uma multidão.
     Um quadradinho para cada foto de FOTOS (roteiro.js), sem repetir,
     sempre em 6 linhas (60 fotos = 10 colunas). Sem fotos: 72 silhuetas. */
  fotos: function () {
    const total = FOTOS.length || 72;
    const colunas = Math.ceil(total / 6);
    let blocos = '';
    for (let i = 0; i < total; i++) {
      const atraso = i * 55;
      const conteudo = FOTOS.length
        ? '<img src="' + esc(FOTOS[i % FOTOS.length]) + '" alt="Foto de jovem da geração">'
        : silhueta();
      // --tom muda levemente a cor de cada silhueta para não ficarem todas iguais
      blocos += '<div class="bloco-foto" style="--atraso:' + atraso + 'ms; --tom:' + ((i * 47) % 40) + '">' +
        conteudo + '</div>';
    }
    return '<div class="grade-fotos" style="--colunas:' + colunas + '">' + blocos + '</div>';
  },


  /* JOVEM: cartão com moldura de foto, nome, idade, sexo e missão */
  jovem: function (cena) {
    const j = cena.jovem;
    const imagem = j.foto
      ? '<img src="' + esc(j.foto) + '" alt="Foto de ' + esc(j.nome) + '">'
      : silhueta();

    return '<div class="jovem">' +
      '<div class="jovem-moldura">' + imagem +
      '<span class="jovem-scan" aria-hidden="true"></span>' +
      '<span class="canto canto-1"></span><span class="canto canto-2"></span>' +
      '<span class="canto canto-3"></span><span class="canto canto-4"></span>' +
      '</div>' +
      '<dl class="jovem-dados">' +
      '<div class="jovem-numero">JOVEM ' + esc(j.numero) + '</div>' +
      '<div class="dado"><dt>Nome</dt><dd>' + esc(j.nome) + '</dd></div>' +
      '<div class="dado dado-linha">' +
      '<div><dt>Idade</dt><dd>' + esc(j.idade) + '</dd></div>' +
      '<div><dt>Sexo</dt><dd>' + esc(j.sexo) + '</dd></div>' +
      '</div>' +
      '<div class="dado dado-missao"><dt>Missão</dt><dd>' + esc(j.missao) + '</dd></div>' +
      '</dl>' +
      '</div>';
  },


  /* PLANETA: globo girando (desenho em planeta-svg.js) que cresce devagar
     durante a cena (a chegada se aproximando).
     O tamanho inicial e final vêm de "planeta: [início, fim]" no roteiro. */
  planeta: function (cena, duracao) {
    const faixa = cena.planeta || [0.5, 0.7];
    return '<div class="planeta" style="--ini:' + faixa[0] + '; --fim:' + faixa[1] + '; --dur:' + duracao + 'ms">' +
      PLANETA_GLOBO.svg() +
      '</div>';
  },


  /* EXPLOSÃO (logo depois do "1" da contagem):
     clarão branco que toma a tela, bola de fogo, ondas de choque,
     faíscas voando para todos os lados e a tela tremendo.
     É tudo CSS (sem imagem), então também congela quando pausa. */
  explosao: function () {
    let faiscas = '';
    const total = 110;
    for (let i = 0; i < total; i++) {
      // Números "aleatórios" fixos entre 0 e 1 (a explosão sai sempre igual)
      const a = ((i * 0.618034) % 1);
      const b = ((i * 73) % 100) / 100;
      const c = ((i * 151 + 17) % 100) / 100;

      const angulo = (i * 360 / total + a * 25).toFixed(1);   // direção
      const distancia = (14 + b * 46).toFixed(1);             // até onde vai (em u)
      const tamanho = (0.35 + c * 1.1).toFixed(2);            // espessura
      const duracao = (1.1 + c * 1.9).toFixed(2);             // s
      const atraso = (0.04 + a * 0.22).toFixed(2);            // s
      const cor = (i % 6 === 0) ? 'azul' : (i % 3 === 0) ? 'branca' : 'fogo';

      faiscas += '<span class="exp-faisca exp-' + cor + '" style="' +
        '--ang:' + angulo + 'deg; --dist:' + distancia + '; --tam:' + tamanho + '; ' +
        '--dur:' + duracao + 's; --atraso:' + atraso + 's"></span>';
    }

    return '<div class="explosao" aria-hidden="true">' +
      '<div class="exp-fumaca"></div>' +
      '<div class="exp-bola"></div>' +
      '<div class="exp-onda exp-onda-1"></div>' +
      '<div class="exp-onda exp-onda-2"></div>' +
      '<div class="exp-onda exp-onda-3"></div>' +
      '<div class="exp-faiscas">' + faiscas + '</div>' +
      '<div class="exp-clarao"></div>' +
      '</div>';
  },


  /* MULTIDÃO (depois da explosão, com a música Elohim):
     pessoas azuis andando em loop. É um vídeo (feito do eloim.GIF:
     fica 4x menor e dá para pausar junto com o telão). */
  multidao: function () {
    return '<div class="multidao">' +
      '<video src="video/multidao.mp4" autoplay muted loop playsinline preload="auto"></video>' +
      '</div>';
  },


  /* CONTAGEM: número grande em vermelho com um anel que se esvazia em 1 segundo */
  contagem: function (cena, duracao) {
    return '<div class="contagem">' +
      '<svg viewBox="-100 -100 200 200" aria-hidden="true">' +
      '<circle r="90" class="anel-fundo"></circle>' +
      '<circle r="90" pathLength="1" class="anel-tempo" style="--dur:' + duracao + 'ms" transform="rotate(-90)"></circle>' +
      '</svg>' +
      '<span class="numero">' + esc(cena.numero) + '</span>' +
      '</div>';
  }
};
