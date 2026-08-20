-- ======================================================
-- SCRIPT SQL PARA ADICIONAR COLUNAS DE PAGAMENTO DIVIDIDO E DESCARGA NA TABELA 'cargos'
-- Execute este script no SQL Editor do seu projeto Supabase
-- ======================================================

ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS advance_value NUMERIC DEFAULT 0;
ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS remaining_balance NUMERIC DEFAULT 0;
ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS unloading_by TEXT DEFAULT 'DA EMPRESA';

-- Atualiza registros existentes que tenham saldo zero para saldo = preco
UPDATE public.cargos 
SET remaining_balance = price - COALESCE(advance_value, 0)
WHERE remaining_balance IS NULL OR remaining_balance = 0;

UPDATE public.cargos 
SET unloading_by = 'DA EMPRESA' 
WHERE unloading_by IS NULL OR unloading_by = '';
