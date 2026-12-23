-- ETAPA 1 · 1) PEDIDOS E PAGAMENTOS
-- Só ACRESCENTA duas tabelas, uma configuração e uma função. Não altera nem apaga dados existentes.
-- Execute ANTES de publicar o site novo (o checkout novo depende disto). Pode ser executado de novo sem problema.
BEGIN;

CREATE TABLE IF NOT EXISTS public.pedidos (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  produto          TEXT NOT NULL,
  valor            NUMERIC(10,2) NOT NULL CHECK (valor > 0),
  moeda            TEXT NOT NULL DEFAULT 'BRL',
  status           TEXT NOT NULL DEFAULT 'criado'
                   CHECK (status IN ('criado','pendente','aprovado','recusado','cancelado','estornado','revisao')),
  detalhe          TEXT,
  ambiente         TEXT,
  mp_preference_id TEXT,
  mp_payment_id    TEXT,
  liberado_em      TIMESTAMPTZ,                -- quando o acesso/crédito foi entregue
  medido_em        TIMESTAMPTZ,                -- quando a venda foi contada nas estatísticas
  criado_em        TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pedidos_user ON public.pedidos (user_id, criado_em DESC);

-- Um pagamento do Mercado Pago só entra aqui uma vez: é o que impede liberar em dobro.
CREATE TABLE IF NOT EXISTS public.pagamentos_processados (
  mp_payment_id TEXT PRIMARY KEY,
  pedido_id     UUID REFERENCES public.pedidos(id),
  user_id       UUID,
  produto       TEXT,
  valor         NUMERIC(10,2),
  moeda         TEXT,
  aprovado_em   TIMESTAMPTZ,
  liberado      BOOLEAN NOT NULL DEFAULT false,
  motivo        TEXT,                          -- por que NÃO foi liberado
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Pagamentos antigos aprovados antes deste momento já foram tratados pelo sistema anterior: não são creditados de novo.
CREATE TABLE IF NOT EXISTS public.pagamentos_config (chave TEXT PRIMARY KEY, valor TIMESTAMPTZ NOT NULL);
INSERT INTO public.pagamentos_config VALUES ('inicio_novo_sistema', now()) ON CONFLICT (chave) DO NOTHING;

-- Só o servidor da Doceria acessa. RLS ligado sem regras + permissões retiradas do navegador.
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos_processados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pedidos, public.pagamentos_processados, public.pagamentos_config FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.pedidos, public.pagamentos_processados TO service_role;
GRANT SELECT ON public.pagamentos_config TO service_role;

-- Registra o pagamento, entrega o que foi comprado e marca o pedido: tudo ou nada.
CREATE OR REPLACE FUNCTION public.liberar_pagamento(
  p_payment_id TEXT, p_user UUID, p_produto TEXT, p_valor NUMERIC, p_moeda TEXT, p_aprovado_em TIMESTAMPTZ,
  p_pedido UUID, p_plano TEXT, p_creditos INTEGER, p_dias INTEGER
) RETURNS JSONB LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_ped    public.pedidos%ROWTYPE;
  v_antes  public.pagamentos_processados%ROWTYPE;
  v_ultimo TEXT;
  v_motivo TEXT;
  v_novas  INTEGER;
BEGIN
  INSERT INTO public.pagamentos_processados (mp_payment_id, pedido_id, user_id, produto, valor, moeda, aprovado_em)
  VALUES (p_payment_id, p_pedido, p_user, p_produto, p_valor, p_moeda, p_aprovado_em)
  ON CONFLICT (mp_payment_id) DO NOTHING;
  GET DIAGNOSTICS v_novas = ROW_COUNT;
  IF v_novas = 0 THEN
    SELECT * INTO v_antes FROM public.pagamentos_processados WHERE mp_payment_id = p_payment_id;
    RETURN jsonb_build_object('resultado', CASE WHEN v_antes.liberado THEN 'ja_liberado' ELSE 'revisao' END, 'motivo', v_antes.motivo);
  END IF;

  IF p_pedido IS NOT NULL THEN
    SELECT * INTO STRICT v_ped FROM public.pedidos WHERE id = p_pedido FOR UPDATE;
    IF v_ped.liberado_em IS NOT NULL THEN v_motivo := 'pedido_ja_liberado';
    ELSIF v_ped.status = 'estornado' THEN v_motivo := 'pedido_estornado';
    ELSIF v_ped.user_id IS DISTINCT FROM p_user OR v_ped.produto <> p_produto OR v_ped.valor <> p_valor OR v_ped.moeda <> p_moeda
      THEN v_motivo := 'dados_diferentes_do_pedido';
    END IF;
  ELSIF p_aprovado_em IS NULL OR p_aprovado_em < (SELECT valor FROM public.pagamentos_config WHERE chave = 'inicio_novo_sistema') THEN
    v_motivo := 'anterior_ao_novo_sistema';
  END IF;

  IF v_motivo IS NULL AND p_user IS NULL THEN v_motivo := 'usuaria_nao_existe'; END IF;

  IF v_motivo IS NULL THEN
    SELECT mp_payment_id INTO v_ultimo FROM public.profiles WHERE id = p_user FOR UPDATE;
    IF NOT FOUND THEN
      BEGIN
        INSERT INTO public.profiles (id, nome, nivel) VALUES (p_user, '', '');
      EXCEPTION WHEN foreign_key_violation THEN v_motivo := 'usuaria_nao_existe';
      END;
    ELSIF v_ultimo = p_payment_id THEN v_motivo := 'creditado_no_sistema_antigo';
    END IF;
  END IF;

  IF v_motivo IS NOT NULL THEN
    UPDATE public.pagamentos_processados SET motivo = v_motivo WHERE mp_payment_id = p_payment_id;
    UPDATE public.pedidos SET status = 'revisao', detalhe = v_motivo, atualizado_em = now()
     WHERE id = p_pedido AND liberado_em IS NULL AND status <> 'estornado';
    RETURN jsonb_build_object('resultado', 'revisao', 'motivo', v_motivo);
  END IF;

  IF p_plano IS NOT NULL THEN
    -- Nunca reduz créditos já comprados nem dias que ainda restam do mesmo plano.
    UPDATE public.profiles SET
      plan_expires_at  = GREATEST(now(), CASE WHEN plan = p_plano THEN plan_expires_at END) + make_interval(days => p_dias),
      plan             = p_plano,
      credits          = GREATEST(COALESCE(credits, 0), p_creditos),
      credits_reset_at = now(),
      mp_payment_id    = p_payment_id
    WHERE id = p_user;
  ELSE
    UPDATE public.profiles SET credits = COALESCE(credits, 0) + p_creditos, mp_payment_id = p_payment_id WHERE id = p_user;
  END IF;

  UPDATE public.pagamentos_processados SET liberado = true WHERE mp_payment_id = p_payment_id;
  UPDATE public.pedidos SET status = 'aprovado', detalhe = NULL, mp_payment_id = p_payment_id, liberado_em = now(), atualizado_em = now()
   WHERE id = p_pedido;
  RETURN jsonb_build_object('resultado', 'liberado');
END $$;

REVOKE ALL ON FUNCTION public.liberar_pagamento(TEXT, UUID, TEXT, NUMERIC, TEXT, TIMESTAMPTZ, UUID, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.liberar_pagamento(TEXT, UUID, TEXT, NUMERIC, TEXT, TIMESTAMPTZ, UUID, TEXT, INTEGER, INTEGER) TO service_role;

COMMIT;
NOTIFY pgrst, 'reload schema';
