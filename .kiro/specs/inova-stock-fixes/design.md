# Design Document

## Overview

Este documento detalha o design para corrigir problemas específicos do sistema Inova-Stock e implementar a integração completa com a tabela `tcc-senai`. O sistema atual já possui uma base sólida com Next.js 14, mas precisa de correções no fluxo de autenticação, integração adequada com a estrutura de dados existente, e personalização da marca.

### Problemas Identificados
1. **Redirecionamento após login**: O middleware atual usa cookies simples em vez da autenticação do Supabase
2. **Integração parcial com tcc-senai**: Algumas queries já apontam para a tabela, mas há inconsistências
3. **Mapeamento de campos**: Necessário mapear corretamente os campos da tabela `tcc-senai` para o sistema
4. **Branding**: Sistema precisa refletir a identidade "Inova-Stock"

### Stack Tecnológica Atual
- **Frontend**: Next.js 14+ (App Router), React 18+, TypeScript
- **Styling**: Tailwind CSS com tema escuro
- **Backend**: Supabase (PostgreSQL + Auth)
- **Estado**: React Server Components + Client Components

## Architecture

### Estrutura da Tabela tcc-senai (Baseada na Imagem)

```sql
CREATE TABLE "tcc-senai" (
  id INT8 PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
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
  Custo_total TEXT
);
```

### Mapeamento de Campos

| Campo Sistema | Campo tcc-senai | Tipo | Descrição |
|---------------|-----------------|------|-----------|
| id | id | number | Identificador único |
| sku | sku | string | Código do produto |
| name | desc_item | string | Descrição/nome do produto |
| category | categoria | string | Categoria do produto |
| brand | marca | string | Marca do produto |
| supplier | fornecedor | string | Fornecedor |
| unit | unidade | string | Unidade de medida |
| price | valor | number | Preço de venda |
| initial_stock | qt_inicial | number | Quantidade inicial |
| stock_in | entrada | number | Entradas de estoque |
| stock_out | saida | number | Saídas de estoque |
| min_stock | estoque_mini | number | Estoque mínimo |
| current_stock | estoque_atual | number | Estoque atual |
| total_cost | Custo_total | number | Custo total |
| created_at | created_at | timestamp | Data de criação |

### Correções de Autenticação

#### Problema Atual
O middleware usa cookies simples (`isLoggedIn`) em vez da sessão do Supabase, causando problemas de redirecionamento.

#### Solução Proposta
```typescript
// middleware.ts - Versão corrigida
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  
  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Rotas protegidas
  const protectedRoutes = [
    '/dashboard',
    '/produtos',
    '/clientes',
    '/fornecedores',
    '/estoque',
    '/faturamento',
    '/financeiro',
    '/relatorios',
    '/configuracoes',
    '/busca'
  ]

  const isProtectedRoute = protectedRoutes.some(route => 
    req.nextUrl.pathname.startsWith(route)
  )

  // Redirecionar para login se não autenticado
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Redirecionar para dashboard se já logado e tentando acessar login
  if (req.nextUrl.pathname === '/login' && session) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Redirecionar root para dashboard se logado
  if (req.nextUrl.pathname === '/' && session) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  return res
}
```

## Components and Interfaces

### Correção do Sistema de Tipos

#### Interface para tcc-senai
```typescript
// types/tcc-senai.ts
export interface TccSenaiProduct {
  id: number;
  created_at: string;
  sku: string | null;
  desc_item: string | null;
  categoria: string | null;
  marca: string | null;
  fornecedor: string | null;
  unidade: string | null;
  valor: string | null;
  qt_inicial: string | null;
  entrada: string | null;
  saida: string | null;
  estoque_mini: string | null;
  estoque_atual: string | null;
  Custo_total: string | null;
}

// Interface normalizada para o sistema
export interface Product {
  id: number;
  sku: string;
  name: string;
  category?: string;
  brand?: string;
  supplier?: string;
  unit: string;
  price: number;
  initialStock: number;
  stockIn: number;
  stockOut: number;
  minStock: number;
  currentStock: number;
  totalCost: number;
  createdAt: string;
}
```

