-- ETAPA 1 · 0) DIAGNÓSTICO — só leitura, não muda nada.
-- Mostra se hoje uma usuária comum consegue mudar créditos, plano, validade ou virar "criadora".
SELECT * FROM (
  SELECT 1 AS ordem, 'coluna: ' || column_name AS item,
         data_type || ' · quem está logada pode ALTERAR: ' ||
         CASE WHEN has_column_privilege('authenticated', 'public.profiles', column_name::text, 'UPDATE') THEN 'SIM' ELSE 'não' END ||
         ' · pode INCLUIR: ' ||
         CASE WHEN has_column_privilege('authenticated', 'public.profiles', column_name::text, 'INSERT') THEN 'SIM' ELSE 'não' END AS resultado
    FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'profiles'
  UNION ALL
  SELECT 2, 'RLS ligado em profiles', relrowsecurity::text FROM pg_class WHERE oid = 'public.profiles'::regclass
  UNION ALL
  SELECT 3, 'regra: ' || policyname, cmd || ' · ' || roles::text || ' · usa: ' || COALESCE(qual, '-') || ' · confere: ' || COALESCE(with_check, '-')
    FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles'
  UNION ALL
  SELECT 4, 'gatilho: ' || tgname, pg_get_triggerdef(oid) FROM pg_trigger WHERE tgrelid = 'public.profiles'::regclass AND NOT tgisinternal
  UNION ALL
  SELECT 5, 'função com poder total: ' || p.proname,
         'quem está logada pode chamar: ' || CASE WHEN has_function_privilege('authenticated', p.oid, 'EXECUTE') THEN 'SIM' ELSE 'não' END
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public' AND p.prosecdef
  UNION ALL
  SELECT 6, 'contas com plano pago SEM pagamento anotado', count(*)::text FROM public.profiles WHERE plan IN ('Pro', 'Escola') AND mp_payment_id IS NULL
  UNION ALL
  SELECT 7, 'contas grátis com mais de 10 créditos SEM pagamento anotado', count(*)::text FROM public.profiles WHERE plan NOT IN ('Pro', 'Escola') AND credits > 10 AND mp_payment_id IS NULL
  UNION ALL
  SELECT 8, 'contas marcadas como criadora (uso ilimitado)', count(*)::text FROM public.profiles WHERE is_creator
) d ORDER BY ordem, item;
