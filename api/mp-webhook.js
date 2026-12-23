// Aviso do Mercado Pago. 200 = tratado; 401 = assinatura inválida; 5xx = falha nossa, o Mercado Pago tenta de novo.
const P = require('../lib/pagamentos');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(200).end(); return; }
  try {
    const q = req.query || {};
    const corpo = req.body || {};
    const tipo = corpo.type || q.type;
    const dataId = q['data.id'] || (corpo.data && corpo.data.id);
    if (tipo !== 'payment' || !dataId) { res.status(200).end(); return; }

    const c = P.config();
    if (!c.segredo) throw new P.ErroConfig('Falta a assinatura secreta do webhook.');
    const ok = P.assinaturaValida({
      assinatura: req.headers['x-signature'], requestId: req.headers['x-request-id'], dataId, segredo: c.segredo,
    });
    if (!ok) { console.error('mp-webhook: assinatura inválida'); res.status(401).end(); return; }

    await P.processarPagamento(c, String(dataId));
    res.status(200).end();
  } catch (e) {
    console.error('mp-webhook:', e.message);
    res.status(e instanceof P.ErroConfig ? 503 : 500).end();
  }
};
