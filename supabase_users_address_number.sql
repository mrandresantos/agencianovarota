-- ======================================================
-- SCRIPT SQL PARA ADICIONAR A COLUNA DE NÚMERO DO ENDEREÇO NA TABELA 'users'
-- Execute este script no SQL Editor do seu projeto Supabase
-- ======================================================

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address_number TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS number TEXT;
