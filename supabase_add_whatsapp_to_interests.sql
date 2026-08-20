-- ======================================================
-- SCRIPT SQL PARA ADICIONAR COLUNA DE WHATSAPP NA TABELA 'interests'
-- Execute este script no SQL Editor do seu projeto Supabase
-- ======================================================

ALTER TABLE public.interests ADD COLUMN IF NOT EXISTS whatsapp_phone TEXT;
ALTER TABLE public.interests ADD COLUMN IF NOT EXISTS phone_whatsapp TEXT;

-- Opcional: preencher campos vazios copiando do telefone principal existente
UPDATE public.interests 
SET whatsapp_phone = phone 
WHERE whatsapp_phone IS NULL OR whatsapp_phone = '';

UPDATE public.interests 
SET phone_whatsapp = phone 
WHERE phone_whatsapp IS NULL OR phone_whatsapp = '';
