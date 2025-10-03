-- Otimizações de Performance para a Tabela tcc-senai
-- Execute este script no Supabase SQL Editor

-- Índices para melhorar performance das consultas mais comuns

-- Índice para busca por SKU (usado frequentemente)
CREATE INDEX IF NOT EXISTS idx_tcc_senai_sku ON "tcc-senai"(sku);

-- Índice para busca por categoria
CREATE INDEX IF NOT EXISTS idx_tcc_senai_categoria ON "tcc-senai"(categoria);

-- Índice para busca por marca
CREATE INDEX IF NOT EXISTS idx_tcc_senai_marca ON "tcc-senai"(marca);

-- Índice para busca por fornecedor
CREATE INDEX IF NOT EXISTS idx_tcc_senai_fornecedor ON "tcc-senai"(fornecedor);

-- Índice para busca por descrição do item (busca de texto)
CREATE INDEX IF NOT EXISTS idx_tcc_senai_desc_item ON "tcc-senai"(desc_item);

-- Índice composto para produtos com estoque baixo (consulta muito comum)
-- Converte campos de texto para inteiro para comparação
CREATE INDEX IF NOT EXISTS idx_tcc_senai_estoque_baixo ON "tcc-senai"(
  CAST(estoque_atual AS INTEGER), 
  CAST(estoque_mini AS INTEGER)
) WHERE CAST(estoque_atual AS INTEGER) <= CAST(estoque_mini AS INTEGER);

-- Índice para ordenação por data de criação
CREATE INDEX IF NOT EXISTS idx_tcc_senai_created_at ON "tcc-senai"(created_at);

-- Índice para busca de texto completo (SKU + descrição)
CREATE INDEX IF NOT EXISTS idx_tcc_senai_search ON "tcc-senai" USING gin(
  to_tsvector('portuguese', COALESCE(sku, '') || ' ' || COALESCE(desc_item, ''))
);

