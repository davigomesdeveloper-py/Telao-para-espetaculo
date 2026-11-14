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


  /* DEUS (imagem): uma luz com raios que pulsa, sem forma humana */
  deus: function () {
    let raios = '';
    for (let i = 0; i < 36; i++) {
      const ponta = (i % 2) ? 170 : 200;
      raios += '<line x1="0" y1="-90" x2="0" y2="-' + ponta + '" transform="rotate(' + (i * 10) + ')"></line>';
    }

    return '<svg class="svg-central deus" viewBox="-220 -220 440 440" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="brilho-deus">' +
      '<stop offset="0" stop-color="#ffffff"></stop>' +
      '<stop offset="0.35" stop-color="#8fd0ff" stop-opacity="0.9"></stop>' +
      '<stop offset="1" stop-color="#2f8bff" stop-opacity="0"></stop>' +
      '</radialGradient>' +
      '</defs>' +
      '<circle r="210" fill="url(#brilho-deus)" class="pulsar"></circle>' +
      '<g class="raios anel-lento">' + raios + '</g>' +
      '<circle r="70" class="linha-azul"></circle>' +
      '<circle r="26" fill="#ffffff"></circle>' +
      '</svg>';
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


  /* FOTOS: grade de rostos que vai se enchendo, formando uma multidão.
     Usa as fotos de FOTOS (roteiro.js) ou silhuetas se não houver fotos. */
  fotos: function () {
    const total = 72;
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
    return '<div class="grade-fotos">' + blocos + '</div>';
  },


  /* JOVEM: cartão com moldura de foto, nome, idade, sexo e missão */
  jovem: function (cena) {
    const j = cena.jovem;
    const imagem = j.foto
      ? '<img src="' + esc(j.foto) + '" alt="Foto de ' + esc(j.nome) + '">'
      : silhueta();

    return '<div class="jovem">' +
      '<div class="jovem-moldura">' + imagem +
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
