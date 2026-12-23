-- ETAPA 1 · 2) PROTEÇÃO DOS PERFIS
-- Pelo navegador, a usuária passa a poder mudar SÓ nome e nível do próprio perfil.
-- Créditos, plano, validade, pagamento e "criadora" só mudam pelo servidor (service_role).
-- Não altera nem apaga dados; as regras (RLS) atuais continuam valendo. Compatível com o site antigo e com o novo.
BEGIN;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT INSERT (id, nome, nivel) ON public.profiles TO authenticated;
GRANT UPDATE (nome, nivel)     ON public.profiles TO authenticated;
COMMIT;

-- Conferência: só "nome" e "nivel" devem aparecer com pode_alterar = true.
SELECT column_name AS coluna, has_column_privilege('authenticated', 'public.profiles', column_name::text, 'UPDATE') AS pode_alterar
  FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles' ORDER BY 2 DESC, 1;
