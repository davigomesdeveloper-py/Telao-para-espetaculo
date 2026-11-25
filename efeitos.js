/* =====================================================================
   EFEITOS SONOROS (contagem regressiva e explosão)
   Os sons são criados pelo próprio navegador (Web Audio), sem arquivos.
   No roteiro.js, uma cena ganha som com:  efeito: 'contagem'  ou  efeito: 'explosao'
     - contagem: "bip" eletrônico + batida grave no número, e um zumbido
                 de energia carregando que sobe de tom do 5 até o 1.
     - explosao: estrondo grave, onda de choque ("whoosh") e ronco sumindo.
   O app.js chama tocarEfeito() quando a cena começa e pararEfeitos()
   ao pausar ou trocar de cena.
   ===================================================================== */

const VOLUME_DOS_EFEITOS = 0.9;   // 0 = mudo, 1 = máximo (mexa aqui se ficar alto/baixo)

let somCtx = null;      // o "mixer" de áudio do navegador
let somSaida = null;    // volume geral dos efeitos
let somAtivos = [];     // sons tocando agora (para poder parar)

// Cria/acorda o mixer. Precisa ser chamado depois de uma tecla ou clique.
function ligarEfeitos() {
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) return;
  if (!somCtx) {
    somCtx = new Contexto();
    // Compressor: segura os picos da explosão para não estourar a caixa de som
    const compressor = somCtx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.ratio.value = 6;
    somSaida = somCtx.createGain();
    somSaida.gain.value = VOLUME_DOS_EFEITOS;
    somSaida.connect(compressor);
    compressor.connect(somCtx.destination);
  }
  if (somCtx.state === 'suspended') somCtx.resume();
}

// Para todos os efeitos na hora (com um fade bem curto, sem estalo)
function pararEfeitos() {
  if (!somCtx) return;
  const agora = somCtx.currentTime;
  somAtivos.forEach(function (som) {
    try {
      som.volume.gain.cancelScheduledValues(agora);
      som.volume.gain.setTargetAtTime(0, agora, 0.02);
      som.fonte.stop(agora + 0.15);
    } catch (e) { }
  });
  somAtivos = [];
}

// Liga uma fonte de som a um controle de volume e guarda para poder parar
function somRegistrar(fonte, volume) {
  const som = { fonte: fonte, volume: volume };
  somAtivos.push(som);
  fonte.onended = function () {
    somAtivos = somAtivos.filter(function (s) { return s !== som; });
  };
}

// Ruído branco (base da explosão e do whoosh)
function somRuido(segundos) {
  const tamanho = Math.floor(somCtx.sampleRate * segundos);
  const buffer = somCtx.createBuffer(1, tamanho, somCtx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < tamanho; i++) dados[i] = Math.random() * 2 - 1;
  const fonte = somCtx.createBufferSource();
  fonte.buffer = buffer;
  return fonte;
}

// Um tom simples com envelope (ataque rápido e queda)
function somTom(tipo, freqInicio, freqFim, inicio, dura, volumeMax, destino) {
  const osc = somCtx.createOscillator();
  const vol = somCtx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freqInicio, inicio);
  osc.frequency.exponentialRampToValueAtTime(freqFim, inicio + dura);
  vol.gain.setValueAtTime(0.0001, inicio);
  vol.gain.exponentialRampToValueAtTime(volumeMax, inicio + 0.008);
  vol.gain.exponentialRampToValueAtTime(0.0001, inicio + dura);
  osc.connect(vol);
  vol.connect(destino || somSaida);
  osc.start(inicio);
  osc.stop(inicio + dura + 0.05);
  somRegistrar(osc, vol);
}


/* ---------- CONTAGEM ---------- */
function somContagem(numero, duracaoMs) {
  const t = somCtx.currentTime + 0.01;
  const passo = 5 - numero;                 // 0 no "5" ... 4 no "1"

  // 1) Bip eletrônico: cada número um pouco mais agudo e mais forte
  const freq = 660 * Math.pow(2, passo / 6);
  somTom('sine', freq, freq, t, 0.22, 0.22 + passo * 0.04);
  somTom('square', freq * 2, freq * 2, t, 0.09, 0.035 + passo * 0.01);

  // 2) Batida grave (como um coração / impacto)
  somTom('sine', 140, 45, t, 0.35, 0.55 + passo * 0.08);

  // 3) Zumbido de energia carregando: sobe de tom durante o número,
  //    continuando de onde o número anterior parou
  const dura = duracaoMs / 1000;
  const de = passo / 5, ate = (passo + 1) / 5;      // de 0 a 1 ao longo da contagem
  const osc = somCtx.createOscillator();
  const filtro = somCtx.createBiquadFilter();
  const vol = somCtx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(45 * Math.pow(2, de * 2), t);
  osc.frequency.linearRampToValueAtTime(45 * Math.pow(2, ate * 2), t + dura);
  filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(250 + de * 1800, t);
  filtro.frequency.linearRampToValueAtTime(250 + ate * 1800, t + dura);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.linearRampToValueAtTime(0.06 + de * 0.12, t + 0.05);
  vol.gain.linearRampToValueAtTime(0.06 + ate * 0.12, t + dura);
  osc.connect(filtro); filtro.connect(vol); vol.connect(somSaida);
  osc.start(t);
  osc.stop(t + dura + 0.1);
  somRegistrar(osc, vol);
}


/* ---------- EXPLOSÃO ---------- */
function somExplosao() {
  const t = somCtx.currentTime + 0.01;

  // 1) Estrondo: ruído que começa aberto e vai ficando grave e abafado
  const ruido = somRuido(4.5);
  const filtro = somCtx.createBiquadFilter();
  const vol = somCtx.createGain();
  filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(3500, t);
  filtro.frequency.exponentialRampToValueAtTime(90, t + 3.5);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(1.0, t + 0.02);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + 4.4);
  ruido.connect(filtro); filtro.connect(vol); vol.connect(somSaida);
  ruido.start(t);
  somRegistrar(ruido, vol);

  // 2) Sub-grave que "empurra" o peito
  somTom('sine', 70, 28, t, 2.6, 1.0);
  somTom('triangle', 110, 35, t, 1.2, 0.5);

  // 3) Onda de choque: whoosh que desce de agudo para grave
  const sopro = somRuido(1.6);
  const banda = somCtx.createBiquadFilter();
  const volSopro = somCtx.createGain();
  banda.type = 'bandpass';
  banda.Q.value = 1.2;
  banda.frequency.setValueAtTime(4000, t + 0.05);
  banda.frequency.exponentialRampToValueAtTime(250, t + 1.5);
  volSopro.gain.setValueAtTime(0.0001, t);
  volSopro.gain.exponentialRampToValueAtTime(0.5, t + 0.12);
  volSopro.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
  sopro.connect(banda); banda.connect(volSopro); volSopro.connect(somSaida);
  sopro.start(t);
  somRegistrar(sopro, volSopro);
}


// Chamado pelo app.js quando uma cena começa
function tocarEfeito(cena, duracaoMs) {
  if (!cena || !cena.efeito || !somCtx) return;
  if (somCtx.state === 'suspended') somCtx.resume();
  if (cena.efeito === 'contagem') somContagem(cena.numero, duracaoMs);
  if (cena.efeito === 'explosao') somExplosao();
}
