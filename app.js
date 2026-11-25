/* =====================================================================
   MOTOR DO TELÃO
   Lê o ROTEIRO (roteiro.js), monta cada cena na tela e controla:
   rodar/pausar, cena anterior/próxima, reiniciar e tela cheia.

   Atalhos do teclado (funcionam também em tela cheia):
   - Barra de espaço ... rodar / pausar
   - Seta direita ou PageDown ... próxima cena (na primeira vez, começa)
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


/* ---------------------------------------------------------------------
   Estado: o que está acontecendo agora
   --------------------------------------------------------------------- */
let indice = -1;        // número da cena atual (-1 = ainda não começou)
let iniciado = false;   // a história já começou?
let rodando = false;    // está rodando (true) ou pausada (false)?
let temporizador = null; // relógio que avisa quando é hora da próxima cena
let restante = 0;       // quanto tempo falta para a cena atual terminar
let marcaDeTempo = 0;   // momento em que o relógio foi (re)ligado
let duracaoAtual = 0;   // duração total da cena atual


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
  sincronizarNarracao();

  // Efeito sonoro da cena (efeitos.js): o da cena anterior para na hora
  pararEfeitos();
  sonsTocados = [];
  if (rodando) {
    tocarEfeito(ROTEIRO[numero], montada.duracao);
  }
  sincronizarSons();
}

// Sons da interface da cena ("sons" no roteiro.js): cada um toca no seu
// tempo, contado pelo relógio da cena. Pausado, o relógio para e os sons
// esperam; ao voltar, seguem de onde pararam.
let sonsTocados = [];
function sincronizarSons() {
  const cena = (iniciado && indice >= 0) ? ROTEIRO[indice] : null;
  if (!cena || !cena.sons || !rodando) {
    return;
  }
  const agora = tempoNaCena();
  cena.sons.forEach(function (som, i) {
    if (sonsTocados[i] || agora < som[1]) {
      return;
    }
    sonsTocados[i] = true;
    if (agora - som[1] < 400) { // passou muito do tempo (ex.: pulou cena): não toca atrasado
      tocarSom(som[0], som[2]);
    }
  });
}
setInterval(sincronizarSons, 25);

// Vídeos das cenas (a multidão): pausam e voltam junto com o telão
function videosDoPalco(tocar) {
  camadaCenas.querySelectorAll('video').forEach(function (video) {
    if (tocar) {
      video.play().catch(function () { });
    } else {
      video.pause();
    }
  });
}


/* ---------------------------------------------------------------------
   NARRAÇÃO (áudio das cenas)
   Cada cena pode ter no roteiro.js:
     narracao: { arquivo, em, ate, atraso }
       em .....: em que segundo do áudio a cena começa
       ate ....: (opcional) segundo em que o trecho para
       atraso .: (opcional) ms depois do início da cena para começar a tocar
   - Cenas seguidas com o mesmo áudio tocam sem cortes.
   - Pular/voltar cena e pausar: o áudio acompanha sozinho.
   - Cena sem narração: o áudio para.
   --------------------------------------------------------------------- */
// Um "tocador" de áudio para cada arquivo de narração, todos carregados
// ao abrir a página. Assim, trocar de um áudio para outro é instantâneo
// (com um tocador só, o navegador demorava ~1,5s recarregando e cortava o começo).
const tocadores = {};   // arquivo -> elemento de áudio
let narrador = null;    // o tocador em uso agora

(function prepararNarracoes() {
  ROTEIRO.forEach(function (cena) {
    const arquivo = cena.narracao && cena.narracao.arquivo;
    if (!arquivo || tocadores[arquivo]) {
      return;
    }
    const tocador = new Audio(arquivo);
    tocador.preload = 'auto';
    tocadores[arquivo] = tocador;
    if (!narrador) {
      narrador = tocador;
    }

    // Cópia na memória: deixa pular para qualquer segundo em qualquer servidor.
    // (Abrindo direto do arquivo o navegador não deixa; aí toca o arquivo normal.)
    fetch(arquivo)
      .then(function (resposta) {
        return resposta.blob();
      })
      .then(function (dados) {
        if (tocador.paused) {
          tocador.src = URL.createObjectURL(dados);
        }
      })
      .catch(function () { });
  });
})();

// Para todos os tocadores
function pararNarracao() {
  Object.keys(tocadores).forEach(function (arquivo) {
    if (!tocadores[arquivo].paused) {
      tocadores[arquivo].pause();
    }
  });
}

// Quanto tempo (ms) a cena atual já rodou, sem contar as pausas
function tempoNaCena() {
  const passou = rodando ? (Date.now() - marcaDeTempo) : 0;
  return duracaoAtual - (restante - passou);
}

