-- Script para criar as tabelas necessárias para o módulo financeiro
-- Execute este script no Supabase SQL Editor

-- Tabela de clientes
CREATE TABLE IF NOT EXISTS customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  document TEXT,
  email TEXT,
  phone TEXT,
  address JSONB,
  credit_limit DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de fornecedores
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  document TEXT,
  email TEXT,
  phone TEXT,
  address JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de faturas a receber (AR)
CREATE TABLE IF NOT EXISTS ar_invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL UNIQUE,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status TEXT CHECK (status IN ('open', 'paid', 'canceled')) DEFAULT 'open',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens das faturas
CREATE TABLE IF NOT EXISTS ar_invoice_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id UUID REFERENCES ar_invoices(id) ON DELETE CASCADE,
  product_id INTEGER, -- Referência para tcc-senai
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

-- Tabela de recebimentos
CREATE TABLE IF NOT EXISTS ar_receipts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_id UUID REFERENCES ar_invoices(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  receipt_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de contas a pagar (AP)
CREATE TABLE IF NOT EXISTS ap_bills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE CASCADE,
  bill_number TEXT,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status TEXT CHECK (status IN ('open', 'paid', 'canceled')) DEFAULT 'open',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de itens das contas
CREATE TABLE IF NOT EXISTS ap_bill_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bill_id UUID REFERENCES ap_bills(id) ON DELETE CASCADE,
  product_id INTEGER, -- Referência para tcc-senai
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2) NOT NULL,
  total_cost DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED
);

-- Tabela de pagamentos
CREATE TABLE IF NOT EXISTS ap_payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bill_id UUID REFERENCES ap_bills(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- View para faturas com informações do cliente
CREATE OR REPLACE VIEW ar_invoices_view AS
SELECT 
  i.*,
  c.name as customer_name,
  c.document as customer_document,
  COALESCE(SUM(r.amount), 0) as paid_amount,
  i.total_amount - COALESCE(SUM(r.amount), 0) as balance
FROM ar_invoices i
LEFT JOIN customers c ON i.customer_id = c.id
LEFT JOIN ar_receipts r ON i.id = r.invoice_id
GROUP BY i.id, c.name, c.document;

-- View para contas com informações do fornecedor
CREATE OR REPLACE VIEW ap_bills_view AS
SELECT 
  b.*,
  s.name as supplier_name,
  s.document as supplier_document,
  COALESCE(SUM(p.amount), 0) as paid_amount,
  b.total_amount - COALESCE(SUM(p.amount), 0) as balance
FROM ap_bills b
LEFT JOIN suppliers s ON b.supplier_id = s.id
LEFT JOIN ap_payments p ON b.id = p.bill_id
GROUP BY b.id, s.name, s.document;

-- Inserir dados de exemplo
INSERT INTO customers (name, document, email, phone) VALUES
('Cliente Exemplo', '123.456.789-00', 'cliente@exemplo.com', '(11) 99999-9999'),
('Consumidor Final', NULL, NULL, NULL),
('Empresa ABC Ltda', '12.345.678/0001-90', 'contato@empresaabc.com', '(11) 3333-4444')
ON CONFLICT DO NOTHING;

INSERT INTO suppliers (name, document, email, phone) VALUES
('Fornecedor XYZ', '98.765.432/0001-10', 'vendas@fornecedorxyz.com', '(11) 2222-3333'),
('Distribuidora Tech', '11.222.333/0001-44', 'compras@distribuidoratech.com', '(11) 4444-5555')
ON CONFLICT DO NOTHING;

-- Triggers para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ar_invoices_updated_at BEFORE UPDATE ON ar_invoices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ap_bills_updated_at BEFORE UPDATE ON ap_bills
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();