// Interface para a estrutura exata da tabela tcc-senai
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

// Interface para criação/edição de produtos
export interface ProductFormData {
  sku: string;
  name: string;
  category?: string;
  brand?: string;
  supplier?: string;
  unit: string;
  price: number;
  initialStock: number;
  minStock: number;
  totalCost: number;
}

// Interface para movimentação de estoque
export interface StockMovement {
  type: 'in' | 'out' | 'adjust';
  quantity: number;
  reason?: string;
}

// Interface para filtros de produtos
export interface ProductFilters {
  category?: string;
  brand?: string;
  supplier?: string;
  lowStock?: boolean;
  search?: string;
}

// Interface para estatísticas de produtos
export interface ProductStats {
  totalProducts: number;
  totalValue: number;
  lowStockCount: number;
  categories: string[];
  brands: string[];
  suppliers: string[];
}