-- Função para busca de texto otimizada
CREATE OR REPLACE FUNCTION search_products_tcc_senai(search_term TEXT)
RETURNS TABLE (
  id INTEGER,
  sku TEXT,
  desc_item TEXT,
  categoria TEXT,
  marca TEXT,
  fornecedor TEXT,
  unidade TEXT,
  valor TEXT,
  qt_inicial TEXT,
  entrada TEXT,
  saida TEXT,
  estoque_mini TEXT,
  estoque_atual TEXT,
  custo_total TEXT,
  created_at TIMESTAMPTZ,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.*,
    ts_rank(
      to_tsvector('portuguese', COALESCE(t.sku, '') || ' ' || COALESCE(t.desc_item, '')),
      plainto_tsquery('portuguese', search_term)
    ) as rank
  FROM "tcc-senai" t
  WHERE to_tsvector('portuguese', COALESCE(t.sku, '') || ' ' || COALESCE(t.desc_item, ''))
        @@ plainto_tsquery('portuguese', search_term)
  ORDER BY rank DESC, t.desc_item;
END;
$$ LANGUAGE plpgsql;

-- View materializada para estatísticas de produtos (cache de dados agregados)
CREATE MATERIALIZED VIEW IF NOT EXISTS tcc_senai_stats AS
SELECT 
  COUNT(*) as total_products,
  COUNT(DISTINCT categoria) as total_categories,
  COUNT(DISTINCT marca) as total_brands,
  COUNT(DISTINCT fornecedor) as total_suppliers,
  SUM(CAST(COALESCE(estoque_atual, '0') AS INTEGER)) as total_stock,
  SUM(CAST(COALESCE(estoque_atual, '0') AS INTEGER) * CAST(COALESCE(valor, '0') AS DECIMAL)) as total_stock_value,
  COUNT(*) FILTER (WHERE CAST(COALESCE(estoque_atual, '0') AS INTEGER) <= CAST(COALESCE(estoque_mini, '0') AS INTEGER)) as low_stock_count,
  COUNT(*) FILTER (WHERE CAST(COALESCE(estoque_atual, '0') AS INTEGER) = 0) as out_of_stock_count,
  AVG(CAST(COALESCE(valor, '0') AS DECIMAL)) as avg_price,
  AVG(CAST(COALESCE(custo_total, '0') AS DECIMAL)) as avg_cost
FROM "tcc-senai";

-- Índice na view materializada
CREATE UNIQUE INDEX IF NOT EXISTS idx_tcc_senai_stats_unique ON tcc_senai_stats ((1));

-- Função para atualizar as estatísticas
CREATE OR REPLACE FUNCTION refresh_tcc_senai_stats()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW tcc_senai_stats;
END;
$$ LANGUAGE plpgsql;

-- View para produtos com estoque baixo (otimizada)
CREATE OR REPLACE VIEW low_stock_products_view AS
SELECT 
  id,
  sku,
  desc_item,
  categoria,
  marca,
  fornecedor,
  unidade,
  CAST(COALESCE(estoque_atual, '0') AS INTEGER) as current_stock,
  CAST(COALESCE(estoque_mini, '0') AS INTEGER) as min_stock,
  CAST(COALESCE(valor, '0') AS DECIMAL) as price,
  created_at
FROM "tcc-senai"
WHERE CAST(COALESCE(estoque_atual, '0') AS INTEGER) <= CAST(COALESCE(estoque_mini, '0') AS INTEGER)
  AND CAST(COALESCE(estoque_mini, '0') AS INTEGER) > 0
ORDER BY 
  CAST(COALESCE(estoque_atual, '0') AS INTEGER) ASC,
  desc_item;

-- View para produtos mais vendidos (baseado na saída)
CREATE OR REPLACE VIEW top_selling_products_view AS
SELECT 
  id,
  sku,
  desc_item,
  categoria,
  marca,
  CAST(COALESCE(saida, '0') AS INTEGER) as total_sold,
  CAST(COALESCE(valor, '0') AS DECIMAL) as price,
  CAST(COALESCE(saida, '0') AS INTEGER) * CAST(COALESCE(valor, '0') AS DECIMAL) as total_revenue
FROM "tcc-senai"
WHERE CAST(COALESCE(saida, '0') AS INTEGER) > 0
ORDER BY CAST(COALESCE(saida, '0') AS INTEGER) DESC
LIMIT 50;

-- Função para validar e limpar dados da tabela tcc-senai
CREATE OR REPLACE FUNCTION validate_tcc_senai_data()
RETURNS TABLE (
  id INTEGER,
  issue TEXT,
  field_name TEXT,
  current_value TEXT
) AS $$
BEGIN
  -- Verificar SKUs duplicados
  RETURN QUERY
  SELECT 
    t.id,
    'SKU duplicado' as issue,
    'sku' as field_name,
    t.sku as current_value
  FROM "tcc-senai" t
  WHERE t.sku IN (
    SELECT sku 
    FROM "tcc-senai" 
    WHERE sku IS NOT NULL 
    GROUP BY sku 
    HAVING COUNT(*) > 1
  );
  
  -- Verificar valores numéricos inválidos
  RETURN QUERY
  SELECT 
    t.id,
    'Valor numérico inválido' as issue,
    'valor' as field_name,
    t.valor as current_value
  FROM "tcc-senai" t
  WHERE t.valor IS NOT NULL 
    AND t.valor != ''
    AND NOT (t.valor ~ '^[0-9]+\.?[0-9]*$');
    
  -- Verificar estoques negativos
  RETURN QUERY
  SELECT 
    t.id,
    'Estoque negativo' as issue,
    'estoque_atual' as field_name,
    t.estoque_atual as current_value
  FROM "tcc-senai" t
  WHERE CAST(COALESCE(t.estoque_atual, '0') AS INTEGER) < 0;
  
  -- Verificar produtos sem nome
  RETURN QUERY
  SELECT 
    t.id,
    'Produto sem nome' as issue,
    'desc_item' as field_name,
    t.desc_item as current_value
  FROM "tcc-senai" t
  WHERE t.desc_item IS NULL OR TRIM(t.desc_item) = '';
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar estatísticas automaticamente
CREATE OR REPLACE FUNCTION trigger_refresh_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Atualizar estatísticas de forma assíncrona (não bloquear a operação)
  PERFORM pg_notify('refresh_stats', 'tcc_senai_stats');
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger nas operações de INSERT, UPDATE, DELETE
DROP TRIGGER IF EXISTS tcc_senai_stats_trigger ON "tcc-senai";
CREATE TRIGGER tcc_senai_stats_trigger
  AFTER INSERT OR UPDATE OR DELETE ON "tcc-senai"
  FOR EACH STATEMENT
  EXECUTE FUNCTION trigger_refresh_stats();

-- Comentários para documentação
COMMENT ON INDEX idx_tcc_senai_sku IS 'Índice para busca rápida por SKU';
COMMENT ON INDEX idx_tcc_senai_categoria IS 'Índice para filtros por categoria';
COMMENT ON INDEX idx_tcc_senai_marca IS 'Índice para filtros por marca';
COMMENT ON INDEX idx_tcc_senai_fornecedor IS 'Índice para filtros por fornecedor';
COMMENT ON INDEX idx_tcc_senai_estoque_baixo IS 'Índice otimizado para produtos com estoque baixo';
COMMENT ON INDEX idx_tcc_senai_search IS 'Índice de busca de texto completo';

COMMENT ON MATERIALIZED VIEW tcc_senai_stats IS 'Estatísticas agregadas da tabela tcc-senai para performance';
COMMENT ON VIEW low_stock_products_view IS 'View otimizada para produtos com estoque baixo';
COMMENT ON VIEW top_selling_products_view IS 'View para produtos mais vendidos';

COMMENT ON FUNCTION search_products_tcc_senai IS 'Função otimizada para busca de texto em produtos';
COMMENT ON FUNCTION validate_tcc_senai_data IS 'Função para validar integridade dos dados';
COMMENT ON FUNCTION refresh_tcc_senai_stats IS 'Função para atualizar estatísticas manualmente';

-- Atualizar estatísticas inicialmente
SELECT refresh_tcc_senai_stats();

-- Mostrar informações sobre os índices criados
SELECT 
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'tcc-senai'
ORDER BY indexname;