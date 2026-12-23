// Conciliação diária (agendada em vercel.json): compara os pagamentos aprovados dos últimos 10 dias com o
// que foi liberado e recupera o que faltou. Protegida por CRON_SECRET; a resposta só tem totais.
const P = require('../lib/pagamentos');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const segredo = process.env.CRON_SECRET;
  if (!segredo || !P.iguais(req.headers.authorization || '', `Bearer ${segredo}`)) return res.status(401).json({ error: 'Não autorizado' });
  try {
    const c = P.config();
    const t = { conferidos: 0, recuperados: 0, revisao: 0, falhas: 0 };
    const LOTE = 50, TETO = 1000;
    let total = 0;
    for (let offset = 0; offset < TETO; offset += LOTE) {
      const q = new URLSearchParams({ status: 'approved', range: 'date_approved', begin_date: 'NOW-10DAYS', end_date: 'NOW', sort: 'date_approved', criteria: 'asc', limit: String(LOTE), offset: String(offset) });
      const pagina = await P.mp(c, `/v1/payments/search?${q}`);
      const lista = pagina.results || [];
      total = (pagina.paging && pagina.paging.total) || total;
      const nossos = lista.filter((x) => P.lerReferencia(x.external_reference)).map((x) => String(x.id));
      if (nossos.length) {
        const feitos = await P.supa(c, `/pagamentos_processados?mp_payment_id=in.(${nossos.join(',')})&select=mp_payment_id`);
        const jaVi = new Set(feitos.map((f) => f.mp_payment_id));
        for (const id of nossos) {
          t.conferidos++;
          if (jaVi.has(id)) continue;
          try {
            const r = await P.processarPagamento(c, id);
            if (r.novo) t.recuperados++;
            else if (r.estado === 'revisao' && r.motivo !== 'anterior_ao_novo_sistema') t.revisao++;
          } catch (e) { t.falhas++; console.error('mp-conciliar:', id, e.message); }
        }
      }
      if (lista.length < LOTE) break;
    }
    t.incompleta = total > TETO;
    if (t.recuperados || t.revisao || t.falhas || t.incompleta) console.warn('mp-conciliar:', JSON.stringify(t));
    return res.status(t.falhas || t.incompleta ? 500 : 200).json(t);
  } catch (e) {
    console.error('mp-conciliar:', e.message);
    return res.status(503).json({ error: 'Conciliação não concluída' });
  }
};
