
-- Habilitar exclusão física na tabela de cargos
-- Se o Supabase estiver com RLS ativo, garanta que a política de DELETE exista:
CREATE POLICY "Permitir exclusão de cargas" ON public.cargos FOR DELETE USING (true);

-- Garantir que a coluna is_paid existe para o fluxo de atribuição
ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.cargos.is_paid IS 'Define se a carga foi atribuída/paga e deve sair do grid de busca';
