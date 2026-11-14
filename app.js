/* =====================================================================
   MOTOR DO TELÃO
   Lê o ROTEIRO (roteiro.js), monta cada cena na tela e controla:
   rodar/pausar, cena anterior/próxima, reiniciar e tela cheia.

   Atalhos do teclado (funcionam também em tela cheia):
   - Barra de espaço ... rodar / pausar
   - Seta direita ou PageDown ... próxima cena
   - Seta esquerda ou PageUp .... cena anterior
   - R ... reiniciar do começo
   - F ... entrar/sair da tela cheia
   ===================================================================== */


/* ---------------------------------------------------------------------
   Configurações de tempo (em milissegundos)
   Mexa aqui se achar que os textos passam rápido ou devagar demais.
   --------------------------------------------------------------------- */
const BASE_POR_LINHA = 800;        // tempo mínimo que cada linha de texto "ocupa"
const MS_POR_CARACTERE = 50;       // tempo extra por letra (textos longos ficam mais tempo)
const RESPIRO_FINAL = 1500;        // pausa depois da última linha da cena
const TEMPO_DE_SAIDA = 600;        // tempo que a cena antiga leva para desaparecer


/* ---------------------------------------------------------------------
   Elementos da página que o código precisa usar
   --------------------------------------------------------------------- */
const palco = document.getElementById('palco');
const camadaCenas = document.getElementById('cenas');
const telaInicio = document.getElementById('inicio');
const botaoIniciar = document.getElementById('btn-iniciar');
const botaoAlternar = document.getElementById('btn-alternar');


/* ---------------------------------------------------------------------
   Estado: o que está acontecendo agora
   --------------------------------------------------------------------- */
let indice = -1;        // número da cena atual (-1 = ainda não começou)
let iniciado = false;   // a história já começou?
let rodando = false;    // está rodando (true) ou pausada (false)?
let temporizador = null; // relógio que avisa quando é hora da próxima cena
let restante = 0;       // quanto tempo falta para a cena atual terminar
let marcaDeTempo = 0;   // momento em que o relógio foi (re)ligado


/* ---------------------------------------------------------------------
   Calcula quanto tempo uma linha de texto "ocupa" antes da próxima
   --------------------------------------------------------------------- */
function tempoDaLinha(linha) {
  if (linha.tempo !== undefined) {
    return linha.tempo;
  }
  return BASE_POR_LINHA + linha.texto.length * MS_POR_CARACTERE;
}


/* ---------------------------------------------------------------------
   Monta o HTML de uma cena e calcula sua duração
   --------------------------------------------------------------------- */
function montarCena(cena) {
  const elemento = document.createElement('div');
  elemento.className = 'cena';

  // Marca a cena com o nome do desenho (ex.: "visual-fotos"), para o CSS poder usar
  [].concat(cena.visual || 'nenhum').forEach(function (nome) {
    elemento.classList.add('visual-' + nome);
  });

  // 1) Desenho (aceita um nome só ou uma lista de nomes)
  // A duração precisa ser conhecida antes, porque alguns desenhos dependem dela.
  // Então primeiro calculamos os textos e a duração.
  const caixaTexto = document.createElement('div');
  caixaTexto.className = 'texto texto-' + (cena.posicao || 'baixo');

  let acumulado = 0; // tempo em que a próxima linha entra, se não tiver "atraso"
  let fimDasLinhas = 0;

  cena.linhas.forEach(function (linha) {
    const paragrafo = document.createElement('p');
    paragrafo.className = 'linha linha-' + (linha.estilo || 'fala');
    paragrafo.textContent = linha.texto; // textContent evita problemas com símbolos

    const atraso = (linha.atraso !== undefined) ? linha.atraso : acumulado;
    paragrafo.style.setProperty('--atraso', atraso + 'ms');

    acumulado = atraso + tempoDaLinha(linha);
    fimDasLinhas = Math.max(fimDasLinhas, acumulado);
    caixaTexto.appendChild(paragrafo);
  });

  // Se o roteiro definiu "duracao", usamos ela. Senão, calculamos pelos textos.
  const duracao = (cena.duracao !== undefined) ? cena.duracao : fimDasLinhas + RESPIRO_FINAL;

  // 2) Agora sim, monta o(s) desenho(s)
  const caixaVisual = document.createElement('div');
  caixaVisual.className = 'visual' + (cena.visualFundo ? ' visual-fundo' : '');

  const nomes = [].concat(cena.visual || 'nenhum');
  caixaVisual.innerHTML = nomes.map(function (nome) {
    const desenhar = VISUAIS[nome];
    return desenhar ? desenhar(cena, duracao) : '';
  }).join('');

  elemento.appendChild(caixaVisual);
  elemento.appendChild(caixaTexto);

  return { elemento: elemento, duracao: duracao };
}


/* ---------------------------------------------------------------------
   Mostra uma cena na tela e liga o relógio dela
   --------------------------------------------------------------------- */
