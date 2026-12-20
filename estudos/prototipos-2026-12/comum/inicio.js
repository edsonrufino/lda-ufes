// Aplica os ajustes salvos antes de a página aparecer, para não piscar.
(function () {
  var raiz = document.documentElement;
  var padrao = { tamanho: '100', fonte: 'atkinson', entrelinha: 'padrao', espacamento: 'padrao', tema: 'auto', alinhamento: 'esquerda' };
  var m = /candidato-(\d)/.exec(location.pathname);
  var aj = {};
  try {
    var s = JSON.parse(localStorage.getItem('lda-proto-c' + (m ? m[1] : 'hub')) || '{}');
    aj = s.ajustes || {};
  } catch (e) { /* sem armazenamento: fica o padrão */ }
  for (var k in padrao) raiz.setAttribute('data-' + k, aj[k] || padrao[k]);
  var fonte = { '115': 1.15, '130': 1.3, '150': 1.5, '175': 1.75, '200': 2 }[raiz.getAttribute('data-tamanho')] || 1;
  raiz.setAttribute('data-largura', window.innerWidth / (16 * fonte) >= 64 ? 'larga' : 'estreita');
})();
