/* Versão de época (normal, Natal ou Ano Novo) pela data de São Paulo. Prévia: ?tema=natal, ?tema=ano-novo ou ?tema=normal */
(function () {
  var raiz = document.documentElement;
  var nomes = { 'natal': 'natal', 'ano-novo': 'ano-novo', 'anonovo': 'ano-novo', 'normal': 'normal' };
  var cores = { 'natal': '#3D1A4F', 'ano-novo': '#3D1A4F', 'normal': '#FFFFFF' };

  // Natal: 20/11 a 25/12 | Ano Novo: 26/12 a 31/12 | Normal: o resto do ano
  function temaPorData(mes, dia) {
    if ((mes === 11 && dia >= 20) || (mes === 12 && dia <= 25)) return 'natal';
    if (mes === 12 && dia >= 26) return 'ano-novo';
    return 'normal';
  }
  function hojeEmSaoPaulo() {
    var agora = new Date(), mes = agora.getMonth() + 1, dia = agora.getDate(), ano = agora.getFullYear();
    try {
      var partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(agora);
      for (var i = 0; i < partes.length; i++) {
        if (partes[i].type === 'month') mes = +partes[i].value;
        if (partes[i].type === 'day') dia = +partes[i].value;
        if (partes[i].type === 'year') ano = +partes[i].value;
      }
    } catch (e) {}
    return { mes: mes, dia: dia, ano: ano };
  }
  function parametro(nome) {
    var m = new RegExp('[?&]' + nome + '=([^&#]*)').exec(location.search);
    return m ? decodeURIComponent(m[1]).toLowerCase() : null;
  }
  function aplicarTema(tema) {
    raiz.setAttribute('data-tema', tema);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', cores[tema]);
  }

  var hoje = hojeEmSaoPaulo();
  var temaDaData = temaPorData(hoje.mes, hoje.dia);
  var pedido = nomes[parametro('tema')];
  aplicarTema(pedido || temaDaData);

  var depo = parametro('depoimentos');
  if (depo === 'nao' || depo === 'sim') raiz.setAttribute('data-depoimentos', depo);

  window.Odontoplanet = { temaPorData: temaPorData, temaDaData: temaDaData, aplicarTema: aplicarTema, anoQueVem: hoje.ano + 1 };
})();
