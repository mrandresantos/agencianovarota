
-- Garantir que a coluna company_name existe e pode armazenar nomes longos de transportadoras
ALTER TABLE public.cargos ALTER COLUMN company_name SET DEFAULT 'Nova Rota Agência';
ALTER TABLE public.cargos ALTER COLUMN company_name TYPE TEXT;

-- Comentário para documentação
COMMENT ON COLUMN public.cargos.company_name IS 'Nome da Transportadora/Agência que publicou o frete';
