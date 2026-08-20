
-- 1. Garantir que a coluna is_paid existe para suportar a funcionalidade de atribuição
ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT false;

-- 2. Habilitar DELETE em cascata ou manual via política de RLS
-- Caso o RLS esteja ativo, precisamos permitir DELETE para que o botão funcione
DROP POLICY IF EXISTS "Permitir exclusão de cargas" ON public.cargos;
CREATE POLICY "Permitir exclusão de cargas" ON public.cargos FOR DELETE USING (true);

-- 3. Permitir UPDATE para marcar como is_paid (Atribuição)
DROP POLICY IF EXISTS "Permitir atualização de cargas" ON public.cargos;
CREATE POLICY "Permitir atualização de cargas" ON public.cargos FOR UPDATE USING (true);

-- 4. Permitir DELETE na tabela de interesses para limpeza ao excluir carga
DROP POLICY IF EXISTS "Permitir exclusão de interesses" ON public.interests;
CREATE POLICY "Permitir exclusão de interesses" ON public.interests FOR DELETE USING (true);

COMMENT ON COLUMN public.cargos.is_paid IS 'Define se a carga foi atribuída a um motorista e deve sair do grid público';