function mostrarCena(numero) {
  indice = numero;
  const montada = montarCena(ROTEIRO[numero]);

  // A cena anterior faz um fade-out e depois é removida da página
  const antigas = camadaCenas.querySelectorAll('.cena:not(.saindo)');
  antigas.forEach(function (antiga) {
    antiga.classList.add('saindo');
    setTimeout(function () {
      antiga.remove();
    }, TEMPO_DE_SAIDA + 100);
  });

  camadaCenas.appendChild(montada.elemento);
  agendar(montada.duracao);
}


/* ---------------------------------------------------------------------
   Relógio: avisa quando a cena atual terminou
   --------------------------------------------------------------------- */
function agendar(duracao) {
  clearTimeout(temporizador);
  restante = duracao;
  marcaDeTempo = Date.now();
  if (rodando) {
    temporizador = setTimeout(proxima, restante);
  }
}


/* ---------------------------------------------------------------------
   Controles principais
   --------------------------------------------------------------------- */

// Começa a história do zero
function iniciar() {
  iniciado = true;
  rodando = true;
  palco.classList.remove('pausado');
  telaInicio.hidden = true;
  camadaCenas.innerHTML = '';
  atualizarBotao();
  mostrarCena(0);
}

// Pausa: congela o relógio e todas as animações
function pausar() {
  if (!rodando) {
    return;
  }
  rodando = false;
  clearTimeout(temporizador);
  restante = restante - (Date.now() - marcaDeTempo);
  palco.classList.add('pausado');
  atualizarBotao();
}

// Retoma de onde parou
function retomar() {
  if (rodando) {
    return;
  }
  rodando = true;
  palco.classList.remove('pausado');
  marcaDeTempo = Date.now();
  temporizador = setTimeout(proxima, Math.max(restante, 0));
  atualizarBotao();
}

// Botão único de rodar/pausar
function alternar() {
  if (!iniciado) {
    iniciar();
  } else if (rodando) {
    pausar();
  } else {
    retomar();
  }
}

// Vai para a próxima cena (ou termina o trecho, se for a última)
function proxima() {
  if (!iniciado) {
    return;
  }
  if (indice + 1 < ROTEIRO.length) {
    garantirRodando();
    mostrarCena(indice + 1);
  } else {
    finalizar();
  }
}

// Volta uma cena
function anterior() {
  if (!iniciado) {
    return;
  }
  garantirRodando();
  mostrarCena(Math.max(0, indice - 1));
}

// Se estava pausado e a pessoa troca de cena, a história volta a rodar
function garantirRodando() {
  if (!rodando) {
    rodando = true;
    palco.classList.remove('pausado');
    atualizarBotao();
  }
}

// Terminou o trecho: deixa a tela escura e mostra o botão de reiniciar
function finalizar() {
  rodando = false;
  iniciado = false;
  clearTimeout(temporizador);
  atualizarBotao();
  botaoIniciar.textContent = '↻ Reiniciar';
  telaInicio.hidden = false;
}

// Volta ao começo
function reiniciar() {
  clearTimeout(temporizador);
  iniciar();
}

// Troca o texto do botão conforme o estado
function atualizarBotao() {
  botaoAlternar.textContent = rodando ? '⏸ Pausar' : '▶ Rodar';
}


/* ---------------------------------------------------------------------
   Tela cheia: mostra só o conteúdo (os controles somem pelo CSS)
   --------------------------------------------------------------------- */
function alternarTelaCheia() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(function () { });
  } else {
    document.exitFullscreen();
  }
}

// Quando entra ou sai da tela cheia, avisa o CSS por uma classe no body
document.addEventListener('fullscreenchange', function () {
  document.body.classList.toggle('tela-cheia', Boolean(document.fullscreenElement));
});


/* ---------------------------------------------------------------------
   Botões da tela
   --------------------------------------------------------------------- */
const acoes = {
  'anterior': anterior,
  'alternar': alternar,
  'proxima': proxima,
  'reiniciar': reiniciar,
  'tela-cheia': alternarTelaCheia
};

document.querySelectorAll('[data-acao]').forEach(function (botao) {
  botao.addEventListener('click', function () {
    acoes[botao.dataset.acao]();
    botao.blur(); // tira o foco, para a barra de espaço não clicar de novo
  });
});

botaoIniciar.addEventListener('click', function () {
  botaoIniciar.blur();
  reiniciar();
});


/* ---------------------------------------------------------------------
   Atalhos do teclado
   --------------------------------------------------------------------- */
document.addEventListener('keydown', function (evento) {
  // Ignora combinações como Ctrl+R ou Alt+seta
  if (evento.ctrlKey || evento.metaKey || evento.altKey) {
    return;
  }

  switch (evento.key) {
    case ' ':
      evento.preventDefault();
      alternar();
      break;
    case 'ArrowRight':
    case 'PageDown':
      evento.preventDefault();
      proxima();
      break;
    case 'ArrowLeft':
    case 'PageUp':
      evento.preventDefault();
      anterior();
      break;
    case 'r':
    case 'R':
      reiniciar();
      break;
    case 'f':
    case 'F':
      alternarTelaCheia();
      break;
  }
});

// Evita que a barra de espaço "clique" em um botão ao soltar a tecla
document.addEventListener('keyup', function (evento) {
  if (evento.key === ' ') {
    evento.preventDefault();
  }
});
