-- Sistema de Varejo - Schema do Banco de Dados
-- Criado para Supabase PostgreSQL

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de Produtos
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  brand VARCHAR(100),
  unit VARCHAR(20) DEFAULT 'UN',
  price DECIMAL(10,2) DEFAULT 0,
  cost_avg DECIMAL(10,2) DEFAULT 0,
  stock INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 0,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Clientes
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  document VARCHAR(20) UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(20),
  address JSONB,
  credit_limit DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Fornecedores
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  document VARCHAR(20) UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(20),
  address JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Movimentações de Estoque
CREATE TABLE stock_moves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  kind VARCHAR(10) CHECK (kind IN ('in', 'out', 'adjust')) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2),
  reference VARCHAR(100), -- Referência para fatura/compra
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Faturas (AR - Accounts Receivable)
CREATE TABLE ar_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id) ON DELETE RESTRICT,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'paid', 'canceled')),
  total_amount DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Itens da Fatura
CREATE TABLE ar_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES ar_invoices(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0),
  total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

-- Tabela de Contas a Pagar (AP - Accounts Payable)
CREATE TABLE ap_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID REFERENCES suppliers(id) ON DELETE RESTRICT,
  bill_number VARCHAR(50),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'paid', 'canceled')),
  total_amount DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Itens da Conta
CREATE TABLE ap_bill_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES ap_bills(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost DECIMAL(10,2) NOT NULL CHECK (unit_cost >= 0),
  total_cost DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED
);

