
-- Executar isto no SQL Editor do Supabase para corrigir a tabela
ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT false;
