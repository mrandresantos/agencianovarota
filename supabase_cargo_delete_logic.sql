
-- Garantir que ao deletar uma carga, os interesses vinculados também possam ser tratados
-- O código no app já faz isso manualmente, mas aqui definimos uma regra extra se necessário.

-- Comentário informativo
COMMENT ON TABLE public.cargos IS 'Tabela de cargas com suporte a exclusão lógica via is_paid ou física via DELETE';
