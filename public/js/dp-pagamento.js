/* Páginas de retorno do pagamento e conta: mostram o estado REAL, consultado no servidor (/api/mp-status).
   Abrir ou recarregar a página nunca libera nem conta uma venda por si só. */
(function () {
  var SESSAO = 'sb-atkwvwhwbkerezdmipxw-auth-token', PENDENTE = 'dp_pedido_aberto';
  var UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

  function guardado() { try { return JSON.parse(localStorage.getItem(PENDENTE)); } catch (e) { return null; } }
  function guardar(id) { try { localStorage.setItem(PENDENTE, JSON.stringify({ id: id, em: Date.now() })); } catch (e) {} }
  function esquecer(id) { var g = guardado(); if (g && g.id === id) localStorage.removeItem(PENDENTE); }

  function token() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(SESSAO)); } catch (e) {}
    if (!s || !s.access_token) return Promise.resolve(null);
    if (s.expires_at > Date.now() / 1000 + 30) return Promise.resolve(s.access_token);
    // login vencido enquanto a pessoa pagava: renova
    return new Promise(function (ok) {
      function renovar() {
        window.supabase.createClient('https://atkwvwhwbkerezdmipxw.supabase.co', 'sb_publishable_zWPrTWOrbMSCnD1uwOWulg_borGCRbZ')
          .auth.getSession().then(function (r) { ok((r.data.session && r.data.session.access_token) || null); }, function () { ok(null); });
      }
      if (window.supabase) return renovar();
      var t = document.createElement('script');
      t.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
      t.onload = renovar; t.onerror = function () { ok(null); };
      document.head.appendChild(t);
    });
  }

  // Resolve com { estado, ... }. Estados extras: 'entrar' (sem login), 'nao_encontrado', 'indisponivel'.
  function consultar(ref) {
    return token().then(function (t) {
      if (!t) return { estado: 'entrar' };
      var medindo = window.dpCookies && window.dpCookies.medindo();
      var q = ref.pedido ? 'pedido=' + encodeURIComponent(ref.pedido) : 'pagamento=' + encodeURIComponent(ref.pagamento);
      return fetch('/api/mp-status?' + q + (medindo ? '&medir=1' : ''), { headers: { Authorization: 'Bearer ' + t } }).then(function (r) {
        if (r.status === 401) return { estado: 'entrar' };
        if (r.status === 404 || r.status === 400) return { estado: 'nao_encontrado' };
        if (!r.ok) return { estado: 'indisponivel' };
        return r.json();
      });
    }).catch(function () { return { estado: 'indisponivel' }; }).then(function (s) {
      if (s.contar && window.dpTrack) window.dpTrack('purchase', {
        transaction_id: s.pedido, value: s.valor, currency: s.moeda, items: [{ item_id: s.produto, item_name: s.nome, price: s.valor, quantity: 1 }],
      });
      if (s.pedido && ['aprovado', 'estornado', 'cancelado'].indexOf(s.estado) >= 0) esquecer(s.pedido);
      return s;
    });
  }

  var plano = function (s) { return /^plan_/.test(s.produto || ''); };
  var TELAS = {
    conferindo: ['⏳', 'Conferindo seu pagamento…', 'Estamos consultando o Mercado Pago. Isso leva alguns segundos.'],
    aprovado:   ['✅', 'Pagamento confirmado!', function (s) { return plano(s) ? 'Seu plano está ativo. Pode começar a criar materiais agora mesmo!' : 'Seus créditos já estão na sua conta. Pode começar a criar materiais agora mesmo!'; }],
    pendente:   ['⏳', 'Aguardando o pagamento', 'O Mercado Pago ainda não confirmou o pagamento. Assim que confirmar, sua compra é liberada sozinha, mesmo que você feche esta página.'],
    criado:     ['⏳', 'Ainda não recebemos o pagamento', 'Se você já pagou, a confirmação pode levar alguns minutos. Se desistiu, nada precisa ser feito.'],
    recusado:   ['❌', 'Pagamento não aprovado', 'O pagamento não foi aprovado e nada foi liberado. Você pode tentar de novo ou usar outra forma de pagamento.'],
    cancelado:  ['❌', 'Pagamento cancelado', 'Este pagamento foi cancelado ou o prazo acabou. Você pode começar uma nova compra.'],
    estornado:  ['↩️', 'Pagamento devolvido', 'O valor deste pagamento foi devolvido. Em caso de dúvida, escreva para doceriapedagogica@gmail.com.'],
    revisao:    ['🔎', 'Pagamento em conferência', 'Recebemos o aviso do pagamento, mas ele precisa ser conferido por nós antes da liberação. Escreva para doceriapedagogica@gmail.com para agilizar.'],
    anterior:   ['ℹ️', 'Compra registrada antes desta atualização', 'Confira seus créditos e seu plano no painel. Se faltar algo, escreva para doceriapedagogica@gmail.com.'],
    entrar:     ['🔑', 'Entre na sua conta', 'Para ver a situação do seu pagamento, entre na conta que você usou na compra. Se o pagamento foi feito, ele é liberado normalmente.'],
    nao_encontrado: ['🔎', 'Não encontramos este pedido', 'Confira se você entrou com a mesma conta da compra. Seus créditos e seu plano aparecem no painel.'],
    indisponivel:   ['⏳', 'Não conseguimos consultar agora', 'Isso não afeta o seu pagamento. Atualize esta página em alguns minutos ou confira no painel.'],
  };

  function mostrar(s) {
    var t = TELAS[s.estado] || TELAS.indisponivel;
    document.getElementById('pgIcone').textContent = t[0];
    document.getElementById('pgTitulo').textContent = t[1];
    document.getElementById('pgTexto').textContent = typeof t[2] === 'function' ? t[2](s) : t[2];
    document.title = t[1] + ' — DoceriaPedagógica';
    document.querySelectorAll('[data-pg]').forEach(function (el) { el.hidden = el.getAttribute('data-pg').split(' ').indexOf(s.estado) < 0; });
    var n = document.getElementById('planName'); if (n) n.textContent = s.nome || '';
  }

  function iniciarPagina() {
    var p = new URLSearchParams(location.search), ref = {};
    var id = p.get('pedido') || p.get('external_reference') || '';
    if (UUID.test(id)) ref.pedido = id;
    else if (/^\d+$/.test(p.get('payment_id') || '')) ref.pagamento = p.get('payment_id');
    else if (guardado()) ref.pedido = guardado().id;
    else return mostrar({ estado: 'nao_encontrado' });

    mostrar({ estado: 'conferindo' });
    var vezes = 0;
    (function rodada() {
      consultar(ref).then(function (s) {
        mostrar(s);
        // continua conferindo por cerca de 5 minutos (Pix costuma confirmar nesse tempo)
        if (['pendente', 'criado', 'indisponivel'].indexOf(s.estado) >= 0 && ++vezes < 40) setTimeout(rodada, vezes < 10 ? 4000 : 9000);
      });
    })();
  }

  // Na conta: se ficou um pedido aberto (ex.: Pix pago depois), confere e avisa quando for liberado.
  function conferirAberto() {
    var g = guardado();
    if (!g || !UUID.test(g.id)) return Promise.resolve(null);
    if (Date.now() - g.em > 15 * 86400000) { esquecer(g.id); return Promise.resolve(null); }
    return consultar({ pedido: g.id });
  }

  window.dpPagamento = { guardar: guardar, token: token, conferirAberto: conferirAberto };
  if (document.getElementById('pgTitulo')) iniciarPagina();
})();
