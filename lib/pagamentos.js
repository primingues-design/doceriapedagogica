// Pagamentos (Mercado Pago + Supabase) — regras usadas por /api/mp-checkout, mp-webhook, mp-status e mp-conciliar.
// Quem decide se um pagamento vale é SEMPRE o servidor, consultando o Mercado Pago.
const crypto = require('crypto');

const PROD_SUPABASE = 'https://atkwvwhwbkerezdmipxw.supabase.co';
const SITE = 'https://doceriapedagogica.com';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Catálogo único: preço cobrado e o que é liberado.
const PRODUTOS = {
  plan_pro_mensal: { title: 'DoceriaPedagógica Pro — 1 mês (lançamento)',        nome: 'Pro — Mensal',       price: 19.90,  plano: 'Pro',    creditos: 40,  dias: 31 },
  plan_escola:     { title: 'DoceriaPedagógica Escola — 1 mês (10 professores)', nome: 'Escola — Mensal',    price: 179.90, plano: 'Escola', creditos: 400, dias: 31 },
  pack_10:         { title: '10 créditos extras — DoceriaPedagógica',            nome: '10 créditos extras',  price: 9.90,  creditos: 10 },
  pack_30:         { title: '30 créditos extras — DoceriaPedagógica',            nome: '30 créditos extras',  price: 24.90, creditos: 30 },
  pack_60:         { title: '60 créditos extras — DoceriaPedagógica',            nome: '60 créditos extras',  price: 44.90, creditos: 60 },
  pack_120:        { title: '120 créditos extras — DoceriaPedagógica',           nome: '120 créditos extras', price: 79.90, creditos: 120 },
};
const produto = (id) => (Object.prototype.hasOwnProperty.call(PRODUTOS, id) ? PRODUTOS[id] : null);

class ErroConfig extends Error {}

/* ── Ambientes ──
   Produção usa as credenciais reais. Fora dela (prévia da Vercel ou localhost) só funcionam credenciais
   de TESTE e um banco separado: sem isso os pagamentos ficam desligados, e nada chega aos dados reais. */
