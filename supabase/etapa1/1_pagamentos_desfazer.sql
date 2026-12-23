-- ETAPA 1 · desfazer o script 1. Volte ANTES o site para a versão anterior.
-- Retira só a função. As tabelas ficam, porque guardam o registro dos pagamentos (nenhum dado é apagado).
BEGIN;
DROP FUNCTION IF EXISTS public.liberar_pagamento(TEXT, UUID, TEXT, NUMERIC, TEXT, TIMESTAMPTZ, UUID, TEXT, INTEGER, INTEGER);
COMMIT;
NOTIFY pgrst, 'reload schema';
