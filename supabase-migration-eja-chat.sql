-- =============================================
-- MIGRAÇÃO: códigos de turma do Ajudante IA da EJA (chat do aluno)
-- Execute UMA VEZ no SQL Editor do Supabase (Supabase → SQL Editor → New query → colar → Run)
-- =============================================
-- Cada código é criado por uma professora (plano pago ou conta-criadora), vale cerca de 3 horas
-- e tem um limite de mensagens, para o gasto com a IA não sair do controle.
-- Só o servidor da Doceria (chave service_role) lê e escreve aqui: o navegador não tem acesso.

CREATE TABLE IF NOT EXISTS public.eja_chat_codigos (
  codigo      TEXT PRIMARY KEY,                                   -- ex.: 'K7MQ4'
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expira_em   TIMESTAMPTZ NOT NULL,
  mensagens   INTEGER NOT NULL DEFAULT 0,                         -- quantas mensagens a turma já mandou
  limite      INTEGER NOT NULL DEFAULT 1500                       -- teto de mensagens deste código
);

CREATE INDEX IF NOT EXISTS eja_chat_codigos_user ON public.eja_chat_codigos (user_id, criado_em DESC);

-- Row Level Security ligado e SEM políticas: ninguém acessa pelo navegador, só o servidor.
ALTER TABLE public.eja_chat_codigos ENABLE ROW LEVEL SECURITY;