// O coração da narração: a cada instante, calcula em que segundo do áudio
// a cena "deveria" estar e acerta o tocador (toca, para ou pula).
// Assim pausar, pular cena, voltar cena e trechos com atraso funcionam sozinhos.
function sincronizarNarracao() {
  const cena = (iniciado && indice >= 0) ? ROTEIRO[indice] : null;
  const n = cena && cena.narracao;
  if (!n || !rodando) {
    pararNarracao();
    return;
  }

  // Tocador certo para esta cena (os outros ficam quietos)
  const tocador = tocadores[n.arquivo];
  if (narrador !== tocador) {
    pararNarracao();
    narrador = tocador;
  }
  // Volume do trecho (a música vem bem mais alta que a narração; ver "volume" no roteiro)
  tocador.volume = (n.volume !== undefined) ? n.volume : 1;

  const fimDoTrecho = (n.ate !== undefined) ? n.ate : (tocador.duration || Infinity);
  const alvo = n.em + (tempoNaCena() - (n.atraso || 0)) / 1000;

  // Antes do trecho começar ou depois que ele acabou: silêncio
  if (alvo < n.em || alvo >= fimDoTrecho) {
    if (!tocador.paused) {
      tocador.pause();
    }
    return;
  }
  if (tocador.readyState < 1) {
    return; // ainda carregando: o próximo tique resolve
  }

  // Só pula se estiver fora do ponto (assim cenas seguidas tocam sem cortes)
  if (Math.abs(tocador.currentTime - alvo) > 0.35) {
    tocador.currentTime = alvo;
  }
  if (tocador.paused) {
    tocador.play().catch(avisarBloqueio);
  }
}

setInterval(sincronizarNarracao, 50);

// Se o navegador recusar o som, avisa no console (F12) em vez de ficar mudo em silêncio
let jaAvisou = false;
function avisarBloqueio(erro) {
  if (erro && erro.name === 'AbortError') {
    return; // só trocou de trecho no meio do play: normal
  }
  if (!jaAvisou) {
    jaAvisou = true;
    console.warn('Narração: o navegador não deixou tocar o áudio.', erro);
  }
}

// Liberar o som: alguns navegadores (Firefox com bloqueio de áudio, Safari,
// OBS, etc.) só deixam tocar se o "play" acontecer DENTRO de uma tecla/clique.
// Então, no primeiro toque, damos um play mudo em cada tocador e pausamos
// na hora: daí em diante eles tocam sozinhos, no tempo das cenas.
let audioLiberado = false;
function liberarAudio() {
  ligarEfeitos(); // o mixer dos efeitos sonoros (efeitos.js) também precisa de um toque
  if (audioLiberado) {
    return;
  }
  audioLiberado = true;
  Object.keys(tocadores).forEach(function (arquivo) {
    const tocador = tocadores[arquivo];
    if (!tocador.paused) {
      return;
    }
    tocador.muted = true;
    const tentativa = tocador.play();
    if (!tentativa) {
      tocador.pause();
      tocador.muted = false;
      return;
    }
    tentativa.then(function () {
      tocador.pause();
      tocador.muted = false;
      sincronizarNarracao();
    }).catch(function (erro) {
      tocador.muted = false;
      audioLiberado = false; // tenta de novo no próximo toque
      avisarBloqueio(erro);
    });
  });
}
document.addEventListener('keydown', liberarAudio, true);
document.addEventListener('pointerdown', liberarAudio, true);


/* ---------------------------------------------------------------------
   Relógio: avisa quando a cena atual terminou
   --------------------------------------------------------------------- */
function agendar(duracao) {
  clearTimeout(temporizador);
  duracaoAtual = duracao;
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
  camadaCenas.innerHTML = '';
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
  pararNarracao();
  pararEfeitos();
  videosDoPalco(false);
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
  sincronizarNarracao();
  videosDoPalco(true);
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

// Vai para a próxima cena (ou termina o trecho, se for a última).
// Se a história ainda não começou, a primeira "próxima" começa do início.
function proxima() {
  if (!iniciado) {
    iniciar();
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
  }
}

// Terminou o trecho: a última cena fica na tela, sem botão nenhum.
// (Seta direita começa de novo; R também reinicia.)
function finalizar() {
  rodando = false;
  iniciado = false;
  clearTimeout(temporizador);
  pararNarracao();
  pararEfeitos();
}

// Volta ao começo
function reiniciar() {
  clearTimeout(temporizador);
  iniciar();
}

/* ---------------------------------------------------------------------
   HUD: coordenadas que mudam devagar no canto (dá vida à interface,
   igual à Parte 2). Param de mudar quando o telão está pausado.
   --------------------------------------------------------------------- */
(function animarCoordenadas() {
  const coord = document.getElementById('hud-coord');
  if (!coord) {
    return;
  }
  let lat = -23.5505;
  let lon = -46.6333;
  setInterval(function () {
    if (palco.classList.contains('pausado')) {
      return;
    }
    lat += (Math.random() - 0.5) * 0.002;
    lon += (Math.random() - 0.5) * 0.002;
    coord.textContent = 'LAT ' + lat.toFixed(4) + ' · LON ' + lon.toFixed(4);
  }, 450);
})();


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
