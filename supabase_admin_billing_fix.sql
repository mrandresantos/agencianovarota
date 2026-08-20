
-- 1. Garante a coluna is_paid
ALTER TABLE public.cargos ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT false;

-- 2. Abre permissões de UPDATE para o fluxo de faturamento/administração
DROP POLICY IF EXISTS "Permitir atualização administrativa de cargas" ON public.cargos;
CREATE POLICY "Permitir atualização administrativa de cargas" ON public.cargos FOR UPDATE USING (true);

-- 3. Garante que os valores numéricos não sejam nulos para evitar quebras no frontend
UPDATE public.cargos SET price = 0 WHERE price IS NULL;
UPDATE public.cargos SET distance = 0 WHERE distance IS NULL;
UPDATE public.cargos SET weight = 0 WHERE weight IS NULL;

-- 4. Comentário de auditoria
COMMENT ON COLUMN public.cargos.is_paid IS 'Flag de controle financeiro: Define se a comissão da agência já foi liquidada.';