#### Funções de Mapeamento
```typescript
// lib/mappers/product-mapper.ts
export function mapTccSenaiToProduct(tccProduct: TccSenaiProduct): Product {
  return {
    id: tccProduct.id,
    sku: tccProduct.sku || '',
    name: tccProduct.desc_item || '',
    category: tccProduct.categoria || undefined,
    brand: tccProduct.marca || undefined,
    supplier: tccProduct.fornecedor || undefined,
    unit: tccProduct.unidade || 'UN',
    price: parseFloat(tccProduct.valor || '0'),
    initialStock: parseInt(tccProduct.qt_inicial || '0'),
    stockIn: parseInt(tccProduct.entrada || '0'),
    stockOut: parseInt(tccProduct.saida || '0'),
    minStock: parseInt(tccProduct.estoque_mini || '0'),
    currentStock: parseInt(tccProduct.estoque_atual || '0'),
    totalCost: parseFloat(tccProduct.Custo_total || '0'),
    createdAt: tccProduct.created_at
  };
}

export function mapProductToTccSenai(product: Partial<Product>): Partial<TccSenaiProduct> {
  return {
    sku: product.sku,
    desc_item: product.name,
    categoria: product.category,
    marca: product.brand,
    fornecedor: product.supplier,
    unidade: product.unit,
    valor: product.price?.toString(),
    qt_inicial: product.initialStock?.toString(),
    entrada: product.stockIn?.toString(),
    saida: product.stockOut?.toString(),
    estoque_mini: product.minStock?.toString(),
    estoque_atual: product.currentStock?.toString(),
    Custo_total: product.totalCost?.toString()
  };
}
```

### Correção das Queries

#### Queries Corrigidas para tcc-senai
```typescript
// lib/supabase/queries.ts - Versão corrigida
export async function getProducts(filters?: {
  category?: string;
  brand?: string;
  lowStock?: string;
}) {
  let query = supabase
    .from('tcc-senai')
    .select('*');

  if (filters?.category) {
    query = query.eq('categoria', filters.category);
  }
  
  if (filters?.brand) {
    query = query.eq('marca', filters.brand);
  }
  
  if (filters?.lowStock === 'true') {
    // Comparar estoque_atual com estoque_mini (ambos como texto)
    query = query.lt('estoque_atual::int', 'estoque_mini::int');
  }
  
  const { data, error } = await query.order('desc_item');
    
  if (error) throw error;
  
  // Mapear para interface normalizada
  return data?.map(mapTccSenaiToProduct) || [];
}

export async function createProduct(productData: Partial<Product>) {
  const tccData = mapProductToTccSenai(productData);
  
  const { data, error } = await supabase
    .from('tcc-senai')
    .insert(tccData)
    .select()
    .single();
    
  if (error) throw error;
  return mapTccSenaiToProduct(data);
}

export async function updateProduct(id: number, productData: Partial<Product>) {
  const tccData = mapProductToTccSenai(productData);
  
  const { data, error } = await supabase
    .from('tcc-senai')
    .update(tccData)
    .eq('id', id)
    .select()
    .single();
    
  if (error) throw error;
  return mapTccSenaiToProduct(data);
}

export async function updateStock(id: number, stockChange: {
  type: 'in' | 'out' | 'adjust';
  quantity: number;
}) {
  // Buscar produto atual
  const { data: currentProduct, error: fetchError } = await supabase
    .from('tcc-senai')
    .select('*')
    .eq('id', id)
    .single();
    
  if (fetchError) throw fetchError;
  
  const current = mapTccSenaiToProduct(currentProduct);
  let newStockIn = current.stockIn;
  let newStockOut = current.stockOut;
  let newCurrentStock = current.currentStock;
  
  switch (stockChange.type) {
    case 'in':
      newStockIn += stockChange.quantity;
      newCurrentStock += stockChange.quantity;
      break;
    case 'out':
      newStockOut += stockChange.quantity;
      newCurrentStock -= stockChange.quantity;
      break;
    case 'adjust':
      newCurrentStock = stockChange.quantity;
      break;
  }
  
  const { data, error } = await supabase
    .from('tcc-senai')
    .update({
      entrada: newStockIn.toString(),
      saida: newStockOut.toString(),
      estoque_atual: newCurrentStock.toString()
    })
    .eq('id', id)
    .select()
    .single();
    
  if (error) throw error;
  return mapTccSenaiToProduct(data);
}
```