-- Tabela de Recebimentos
CREATE TABLE ar_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES ar_invoices(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  receipt_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Pagamentos
CREATE TABLE ap_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES ap_bills(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_stock_critical ON products(stock, min_stock);
CREATE INDEX idx_customers_document ON customers(document);
CREATE INDEX idx_suppliers_document ON suppliers(document);
CREATE INDEX idx_stock_moves_product_id ON stock_moves(product_id);
CREATE INDEX idx_stock_moves_created_at ON stock_moves(created_at);
CREATE INDEX idx_ar_invoices_customer_id ON ar_invoices(customer_id);
CREATE INDEX idx_ar_invoices_status ON ar_invoices(status);
CREATE INDEX idx_ar_invoices_due_date ON ar_invoices(due_date);
CREATE INDEX idx_ap_bills_supplier_id ON ap_bills(supplier_id);
CREATE INDEX idx_ap_bills_status ON ap_bills(status);
CREATE INDEX idx_ap_bills_due_date ON ap_bills(due_date);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ar_invoices_updated_at BEFORE UPDATE ON ar_invoices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ap_bills_updated_at BEFORE UPDATE ON ap_bills
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para entrada de estoque (AP)
CREATE OR REPLACE FUNCTION handle_ap_bill_item_insert()
RETURNS TRIGGER AS $$
DECLARE
    current_stock INTEGER;
    current_cost DECIMAL(10,2);
BEGIN
    -- Buscar estoque e custo atual
    SELECT stock, cost_avg INTO current_stock, current_cost
    FROM products WHERE id = NEW.product_id;
    
    -- Criar movimentação de entrada
    INSERT INTO stock_moves (product_id, kind, quantity, unit_cost, reference)
    VALUES (NEW.product_id, 'in', NEW.quantity, NEW.unit_cost, 'AP-' || NEW.bill_id);
    
    -- Atualizar estoque e custo médio
    UPDATE products 
    SET 
        stock = current_stock + NEW.quantity,
        cost_avg = CASE 
            WHEN current_stock = 0 THEN NEW.unit_cost
            ELSE (current_cost * current_stock + NEW.unit_cost * NEW.quantity) / (current_stock + NEW.quantity)
        END,
        updated_at = NOW()
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para saída de estoque (AR)
CREATE OR REPLACE FUNCTION handle_ar_invoice_item_insert()
RETURNS TRIGGER AS $$
DECLARE
    current_cost DECIMAL(10,2);
BEGIN
    -- Buscar custo médio atual
    SELECT cost_avg INTO current_cost FROM products WHERE id = NEW.product_id;
    
    -- Criar movimentação de saída
    INSERT INTO stock_moves (product_id, kind, quantity, unit_cost, reference)
    VALUES (NEW.product_id, 'out', NEW.quantity, current_cost, 'AR-' || NEW.invoice_id);
    
    -- Reduzir estoque
    UPDATE products 
    SET 
        stock = stock - NEW.quantity,
        updated_at = NOW()
    WHERE id = NEW.product_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para ajuste de estoque
CREATE OR REPLACE FUNCTION handle_stock_adjust()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.kind = 'adjust' THEN
        -- Para ajustes, definir o estoque exato
        UPDATE products 
        SET 
            stock = NEW.quantity,
            updated_at = NOW()
        WHERE id = NEW.product_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para automação de estoque
CREATE TRIGGER trigger_ap_bill_item_insert
    AFTER INSERT ON ap_bill_items
    FOR EACH ROW EXECUTE FUNCTION handle_ap_bill_item_insert();

CREATE TRIGGER trigger_ar_invoice_item_insert
    AFTER INSERT ON ar_invoice_items
    FOR EACH ROW EXECUTE FUNCTION handle_ar_invoice_item_insert();

CREATE TRIGGER trigger_stock_adjust
    AFTER INSERT ON stock_moves
    FOR EACH ROW EXECUTE FUNCTION handle_stock_adjust();

-- Função para atualizar total das faturas
CREATE OR REPLACE FUNCTION update_ar_invoice_total()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE ar_invoices 
    SET total_amount = (
        SELECT COALESCE(SUM(total_price), 0)
        FROM ar_invoice_items 
        WHERE invoice_id = COALESCE(NEW.invoice_id, OLD.invoice_id)
    )
    WHERE id = COALESCE(NEW.invoice_id, OLD.invoice_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar total das contas
CREATE OR REPLACE FUNCTION update_ap_bill_total()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE ap_bills 
    SET total_amount = (
        SELECT COALESCE(SUM(total_cost), 0)
        FROM ap_bill_items 
        WHERE bill_id = COALESCE(NEW.bill_id, OLD.bill_id)
    )
    WHERE id = COALESCE(NEW.bill_id, OLD.bill_id);
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar totais
CREATE TRIGGER trigger_update_ar_invoice_total
    AFTER INSERT OR UPDATE OR DELETE ON ar_invoice_items
    FOR EACH ROW EXECUTE FUNCTION update_ar_invoice_total();

CREATE TRIGGER trigger_update_ap_bill_total
    AFTER INSERT OR UPDATE OR DELETE ON ap_bill_items
    FOR EACH ROW EXECUTE FUNCTION update_ap_bill_total();

-- Views otimizadas para consultas
CREATE VIEW products_view AS
SELECT 
    p.*,
    CASE WHEN p.stock <= p.min_stock THEN true ELSE false END as is_low_stock,
    (SELECT COUNT(*) FROM stock_moves sm WHERE sm.product_id = p.id) as moves_count
FROM products p;

CREATE VIEW ar_invoices_view AS
SELECT 
    i.*,
    c.name as customer_name,
    c.document as customer_document,
    (SELECT COALESCE(SUM(r.amount), 0) FROM ar_receipts r WHERE r.invoice_id = i.id) as paid_amount,
    (i.total_amount - COALESCE((SELECT SUM(r.amount) FROM ar_receipts r WHERE r.invoice_id = i.id), 0)) as balance
FROM ar_invoices i
LEFT JOIN customers c ON i.customer_id = c.id;

CREATE VIEW ap_bills_view AS
SELECT 
    b.*,
    s.name as supplier_name,
    s.document as supplier_document,
    (SELECT COALESCE(SUM(p.amount), 0) FROM ap_payments p WHERE p.bill_id = b.id) as paid_amount,
    (b.total_amount - COALESCE((SELECT SUM(p.amount) FROM ap_payments p WHERE p.bill_id = b.id), 0)) as balance
FROM ap_bills b
LEFT JOIN suppliers s ON b.supplier_id = s.id;

-- RLS (Row Level Security) básico para MVP
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_moves ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ap_bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE ap_bill_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE ar_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ap_payments ENABLE ROW LEVEL SECURITY;

-- Políticas básicas (permitir tudo para usuários autenticados no MVP)
CREATE POLICY "Enable all for authenticated users" ON products FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON customers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON suppliers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON stock_moves FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON ar_invoices FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON ar_invoice_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON ap_bills FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON ap_bill_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON ar_receipts FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all for authenticated users" ON ap_payments FOR ALL USING (auth.role() = 'authenticated');

-- Dados de exemplo para desenvolvimento
INSERT INTO products (sku, name, category, brand, unit, price, cost_avg, stock, min_stock) VALUES
('PROD001', 'Produto Exemplo 1', 'Categoria A', 'Marca X', 'UN', 29.90, 15.00, 100, 10),
('PROD002', 'Produto Exemplo 2', 'Categoria B', 'Marca Y', 'KG', 45.50, 25.00, 50, 5),
('PROD003', 'Produto Crítico', 'Categoria A', 'Marca Z', 'UN', 19.90, 10.00, 3, 10);

INSERT INTO customers (name, document, email, phone, credit_limit) VALUES
('Cliente Exemplo 1', '12345678901', 'cliente1@email.com', '(11) 99999-9999', 1000.00),
('Cliente Exemplo 2', '98765432100', 'cliente2@email.com', '(11) 88888-8888', 2000.00);

INSERT INTO suppliers (name, document, email, phone) VALUES
('Fornecedor Exemplo 1', '12345678000199', 'fornecedor1@email.com', '(11) 77777-7777'),
('Fornecedor Exemplo 2', '98765432000188', 'fornecedor2@email.com', '(11) 66666-6666');