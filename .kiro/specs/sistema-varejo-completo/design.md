# Design Document

## Overview

O sistema de varejo será uma aplicação web moderna construída com Next.js 14+ usando App Router, oferecendo uma experiência completa de gestão de estoque, vendas e financeiro. A arquitetura seguirá padrões modernos de desenvolvimento com foco em performance, usabilidade e escalabilidade.

### Stack Tecnológica
- **Frontend**: Next.js 14+ (App Router), React 18+, TypeScript
- **Styling**: Tailwind CSS com tema escuro personalizado
- **Gráficos**: Recharts (principal) + ApexCharts (interatividade avançada)
- **Backend**: Supabase (PostgreSQL + Auth + Real-time + Storage)
- **Estado**: React Server Components + Client Components quando necessário
- **Validação**: Zod para schemas de validação
- **UI Components**: Radix UI + Tailwind para componentes base

## Architecture

### Estrutura de Diretórios (Next.js App Router)

```
src/
├── app/                          # App Router pages
│   ├── (dashboard)/             # Route group para layout do dashboard
│   │   ├── layout.tsx           # Layout com sidebar
│   │   ├── page.tsx             # Dashboard home
│   │   ├── produtos/            # Módulo produtos
│   │   ├── clientes/            # Módulo clientes
│   │   ├── fornecedores/        # Módulo fornecedores
│   │   ├── estoque/             # Módulo estoque
│   │   ├── faturamento/         # Módulo AR
│   │   ├── financeiro/          # Módulo AP
│   │   ├── relatorios/          # Módulo relatórios
│   │   └── configuracoes/       # Configurações
│   ├── api/                     # API Routes (webhooks, exports)
│   ├── globals.css              # Estilos globais
│   └── layout.tsx               # Root layout
├── components/                   # Componentes reutilizáveis
│   ├── ui/                      # Componentes base (Button, Input, etc.)
│   ├── charts/                  # Componentes de gráficos
│   ├── forms/                   # Componentes de formulários
│   └── tables/                  # Componentes de tabelas
├── lib/                         # Utilitários e configurações
│   ├── supabase/               # Cliente Supabase
│   ├── validations/            # Schemas Zod
│   ├── utils.ts                # Utilitários gerais
│   └── constants.ts            # Constantes
├── hooks/                       # Custom hooks
├── types/                       # Definições TypeScript
└── styles/                      # Estilos adicionais
```

### Arquitetura de Dados (Supabase)

#### Database Schema

```sql
-- Produtos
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
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Clientes
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  document VARCHAR(20) UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(20),
  address JSONB,
  credit_limit DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Fornecedores
CREATE TABLE suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  document VARCHAR(20) UNIQUE,
  email VARCHAR(255),
  phone VARCHAR(20),
  address JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Movimentações de Estoque
CREATE TABLE stock_moves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id),
  kind VARCHAR(10) CHECK (kind IN ('in', 'out', 'adjust')),
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2),
  reference VARCHAR(100), -- Referência para fatura/compra
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Faturas (AR)
CREATE TABLE ar_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id),
  invoice_number VARCHAR(50) UNIQUE,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'paid', 'canceled')),
  total_amount DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Itens da Fatura
CREATE TABLE ar_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES ar_invoices(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

-- Contas a Pagar (AP)
CREATE TABLE ap_bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id UUID REFERENCES suppliers(id),
  bill_number VARCHAR(50),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'paid', 'canceled')),
  total_amount DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Itens da Conta
CREATE TABLE ap_bill_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES ap_bills(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_cost DECIMAL(10,2) NOT NULL,
  total_cost DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_cost) STORED
);

-- Recebimentos
CREATE TABLE ar_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID REFERENCES ar_invoices(id),
  amount DECIMAL(10,2) NOT NULL,
  receipt_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Pagamentos
CREATE TABLE ap_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id UUID REFERENCES ap_bills(id),
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### Database Triggers (Automação de Estoque)

```sql
-- Trigger para entrada de estoque (AP)
CREATE OR REPLACE FUNCTION handle_ap_bill_item_insert()
RETURNS TRIGGER AS $$
BEGIN
  -- Criar movimentação de entrada
  INSERT INTO stock_moves (product_id, kind, quantity, unit_cost, reference)
  VALUES (NEW.product_id, 'in', NEW.quantity, NEW.unit_cost, 'AP-' || NEW.bill_id);
  
  -- Atualizar estoque e custo médio
  UPDATE products 
  SET 
    stock = stock + NEW.quantity,
    cost_avg = (cost_avg * stock + NEW.unit_cost * NEW.quantity) / (stock + NEW.quantity),
    updated_at = NOW()
  WHERE id = NEW.product_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para saída de estoque (AR)
CREATE OR REPLACE FUNCTION handle_ar_invoice_item_insert()
RETURNS TRIGGER AS $$
BEGIN
  -- Criar movimentação de saída
  INSERT INTO stock_moves (product_id, kind, quantity, unit_cost, reference)
  VALUES (NEW.product_id, 'out', NEW.quantity, 
          (SELECT cost_avg FROM products WHERE id = NEW.product_id), 
          'AR-' || NEW.invoice_id);
  
  -- Reduzir estoque
  UPDATE products 
  SET 
    stock = stock - NEW.quantity,
    updated_at = NOW()
  WHERE id = NEW.product_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

