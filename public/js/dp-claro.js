/* Doceria — cores claras também no modo escuro do celular.
   As páginas já avisam que são claras (meta color-scheme). O navegador da Samsung pode escurecer o site
   mesmo assim e, na impressão, transforma os fundos brancos em pretos. Nele, a impressão sai sem os
   fundos: folha branca e texto escuro. (Os slides ficam de fora: o fundo faz parte deles.) */
(function () {
  if (!/SamsungBrowser/i.test(navigator.userAgent) || /\/slides(\.html)?$/.test(location.pathname)) return;
  document.documentElement.classList.add('dp-samsung');
  var s = document.createElement('style');
  s.textContent = '@media print{html.dp-samsung,html.dp-samsung *{-webkit-print-color-adjust:economy!important;print-color-adjust:economy!important}' +
    'html.dp-samsung,html.dp-samsung body{background:transparent!important}}';
  document.head.appendChild(s);
})();
