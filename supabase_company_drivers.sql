-- ==============================================================================
-- FASE 1 - SPIKE: CRIAÇÃO DA TABELA DE MOTORISTAS VINCULADOS À TRANSPORTADORA
-- Tabela: public.company_drivers
-- Descrição: Permite que empresas (CNPJ) cadastrem, vinculem e gerenciem múltiplos
-- motoristas (CPFs) de forma interna, sem expor os registros diretamente em 'users'.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.company_drivers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Vínculo com a empresa (Transportadora - CNPJ apenas números)
    company_cnpj TEXT NOT NULL,
    
    -- Dados Básicos do Motorista Vinculado
    driver_cpf TEXT NOT NULL,          -- CPF do motorista (apenas números)
    name TEXT NOT NULL,                -- Nome completo do motorista
    phone TEXT,                        -- Telefone / WhatsApp de contato
    
    -- Placas do Veículo e Carretas Atreladas
    plate_v TEXT,                      -- Placa do Cavalo Mecânico / Veículo
    plate_t1 TEXT,                     -- Placa da Carreta 1 (Opcional)
    plate_t2 TEXT,                     -- Placa da Carreta 2 (Opcional)
    
    -- Controle de Ativação / Inativação no dropdown de propostas
    is_active BOOLEAN DEFAULT true NOT NULL,
    
    -- ==========================================================================
    -- Documentos Digitais do Motorista (Anexos / URLs / Base64 - Opcional)
    -- ==========================================================================
    vehicle_doc TEXT,                  -- CRLV / Documento do Veículo
    trailer_doc_1 TEXT,                -- Documento da Carreta 1
    trailer_doc_2 TEXT,                -- Documento da Carreta 2
    cnh_doc TEXT,                      -- CNH (Habilitação)
    antt_doc TEXT,                     -- ANTT ou RNTRC
    residence_proof_doc TEXT,          -- Comprovante de Residência
    dangerous_goods_doc TEXT,          -- MOPP / Cursos / Produtos Perigosos
    vehicle_photo_doc TEXT,            -- Foto do Veículo (Frente / Lateral)
    vehicle_rear_photo_doc TEXT,       -- Parte Traseira do Veículo
    bodywork_floor_photo_doc TEXT,     -- Assoalho da Carroceria
    
    -- ==========================================================================
    -- Referências e Contatos Pessoais / Profissionais (Opcional)
    -- ==========================================================================
    personal_ref_1_name TEXT,
    personal_ref_1_phone TEXT,
    personal_ref_2_name TEXT,
    personal_ref_2_phone TEXT,
    
    professional_ref_1_name TEXT,
    professional_ref_1_phone TEXT,
    professional_ref_2_name TEXT,
    professional_ref_2_phone TEXT,
    
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    emergency_contact_relationship TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Evita duplicação do mesmo CPF dentro da MESMA Transportadora
    CONSTRAINT uq_company_driver UNIQUE (company_cnpj, driver_cpf)
);

-- ==============================================================================
-- ÍNDICES DE PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_company_drivers_company_cnpj ON public.company_drivers (company_cnpj);
CREATE INDEX IF NOT EXISTS idx_company_drivers_driver_cpf ON public.company_drivers (driver_cpf);
CREATE INDEX IF NOT EXISTS idx_company_drivers_is_active ON public.company_drivers (company_cnpj, is_active);

-- ==============================================================================
-- POLÍTICAS DE SEGURANÇA (RLS - Row Level Security)
-- ==============================================================================
ALTER TABLE public.company_drivers ENABLE ROW LEVEL SECURITY;

-- Permite acesso e manipulação total aos usuários logados (padrão do projeto Nova Rota)
CREATE POLICY "Permitir leitura total de motoristas vinculados" 
    ON public.company_drivers 
    FOR SELECT 
    USING (true);

CREATE POLICY "Permitir inserção de motoristas vinculados" 
    ON public.company_drivers 
    FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Permitir atualização de motoristas vinculados" 
    ON public.company_drivers 
    FOR UPDATE 
    USING (true);

CREATE POLICY "Permitir exclusão de motoristas vinculados" 
    ON public.company_drivers 
    FOR DELETE 
    USING (true);

-- ==============================================================================
-- FIM DO SCRIPT
-- ==============================================================================
