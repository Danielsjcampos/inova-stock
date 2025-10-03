-- Sistema de Varejo Completo - Schema SQL
-- Execute este script no SQL Editor do Supabase

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de Categorias
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Produtos
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sku VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id),
  brand VARCHAR(255),
  unit VARCHAR(50) DEFAULT 'UN',
  price DECIMAL(10,2),
  cost DECIMAL(10,2),
  stock INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 0,
  max_stock INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Clientes
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  document VARCHAR(50),
  document_type VARCHAR(20) DEFAULT 'CPF',
  address TEXT,
  city VARCHAR(255),
  state VARCHAR(50),
  zip_code VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Fornecedores
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  document VARCHAR(50),
  document_type VARCHAR(20) DEFAULT 'CNPJ',
  address TEXT,
  city VARCHAR(255),
  state VARCHAR(50),
  zip_code VARCHAR(20),
  contact_person VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Movimentações de Estoque
CREATE TABLE IF NOT EXISTS stock_moves (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  kind VARCHAR(20) NOT NULL CHECK (kind IN ('in', 'out', 'adjust')),
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2),
  reference VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Faturas (Vendas)
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number VARCHAR(100) UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES customers(id),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'paid', 'canceled')),
  notes TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Itens da Fatura
CREATE TABLE IF NOT EXISTS invoice_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Contas a Pagar (Compras)
CREATE TABLE IF NOT EXISTS bills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  number VARCHAR(100),
  supplier_id UUID NOT NULL REFERENCES suppliers(id),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'paid', 'canceled')),
  notes TEXT,
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Itens da Conta a Pagar
CREATE TABLE IF NOT EXISTS bill_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Pagamentos de Contas
CREATE TABLE IF NOT EXISTS bill_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  bill_id UUID NOT NULL REFERENCES bills(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Recebimentos de Faturas
CREATE TABLE IF NOT EXISTS invoice_payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  payment_method VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TRIGGERS para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar triggers
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bills_updated_at BEFORE UPDATE ON bills FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- TRIGGER para atualizar estoque automaticamente
CREATE OR REPLACE FUNCTION update_product_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.kind = 'in' THEN
        UPDATE products 
        SET stock = stock + NEW.quantity,
            cost = CASE 
                WHEN NEW.unit_cost IS NOT NULL AND stock > 0 THEN 
                    ((cost * stock) + (NEW.unit_cost * NEW.quantity)) / (stock + NEW.quantity)
                WHEN NEW.unit_cost IS NOT NULL AND stock = 0 THEN 
                    NEW.unit_cost
                ELSE cost
            END
        WHERE id = NEW.product_id;
    ELSIF NEW.kind = 'out' THEN
        UPDATE products 
        SET stock = stock - NEW.quantity
        WHERE id = NEW.product_id;
    ELSIF NEW.kind = 'adjust' THEN
        UPDATE products 
        SET stock = NEW.quantity
        WHERE id = NEW.product_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER stock_move_trigger 
    AFTER INSERT ON stock_moves 
    FOR EACH ROW EXECUTE FUNCTION update_product_stock();

-- VIEWS para facilitar consultas

-- View de Produtos com informações calculadas
CREATE OR REPLACE VIEW products_view AS
SELECT 
    p.*,
    c.name as category_name,
    (p.stock <= p.min_stock) as is_low_stock,
    (p.stock * COALESCE(p.cost, 0)) as stock_value
FROM products p
LEFT JOIN categories c ON p.category_id = c.id;

-- View de Movimentações de Estoque com nomes
CREATE OR REPLACE VIEW stock_moves_view AS
SELECT 
    sm.*,
    p.name as product_name,
    p.sku as product_sku
FROM stock_moves sm
JOIN products p ON sm.product_id = p.id;

-- View de Faturas com totais
CREATE OR REPLACE VIEW invoices_view AS
SELECT 
    i.*,
    c.name as customer_name,
    c.document as customer_document,
    COALESCE(SUM(ii.total), 0) as total_amount,
    (i.due_date < CURRENT_DATE AND i.status = 'open') as is_overdue,
    COALESCE(SUM(ip.amount), 0) as paid_amount,
    (COALESCE(SUM(ii.total), 0) - COALESCE(SUM(ip.amount), 0)) as balance
FROM invoices i
LEFT JOIN customers c ON i.customer_id = c.id
LEFT JOIN invoice_items ii ON i.id = ii.invoice_id
LEFT JOIN invoice_payments ip ON i.id = ip.invoice_id
GROUP BY i.id, c.name, c.document;

-- View de Contas a Pagar com totais
CREATE OR REPLACE VIEW bills_view AS
SELECT 
    b.*,
    s.name as supplier_name,
    s.document as supplier_document,
    COALESCE(SUM(bi.total), 0) as total_amount,
    (b.due_date < CURRENT_DATE AND b.status = 'open') as is_overdue,
    COALESCE(SUM(bp.amount), 0) as paid_amount,
    (COALESCE(SUM(bi.total), 0) - COALESCE(SUM(bp.amount), 0)) as balance
FROM bills b
LEFT JOIN suppliers s ON b.supplier_id = s.id
LEFT JOIN bill_items bi ON b.id = bi.bill_id
LEFT JOIN bill_payments bp ON b.id = bp.bill_id
GROUP BY b.id, s.name, s.document;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_stock_moves_product ON stock_moves(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_moves_created_at ON stock_moves(created_at);
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_bills_supplier ON bills(supplier_id);
CREATE INDEX IF NOT EXISTS idx_bills_status ON bills(status);

-- Dados de exemplo para teste

-- Categorias
INSERT INTO categories (name, description) VALUES 
('Eletrônicos', 'Produtos eletrônicos e tecnologia'),
('Roupas', 'Vestuário e acessórios'),
('Casa e Jardim', 'Produtos para casa e jardim'),
('Esportes', 'Artigos esportivos')
ON CONFLICT DO NOTHING;

-- Fornecedores
INSERT INTO suppliers (name, email, phone, document, document_type, contact_person) VALUES 
('Tech Distribuidora Ltda', 'contato@techdist.com', '(11) 1234-5678', '12.345.678/0001-90', 'CNPJ', 'João Silva'),
('Moda & Estilo S.A.', 'vendas@modaestilo.com', '(11) 2345-6789', '23.456.789/0001-01', 'CNPJ', 'Maria Santos'),
('Casa Bella Ltda', 'comercial@casabella.com', '(11) 3456-7890', '34.567.890/0001-12', 'CNPJ', 'Pedro Costa')
ON CONFLICT DO NOTHING;

-- Clientes
INSERT INTO customers (name, email, phone, document, document_type) VALUES 
('Ana Silva', 'ana.silva@email.com', '(11) 9876-5432', '123.456.789-01', 'CPF'),
('Carlos Oliveira', 'carlos.oliveira@email.com', '(11) 8765-4321', '234.567.890-12', 'CPF'),
('Empresa ABC Ltda', 'contato@empresaabc.com', '(11) 7654-3210', '45.678.901/0001-23', 'CNPJ')
ON CONFLICT DO NOTHING;

-- Produtos de exemplo
INSERT INTO products (sku, name, description, category_id, brand, unit, price, cost, stock, min_stock) 
SELECT 
    'PROD001', 'Smartphone XYZ', 'Smartphone com 128GB', c.id, 'TechBrand', 'UN', 899.99, 650.00, 10, 5
FROM categories c WHERE c.name = 'Eletrônicos'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, category_id, brand, unit, price, cost, stock, min_stock) 
SELECT 
    'PROD002', 'Camiseta Básica', 'Camiseta 100% algodão', c.id, 'ModaBrand', 'UN', 29.99, 15.00, 50, 10
FROM categories c WHERE c.name = 'Roupas'
ON CONFLICT (sku) DO NOTHING;

INSERT INTO products (sku, name, description, category_id, brand, unit, price, cost, stock, min_stock) 
SELECT 
    'PROD003', 'Vaso Decorativo', 'Vaso de cerâmica decorativo', c.id, 'CasaBrand', 'UN', 45.99, 25.00, 15, 3
FROM categories c WHERE c.name = 'Casa e Jardim'
ON CONFLICT (sku) DO NOTHING;

-- Configurar RLS (Row Level Security) - Básico para MVP
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_moves ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_payments ENABLE ROW LEVEL SECURITY;

-- Políticas básicas (permitir tudo por enquanto - em produção, implementar controle de usuário)
CREATE POLICY "Allow all operations" ON categories FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON products FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON customers FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON suppliers FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON stock_moves FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON invoices FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON invoice_items FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON bills FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON bill_items FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON bill_payments FOR ALL USING (true);
CREATE POLICY "Allow all operations" ON invoice_payments FOR ALL USING (true);