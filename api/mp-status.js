// Situação real de um pedido, para as páginas de retorno e a conta. Só a dona do pedido consulta.
// Se o aviso do Mercado Pago ainda não chegou, confere na hora e libera por aqui mesmo.
const P = require('../lib/pagamentos');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido' });
  try {
    const { pedido: id, pagamento, medir } = req.query || {};
    const c = P.config();
    const usuaria = await P.usuariaDoPedido(c, req);
    if (!usuaria) return res.status(401).json({ error: 'Entre na sua conta para ver o pagamento.' });

    // Compra iniciada antes da mudança: só existe o número do pagamento.
    if (!P.UUID.test(String(id || ''))) {
      if (!/^\d{1,30}$/.test(String(pagamento || ''))) return res.status(400).json({ error: 'Pedido inválido' });
      const pg = await P.mp(c, `/v1/payments/${pagamento}`).catch((e) => { if (e.status === 404) return null; throw e; });
      const ref = pg && P.lerReferencia(pg.external_reference);
      if (!ref || ref.usuaria !== usuaria.id.toLowerCase()) return res.status(404).json({ error: 'Pedido não encontrado' });
      const r = await P.processarPagamento(c, pagamento);
      return res.status(200).json({ estado: r.motivo === 'anterior_ao_novo_sistema' ? 'anterior' : r.estado, produto: ref.produto, nome: P.produto(ref.produto).nome });
    }

    const ler = async () => (await P.supa(c, `/pedidos?id=eq.${id}&user_id=eq.${usuaria.id}&select=*`))[0];
    let pedido = await ler();
    if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado' });
    if (!pedido.liberado_em && pedido.status !== 'estornado') { await P.conferirPedido(c, pedido.id); pedido = await ler(); }

    const estado = pedido.status === 'estornado' ? 'estornado' : pedido.liberado_em ? 'aprovado' : pedido.status;
    const p = P.produto(pedido.produto) || {};
    const saida = { estado, pedido: pedido.id, produto: pedido.produto, nome: p.nome, valor: Number(pedido.valor), moeda: pedido.moeda };

    // A venda entra na medição uma única vez, e só quando a página diz que há consentimento.
    if (estado === 'aprovado' && medir === '1' && !pedido.medido_em && c.producao) {
      const marcou = await P.supa(c, `/pedidos?id=eq.${pedido.id}&medido_em=is.null`, {
        method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ medido_em: new Date().toISOString() }),
      }).catch(() => []);
      saida.contar = marcou.length === 1;
    }
    return res.status(200).json(saida);
  } catch (e) {
    console.error('mp-status:', e.message);
    return res.status(503).json({ error: 'Não foi possível consultar agora.' });
  }
};
