/* =====================================================================
   PLANETA (GLOBO) ANIMADO
   Este arquivo desenha o globo usado nas cenas "planeta" e "contagem".
   Quem usa é o svg.js (VISUAIS.planeta), chamando PLANETA_GLOBO.svg().

   Camadas do desenho:
     1) aura azul em volta e esfera azul
     2) grade preta (meridianos e paralelos) só no oceano
     3) contorno branco dos continentes, com brilho subindo
     4) pontinhos brancos que cintilam dentro dos continentes
     5) feixe de luz que passa de baixo para cima pelos contornos

   O globo gira sozinho. Como cada segundo da contagem é uma cena nova,
   o giro é guardado aqui fora: todos os globos da tela ficam na mesma
   posição e não "pulam" na troca de cena. Com o telão pausado, ele para.

   Ajustes rápidos:
     INCLINACAO ... quanto o globo tomba (graus; -30 = topo nas 11h, -60 = 10h)
     LATITUDE ..... de que altura olhamos o globo (graus)
     VELOCIDADE ... graus de giro por segundo
   ===================================================================== */
const PLANETA_GLOBO = (function () {

  const INCLINACAO = -30;
  const LATITUDE = 12;
  const VELOCIDADE = 6;
  const R = 240;
  const RAD = Math.PI / 180;

  /* ----- Contornos simplificados dos continentes [longitude, latitude] ----- */
  const CONTINENTES = [
    // América do Norte
    [[-168,66],[-162,70],[-156,71.5],[-141,69.6],[-128,70],[-115,68.5],[-95,71],[-85,69],[-81,63],[-94,59],[-92,57],[-82,55],[-79,52],[-78,58],[-77,62],[-70,61],[-64,60],[-61,56],[-56,52],[-60,48],[-66,45],[-70,43],[-70,41.5],[-74,40.5],[-76,37],[-75.5,35],[-78,33.8],[-81,31.5],[-80,27],[-80.4,25.2],[-82,26.5],[-83,29.5],[-85,30],[-89,30.2],[-94,29.5],[-97,27.5],[-97.5,24],[-97,21],[-95,18.7],[-91,18.5],[-90.5,21],[-87,21.5],[-88,17],[-88,15.8],[-84,15.5],[-83.5,11],[-81.5,9],[-79.5,9.3],[-77.5,8.5],[-79.5,7.3],[-81,7.7],[-83,8.5],[-85.7,10],[-87.5,13],[-91,14],[-94,16],[-96.5,15.7],[-101,17.5],[-105.5,20.5],[-105.5,23],[-109,26],[-112.5,29.8],[-114.5,31.5],[-112.5,27.5],[-110,23],[-112,24.5],[-114.5,28],[-117,32.5],[-120.5,34.5],[-122.5,37.5],[-124,40.5],[-124,46],[-124.5,48.5],[-127,50.5],[-131,54],[-134,57.5],[-137,59],[-142,60],[-147,61],[-152,59],[-157,57],[-162,55],[-158,58.5],[-162,60],[-165,62.5],[-164,64.5],[-168,66]],
    // América do Sul
    [[-77.5,8.5],[-76,9.5],[-72,11.8],[-70,12],[-68,10.5],[-64,10.6],[-61,10.5],[-58,6.8],[-54,5.8],[-51,4.2],[-50,1.5],[-48.5,-1],[-44.5,-2.5],[-40,-2.8],[-35.3,-5.2],[-34.8,-7.5],[-35.2,-9.3],[-37.5,-12],[-39,-14],[-39,-17.8],[-40.8,-21.5],[-42,-23],[-44.7,-23.3],[-48.5,-26],[-48.7,-28.5],[-50.5,-31],[-53,-33.8],[-55,-35],[-57.5,-35],[-57,-36.5],[-58,-38.5],[-62,-39],[-62.3,-41],[-65,-42],[-64,-43],[-65.5,-45],[-67.5,-46.5],[-66,-48],[-69,-50.5],[-68.5,-52.5],[-71,-54],[-74.5,-52.5],[-75.5,-48],[-74,-44],[-73.5,-41],[-73.5,-37],[-71.6,-32],[-71.4,-28],[-70.5,-23.5],[-70.2,-18.4],[-72,-17],[-76,-14],[-77.2,-11.5],[-79,-8],[-81.2,-6],[-81,-4.5],[-80,-2.5],[-80.5,-0.5],[-80,1],[-78.8,1.8],[-77.5,4],[-77.4,6.8],[-77.5,8.5]],
    // Groenlândia
    [[-73,78],[-66,80],[-60,82],[-40,83.5],[-22,82.5],[-18,80],[-19,76],[-21,72],[-22,70],[-26,68.5],[-32,68],[-37,65.5],[-40,64.5],[-42.5,60.5],[-44.5,60],[-48,61],[-50.5,64],[-52,67],[-53.5,69.5],[-54,71],[-56,73.5],[-58.5,75.5],[-63,76.5],[-68,77],[-73,78]],
    // Ilha de Baffin
    [[-80,63.5],[-73,62.5],[-65,63],[-62,66.5],[-67,69.5],[-74,72],[-80,73.5],[-88,72],[-84,69.5],[-80,67],[-80,63.5]],
    // África
    [[-17,21],[-16.5,24],[-14.5,26.2],[-13,27.8],[-10,29.5],[-9.7,31],[-8.5,33.3],[-6,35.7],[-2,35.1],[3,36.8],[10,37.2],[11,35],[10,33.5],[15,32],[20,31],[20,32.7],[25,32],[32,31.3],[34,27.5],[37,22],[38.5,18],[43,12.5],[51,11.8],[51,10],[47,4],[42,-1],[39.5,-5],[39.5,-10],[40.5,-15],[35,-23],[32.5,-28],[28,-33],[22,-34],[18.5,-34],[17.5,-30],[15,-26.5],[14.5,-22],[11.8,-17],[13.5,-12],[13,-9],[12,-5],[9.5,-1.5],[9.5,3.5],[8.5,4.5],[5.5,4.4],[2,6.3],[-2,4.8],[-7.5,4.4],[-11.5,6.9],[-13.3,8.7],[-15,11],[-16.8,12.5],[-17.2,14.7],[-16.2,19],[-17,21]],
    // Península Ibérica
    [[-9,43],[-9.3,39],[-8.9,37],[-6,36.2],[-5.6,36],[-2,36.8],[0.3,38.6],[3,42],[3.2,43.3],[-1.5,43.4],[-8,43.7],[-9,43]],
    // Grã-Bretanha
    [[-5.7,50],[1.4,51.2],[1.7,52.7],[0,53.5],[-1.5,55],[-2,57],[-4,58.6],[-5,58.5],[-6.2,56.5],[-5,55],[-3,54.5],[-3,53.4],[-4.6,52.8],[-5.1,51.7],[-3,51.3],[-5.7,50]],
    // Cuba
    [[-85,21.9],[-82,23.1],[-77,22],[-74.2,20.2],[-77.5,19.9],[-79,21.5],[-82,22.2],[-85,21.9]],
    // Hispaniola
    [[-74.4,18.4],[-72.8,19.9],[-69.7,19.6],[-68.4,18.6],[-71.5,17.6],[-74.4,18.4]]
  ];
  // Antártida: um anel irregular perto de -70°
  const ANTARTIDA = [];
  for (let lon = -180; lon <= 180; lon += 6) {
    ANTARTIDA.push([lon, -70 + 3 * Math.sin(lon * 0.09) + 2 * Math.cos(lon * 0.23)]);
  }
  const TERRAS = CONTINENTES.slice();
  CONTINENTES.push(ANTARTIDA);

  /* ----- Projeção ortográfica (a esfera vista de frente) ----- */
  function projetar(lon, lat, lon0) {
    const f = lat * RAD, l = (lon - lon0) * RAD, f0 = LATITUDE * RAD;
    const cosc = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    return {
      x: R * Math.cos(f) * Math.sin(l),
      y: -R * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)),
      cosc: cosc,
      visivel: cosc > 0
    };
  }

  // Linha de pontos [lon,lat], cortando o que fica atrás da esfera
  function caminho(pontos, lon0, passo) {
    let d = '', aberto = false;
    for (let i = 0; i < pontos.length; i++) {
      const a = pontos[i], b = pontos[i + 1] || a;
      const n = i < pontos.length - 1 ? Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo)) : 1;
      for (let k = 0; k < n; k++) {
        const t = k / n;
        const p = projetar(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, lon0);
        if (p.visivel) { d += (aberto ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); aberto = true; }
        else aberto = false;
      }
    }
    return d;
  }

  // Linhas da grade, montadas uma vez só
  const LINHAS_GRADE = [];
  for (let lon = -180; lon < 180; lon += 15) {
    const linha = []; for (let lat = -90; lat <= 90; lat += 3) linha.push([lon, lat]);
    LINHAS_GRADE.push(linha);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const linha = []; for (let lon = -180; lon <= 180; lon += 3) linha.push([lon, lat]);
    LINHAS_GRADE.push(linha);
  }

  function desenharGrade(lon0) {
    return LINHAS_GRADE.map(function (l) { return caminho(l, lon0, 3); }).join('');
  }

  function desenharContornos(lon0) {
    return CONTINENTES.map(function (c) { return caminho(c, lon0, 1.5); }).join('');
  }

  // Área de cada continente (usada para apagar a grade de dentro deles).
  // Pontos atrás da esfera são puxados para a borda, assim a forma fecha certinho.
  function desenharAreas(lon0) {
    let d = '';
    CONTINENTES.forEach(function (c) {
      let parte = '', algumVisivel = false;
      for (let i = 0; i < c.length - 1; i++) {
        const a = c[i], b = c[i + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5));
        for (let k = 0; k < n; k++) {
          const t = k / n;
          const p = projetar(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, lon0);
          if (p.visivel) algumVisivel = true;
          else { const m = Math.hypot(p.x, p.y) || 1; p.x = p.x / m * R; p.y = p.y / m * R; }
          parte += (parte ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
        }
      }
      if (algumVisivel) d += parte + 'Z';
    });
    return d;
  }

  /* ----- Pontinhos dentro dos continentes (mesmo estilo do feto) ----- */
  function dentro(lon, lat, poli) {
    let d = false;
    for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
      const xi = poli[i][0], yi = poli[i][1], xj = poli[j][0], yj = poli[j][1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) d = !d;
    }
    return d;
  }
  const PONTOS = [];
  (function () {
    let semente = 7;  // sorteio fixo: os pontos ficam sempre no mesmo lugar
    const sortear = function () { return (semente = (semente * 16807) % 2147483647) / 2147483647; };
    for (let lat = -62; lat <= 84; lat += 3.2) {
      const desloc = (Math.round(lat / 3.2) % 2) * 1.6;   // fileiras alternadas
      for (let lon = -180; lon < 180; lon += 3.2) {
        const lo = lon + desloc;
        if (TERRAS.some(function (p) { return dentro(lo, lat, p); }) && sortear() < 0.55) {
          PONTOS.push({ lon: lo, lat: lat, grupo: Math.floor(sortear() * 3), r: 0.9 + sortear() * 0.9 });
        }
      }
    }
    for (let lon = -180; lon < 180; lon += 5) {             // alguns na Antártida
      if (sortear() < 0.5) {
        PONTOS.push({ lon: lon, lat: -76 - sortear() * 8, grupo: Math.floor(sortear() * 3), r: 0.9 + sortear() * 0.9 });
      }
    }
  })();

  function desenharPontos(lon0) {
    const d = ['', '', ''];
    PONTOS.forEach(function (p) {
      const q = projetar(p.lon, p.lat, lon0);
      if (!q.visivel) return;
      const r = p.r * (0.35 + 0.65 * q.cosc);   // menores perto da borda
      d[p.grupo] += 'M' + (q.x - r).toFixed(1) + ' ' + q.y.toFixed(1) +
        'a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 0 ' + (2 * r).toFixed(2) + ' 0' +
        'a' + r.toFixed(2) + ' ' + r.toFixed(2) + ' 0 1 0 ' + (-2 * r).toFixed(2) + ' 0';
    });
    return d;
  }

  /* ----- Giro compartilhado por todos os globos da tela ----- */
  let lon0 = -45;
  let ultimo = null;

  function atualizarGlobo(globo, desenho) {
    globo.querySelector('.pl-grade').setAttribute('d', desenho.grade);
    globo.querySelector('.pl-area').setAttribute('d', desenho.areas);
    globo.querySelectorAll('.pl-contorno').forEach(function (el) { el.setAttribute('d', desenho.contornos); });
    globo.querySelectorAll('.pl-pontos path').forEach(function (el, i) { el.setAttribute('d', desenho.pontos[i]); });
  }

  function quadro(agora) {
    const globos = document.querySelectorAll('svg.pl-globo');
    if (globos.length) {
      const palco = document.getElementById('palco');
      const pausado = palco && palco.classList.contains('pausado');
      if (ultimo !== null && !pausado) lon0 -= (agora - ultimo) / 1000 * VELOCIDADE;
      const desenho = {
        grade: desenharGrade(lon0),
        areas: desenharAreas(lon0),
        contornos: desenharContornos(lon0),
        pontos: desenharPontos(lon0)
      };
      globos.forEach(function (g) { atualizarGlobo(g, desenho); });
    }
    ultimo = agora;
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  /* ----- Marcação do SVG -----
     Cada globo ganha ids próprios, porque na troca de cena dois globos
     ficam na tela ao mesmo tempo (um saindo e outro entrando). */
  let contador = 0;

  function svg() {
    const n = 'pl' + (++contador);
    const giro = 'rotate(' + INCLINACAO + ')';
    return '' +
      '<svg class="pl-globo" viewBox="-300 -300 600 600" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="' + n + '-esfera" cx="40%" cy="35%" r="70%">' +
          '<stop offset="0" stop-color="#3f9bff"></stop>' +
          '<stop offset="0.55" stop-color="#1250c4"></stop>' +
          '<stop offset="1" stop-color="#04123a"></stop>' +
        '</radialGradient>' +
        '<radialGradient id="' + n + '-aura" r="50%">' +
          '<stop offset="0.78" stop-color="#2f8bff" stop-opacity="0"></stop>' +
          '<stop offset="0.82" stop-color="#2f8bff" stop-opacity="0.55"></stop>' +
          '<stop offset="1" stop-color="#2f8bff" stop-opacity="0"></stop>' +
        '</radialGradient>' +
        '<clipPath id="' + n + '-recorte"><circle r="' + R + '"></circle></clipPath>' +
        // Brilho que sobe: borrão mais alto que largo, deslocado para cima
        '<filter id="' + n + '-brilho" x="-30%" y="-40%" width="160%" height="170%">' +
          '<feGaussianBlur in="SourceGraphic" stdDeviation="2 6" result="b1"></feGaussianBlur>' +
          '<feOffset in="b1" dy="-5" result="b1u"></feOffset>' +
          '<feGaussianBlur in="SourceGraphic" stdDeviation="5 14" result="b2"></feGaussianBlur>' +
          '<feOffset in="b2" dy="-12" result="b2u"></feOffset>' +
          '<feMerge><feMergeNode in="b2u"></feMergeNode><feMergeNode in="b1u"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge>' +
        '</filter>' +
        // Brilho forte do feixe
        '<filter id="' + n + '-feixe-brilho" x="-30%" y="-60%" width="160%" height="200%">' +
          '<feGaussianBlur in="SourceGraphic" stdDeviation="3 16" result="f1"></feGaussianBlur>' +
          '<feOffset in="f1" dy="-18" result="f1u"></feOffset>' +
          '<feGaussianBlur in="SourceGraphic" stdDeviation="1.5 4" result="f2"></feGaussianBlur>' +
          '<feMerge><feMergeNode in="f1u"></feMergeNode><feMergeNode in="f2"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge>' +
        '</filter>' +
        // Faixa de luz do feixe
        '<linearGradient id="' + n + '-faixa" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#fff" stop-opacity="0"></stop>' +
          '<stop offset="0.45" stop-color="#fff" stop-opacity="0.9"></stop>' +
          '<stop offset="0.6" stop-color="#fff" stop-opacity="1"></stop>' +
          '<stop offset="1" stop-color="#fff" stop-opacity="0"></stop>' +
        '</linearGradient>' +
        '<mask id="' + n + '-mascara-feixe" maskUnits="userSpaceOnUse" x="-320" y="-340" width="640" height="680">' +
          '<rect class="pl-faixa" x="-320" y="0" width="640" height="120" fill="url(#' + n + '-faixa)"></rect>' +
        '</mask>' +
        // Grade só no oceano: apaga a grade onde há continente
        '<mask id="' + n + '-mascara-oceano" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600">' +
          '<rect x="-300" y="-300" width="600" height="600" fill="#fff"></rect>' +
          '<path class="pl-area" fill="#000" transform="' + giro + '"></path>' +
        '</mask>' +
      '</defs>' +

      '<circle r="' + (R * 1.22) + '" fill="url(#' + n + '-aura)"></circle>' +
      '<circle r="' + R + '" fill="url(#' + n + '-esfera)"></circle>' +
      '<g clip-path="url(#' + n + '-recorte)" mask="url(#' + n + '-mascara-oceano)">' +
        '<path class="pl-grade" transform="' + giro + '"></path>' +
      '</g>' +
      '<circle r="' + R + '" class="pl-borda"></circle>' +
      // O filtro fica no grupo (sem giro): assim o brilho sobe reto na tela
      '<g filter="url(#' + n + '-brilho)">' +
        '<path class="pl-contorno" transform="' + giro + '"></path>' +
      '</g>' +
      '<g class="pl-pontos" transform="' + giro + '">' +
        '<path class="pl-p1"></path><path class="pl-p2"></path><path class="pl-p3"></path>' +
      '</g>' +
      '<g mask="url(#' + n + '-mascara-feixe)">' +
        '<g filter="url(#' + n + '-feixe-brilho)">' +
          '<path class="pl-contorno pl-contorno-feixe" transform="' + giro + '"></path>' +
        '</g>' +
      '</g>' +
      '</svg>';
  }

  return { svg: svg };
})();
