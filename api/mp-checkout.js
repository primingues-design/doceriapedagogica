// Inicia uma compra: confere o login, registra o pedido e só então abre o Mercado Pago.
const P = require('../lib/pagamentos');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });

  try {
    const { productId } = req.body || {};
    const produto = P.produto(productId);
    if (!produto) return res.status(400).json({ error: 'Produto inválido' });

    const c = P.config();
    const usuaria = await P.usuariaDoPedido(c, req);
    if (!usuaria) return res.status(401).json({ error: 'Entre na sua conta de novo para comprar.' });
    if (usuaria.anonima || !usuaria.email) return res.status(403).json({ error: 'Coloque seu e-mail na conta antes de comprar.' });

    // Pedido primeiro: se o banco falhar, ninguém é cobrado.
    const [pedido] = await P.supa(c, '/pedidos', {
      method: 'POST', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ user_id: usuaria.id, produto: productId, valor: produto.price, moeda: 'BRL', ambiente: c.ambiente }),
    });

    const volta = (pagina) => `${c.base}/${pagina}?pedido=${pedido.id}`;
    const pref = await P.mp(c, '/checkout/preferences', {
      method: 'POST',
      body: JSON.stringify({
        items: [{ id: productId, title: produto.title, quantity: 1, unit_price: produto.price, currency_id: 'BRL' }],
        payer: { email: usuaria.email },
        back_urls: { success: volta('pagamento-sucesso.html'), failure: volta('pagamento-erro.html'), pending: volta('pagamento-pendente.html') },
        auto_return: 'approved',
        notification_url: `${c.base}/api/mp-webhook?source_news=webhooks`,
        external_reference: pedido.id,
        statement_descriptor: 'DOCERIA PEDAGOGICA',
        expires: false,
      }),
    });

    // Só para consulta: se falhar, a compra continua (o pedido é achado pela referência).
    await P.supa(c, `/pedidos?id=eq.${pedido.id}`, {
      method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ mp_preference_id: pref.id }),
    }).catch((e) => console.error('mp-checkout: preferência não anotada:', e.message));

    return res.status(200).json({ init_point: pref.init_point, preference_id: pref.id, pedido: pedido.id });
  } catch (e) {
    console.error('mp-checkout:', e.message);
    if (e instanceof P.ErroConfig) return res.status(503).json({ error: e.message });
    return res.status(502).json({ error: 'Não foi possível abrir o pagamento agora. Nada foi cobrado. Tente de novo em instantes.' });
  }
};
