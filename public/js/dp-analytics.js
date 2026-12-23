/* Doceria — medição e consentimento, num lugar só, para TODAS as páginas (Next e estáticas).
   • Nada opcional carrega antes de a pessoa ACEITAR. Recusar vale para o site todo.
   • Google Analytics: só no site oficial e com consentimento.
   • Microsoft Clarity (gravação de navegação): só em páginas de adultos desta lista. NUNCA em jogos,
     Central de Férias, chat do aluno e demais telas usadas por crianças.
   window.dpTrack(nome, params) marca eventos · window.dpCookies.abrir() reabre a escolha. */
(function () {
  if (window.__dpAnalytics) return;
  window.__dpAnalytics = true;

  var GA = 'G-D20QSCLT8C';
  var CLARITY = 'x30n5e0ymc';
  var CHAVE = 'doceria_cookie_consent';               // 'accepted' | 'declined'
  var OFICIAL = /^(www\.)?doceriapedagogica\.com$/.test(location.hostname); // localhost e prévias não contam

  /* Clarity: 'livre' = texto visível na gravação; 'oculto' = todo o texto da página é mascarado.
     Página fora das listas = sem Clarity (uma página nova nasce protegida). */
  var CLARITY_LIVRE = ['/', '/pricing'];
  var CLARITY_OCULTO = ['/conta', '/gerador', '/prova', '/plano', '/apostila', '/slides', '/mapa', '/alfabetizacao', '/auladadia',
    '/maonamassa', '/cacapalavras-print', '/cruzadinha-print', '/matematica', '/eja', '/eleicoes', '/folclore', '/consciencia-negra', '/copa',
    '/alfabetizacao-eja', '/atividades-alfabetizacao', '/atividades-ciencias', '/atividades-ensino-religioso', '/atividades-espanhol',
    '/atividades-geografia', '/atividades-historia', '/atividades-ingles', '/atividades-portugues',
    '/professor/apostila', '/professor/caca-palavras', '/professor/cruzadinha', '/professor/matematica'];
  var pagina = (location.pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/').toLowerCase();
  var modoClarity = CLARITY_LIVRE.indexOf(pagina) >= 0 ? 'livre' : CLARITY_OCULTO.indexOf(pagina) >= 0 ? 'oculto' : '';

  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  /* "Sou eu": a dona do site abre ?sou-eu UMA vez em cada aparelho e aquele navegador deixa de ser
     contado, mesmo se o IP mudar. ?nao-sou-eu volta a contar. ?ver-medicao mostra a situação do aparelho. */
  var q = location.search;
  if (/[?&]nao-sou-eu\b/.test(q)) { gravar('dp_interno', null); avisar('Este navegador volta a ser contado nas estatísticas.'); }
  else if (/[?&]sou-eu\b/.test(q)) { gravar('dp_interno', '1'); avisar('Pronto! Este navegador não será mais contado nas estatísticas. ✔️'); }
  var interno = ler('dp_interno') === '1';
  var escolha = ler(CHAVE);
  if (/[?&]ver-medicao\b/.test(q)) {
    avisar((interno ? 'Seu aparelho está marcado como "sou eu": não é contado. ✔️' : 'Aparelho NÃO marcado como "sou eu".') +
      ' Cookies: ' + (escolha === 'accepted' ? 'aceitos' : escolha === 'declined' ? 'recusados' : 'ainda sem escolha') + '.' +
      (OFICIAL ? '' : ' Este endereço é de teste: nada é contado aqui.'), 12000);
  }

  function noCorpo(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }
  function avisar(msg, tempo) {
    noCorpo(function () {
      var d = document.createElement('div');
      d.textContent = msg;
      d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#2d6e6e;color:#fff;font:700 15px system-ui,sans-serif;padding:12px 18px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center';
      document.body.appendChild(d);
      setTimeout(function () { d.remove(); }, tempo || 5000);
    });
  }

  /* Endereço sem dados pessoais: ficam só os parâmetros de campanha (e nada depois do #). */
  var CAMPANHA = /^(utm_[a-z_]+|gclid|gbraid|wbraid|fbclid|msclkid)$/;
  function limpar(endereco) {
    try {
      var u = new URL(endereco, location.href), p = new URLSearchParams();
      u.searchParams.forEach(function (v, k) { if (CAMPANHA.test(k) && v.indexOf('@') < 0) p.append(k, v); });
      var s = p.toString();
      return u.origin + u.pathname + (s ? '?' + s : '');
    } catch (e) { return location.origin + location.pathname; }
  }

  var ligado = false;
  function ligar() {
    if (ligado || interno || !OFICIAL || ler(CHAVE) !== 'accepted') return;
    ligado = true;
    window['ga-disable-' + GA] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    var cfg = { allow_google_signals: false, allow_ad_personalization_signals: false };
    if (limpar(location.href) !== location.href) cfg.page_location = limpar(location.href);
    if (document.referrer && document.referrer.indexOf(location.origin) === 0) cfg.page_referrer = limpar(document.referrer);
    window.gtag('js', new Date());
    window.gtag('config', GA, cfg);
    var g = document.createElement('script');
    g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    (document.head || document.documentElement).appendChild(g);

    if (modoClarity) noCorpo(function () {
      if (modoClarity === 'oculto') document.body.setAttribute('data-clarity-mask', 'true');
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      var t = document.createElement('script');
      t.async = true; t.src = 'https://www.clarity.ms/tag/' + CLARITY;
      document.head.appendChild(t);
    });
  }

  // Marcador de eventos (seguro: nunca quebra a página; sem consentimento, não faz nada)
  window.dpTrack = function (name, params) {
    if (!ligado) return;
    var p = {};
    for (var k in params || {}) if (typeof params[k] !== 'string' || params[k].indexOf('@') < 0) p[k] = params[k];
    try { window.gtag('event', name, p); } catch (e) {}
    try { if (window.clarity) window.clarity('event', name); } catch (e) {}
  };

  function apagarCookies() {
    var dominios = ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^(_ga|_gid|_gat|_clck|_clsk)/.test(n)) return;
      dominios.forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
    });
  }
  function decidir(valor) {
    gravar(CHAVE, valor);
    var b = document.getElementById('dp-cookies'); if (b) b.remove();
    if (valor === 'accepted') return ligar();
    window['ga-disable-' + GA] = true;
    apagarCookies();
    if (ligado) location.reload();       // já estava medindo: recarrega sem as ferramentas
  }

  function abrir() {
    noCorpo(function () {
      if (document.getElementById('dp-cookies')) return;
      var b = document.createElement('div');
      b.id = 'dp-cookies';
      b.setAttribute('role', 'region');
      b.setAttribute('aria-label', 'Escolha de cookies');
      b.innerHTML =
        '<style>#dp-cookies{position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);width:calc(100% - 2rem);max-width:680px;box-sizing:border-box;background:#1C1917;color:#E7E5E4;border-radius:14px;padding:1.25rem 1.5rem;display:flex;align-items:center;justify-content:space-between;gap:1rem;z-index:9999;box-shadow:0 8px 32px rgba(0,0,0,.25);flex-wrap:wrap;font:14px/1.6 system-ui,sans-serif;text-align:left}' +
        '#dp-cookies p{flex:1;min-width:200px;margin:0;font-size:14px;color:#E7E5E4}#dp-cookies a{color:#FB923C;text-decoration:underline}#dp-cookies div{display:flex;gap:10px;flex-shrink:0}' +
        '#dp-cookies button{border-radius:8px;padding:8px 18px;font:500 13px system-ui,sans-serif;cursor:pointer;min-height:40px}' +
        '#dp-cookies .n{background:transparent;border:1px solid #A8A29E;color:#FAFAF9}#dp-cookies .s{background:#F97316;border:1px solid #F97316;color:#fff}@media print{#dp-cookies{display:none!important}}</style>' +
        '<p>🍪 ' + (modoClarity || /^\/(pagamento|politica|ajudante)/.test(pagina) ? '' : '<strong>Para a pessoa adulta:</strong> ') +
        'Podemos usar cookies de estatística para entender o uso do site? Se você recusar, eles não são carregados e tudo continua funcionando. <a href="/politica-de-privacidade.html">Saiba mais</a>.</p>' +
        '<div><button type="button" class="n">Recusar</button><button type="button" class="s">Aceitar</button></div>';
      b.querySelector('.n').onclick = function () { decidir('declined'); };
      b.querySelector('.s').onclick = function () { decidir('accepted'); };
      document.body.appendChild(b);
    });
  }
  window.dpCookies = { abrir: abrir, escolha: function () { return ler(CHAVE); }, medindo: function () { return ligado; } };

  if (escolha === 'declined') apagarCookies();
  if (escolha === 'accepted') ligar();
  else if (escolha !== 'declined' && !interno) setTimeout(function () { if (!ler(CHAVE)) abrir(); }, 1000);
})();
