-- Função para processar venda rápida de forma atômica
CREATE OR REPLACE FUNCTION process_quick_sale(
  p_transaction_id TEXT,
  p_product_id TEXT,
  p_quantity INTEGER,
  p_customer_id TEXT,
  p_customer_name TEXT,
  p_total_amount DECIMAL,
  p_payment_method TEXT,
  p_sale_data JSONB
) RETURNS BOOLEAN AS $$
DECLARE
  current_stock INTEGER;
  current_saida INTEGER;
  new_stock INTEGER;
  new_saida INTEGER;
BEGIN
  -- Iniciar transação
  BEGIN
    -- Verificar estoque atual
    SELECT 
      COALESCE(NULLIF(estoque_atual, '')::INTEGER, 0),
      COALESCE(NULLIF(saida, '')::INTEGER, 0)
    INTO current_stock, current_saida
    FROM "tcc-senai"
    WHERE id = p_product_id
    FOR UPDATE; -- Lock para evitar concorrência

    -- Verificar se produto existe
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produto não encontrado: %', p_product_id;
    END IF;

    -- Verificar estoque suficiente
    IF current_stock < p_quantity THEN
      RAISE EXCEPTION 'Estoque insuficiente. Disponível: %, Solicitado: %', current_stock, p_quantity;
    END IF;

    -- Calcular novos valores
    new_stock := current_stock - p_quantity;
    new_saida := current_saida + p_quantity;

    -- Atualizar estoque na tabela tcc-senai
    UPDATE "tcc-senai"
    SET 
      estoque_atual = new_stock::TEXT,
      saida = new_saida::TEXT,
      updated_at = NOW()
    WHERE id = p_product_id;

    -- Tentar inserir na tabela de vendas (se existir)
    BEGIN
      INSERT INTO sales (
        id,
        customer_id,
        customer_name,
        total_amount,
        payment_method,
        sale_date,
        user_id,
        status,
        items,
        created_at
      ) VALUES (
        p_transaction_id,
        p_customer_id,
        p_customer_name,
        p_total_amount,
        p_payment_method,
        NOW(),
        'current_user',
        'completed',
        p_sale_data,
        NOW()
      );
    EXCEPTION
      WHEN undefined_table THEN
        -- Tabela sales não existe, continuar sem erro
        RAISE NOTICE 'Tabela sales não encontrada, continuando sem salvar venda';
    END;

    -- Tentar inserir registro financeiro (se tabela existir)
    BEGIN
      INSERT INTO financial_records (
        id,
        transaction_id,
        type,
        category,
        amount,
        description,
        payment_method,
        customer_name,
        date,
        status,
        created_at
      ) VALUES (
        'fin_' || p_transaction_id,
        p_transaction_id,
        'income',
        'sales',
        p_total_amount,
        'Venda rápida - ' || (p_sale_data->>'items'->0->>'productName'),
        p_payment_method,
        p_customer_name,
        NOW(),
        'completed',
        NOW()
      );
    EXCEPTION
      WHEN undefined_table THEN
        -- Tabela financial_records não existe, continuar sem erro
        RAISE NOTICE 'Tabela financial_records não encontrada, continuando sem registro financeiro';
    END;

    -- Log da transação
    RAISE NOTICE 'Venda processada com sucesso: % - % unidades do produto %', 
      p_transaction_id, p_quantity, p_product_id;

    RETURN TRUE;

  EXCEPTION
    WHEN OTHERS THEN
      -- Rollback automático da transação
      RAISE EXCEPTION 'Erro ao processar venda: %', SQLERRM;
  END;
END;
$$ LANGUAGE plpgsql;

-- Função para rollback de venda rápida
CREATE OR REPLACE FUNCTION rollback_quick_sale(
  p_transaction_id TEXT
) RETURNS BOOLEAN AS $$
DECLARE
  sale_record RECORD;
  product_id TEXT;
  quantity INTEGER;
  current_stock INTEGER;
  current_saida INTEGER;
BEGIN
  -- Buscar dados da venda para rollback
  BEGIN
    SELECT * INTO sale_record
    FROM sales
    WHERE id = p_transaction_id;

    IF FOUND THEN
      -- Extrair dados do JSON
      product_id := (sale_record.items::JSONB->0->>'productId');
      quantity := (sale_record.items::JSONB->0->>'quantity')::INTEGER;

      -- Reverter estoque
      SELECT 
        COALESCE(NULLIF(estoque_atual, '')::INTEGER, 0),
        COALESCE(NULLIF(saida, '')::INTEGER, 0)
      INTO current_stock, current_saida
      FROM "tcc-senai"
      WHERE id = product_id;

      IF FOUND THEN
        UPDATE "tcc-senai"
        SET 
          estoque_atual = (current_stock + quantity)::TEXT,
          saida = GREATEST(0, current_saida - quantity)::TEXT,
          updated_at = NOW()
        WHERE id = product_id;
      END IF;

      -- Marcar venda como cancelada
      UPDATE sales
      SET status = 'cancelled', updated_at = NOW()
      WHERE id = p_transaction_id;

      -- Marcar registro financeiro como cancelado
      UPDATE financial_records
      SET status = 'cancelled', updated_at = NOW()
      WHERE transaction_id = p_transaction_id;

      RAISE NOTICE 'Rollback executado com sucesso para transação: %', p_transaction_id;
    END IF;

  EXCEPTION
    WHEN undefined_table THEN
      RAISE NOTICE 'Tabelas de venda não encontradas, rollback não necessário';
  END;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Função para obter estatísticas de vendas rápidas
CREATE OR REPLACE FUNCTION get_quick_sale_stats(
  p_start_date DATE DEFAULT CURRENT_DATE - INTERVAL '30 days',
  p_end_date DATE DEFAULT CURRENT_DATE
) RETURNS TABLE (
  total_sales BIGINT,
  total_amount DECIMAL,
  avg_sale_amount DECIMAL,
  top_product TEXT,
  top_payment_method TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::BIGINT as total_sales,
    COALESCE(SUM(s.total_amount), 0) as total_amount,
    COALESCE(AVG(s.total_amount), 0) as avg_sale_amount,
    (
      SELECT (items::JSONB->0->>'productName')
      FROM sales s2
      WHERE s2.sale_date::DATE BETWEEN p_start_date AND p_end_date
        AND s2.status = 'completed'
      GROUP BY (items::JSONB->0->>'productName')
      ORDER BY COUNT(*) DESC
      LIMIT 1
    ) as top_product,
    (
      SELECT payment_method
      FROM sales s3
      WHERE s3.sale_date::DATE BETWEEN p_start_date AND p_end_date
        AND s3.status = 'completed'
      GROUP BY payment_method
      ORDER BY COUNT(*) DESC
      LIMIT 1
    ) as top_payment_method
  FROM sales s
  WHERE s.sale_date::DATE BETWEEN p_start_date AND p_end_date
    AND s.status = 'completed';

EXCEPTION
  WHEN undefined_table THEN
    -- Se tabela sales não existir, retornar zeros
    RETURN QUERY SELECT 0::BIGINT, 0::DECIMAL, 0::DECIMAL, ''::TEXT, ''::TEXT;
END;
$$ LANGUAGE plpgsql;