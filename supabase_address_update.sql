
-- Adicionar campos de endereço à tabela public.users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS cep TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS neighborhood TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS uf TEXT;

-- Comentários para documentação das colunas
COMMENT ON COLUMN public.users.cep IS 'CEP do endereço do usuário';
COMMENT ON COLUMN public.users.address IS 'Logradouro e número';
COMMENT ON COLUMN public.users.neighborhood IS 'Bairro do usuário';
COMMENT ON COLUMN public.users.city IS 'Cidade de residência ou sede';
COMMENT ON COLUMN public.users.uf IS 'Estado (UF)';
