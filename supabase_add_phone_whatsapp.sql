-- SQL para criar a coluna de WhatsApp na tabela 'users' no Supabase
-- Pode executar este script diretamente no SQL Editor do seu projeto Supabase

ALTER TABLE users ADD COLUMN IF NOT EXISTS whatsapp_phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone_whatsapp TEXT;

-- Opcional: Copiar os números existentes da coluna 'phone' para quem ainda não tem 'whatsapp_phone' preenchido
UPDATE users 
SET whatsapp_phone = phone 
WHERE whatsapp_phone IS NULL OR whatsapp_phone = '';

UPDATE users 
SET phone_whatsapp = phone 
WHERE phone_whatsapp IS NULL OR phone_whatsapp = '';