## Data Models

### Validação com Zod

```typescript
// lib/validations/product.ts
import { z } from 'zod';

export const productSchema = z.object({
  sku: z.string().min(1, "SKU é obrigatório"),
  name: z.string().min(1, "Nome do produto é obrigatório"),
  category: z.string().optional(),
  brand: z.string().optional(),
  supplier: z.string().optional(),
  unit: z.string().default("UN"),
  price: z.number().min(0, "Preço deve ser positivo"),
  initialStock: z.number().int().min(0, "Estoque inicial deve ser positivo"),
  minStock: z.number().int().min(0, "Estoque mínimo deve ser positivo"),
  totalCost: z.number().min(0, "Custo total deve ser positivo"),
});

export const stockAdjustmentSchema = z.object({
  type: z.enum(['in', 'out', 'adjust']),
  quantity: z.number().int().min(1, "Quantidade deve ser positiva"),
  reason: z.string().optional(),
});
```

## Error Handling

### Tratamento de Erros Específicos

```typescript
// lib/errors/product-errors.ts
export class ProductNotFoundError extends Error {
  constructor(id: number) {
    super(`Produto com ID ${id} não encontrado na tabela tcc-senai`);
    this.name = 'ProductNotFoundError';
  }
}

export class StockInsufficientError extends Error {
  constructor(available: number, requested: number) {
    super(`Estoque insuficiente. Disponível: ${available}, Solicitado: ${requested}`);
    this.name = 'StockInsufficientError';
  }
}

export class DuplicateSkuError extends Error {
  constructor(sku: string) {
    super(`SKU ${sku} já existe na tabela tcc-senai`);
    this.name = 'DuplicateSkuError';
  }
}
```

## Testing Strategy

### Testes de Integração com tcc-senai

```typescript
// __tests__/integration/tcc-senai.test.ts
describe('Integração com tabela tcc-senai', () => {
  test('deve mapear corretamente campos da tabela', () => {
    const tccProduct: TccSenaiProduct = {
      id: 1,
      sku: 'TEST001',
      desc_item: 'Produto Teste',
      categoria: 'Categoria A',
      valor: '29.90',
      estoque_atual: '100',
      // ... outros campos
    };
    
    const mapped = mapTccSenaiToProduct(tccProduct);
    
    expect(mapped.sku).toBe('TEST001');
    expect(mapped.name).toBe('Produto Teste');
    expect(mapped.price).toBe(29.90);
    expect(mapped.currentStock).toBe(100);
  });
  
  test('deve criar produto na tabela tcc-senai', async () => {
    const productData = {
      sku: 'NEW001',
      name: 'Novo Produto',
      price: 19.90,
      currentStock: 50
    };
    
    const created = await createProduct(productData);
    
    expect(created.sku).toBe('NEW001');
    expect(created.name).toBe('Novo Produto');
  });
});
```

## UI/UX Design System

### Personalização da Marca Inova-Stock

#### Configuração do Logo
```typescript
// components/ui/logo.tsx
import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon';
}

export function Logo({ size = 'md', variant = 'full' }: LogoProps) {
  const dimensions = {
    sm: { width: 120, height: 40 },
    md: { width: 180, height: 60 },
    lg: { width: 240, height: 80 }
  };
  
  return (
    <div className="flex items-center gap-2">
      <Image
        src="/images/inova-stock-logo.png"
        alt="Inova-Stock"
        width={dimensions[size].width}
        height={dimensions[size].height}
        className="object-contain"
      />
      {variant === 'full' && (
        <span className="text-xl font-bold text-white">
          Inova-Stock
        </span>
      )}
    </div>
  );
}
```

