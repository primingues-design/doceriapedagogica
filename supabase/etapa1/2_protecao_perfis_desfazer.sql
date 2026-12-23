-- ETAPA 1 · desfazer o script 2: devolve as permissões padrão do Supabase.
-- ATENÇÃO: reabre a brecha (a usuária volta a poder mudar os próprios créditos). Use só em emergência.
BEGIN;
GRANT INSERT, UPDATE, DELETE, TRUNCATE ON public.profiles TO anon, authenticated;
COMMIT;
