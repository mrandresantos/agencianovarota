-- Script de criação da tabela dedicada de documentos e contatos de referência do motorista
-- Executar no Editor SQL do Supabase caso ainda não exista

CREATE TABLE IF NOT EXISTS public.driver_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_document TEXT UNIQUE NOT NULL, -- CPF do motorista (apenas números)
    driver_name TEXT,                  -- Nome completo do motorista logado
    driver_phone TEXT,                 -- Telefone do motorista logado
    
    -- Documentos Digitais / Comprovantes (URLs, Base64 ou Referências)
    vehicle_doc TEXT,                  -- Documento do Veículo
    trailer_doc_1 TEXT,                -- Documento da Carreta 1
    trailer_doc_2 TEXT,                -- Documento da Carreta 2
    cnh_doc TEXT,                      -- CNH do Motorista
    antt_doc TEXT,                     -- ANTT ou RNTRC
    residence_proof_doc TEXT,          -- Comprovante de Residência
    dangerous_goods_doc TEXT,          -- Documentos para Produtos Perigosos (MOPP / Licenças)
    vehicle_photo_doc TEXT,            -- Fotos Frente / Lateral do Veículo
    vehicle_rear_photo_doc TEXT,       -- Parte Traseira do Veículo
    bodywork_floor_photo_doc TEXT,     -- Assoalho da Carroceria
    
    -- 2 Contatos / Referências Pessoais
    personal_ref_1_name TEXT,
    personal_ref_1_phone TEXT,
    personal_ref_2_name TEXT,
    personal_ref_2_phone TEXT,
    
    -- 2 Contatos / Referências Profissionais
    professional_ref_1_name TEXT,
    professional_ref_1_phone TEXT,
    professional_ref_2_name TEXT,
    professional_ref_2_phone TEXT,
    
    -- 1 Contato de Emergência
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    emergency_contact_relationship TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Políticas de Segurança RLS (Row Level Security)
ALTER TABLE public.driver_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Permitir leitura de documentos de motoristas" ON public.driver_documents;
DROP POLICY IF EXISTS "Permitir salvar documentos de motoristas" ON public.driver_documents;

CREATE POLICY "Permitir leitura de documentos de motoristas" ON public.driver_documents FOR SELECT USING (true);
CREATE POLICY "Permitir salvar documentos de motoristas" ON public.driver_documents FOR ALL USING (true);

-- Caso a tabela já tenha sido criada anteriormente, adicione as novas colunas:
ALTER TABLE public.driver_documents ADD COLUMN IF NOT EXISTS dangerous_goods_doc TEXT;
ALTER TABLE public.driver_documents ADD COLUMN IF NOT EXISTS vehicle_photo_doc TEXT;
ALTER TABLE public.driver_documents ADD COLUMN IF NOT EXISTS vehicle_rear_photo_doc TEXT;
ALTER TABLE public.driver_documents ADD COLUMN IF NOT EXISTS bodywork_floor_photo_doc TEXT;
ALTER TABLE public.driver_documents ADD COLUMN IF NOT EXISTS driver_name TEXT;
ALTER TABLE public.driver_documents ADD COLUMN IF NOT EXISTS driver_phone TEXT;