#### Atualização do Layout Principal
```typescript
// components/layout/sidebar.tsx
import { Logo } from '@/components/ui/logo';

export function Sidebar() {
  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800">
      <div className="p-6 border-b border-gray-800">
        <Logo size="md" variant="full" />
      </div>
      {/* ... resto do sidebar */}
    </aside>
  );
}
```

#### Configuração de Metadados
```typescript
// app/layout.tsx
export const metadata: Metadata = {
  title: {
    template: '%s | Inova-Stock',
    default: 'Inova-Stock - Sistema de Gestão de Estoque'
  },
  description: 'Sistema completo de gestão de estoque e vendas',
  keywords: ['estoque', 'vendas', 'gestão', 'inova-stock'],
};
```

### Componentes de Formulário Atualizados

```typescript
// components/forms/product-form.tsx
export function ProductForm({ product, onSubmit }: ProductFormProps) {
  const form = useForm<Product>({
    resolver: zodResolver(productSchema),
    defaultValues: product || {
      sku: '',
      name: '',
      category: '',
      brand: '',
      supplier: '',
      unit: 'UN',
      price: 0,
      initialStock: 0,
      minStock: 0,
      totalCost: 0
    }
  });
  
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={form.control}
          name="sku"
          render={({ field }) => (
            <FormItem>
              <FormLabel>SKU *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Código do produto" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Produto *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Descrição do item" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* ... outros campos mapeados para tcc-senai */}
      </div>
      
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline">
          Cancelar
        </Button>
        <Button type="submit">
          Salvar Produto
        </Button>
      </div>
    </form>
  );
}
```

## Performance Optimizations

### Otimizações para tcc-senai

```sql
-- Índices recomendados para a tabela tcc-senai
CREATE INDEX IF NOT EXISTS idx_tcc_senai_sku ON "tcc-senai"(sku);
CREATE INDEX IF NOT EXISTS idx_tcc_senai_categoria ON "tcc-senai"(categoria);
CREATE INDEX IF NOT EXISTS idx_tcc_senai_marca ON "tcc-senai"(marca);
CREATE INDEX IF NOT EXISTS idx_tcc_senai_estoque_baixo ON "tcc-senai"(
  CAST(estoque_atual AS INTEGER), 
  CAST(estoque_mini AS INTEGER)
) WHERE CAST(estoque_atual AS INTEGER) <= CAST(estoque_mini AS INTEGER);
```

### Cache de Consultas Frequentes

```typescript
// lib/cache/product-cache.ts
import { unstable_cache } from 'next/cache';

export const getCachedProductCategories = unstable_cache(
  async () => {
    const { data } = await supabase
      .from('tcc-senai')
      .select('categoria')
      .not('categoria', 'is', null);
    
    return [...new Set(data?.map(item => item.categoria).filter(Boolean))];
  },
  ['product-categories'],
  { revalidate: 3600 } // 1 hora
);
```

## Migration Strategy

### Migração de Dados Existentes

```sql
-- Script para migrar dados da tabela products para tcc-senai (se necessário)
INSERT INTO "tcc-senai" (
  sku, desc_item, categoria, marca, unidade, valor, 
  qt_inicial, entrada, saida, estoque_mini, estoque_atual, Custo_total
)
SELECT 
  sku, name, category, brand, unit, price::text,
  stock::text, '0', '0', min_stock::text, stock::text, cost_avg::text
FROM products
WHERE NOT EXISTS (
  SELECT 1 FROM "tcc-senai" t WHERE t.sku = products.sku
);
```

### Backup e Rollback

```typescript
// scripts/backup-tcc-senai.ts
export async function backupTccSenai() {
  const { data, error } = await supabase
    .from('tcc-senai')
    .select('*');
    
  if (error) throw error;
  
  // Salvar backup em arquivo JSON
  const backup = {
    timestamp: new Date().toISOString(),
    data: data
  };
  
  // Implementar salvamento do backup
  return backup;
}
```