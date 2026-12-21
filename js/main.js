/* ODONTOPLANET - comportamentos da página (JS puro, sem bibliotecas) */
(function () {
  'use strict';

  var doc = document;
  var raiz = doc.documentElement;
  var menosMovimento = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function todos(seletor, base) {
    return Array.prototype.slice.call((base || doc).querySelectorAll(seletor));
  }

  /* ------------------------------------------------------------------
     1. Seletor "Prévia": Natal, Ano Novo e Normal
     ------------------------------------------------------------------ */
  (function previa() {
    var caixa = doc.querySelector('[data-previa]');
    if (!caixa) return;
    var botao = caixa.querySelector('.previa-botao');
    var painel = caixa.querySelector('.previa-opcoes');
    var opcoes = todos('[data-tema-opcao]', caixa);

    function marcar() {
      var atual = raiz.getAttribute('data-tema');
      opcoes.forEach(function (o) {
        o.setAttribute('aria-pressed', String(o.getAttribute('data-tema-opcao') === atual));
      });
    }
    function abrir(sim) {
      painel.hidden = !sim;
      botao.setAttribute('aria-expanded', String(sim));
    }

    botao.addEventListener('click', function () { abrir(painel.hidden); });

    opcoes.forEach(function (o) {
      o.addEventListener('click', function () {
        var tema = o.getAttribute('data-tema-opcao');
        if (window.Odontoplanet) window.Odontoplanet.aplicarTema(tema);
        else raiz.setAttribute('data-tema', tema);
        marcar();
        // guarda a escolha no endereço, para dar para compartilhar o link da prévia
        try {
          var url = new URL(location.href);
          url.searchParams.set('tema', tema);
          history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) {}
      });
    });

    doc.addEventListener('click', function (e) {
      if (!painel.hidden && !caixa.contains(e.target)) abrir(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !painel.hidden) { abrir(false); botao.focus(); }
    });

    marcar();
  })();

  /* ------------------------------------------------------------------
     2. Animação suave ao rolar
     ------------------------------------------------------------------ */
  (function revelar() {
    var itens = todos('.revelar, h2');
    if (!itens.length) return;
    if (menosMovimento || !('IntersectionObserver' in window)) {
      itens.forEach(function (el) { el.classList.add('visivel'); });
      return;
    }
    // o texto de cada título vai para dentro de um span: é ele que sobe, e o título em si segue visível para o observador
    todos('h2').forEach(function (h) {
      var miolo = doc.createElement('span');
      miolo.className = 'sobe';
      while (h.firstChild) miolo.appendChild(h.firstChild);
      h.appendChild(miolo);
    });
    raiz.classList.add('js-pronto');
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visivel');
          observador.unobserve(entrada.target);
          // depois de assentar, o bloco responde rápido ao toque (sem o atraso da entrada)
          (function (el) { setTimeout(function () { el.classList.add('assentou'); }, 1700); })(entrada.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    itens.forEach(function (el) { observador.observe(el); });
  })();

  /* ------------------------------------------------------------------
     3. Cabeçalho: sombra depois de rolar
     ------------------------------------------------------------------ */
  (function cabecalho() {
    var topo = doc.getElementById('topo');
    if (!topo) return;
    var marcado = null;
    function conferir() {
      var rolou = window.scrollY > 12;
      if (rolou !== marcado) { topo.classList.toggle('rolou', rolou); marcado = rolou; }
    }
    window.addEventListener('scroll', conferir, { passive: true });
    conferir();
  })();

  /* ------------------------------------------------------------------
     4. Carrossel de depoimentos
     ------------------------------------------------------------------ */
  todos('[data-carrossel]').forEach(function (carrossel) {
    var trilho = carrossel.querySelector('.carrossel-trilho');
    var itens = todos('.depo', trilho);
    var pontos = carrossel.querySelector('.carrossel-pontos');
    var anterior = carrossel.querySelector('[data-anterior]');
    var proximo = carrossel.querySelector('[data-proximo]');
    if (!trilho || itens.length < 2) return;

    var atual = 0;
    var total = 0;
    var relogio = null;
    var parado = menosMovimento;
    var naTela = false;

    function passo() { return itens[1].offsetLeft - itens[0].offsetLeft; }
    function porTela() { return Math.max(1, Math.round(trilho.clientWidth / passo())); }
    function posicoes() { return Math.max(1, itens.length - porTela() + 1); }

    function montarPontos() {
      var n = posicoes();
      if (n === total) return;
      total = n;
      pontos.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var b = doc.createElement('button');
        b.type = 'button';
        b.className = 'ponto';
        b.setAttribute('aria-label', 'Ir para o depoimento ' + (i + 1) + ' de ' + n);
        b.addEventListener('click', (function (k) { return function () { parar(); ir(k); }; })(i));
        pontos.appendChild(b);
      }
      marcar();
    }
    function marcar() {
      var n = posicoes();
      var i = Math.round(trilho.scrollLeft / passo());
      if (trilho.scrollLeft >= trilho.scrollWidth - trilho.clientWidth - 4) i = n - 1;
      atual = Math.min(n - 1, Math.max(0, i));
      todos('.ponto', pontos).forEach(function (p, k) {
        if (k === atual) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
      });
    }
    function ir(i) {
      var n = posicoes();
      atual = ((i % n) + n) % n;
      trilho.scrollTo({ left: atual * passo(), behavior: menosMovimento ? 'auto' : 'smooth' });
    }
    function parar() {
      parado = true;
      if (relogio) { clearInterval(relogio); relogio = null; }
    }
    function tocar() {
      if (parado || relogio) return;
      relogio = setInterval(function () { if (naTela && !doc.hidden) ir(atual + 1); }, 6500);
    }

    anterior.addEventListener('click', function () { parar(); ir(atual - 1); });
    proximo.addEventListener('click', function () { parar(); ir(atual + 1); });

    var espera = null;
    trilho.addEventListener('scroll', function () {
      if (espera) return;
      espera = requestAnimationFrame(function () { espera = null; marcar(); });
    }, { passive: true });

    // qualquer interação do visitante interrompe a troca automática
    ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'].forEach(function (evento) {
      carrossel.addEventListener(evento, parar, { passive: true });
    });
    trilho.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(atual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(atual - 1); }
    });

    window.addEventListener('resize', function () { montarPontos(); marcar(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        naTela = entradas[0].isIntersecting;
      }, { threshold: 0.5 }).observe(carrossel);
    }

    montarPontos();
    tocar();
  });

  /* ------------------------------------------------------------------
     5. Galeria: foto ampliada
     ------------------------------------------------------------------ */
  (function galeria() {
    var dialogo = doc.getElementById('ampliada');
    if (!dialogo || typeof dialogo.showModal !== 'function') return;
    var fonte = dialogo.querySelector('source');
    var imagem = dialogo.querySelector('img');
    var legenda = dialogo.querySelector('figcaption');

    todos('[data-ampliar]').forEach(function (botao) {
      botao.addEventListener('click', function () {
        var base = botao.getAttribute('data-img');
        var miniatura = botao.querySelector('img');
        fonte.srcset = base + '.webp';
        imagem.src = base + '.jpg';
        imagem.alt = miniatura ? miniatura.alt : '';
        legenda.textContent = botao.getAttribute('data-legenda') || '';
        dialogo.showModal();
      });
    });
    // clicar fora da foto fecha
    dialogo.addEventListener('click', function (e) {
      if (e.target === dialogo) dialogo.close();
    });
  })();

  /* ------------------------------------------------------------------
     6. Horário: destaca o dia de hoje (horário de São Paulo)
     ------------------------------------------------------------------ */
  (function hoje() {
    var dia = new Date().getDay();
    try {
      var nome = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(new Date());
      var ordem = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(nome);
      if (ordem >= 0) dia = ordem;
    } catch (e) {}
    todos('.horarios [data-dias]').forEach(function (li) {
      if (li.getAttribute('data-dias').split(' ').indexOf(String(dia)) >= 0) li.classList.add('hoje');
    });
  })();

  /* ------------------------------------------------------------------
     7. Natal: festão com pisca-pisca, nas cores do logo
     (azul, rosa, dourado claro e magenta). Desenhado aqui para acompanhar a largura
     da tela. As lâmpadas acendem em sequência (como um pisca-pisca de 4 canais)
     e o modo muda sozinho.
     ------------------------------------------------------------------ */
  (function guirlanda() {
    var caixa = doc.querySelector('[data-guirlanda]');
    if (!caixa || !doc.createElementNS) return;

    var NS = 'http://www.w3.org/2000/svg';
    var AZUL = '#7DCEFC', AMARELO = '#F7DB78', ROSA = '#FC7A8C', ROXO = '#CB077C', ESCURO = '#3D1A4F';
    var LAMPADAS = [AMARELO, AZUL, ROSA, ROXO];
    var FIOS = [[AZUL, 2.1], [ROSA, 1.7], [AMARELO, 1.25]];
    var MODOS = ['modo-seq', 'modo-respira', 'modo-seq', 'modo-cintila'];
    var VIDRO = 'M-4,5.5 C-7.2,9.5 -6.8,15.5 0,21.8 C6.8,15.5 7.2,9.5 4,5.5 Z';
    var DENTE = 'M7.6 2.5C5 2.5 3.4 4.6 3.4 7.3c0 2 .7 3.3 1.2 5.3.5 2 .6 4.2 1.2 6.3.3 1.2.9 2.6 1.9 2.6 1.3 0 1.5-1.9 1.8-3.6.3-1.6.8-3 2.5-3s2.2 1.4 2.5 3c.3 1.7.5 3.6 1.8 3.6 1 0 1.6-1.4 1.9-2.6.6-2.1.7-4.3 1.2-6.3.5-2 1.2-3.3 1.2-5.3 0-2.7-1.6-4.8-4.2-4.8-1.9 0-2.8 1-4.4 1s-2.5-1-4.4-1z';
    var larguraFeita = 0;
    var vivoAtual = null;
    var modo = 0;

    function no(nome, attrs, pai) {
      var e = doc.createElementNS(NS, nome);
      for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
      if (pai) pai.appendChild(e);
      return e;
    }
    function f(v) { return Math.round(v * 10) / 10; }
    // sorteio com semente fixa: a guirlanda sai sempre igual
    function sorteador(semente) {
      return function () { semente = (semente * 1664525 + 1013904223) % 4294967296; return semente / 4294967296; };
    }
    function estrela(R) {
      var d = '';
      for (var i = 0; i < 10; i++) {
        var r = i % 2 ? R * 0.47 : R, a = (-90 + i * 36) * Math.PI / 180;
        d += (i ? 'L' : 'M') + f(r * Math.cos(a)) + ',' + f(r * Math.sin(a));
      }
      return d + 'Z';
    }

    function desenhar() {
      var L = Math.round(caixa.getBoundingClientRect().width);
      if (!L || L === larguraFeita) return;
      larguraFeita = L;

      var vaos = Math.max(2, Math.round(L / (L < 700 ? 195 : 250)));
      var vao = L / vaos;
      var topo = 9;
      var barriga = L < 700 ? 24 : 30;
      var alto = topo + barriga + 66;
      var rnd = sorteador(1225);
      function ponto(i, u) { return { x: (i + u) * vao, y: topo + barriga * 4 * u * (1 - u) }; }
      function inclinacao(u) { return Math.atan2(barriga * 4 * (1 - 2 * u), vao); }

      caixa.textContent = '';
      var svg = no('svg', { viewBox: '0 0 ' + L + ' ' + alto, width: L, height: alto, focusable: 'false' }, caixa);
      // o que se mexe (lâmpadas acesas, microluzes e enfeites) fica em peças próprias por cima do desenho:
      // o navegador anima só a opacidade e a posição delas, sem redesenhar o festão a cada quadro
      var vivo = doc.createElement('div');
      vivo.className = 'guirlanda-vivo ' + (menosMovimento ? 'modo-fixo' : MODOS[modo]);
      caixa.appendChild(vivo);
      vivoAtual = vivo;
      function peca(classe, x, y, w, h, estilo) {
        return no('svg', { 'class': classe, viewBox: '0 0 ' + w + ' ' + h, width: w, height: h, focusable: 'false', style: 'left:' + f(x) + 'px;top:' + f(y) + 'px;' + (estilo || '') }, vivo);
      }
      var defs = no('defs', {}, svg);
      LAMPADAS.forEach(function (cor, i) {
        var g = no('radialGradient', { id: 'halo-' + i }, defs);
        no('stop', { offset: '0', 'stop-color': cor, 'stop-opacity': '.75' }, g);
        no('stop', { offset: '.45', 'stop-color': cor, 'stop-opacity': '.28' }, g);
        no('stop', { offset: '1', 'stop-color': cor, 'stop-opacity': '0' }, g);
      });

      // festão: fios ao longo de cada vão
      var agulhas = ['', '', ''];
      var cordao = 'M0,' + topo;
      for (var i = 0; i < vaos; i++) {
        cordao += 'Q' + f((i + 0.5) * vao) + ',' + f(topo + barriga * 2) + ' ' + f((i + 1) * vao) + ',' + topo;
        for (var u = 0; u <= 1; u += 2 / vao) {
          var p = ponto(i, u), a = inclinacao(u);
          for (var k = 0; k < 5; k++) {
            var lado = k % 2 ? 1 : -1;
            var base = rnd() < 0.5 ? a : a + Math.PI;
            var ang = base + lado * (0.4 + rnd() * 0.95) * (base === a ? 1 : -1);
            var comp = (lado > 0 ? 10 : 7.5) + rnd() * 9;
            var sorte = rnd();
            var tom = sorte < 0.5 ? 0 : sorte < 0.86 ? 1 : 2;
            agulhas[tom] += 'M' + f(p.x + (rnd() - 0.5) * 3) + ',' + f(p.y + (rnd() - 0.5) * 3) + 'l' + f(Math.cos(ang) * comp) + ',' + f(Math.sin(ang) * comp);
          }
        }
      }
      no('path', { d: agulhas[0], fill: 'none', stroke: FIOS[0][0], 'stroke-width': FIOS[0][1], 'stroke-linecap': 'round' }, svg);
      no('path', { d: cordao, fill: 'none', stroke: ESCURO, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg);
      no('path', { d: agulhas[1], fill: 'none', stroke: FIOS[1][0], 'stroke-width': FIOS[1][1], 'stroke-linecap': 'round' }, svg);
      no('path', { d: agulhas[2], fill: 'none', stroke: FIOS[2][0], 'stroke-width': FIOS[2][1], 'stroke-linecap': 'round' }, svg);

      // microluzes quentes espalhadas pelos ramos (cintilam por conta própria)
      for (var m = 0; m < vaos; m++) {
        for (var w = 0.06 + rnd() * 0.05; w < 0.97; w += 0.085 + rnd() * 0.05) {
          var mp = ponto(m, w);
          var mx = f(mp.x + (rnd() - 0.5) * 6), my = f(mp.y + (rnd() - 0.5) * 12);
          var micro = doc.createElement('i');
          micro.className = 'micro';
          micro.style.cssText = 'left:' + mx + 'px;top:' + my + 'px;--r:' + f(rnd()) + ';--d:' + f(2.2 + rnd() * 2.4) + 's';
          vivo.appendChild(micro);
        }
      }

      // enfeites pendurados no meio de cada vão: estrela, planeta e dentinho
      for (var v = 0; v < vaos; v++) {
        var meio = ponto(v, 0.5);
        var fio = 15 + (v % 3) * 5;
        var g = no('g', { transform: 'translate(20 0)' }, peca('enfeite b' + (v % 3 + 1), meio.x - 20, meio.y + 2, 40, 58));
        no('path', { d: 'M0,0V' + fio, stroke: ROXO, 'stroke-width': 1, fill: 'none' }, g);
        no('rect', { x: -2.2, y: fio - 1, width: 4.4, height: 3.4, rx: 1, fill: ROXO }, g);
        var tipo = v % 3;
        if (tipo === 0) {
          no('path', { d: estrela(10.5), transform: 'translate(0 ' + (fio + 11.5) + ')', fill: AMARELO, stroke: ROXO, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
          no('path', { d: estrela(4), transform: 'translate(0 ' + (fio + 11.5) + ')', fill: '#fff' }, g);
        } else if (tipo === 1) {
          var py = fio + 10.5;
          no('ellipse', { cx: 0, cy: py, rx: 14, ry: 3.6, fill: 'none', stroke: ROXO, 'stroke-width': 2, transform: 'rotate(-18 0 ' + py + ')' }, g);
          no('circle', { cx: 0, cy: py, r: 8.4, fill: ROSA, stroke: ROXO, 'stroke-width': 1 }, g);
          no('path', { d: 'M-7.6,' + (py - 2.6) + 'q2.5,-2.2 5,0t5,0t5,0v3q-2.5,2.2 -5,0t-5,0t-5,0z', fill: AMARELO }, g);
          no('path', { d: 'M-13.3,' + (py + 1.1) + 'A14,3.6 0 0 0 13.3,' + (py + 1.1), fill: 'none', stroke: ROXO, 'stroke-width': 2, 'stroke-linecap': 'round', transform: 'rotate(-18 0 ' + py + ')' }, g);
        } else {
          no('path', { d: DENTE, transform: 'translate(-9.6 ' + (fio + 1) + ') scale(.8)', fill: '#fff', stroke: ROXO, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
        }
      }

      // lâmpadas do pisca-pisca
      function bocal(pai) {
        no('ellipse', { cx: -2.4, cy: 10.5, rx: 1, ry: 2.3, fill: '#fff', opacity: '.55', transform: 'rotate(18 -2.4 10.5)' }, pai);
        no('rect', { x: -3.5, y: 0, width: 7, height: 6.4, rx: 1.4, fill: ESCURO }, pai);
        no('path', { d: 'M-3.5,2.4H3.5M-3.5,4.4H3.5', stroke: '#fff', 'stroke-opacity': '.45', 'stroke-width': 0.7, fill: 'none' }, pai);
      }
      var posicoes = [0.13, 0.36, 0.64, 0.87];
      var numero = 0;
      for (var s = 0; s < vaos; s++) {
        for (var q = 0; q < posicoes.length; q++) {
          var lp = ponto(s, posicoes[q]);
          var cor = LAMPADAS[numero % 4];
          var giro = Math.round((rnd() - 0.5) * 26 + inclinacao(posicoes[q]) * 20);
          // lâmpada apagada, no desenho de base
          var lamp = no('g', { transform: 'translate(' + f(lp.x) + ' ' + f(lp.y + 3) + ') rotate(' + giro + ')' }, svg);
          no('path', { d: VIDRO, fill: '#fff' }, lamp);
          no('path', { d: VIDRO, fill: cor, 'fill-opacity': '.38', stroke: ROXO, 'stroke-width': 0.8, 'stroke-opacity': '.55' }, lamp);
          bocal(lamp);
          // a mesma lâmpada acesa, numa peça por cima (é ela que pisca)
          var luz = no('g', { transform: 'translate(34 22) rotate(' + giro + ')' }, peca('luz', lp.x - 34, lp.y + 3 - 22, 68, 68, '--f:' + (numero % 4) + ';--r:' + f(rnd())));
          no('circle', { cx: 0, cy: 13, r: 19, fill: 'url(#halo-' + (numero % 4) + ')' }, luz);
          no('path', { d: VIDRO, fill: cor, stroke: ROXO, 'stroke-width': 0.8 }, luz);
          no('ellipse', { cx: 0, cy: 13.5, rx: 2.7, ry: 4.8, fill: '#fff', opacity: '.75' }, luz);
          bocal(luz);
          numero++;
        }
      }

      // laços nas pontas de cada vão
      for (var j = 1; j < vaos; j++) {
        var laco = no('g', { transform: 'translate(' + f(j * vao) + ' ' + (topo + 1) + ')' }, svg);
        no('path', { d: 'M-1,1 L-9,17 L-3.5,13.5 L0,5 Z M1,1 L9,17 L3.5,13.5 L0,5 Z', fill: ROXO }, laco);
        no('path', { d: 'M0,0 C-5,-10 -18,-10 -16,0 C-18,9 -5,8 0,0 Z M0,0 C5,-10 18,-10 16,0 C18,9 5,8 0,0 Z', fill: AMARELO, stroke: ROXO, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, laco);
        no('circle', { cx: 0, cy: 0, r: 3.6, fill: ROXO }, laco);
      }
    }

    function natalNaTela() { return raiz.getAttribute('data-tema') === 'natal'; }

    desenhar();
    var espera = null;
    window.addEventListener('resize', function () {
      clearTimeout(espera);
      espera = setTimeout(desenhar, 180);
    });
    // a Prévia troca o tema sem recarregar: desenha quando o Natal aparece
    if ('MutationObserver' in window) {
      new MutationObserver(function () { if (natalNaTela()) desenhar(); }).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
    }
    // troca o modo do pisca-pisca de tempos em tempos, ou quando alguém toca na guirlanda
    function proximoModo() {
      if (!vivoAtual || !natalNaTela()) return;
      modo = (modo + 1) % MODOS.length;
      vivoAtual.className = 'guirlanda-vivo ' + MODOS[modo];
    }
    if (!menosMovimento) {
      setInterval(function () { if (!doc.hidden) proximoModo(); }, 14400);
      caixa.addEventListener('click', proximoModo);
    }
  })();

  /* ------------------------------------------------------------------
     8. Ano Novo: o ano que vem, no cartão da chamada
     ------------------------------------------------------------------ */
  todos('[data-ano-que-vem]').forEach(function (el) {
    var ano = (window.Odontoplanet && window.Odontoplanet.anoQueVem) || (new Date().getFullYear() + 1);
    el.textContent = String(ano);
  });

  /* ------------------------------------------------------------------
     9. Ano do rodapé
     ------------------------------------------------------------------ */
  todos('[data-ano]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ------------------------------------------------------------------
     10. Fora da tela, as animações contínuas param (economia de bateria e de placa de vídeo)
     ------------------------------------------------------------------ */
  (function pausarForaDaTela() {
    if (!('IntersectionObserver' in window)) return;
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { e.target.classList.toggle('pausa', !e.isIntersecting); });
    }, { rootMargin: '140px 0px' });
    todos('[data-vivo]').forEach(function (el) { observador.observe(el); });
  })();

  /* ------------------------------------------------------------------
     11. Movimento ligado à rolagem e ao ponteiro: fita de leitura com o foguetinho,
         profundidade da cena do topo e o caminho de "No tempo da criança".
         Tudo persegue o alvo com inércia (em vez de pular para ele), num único
         desenho por quadro, e o laço para sozinho quando chega.
     ------------------------------------------------------------------ */
  (function aoRolar() {
    var leitura = doc.querySelector('[data-progresso]');
    var janela = leitura && leitura.querySelector('.progresso-janela');
    var fita = leitura && leitura.querySelector('.progresso-fita');
    var carro = leitura && leitura.querySelector('.progresso-carro');
    var cena = doc.querySelector('[data-cena]');
    var palco = cena && cena.closest ? cena.closest('.hero') : null;
    var cams = cena && !menosMovimento ? todos('.cam', cena).map(function (el) {
      return { el: el, prof: parseFloat(el.style.getPropertyValue('--prof')) || 0 };
    }) : [];
    var caminho = doc.querySelector('[data-caminho]');
    var secaoCaminho = caminho && caminho.closest ? caminho.closest('[data-vivo]') : null;
    var trilho = caminho && caminho.querySelector('.tempo-trilho');
    var cheio = caminho && caminho.querySelector('[data-caminho-cheio]');
    var viajante = caminho && caminho.querySelector('[data-caminho-viajante]');
    var paradas = caminho ? todos('.tempo-item', caminho) : [];

    var alvo = { p: 0, x: 0, y: 0, c: 0 };
    var atual = { p: 0, x: 0, y: 0, c: 0 };
    var PESO = { p: 900, x: 1, y: 1, c: 600 };
    var ponteiro = { x: 0, y: 0 };
    var rodando = false, ultimo = 0, largura = 0;
    var trilhoCaixa = null, deitado = false, centros = [];

    function limitar(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

    function medir() {
      var y = window.scrollY || 0;
      var vh = window.innerHeight;
      var total = raiz.scrollHeight - vh;
      alvo.p = total > 0 ? limitar(y / total) : 0;
      alvo.x = ponteiro.x;
      alvo.y = ponteiro.y + Math.min(y, 900) * 0.08;
      if (leitura) largura = leitura.offsetWidth;

      if (trilho && trilho.offsetParent !== null && !(secaoCaminho && secaoCaminho.classList.contains('pausa'))) {
        var r = trilho.getBoundingClientRect();
        deitado = r.width > r.height;
        trilhoCaixa = { w: r.width, h: r.height };
        alvo.c = menosMovimento ? 1 : (deitado ? limitar((vh * 0.9 - r.top) / (vh * 0.5)) : limitar((vh * 0.62 - r.top) / r.height));
        centros = paradas.map(function (li) {
          var b = li.getBoundingClientRect();
          return deitado ? (b.left + b.width / 2 - r.left) / r.width : (b.top + b.height / 2 - r.top) / r.height;
        });
      }
    }

    function aplicar() {
      if (janela) {
        janela.style.transform = 'translate3d(' + ((atual.p - 1) * 100).toFixed(3) + '%,0,0)';
        fita.style.transform = 'translate3d(' + ((1 - atual.p) * 100).toFixed(3) + '%,0,0)';
        carro.style.transform = 'translate3d(' + (atual.p * Math.max(largura - 30, 0)).toFixed(1) + 'px,0,0)';
      }
      if (cams.length && !(palco && palco.classList.contains('pausa'))) {
        for (var i = 0; i < cams.length; i++) {
          cams[i].el.style.transform = 'translate3d(' + (atual.x * cams[i].prof).toFixed(2) + 'px,' + (atual.y * cams[i].prof).toFixed(2) + 'px,0)';
        }
      }
      if (cheio && trilhoCaixa) {
        cheio.style.transform = (deitado ? 'scaleX(' : 'scaleY(') + atual.c.toFixed(4) + ')';
        viajante.style.transform = deitado ? 'translate3d(' + (atual.c * trilhoCaixa.w).toFixed(1) + 'px,0,0)' : 'translate3d(0,' + (atual.c * trilhoCaixa.h).toFixed(1) + 'px,0)';
        for (var j = 0; j < paradas.length; j++) paradas[j].classList.toggle('chegou', atual.c >= centros[j] - 0.03);
      }
    }

    function quadro(agora) {
      var dt = Math.min(agora - ultimo, 64);
      if (!(dt > 0)) dt = 16.7;
      ultimo = agora;
      var k = menosMovimento ? 1 : 1 - Math.pow(0.87, dt / 16.7);
      var falta = 0;
      for (var n in alvo) {
        var d = alvo[n] - atual[n];
        atual[n] += d * k;
        falta += Math.abs(alvo[n] - atual[n]) * PESO[n];
      }
      aplicar();
      if (falta > 0.06) requestAnimationFrame(quadro);
      else rodando = false;
    }

    function pedir() {
      medir();
      if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(quadro); }
    }

    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    window.addEventListener('load', pedir);

    // no computador, a cena também acompanha o ponteiro, de leve
    if (palco && cams.length && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      palco.addEventListener('pointermove', function (e) {
        var r = palco.getBoundingClientRect();
        ponteiro.x = ((e.clientX - r.left) / r.width - 0.5) * -34;
        ponteiro.y = ((e.clientY - r.top) / r.height - 0.5) * -22;
        pedir();
      });
      palco.addEventListener('pointerleave', function () { ponteiro.x = 0; ponteiro.y = 0; pedir(); });
    }
    requestAnimationFrame(pedir);
  })();

  /* ------------------------------------------------------------------
     12. A nota conta de 0 até 4,9 quando aparece
     ------------------------------------------------------------------ */
  todos('[data-conta]').forEach(function (el) {
    if (menosMovimento || !('IntersectionObserver' in window)) return;
    var alvo = parseFloat(el.getAttribute('data-conta'));
    var fim = el.textContent;
    var observador = new IntersectionObserver(function (entradas) {
      if (!entradas[0].isIntersecting) return;
      observador.disconnect();
      el.style.minWidth = el.offsetWidth + 'px';
      var inicio = null;
      function passo(t) {
        if (inicio === null) inicio = t;
        var k = Math.min((t - inicio) / 1300, 1);
        k = 1 - Math.pow(1 - k, 3);
        el.textContent = k >= 1 ? fim : (alvo * k).toFixed(1).replace('.', ',');
        if (k < 1) requestAnimationFrame(passo);
      }
      requestAnimationFrame(passo);
    }, { threshold: 0.6 });
    observador.observe(el);
  });

  /* ------------------------------------------------------------------
     13. Ano Novo: fogos no topo, nas cores do logo. Só roda no tema de Ano Novo,
         com o topo na tela e a aba aberta.
     ------------------------------------------------------------------ */
  (function fogos() {
    var tela = doc.querySelector('[data-fogos]');
    if (!tela || !tela.getContext || menosMovimento) return;
    var ctx = tela.getContext('2d');
    var CORES = ['#F7DB78', '#FC7A8C', '#7DCEFC', '#CB077C'];
    var fagulhas = [];
    var larg = 0, alt = 0, quadro = null, proximo = 0, naTela = true;

    function medir() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      larg = tela.clientWidth; alt = tela.clientHeight;
      tela.width = Math.round(larg * dpr); tela.height = Math.round(alt * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function estourar() {
      var x = larg * (0.1 + Math.random() * 0.8);
      var y = alt * (0.06 + Math.random() * 0.42);
      var a = CORES[(Math.random() * CORES.length) | 0];
      var b = CORES[(Math.random() * CORES.length) | 0];
      var n = larg < 600 ? 22 : 34;
      var forca = larg < 600 ? 2.1 : 3.1;
      for (var i = 0; i < n; i++) {
        var ang = (i / n) * Math.PI * 2;
        var v = forca * (0.55 + Math.random() * 0.6);
        fagulhas.push({ x: x, y: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 1, cor: i % 2 ? a : b, r: 1.6 + Math.random() * 1.5 });
      }
    }
    function ativo() { return raiz.getAttribute('data-tema') === 'ano-novo' && naTela && !doc.hidden; }
    function passo(t) {
      quadro = null;
      if (!ativo()) { ctx.clearRect(0, 0, larg, alt); fagulhas.length = 0; return; }
      ctx.clearRect(0, 0, larg, alt);
      if (t > proximo) { estourar(); proximo = t + 700 + Math.random() * 1200; }
      for (var i = fagulhas.length - 1; i >= 0; i--) {
        var f = fagulhas[i];
        f.x += f.vx; f.y += f.vy; f.vy += 0.035; f.vx *= 0.985; f.vy *= 0.985; f.vida -= 0.014;
        if (f.vida <= 0) { fagulhas.splice(i, 1); continue; }
        ctx.fillStyle = f.cor;
        ctx.globalAlpha = f.vida * 0.35;
        ctx.beginPath(); ctx.arc(f.x - f.vx * 2.6, f.y - f.vy * 2.6, f.r * 0.7, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = f.vida;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + f.vida * 0.6), 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      quadro = requestAnimationFrame(passo);
    }
    function conferir() {
      var liga = ativo();
      raiz.classList.toggle('fogos-ativos', raiz.getAttribute('data-tema') === 'ano-novo');
      if (liga && quadro === null) { medir(); quadro = requestAnimationFrame(passo); }
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { naTela = e[0].isIntersecting; conferir(); }).observe(tela.parentNode);
    }
    if ('MutationObserver' in window) {
      new MutationObserver(conferir).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
    }
    doc.addEventListener('visibilitychange', conferir);
    var espera = null;
    window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(function () { if (quadro !== null) medir(); }, 200); });
    conferir();
  })();
})();