## Components and Interfaces

### Core Components

#### 1. Layout Components
- **DashboardLayout**: Layout principal com sidebar e topbar
- **Sidebar**: Navegação lateral com ícones e labels
- **Topbar**: Barra superior com busca global e configurações
- **PageHeader**: Cabeçalho padrão das páginas com título e ações

#### 2. Data Display Components
- **DataTable**: Tabela responsiva com filtros, ordenação e paginação
- **KPICard**: Card para exibição de KPIs no dashboard
- **StatusBadge**: Badge para status (open/paid/canceled)
- **AlertCard**: Card para alertas de estoque e financeiro

#### 3. Chart Components
- **LineChart**: Gráfico de linha para vendas ao longo do tempo
- **BarChart**: Gráfico de barras para top categorias/produtos
- **PieChart**: Gráfico de pizza para distribuições
- **StockHistoryChart**: Gráfico específico para histórico de estoque

#### 4. Form Components
- **ProductForm**: Formulário de produtos com validação
- **InvoiceForm**: Formulário de faturas com itens dinâmicos
- **StockAdjustForm**: Formulário para ajustes de estoque
- **PaymentForm**: Formulário para recebimentos/pagamentos

### API Design (Server Actions + API Routes)

#### Server Actions (para mutations)
```typescript
// app/actions/products.ts
export async function createProduct(data: ProductFormData) {
  const validatedData = productSchema.parse(data);
  // Lógica de criação no Supabase
}

export async function updateStock(productId: string, adjustment: StockAdjustment) {
  // Lógica de ajuste de estoque
}
```

#### API Routes (para webhooks e exports)
```typescript
// app/api/webhooks/route.ts
export async function POST(request: Request) {
  // Processar webhooks configurados
}

// app/api/reports/export/route.ts
export async function GET(request: Request) {
  // Exportar relatórios em CSV/Excel
}
```

## Data Models

### TypeScript Interfaces

```typescript
// types/product.ts
export interface Product {
  id: string;
  sku: string;
  name: string;
  category?: string;
  brand?: string;
  unit: string;
  price: number;
  cost_avg: number;
  stock: number;
  min_stock: number;
  image_url?: string;
  created_at: string;
  updated_at: string;
}

// types/invoice.ts
export interface ARInvoice {
  id: string;
  customer_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  status: 'open' | 'paid' | 'canceled';
  total_amount: number;
  items: ARInvoiceItem[];
  customer?: Customer;
}

export interface ARInvoiceItem {
  id: string;
  invoice_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: Product;
}
```

### Validation Schemas (Zod)

```typescript
// lib/validations/product.ts
export const productSchema = z.object({
  sku: z.string().min(1, "SKU é obrigatório"),
  name: z.string().min(1, "Nome é obrigatório"),
  category: z.string().optional(),
  brand: z.string().optional(),
  unit: z.string().default("UN"),
  price: z.number().min(0, "Preço deve ser positivo"),
  cost_avg: z.number().min(0, "Custo deve ser positivo"),
  stock: z.number().int().min(0, "Estoque deve ser positivo"),
  min_stock: z.number().int().min(0, "Estoque mínimo deve ser positivo"),
});
```

## Error Handling

### Error Boundaries
- **GlobalErrorBoundary**: Captura erros não tratados
- **PageErrorBoundary**: Erros específicos de página
- **FormErrorBoundary**: Erros em formulários

### Error Types
```typescript
export class BusinessError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'BusinessError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
```

### Toast Notifications
- Sucesso: Verde com ícone de check
- Erro: Vermelho com ícone de alerta
- Aviso: Amarelo com ícone de atenção
- Info: Azul com ícone de informação

## Testing Strategy

### Unit Tests
- **Components**: Testing Library + Jest
- **Hooks**: Testing Library Hooks
- **Utils**: Jest para funções utilitárias
- **Validations**: Testes dos schemas Zod

### Integration Tests
- **API Routes**: Testes das rotas de API
- **Server Actions**: Testes das ações do servidor
- **Database**: Testes com banco de teste

### E2E Tests
- **Playwright**: Fluxos críticos
  - Criar produto → Registrar compra → Venda → Recebimento
  - Dashboard com KPIs
  - Relatórios e exportações

### Performance Tests
- **Lighthouse**: Métricas de performance
- **Bundle Analyzer**: Análise do bundle
- **Database**: Queries com EXPLAIN ANALYZE

## UI/UX Design System

### Theme Configuration (Tailwind)
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          900: '#1e3a8a',
        },
        gray: {
          50: '#f9fafb',
          900: '#111827',
        }
      },
      borderRadius: {
        '2xl': '1rem',
      }
    }
  }
}
```

### Component Patterns
- **Consistent Spacing**: 4px grid system
- **Typography**: Inter font family
- **Icons**: Lucide React icons
- **Shadows**: Subtle drop shadows
- **Borders**: Thin borders (1px)
- **Corners**: Rounded 2xl (1rem)

### Responsive Design
- **Mobile First**: Design responsivo
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Tables**: Scroll horizontal em mobile
- **Sidebar**: Collapsible em mobile

### Accessibility
- **ARIA Labels**: Todos os componentes interativos
- **Keyboard Navigation**: Tab order lógico
- **Color Contrast**: WCAG AA compliance
- **Screen Readers**: Semantic HTML
- **Focus States**: Visíveis e consistentes