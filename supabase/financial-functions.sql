-- Função para obter receita mensal
CREATE OR REPLACE FUNCTION get_monthly_revenue(p_months INTEGER DEFAULT 6)
RETURNS TABLE (
  month TEXT,
  revenue DECIMAL
) AS $$
DECLARE
  start_date DATE;
  current_month DATE;
  i INTEGER;
BEGIN
  -- Calcular data de início
  start_date := DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month' * (p_months - 1));
  
  -- Loop pelos meses
  FOR i IN 0..(p_months - 1) LOOP
    current_month := start_date + INTERVAL '1 month' * i;
    
    RETURN QUERY
    SELECT 
      TO_CHAR(current_month, 'Mon YYYY') as month,
      COALESCE(
        (
          SELECT SUM(fr.amount)
          FROM financial_records fr
          WHERE fr.date >= current_month
            AND fr.date < current_month + INTERVAL '1 month'
            AND fr.type = 'income'
            AND fr.status = 'completed'
        ), 
        0
      ) as revenue;
  END LOOP;

EXCEPTION
  WHEN undefined_table THEN
    -- Se tabela financial_records não existir, retornar zeros
    FOR i IN 0..(p_months - 1) LOOP
      current_month := start_date + INTERVAL '1 month' * i;
      RETURN QUERY SELECT TO_CHAR(current_month, 'Mon YYYY'), 0::DECIMAL;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Função para obter resumo financeiro do dashboard
CREATE OR REPLACE FUNCTION get_dashboard_financial_summary(p_days INTEGER DEFAULT 30)
RETURNS TABLE (
  total_revenue DECIMAL,
  total_sales BIGINT,
  average_ticket DECIMAL,
  top_payment_method TEXT,
  growth_percentage DECIMAL
) AS $$
DECLARE
  current_period_start DATE;
  previous_period_start DATE;
  previous_period_end DATE;
  current_revenue DECIMAL;
  previous_revenue DECIMAL;
BEGIN
  -- Definir períodos
  current_period_start := CURRENT_DATE - INTERVAL '1 day' * p_days;
  previous_period_end := current_period_start;
  previous_period_start := current_period_start - INTERVAL '1 day' * p_days;

  -- Calcular receita do período atual
  SELECT COALESCE(SUM(amount), 0)
  INTO current_revenue
  FROM financial_records
  WHERE date >= current_period_start
    AND type = 'income'
    AND status = 'completed';

  -- Calcular receita do período anterior
  SELECT COALESCE(SUM(amount), 0)
  INTO previous_revenue
  FROM financial_records
  WHERE date >= previous_period_start
    AND date < previous_period_end
    AND type = 'income'
    AND status = 'completed';

  -- Retornar dados consolidados
  RETURN QUERY
  SELECT 
    current_revenue as total_revenue,
    (
      SELECT COUNT(*)
      FROM sales s
      WHERE s.sale_date >= current_period_start
        AND s.status = 'completed'
    ) as total_sales,
    CASE 
      WHEN (SELECT COUNT(*) FROM sales s WHERE s.sale_date >= current_period_start AND s.status = 'completed') > 0
      THEN current_revenue / (SELECT COUNT(*) FROM sales s WHERE s.sale_date >= current_period_start AND s.status = 'completed')
      ELSE 0
    END as average_ticket,
    (
      SELECT payment_method
      FROM sales s
      WHERE s.sale_date >= current_period_start
        AND s.status = 'completed'
      GROUP BY payment_method
      ORDER BY COUNT(*) DESC
      LIMIT 1
    ) as top_payment_method,
    CASE 
      WHEN previous_revenue > 0 
      THEN ((current_revenue - previous_revenue) / previous_revenue) * 100
      ELSE 0
    END as growth_percentage;

EXCEPTION
  WHEN undefined_table THEN
    -- Se tabelas não existirem, retornar zeros
    RETURN QUERY SELECT 0::DECIMAL, 0::BIGINT, 0::DECIMAL, ''::TEXT, 0::DECIMAL;
END;
$$ LANGUAGE plpgsql;

-- Função para obter produtos mais vendidos
CREATE OR REPLACE FUNCTION get_top_selling_products(p_days INTEGER DEFAULT 30, p_limit INTEGER DEFAULT 5)
RETURNS TABLE (
  product_name TEXT,
  total_quantity BIGINT,
  total_revenue DECIMAL,
  sales_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (items::JSONB->0->>'productName')::TEXT as product_name,
    SUM((items::JSONB->0->>'quantity')::INTEGER)::BIGINT as total_quantity,
    SUM(s.total_amount) as total_revenue,
    COUNT(*)::BIGINT as sales_count
  FROM sales s
  WHERE s.sale_date >= CURRENT_DATE - INTERVAL '1 day' * p_days
    AND s.status = 'completed'
  GROUP BY (items::JSONB->0->>'productName')
  ORDER BY total_quantity DESC
  LIMIT p_limit;

EXCEPTION
  WHEN undefined_table THEN
    -- Se tabela sales não existir, retornar vazio
    RETURN;
END;
$$ LANGUAGE plpgsql;

-- Função para obter vendas por forma de pagamento
CREATE OR REPLACE FUNCTION get_sales_by_payment_method(p_days INTEGER DEFAULT 30)
RETURNS TABLE (
  payment_method TEXT,
  sales_count BIGINT,
  total_amount DECIMAL,
  percentage DECIMAL
) AS $$
DECLARE
  total_sales BIGINT;
BEGIN
  -- Calcular total de vendas
  SELECT COUNT(*)
  INTO total_sales
  FROM sales
  WHERE sale_date >= CURRENT_DATE - INTERVAL '1 day' * p_days
    AND status = 'completed';

  -- Retornar dados por método de pagamento
  RETURN QUERY
  SELECT 
    s.payment_method,
    COUNT(*)::BIGINT as sales_count,
    SUM(s.total_amount) as total_amount,
    CASE 
      WHEN total_sales > 0 
      THEN (COUNT(*)::DECIMAL / total_sales) * 100
      ELSE 0
    END as percentage
  FROM sales s
  WHERE s.sale_date >= CURRENT_DATE - INTERVAL '1 day' * p_days
    AND s.status = 'completed'
  GROUP BY s.payment_method
  ORDER BY sales_count DESC;

EXCEPTION
  WHEN undefined_table THEN
    -- Se tabela sales não existir, retornar vazio
    RETURN;
END;
$$ LANGUAGE plpgsql;

-- Função para limpar registros antigos (manutenção)
CREATE OR REPLACE FUNCTION cleanup_old_records(p_days INTEGER DEFAULT 365)
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER := 0;
BEGIN
  -- Limpar registros financeiros cancelados antigos
  DELETE FROM financial_records
  WHERE status = 'cancelled'
    AND created_at < CURRENT_DATE - INTERVAL '1 day' * p_days;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RAISE NOTICE 'Removidos % registros financeiros antigos', deleted_count;
  
  RETURN deleted_count;

EXCEPTION
  WHEN undefined_table THEN
    RETURN 0;
END;
$$ LANGUAGE plpgsql;