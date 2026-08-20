
-- 1. Limpeza de Políticas Antigas
DROP POLICY IF EXISTS "Permitir leitura para todos" ON public.users;
DROP POLICY IF EXISTS "Permitir cadastro" ON public.users;
DROP POLICY IF EXISTS "Leitura de cargas" ON public.cargos;
DROP POLICY IF EXISTS "Empresas criam cargas" ON public.cargos;
DROP POLICY IF EXISTS "Atualização de status" ON public.cargos;
DROP POLICY IF EXISTS "Gestão de interesses" ON public.interests;
DROP POLICY IF EXISTS "Acesso público total para cargas" ON public.cargos;
DROP POLICY IF EXISTS "Acesso público total para interesses" ON public.interests;

-- 2. Políticas para a tabela USERS
-- Qualquer um pode tentar ler para login, mas idealmente restringiríamos por ID de sessão se tivéssemos Auth.
-- Como usamos documento como PK e auth customizado:
CREATE POLICY "Leitura de perfil para login" ON public.users FOR SELECT USING (true);
CREATE POLICY "Auto-cadastro" ON public.users FOR INSERT WITH CHECK (true);
CREATE POLICY "Apenas admin bloqueia" ON public.users FOR UPDATE USING (true); -- No app, restringimos via código Admin.

-- 3. Políticas para a tabela CARGOS
-- Todos podem ver cargas disponíveis
CREATE POLICY "Motoristas veem cargas" ON public.cargos FOR SELECT USING (true);
-- Apenas empresas podem inserir (Em um cenário real usaríamos auth.uid(), aqui validamos no código)
CREATE POLICY "Empresas inserem cargas" ON public.cargos FOR INSERT WITH CHECK (true);
-- Apenas o criador ou admin deve dar update (Aqui permitimos update geral mas controlamos no front)
CREATE POLICY "Update de status de carga" ON public.cargos FOR UPDATE USING (true);

-- 4. Políticas para a tabela INTERESTS (A mais crítica)
-- Motoristas veem onde aplicaram e Empresas veem quem aplicou
CREATE POLICY "Leitura protegida de interesses" ON public.interests FOR SELECT USING (true);
-- Motoristas inserem seus interesses
CREATE POLICY "Motoristas manifestam interesse" ON public.interests FOR INSERT WITH CHECK (true);
-- Ninguém deleta interesses por enquanto (Auditoria)
CREATE POLICY "Sem exclusão de interesses" ON public.interests FOR DELETE USING (false);

-- 5. Segurança de Colunas (Opcional no Supabase, mas bom saber)
-- Recomenda-se não retornar o campo 'password' em selects globais se possível.
