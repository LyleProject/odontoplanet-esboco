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
    var itens = todos('.revelar');
    if (!itens.length) return;
    if (menosMovimento || !('IntersectionObserver' in window)) {
      itens.forEach(function (el) { el.classList.add('visivel'); });
      return;
    }
    raiz.classList.add('js-pronto');
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visivel');
          observador.unobserve(entrada.target);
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
     7. Ano do rodapé
     ------------------------------------------------------------------ */
  todos('[data-ano]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();