function config() {
  const ambiente = process.env.VERCEL_ENV || 'development';
  const producao = ambiente === 'production';
  const supaUrl = (process.env.SUPABASE_URL || PROD_SUPABASE).replace(/\/+$/, '');
  if (!producao && supaUrl === PROD_SUPABASE) throw new ErroConfig('Pagamentos desligados fora do site oficial (falta um banco de testes).');
  const c = {
    ambiente, producao, supaUrl,
    supaKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    token:   producao ? process.env.MP_ACCESS_TOKEN   : process.env.MP_ACCESS_TOKEN_TESTE,
    segredo: producao ? process.env.MP_WEBHOOK_SECRET : process.env.MP_WEBHOOK_SECRET_TESTE,
    base: producao ? SITE : (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3005'),
  };
  if (!c.supaKey || !c.token) throw new ErroConfig('Pagamentos ainda não configurados neste ambiente.');
  return c;
}

/* ── Acesso ao banco e ao Mercado Pago: qualquer falha vira erro (nunca é ignorada) ── */
async function pedir(url, opcoes, quem) {
  const r = await fetch(url, { ...opcoes, signal: AbortSignal.timeout(10_000) });
  const texto = await r.text();
  let j = null;
  try { j = texto ? JSON.parse(texto) : null; } catch { /* resposta sem JSON */ }
  if (!r.ok) {
    const e = new Error(`${quem} respondeu ${r.status} ${(j && (j.code || j.error)) || ''}`.trim());
    e.status = r.status;
    throw e;
  }
  return j;
}
function supa(c, path, opcoes = {}) {
  return pedir(`${c.supaUrl}/rest/v1${path}`, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json', apikey: c.supaKey, Authorization: `Bearer ${c.supaKey}`, ...(opcoes.headers || {}) },
  }, 'banco');
}
function mp(c, path, opcoes = {}) {
  return pedir(`https://api.mercadopago.com${path}`, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${c.token}`, ...(opcoes.headers || {}) },
  }, 'mercado pago');
}

// Usuária do token de login, conferida no Supabase (nunca se confia no id enviado pela página).
async function usuariaDoPedido(c, req) {
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (token.split('.').length !== 3) return null;
  const r = await fetch(`${c.supaUrl}/auth/v1/user`, {
    headers: { apikey: c.supaKey, Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10_000),
  });
  if (r.status >= 500) throw new Error('login indisponível');
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? { id: String(u.id), email: String(u.email || ''), anonima: u.is_anonymous === true } : null;
}

const iguais = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// Assinatura x-signature: HMAC-SHA256 de "id:...;request-id:...;ts:...;" (mesma regra do SDK oficial).
function assinaturaValida({ assinatura, requestId, dataId, segredo }) {
  if (!assinatura || !segredo) return false;
  const p = {};
  for (const parte of String(assinatura).split(',')) {
    const i = parte.indexOf('=');
    if (i > 0) p[parte.slice(0, i).trim()] = parte.slice(i + 1).trim();
  }
  if (!/^\d+$/.test(p.ts || '') || !p.v1) return false;
  const base = (dataId ? `id:${String(dataId).toLowerCase()};` : '') + (requestId ? `request-id:${requestId};` : '') + `ts:${p.ts};`;
  return iguais(crypto.createHmac('sha256', segredo).update(base).digest('hex'), p.v1);
}

// Referência nova = número do pedido. Referência antiga = "usuária|produto" (Pix/boletos gerados antes da mudança).
function lerReferencia(ref) {
  const s = String(ref || '');
  if (UUID.test(s)) return { pedido: s.toLowerCase() };
  const [u, p, sobra] = s.split('|');
  if (sobra === undefined && UUID.test(u) && produto(p)) return { usuaria: u.toLowerCase(), produto: p };
  return null;
}

let recebedor = null; // { token, id }: conta do Mercado Pago dona da credencial
async function idRecebedor(c) {
  if (!recebedor || recebedor.token !== c.token) recebedor = { token: c.token, id: String((await mp(c, '/users/me')).id) };
  return recebedor.id;
}

const ESTADOS = {
  pending: 'pendente', in_process: 'pendente', authorized: 'pendente', in_mediation: 'pendente',
  rejected: 'recusado', cancelled: 'cancelado', refunded: 'estornado', charged_back: 'estornado',
};

async function mudarPedido(c, id, campos, soSeNaoLiberado) {
  await supa(c, `/pedidos?id=eq.${id}${soSeNaoLiberado ? '&liberado_em=is.null' : ''}`, {
    method: 'PATCH', headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({ ...campos, atualizado_em: new Date().toISOString() }),
  });
}

/** Confere UM pagamento no Mercado Pago e aplica o resultado. Pode ser chamada quantas vezes for: só libera uma vez.
    Devolve { estado }: aprovado | pendente | recusado | cancelado | estornado | revisao | ignorado. Falha passageira = exceção. */
async function processarPagamento(c, paymentId) {
  if (!/^\d{1,30}$/.test(String(paymentId))) return { estado: 'ignorado' };
  let pg;
  try { pg = await mp(c, `/v1/payments/${paymentId}`); }
  catch (e) { if (e.status === 404) return { estado: 'ignorado' }; throw e; }

  const ref = lerReferencia(pg.external_reference);
  if (!ref) return { estado: 'ignorado' }; // pagamento de outro produto/site da mesma conta

  let pedido = null;
  if (ref.pedido) {
    pedido = (await supa(c, `/pedidos?id=eq.${ref.pedido}&select=*`))[0];
    if (!pedido) return { estado: 'ignorado' };
  }
  const usuaria = pedido ? pedido.user_id : ref.usuaria;
  const idProduto = pedido ? pedido.produto : ref.produto;
  const p = produto(idProduto);
  const base = { pedido: pedido && pedido.id, usuaria, produto: idProduto };

  if (pg.status !== 'approved') {
    const estado = ESTADOS[pg.status] || 'pendente';
    if (pedido) {
      if (estado === 'estornado') await mudarPedido(c, pedido.id, { status: 'estornado', detalhe: pg.status });
      else await mudarPedido(c, pedido.id, { status: estado, detalhe: String(pg.status_detail || '').slice(0, 80) }, true);
    }
    return { ...base, estado };
  }

  // Aprovado: confere valor, moeda, produto, quem recebeu e se é dinheiro de verdade.
  const valor = Number(pg.transaction_amount);
  const esperado = pedido ? Number(pedido.valor) : (p && p.price);
  const item = pg.additional_info && Array.isArray(pg.additional_info.items) && pg.additional_info.items[0];
  let motivo = null;
  if (!p) motivo = 'produto_desconhecido';
  else if (pg.currency_id !== 'BRL') motivo = 'moeda_diferente';
  else if (!(Math.abs(valor - esperado) < 0.005)) motivo = 'valor_diferente';
  else if (item && item.id && item.id !== idProduto) motivo = 'produto_diferente';
  else if (Number(pg.transaction_amount_refunded) > 0) motivo = 'valor_devolvido';
  else if (c.producao && pg.live_mode === false) motivo = 'pagamento_de_teste';
  else if (String(pg.collector_id) !== await idRecebedor(c)) motivo = 'recebedor_diferente';

  if (motivo) {
    // Um pagamento já liberado antes (ex.: devolução parcial depois) continua como está.
    await supa(c, '/pagamentos_processados?on_conflict=mp_payment_id', {
      method: 'POST', headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({ mp_payment_id: String(pg.id), pedido_id: base.pedido, user_id: usuaria, produto: idProduto, valor, moeda: pg.currency_id, aprovado_em: pg.date_approved, motivo }),
    });
    if (pedido) await mudarPedido(c, pedido.id, { status: 'revisao', detalhe: motivo }, true);
    console.error('pagamento em revisão:', pg.id, motivo);
    return { ...base, estado: pedido && pedido.liberado_em ? 'aprovado' : 'revisao', motivo };
  }

  // Tudo numa transação só no banco: registra o pagamento, libera e marca o pedido — ou nada acontece.
  const r = await supa(c, '/rpc/liberar_pagamento', {
    method: 'POST',
    body: JSON.stringify({
      p_payment_id: String(pg.id), p_user: usuaria, p_produto: idProduto, p_valor: valor, p_moeda: pg.currency_id,
      p_aprovado_em: pg.date_approved, p_pedido: base.pedido || null,
      p_plano: p.plano || null, p_creditos: p.creditos, p_dias: p.dias || 0,
    }),
  });
  if (r.resultado === 'liberado' || r.resultado === 'ja_liberado') return { ...base, estado: 'aprovado', novo: r.resultado === 'liberado' };
  if (r.motivo !== 'anterior_ao_novo_sistema') console.error('pagamento em revisão:', pg.id, r.motivo);
  return { ...base, estado: r.motivo === 'pedido_ja_liberado' || r.motivo === 'creditado_no_sistema_antigo' ? 'aprovado' : 'revisao', motivo: r.motivo };
}

/** Procura no Mercado Pago os pagamentos de um pedido e aplica (cobre aviso perdido e Pix pago depois). */
async function conferirPedido(c, pedidoId) {
  const q = new URLSearchParams({ external_reference: pedidoId, sort: 'date_created', criteria: 'desc', range: 'date_created', begin_date: 'NOW-90DAYS', end_date: 'NOW', limit: '10' });
  const achados = ((await mp(c, `/v1/payments/search?${q}`)) || {}).results || [];
  // aprovados por último, para o estado final do pedido ser o do pagamento que vale
  achados.sort((a, b) => (a.status === 'approved') - (b.status === 'approved'));
  for (const a of achados) await processarPagamento(c, a.id);
  return achados.length;
}

module.exports = { PRODUTOS, produto, UUID, ErroConfig, config, supa, mp, usuariaDoPedido, iguais, assinaturaValida, lerReferencia, processarPagamento, conferirPedido };
