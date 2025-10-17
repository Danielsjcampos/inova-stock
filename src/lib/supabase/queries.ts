import { supabase } from './client';
import { Database } from '@/types/database';
import { TccSenaiProduct, Product, ProductFilters } from '@/types/tcc-senai';
import { mapTccSenaiToProduct, mapTccSenaiProductList, mapProductToTccSenai, mapProductUpdateToTccSenai } from '@/lib/mappers/product-mapper';
import { handleSupabaseError, ProductNotFoundError, DuplicateSkuError, InsufficientStockError } from '@/lib/errors/tcc-senai-errors';

type Tables = Database['public']['Tables'];
type Views = Database['public']['Views'];

// Queries para Produtos
export async function getProducts(filters?: ProductFilters) {
  try {
    let query = supabase
      .from('tcc-senai')
      .select('*');

    // Apply filters usando nomes corretos dos campos
    if (filters?.category) {
      query = query.eq('categoria', filters.category);
    }
    
    if (filters?.brand) {
      query = query.eq('marca', filters.brand);
    }
    
    if (filters?.supplier) {
      query = query.eq('fornecedor', filters.supplier);
    }
    
    if (filters?.lowStock) {
      // Comparar estoque_atual com estoque_mini (convertendo para int)
      query = query.filter('estoque_atual::int', 'lte', 'estoque_mini::int');
    }
    
    if (filters?.search) {
      query = query.or(`sku.ilike.%${filters.search}%,desc_item.ilike.%${filters.search}%`);
    }
    
    const { data, error } = await query.order('desc_item');
      
    if (error) throw handleSupabaseError(error, 'getProducts');
    
    return mapTccSenaiProductList(data || []);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getProducts');
  }
}

export async function getProductCategories() {
  try {
    const { data, error } = await supabase
      .from('tcc-senai')
      .select('categoria')
      .not('categoria', 'is', null)
      .order('categoria');
      
    if (error) throw handleSupabaseError(error, 'getProductCategories');
    
    // Return unique categories
    const categoriesSet = new Set<string>();
    for (const item of data ?? []) {
      if (item.categoria) {
        categoriesSet.add(item.categoria);
      }
    }
    return Array.from(categoriesSet);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getProductCategories');
  }
}

export async function getProductBrands() {
  try {
    const { data, error } = await supabase
      .from('tcc-senai')
      .select('marca')
      .not('marca', 'is', null)
      .order('marca');
      
    if (error) throw handleSupabaseError(error, 'getProductBrands');
    
    // Return unique brands
    const brandsSet = new Set<string>();
    for (const item of data ?? []) {
      if (item.marca) {
        brandsSet.add(item.marca);
      }
    }
    return Array.from(brandsSet);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getProductBrands');
  }
}

export async function getProductById(id: number): Promise<Product> {
  try {
    const { data, error } = await supabase
      .from('tcc-senai')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        throw new ProductNotFoundError(id);
      }
      throw handleSupabaseError(error, 'getProductById');
    }
    
    return mapTccSenaiToProduct(data);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getProductById');
  }
}

export async function getProductsBySku(sku: string): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('tcc-senai')
      .select('*')
      .ilike('sku', `%${sku}%`);
      
    if (error) throw handleSupabaseError(error, 'getProductsBySku');
    
    return mapTccSenaiProductList(data || []);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getProductsBySku');
  }
}

export async function getLowStockProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('tcc-senai')
      .select('*')
      .filter('estoque_atual::int', 'lte', 'estoque_mini::int')
      .order('estoque_atual::int');
      
    if (error) throw handleSupabaseError(error, 'getLowStockProducts');
    
    return mapTccSenaiProductList(data || []);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getLowStockProducts');
  }
}

// CRUD Operations for Products
export async function createProduct(productData: Partial<Product>): Promise<Product> {
  try {
    const tccData = mapProductToTccSenai(productData);
    
    const { data, error } = await supabase
      .from('tcc-senai')
      .insert(tccData)
      .select()
      .single();
      
    if (error) throw handleSupabaseError(error, 'createProduct');
    
    return mapTccSenaiToProduct(data);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'createProduct');
  }
}

export async function updateProduct(id: number, productData: Partial<Product>): Promise<Product> {
  try {
    const tccData = mapProductUpdateToTccSenai(productData);
    
    const { data, error } = await supabase
      .from('tcc-senai')
      .update(tccData)
      .eq('id', id)
      .select()
      .single();
      
    if (error) {
      if (error.code === 'PGRST116') {
        throw new ProductNotFoundError(id);
      }
      throw handleSupabaseError(error, 'updateProduct');
    }
    
    return mapTccSenaiToProduct(data);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'updateProduct');
  }
}

export async function deleteProduct(id: number): Promise<void> {
  try {
    const { error } = await supabase
      .from('tcc-senai')
      .delete()
      .eq('id', id);
      
    if (error) throw handleSupabaseError(error, 'deleteProduct');
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'deleteProduct');
  }
}

export async function getProductSuppliers(): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from('tcc-senai')
      .select('fornecedor')
      .not('fornecedor', 'is', null)
      .order('fornecedor');
      
    if (error) throw handleSupabaseError(error, 'getProductSuppliers');
    
    // Return unique suppliers
    const suppliersSet = new Set<string>();
    for (const item of data ?? []) {
      if (item.fornecedor) {
        suppliersSet.add(item.fornecedor);
      }
    }
    return Array.from(suppliersSet);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getProductSuppliers');
  }
}

// Stock Control Functions
export async function updateStock(id: number, stockChange: {
  type: 'in' | 'out' | 'adjust';
  quantity: number;
  reason?: string;
}): Promise<Product> {
  try {
    // Buscar produto atual
    const { data: currentProduct, error: fetchError } = await supabase
      .from('tcc-senai')
      .select('*')
      .eq('id', id)
      .single();
      
    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        throw new ProductNotFoundError(id);
      }
      throw handleSupabaseError(fetchError, 'updateStock - fetch');
    }
    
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
        if (newCurrentStock < stockChange.quantity) {
          throw new InsufficientStockError(newCurrentStock, stockChange.quantity, current.name);
        }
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
      
    if (error) throw handleSupabaseError(error, 'updateStock - update');
    
    return mapTccSenaiToProduct(data);
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'updateStock');
  }
}

export async function getStockAlerts(): Promise<{
  lowStock: Product[];
  outOfStock: Product[];
  overStock: Product[];
}> {
  try {
    const { data: allProducts, error } = await supabase
      .from('tcc-senai')
      .select('*');
      
    if (error) throw handleSupabaseError(error, 'getStockAlerts');
    
    const products = mapTccSenaiProductList(allProducts || []);
    
    const lowStock = products.filter(p => 
      p.currentStock > 0 && p.currentStock <= p.minStock
    );
    
    const outOfStock = products.filter(p => p.currentStock === 0);
    
    const overStock = products.filter(p => 
      p.minStock > 0 && p.currentStock > (p.minStock * 5) // Considera excesso quando > 5x o mínimo
    );
    
    return {
      lowStock,
      outOfStock,
      overStock
    };
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getStockAlerts');
  }
}

export async function getStockMovementHistory(productId?: number): Promise<{
  productId: number;
  productName: string;
  movements: Array<{
    date: string;
    type: 'in' | 'out' | 'adjust';
    quantity: number;
    balance: number;
    reason?: string;
  }>;
}[]> {
  // Por enquanto, retornar dados simulados baseados nos campos entrada/saida
  // Em uma implementação futura, seria necessário criar uma tabela de histórico
  try {
    let query = supabase.from('tcc-senai').select('*');
    
    if (productId) {
      query = query.eq('id', productId);
    }
    
    const { data, error } = await query;
    
    if (error) throw handleSupabaseError(error, 'getStockMovementHistory');
    
    return (data || []).map(product => ({
      productId: product.id,
      productName: product.desc_item || 'Produto sem nome',
      movements: [
        // Simular movimentações baseadas nos campos entrada/saida
        ...(parseInt(product.entrada || '0') > 0 ? [{
          date: product.created_at,
          type: 'in' as const,
          quantity: parseInt(product.entrada || '0'),
          balance: parseInt(product.estoque_atual || '0'),
          reason: 'Entrada de estoque'
        }] : []),
        ...(parseInt(product.saida || '0') > 0 ? [{
          date: product.created_at,
          type: 'out' as const,
          quantity: parseInt(product.saida || '0'),
          balance: parseInt(product.estoque_atual || '0'),
          reason: 'Saída de estoque'
        }] : [])
      ]
    }));
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'getStockMovementHistory');
  }
}

export async function calculateStockTurnover(productId?: number): Promise<{
  productId: number;
  productName: string;
  turnoverRate: number;
  averageStock: number;
  salesVelocity: number;
  daysOfStock: number;
}[]> {
  try {
    let query = supabase.from('tcc-senai').select('*');
    
    if (productId) {
      query = query.eq('id', productId);
    }
    
    const { data, error } = await query;
    
    if (error) throw handleSupabaseError(error, 'calculateStockTurnover');
    
    return (data || []).map(product => {
      const currentStock = parseInt(product.estoque_atual || '0');
      const stockOut = parseInt(product.saida || '0');
      const initialStock = parseInt(product.qt_inicial || '0');
      
      // Cálculos básicos de giro (podem ser refinados com dados históricos)
      const averageStock = (initialStock + currentStock) / 2;
      const turnoverRate = averageStock > 0 ? stockOut / averageStock : 0;
      const salesVelocity = stockOut / 30; // Assumindo 30 dias
      const daysOfStock = salesVelocity > 0 ? currentStock / salesVelocity : 999;
      
      return {
        productId: product.id,
        productName: product.desc_item || 'Produto sem nome',
        turnoverRate,
        averageStock,
        salesVelocity,
        daysOfStock: Math.round(daysOfStock)
      };
    });
  } catch (error: any) {
    if (error.name?.includes('TccSenai')) throw error;
    throw handleSupabaseError(error, 'calculateStockTurnover');
  }
}

// Queries para Clientes
export async function getCustomers() {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .order('name');
    
  if (error) throw error;
  return data;
}

export async function getCustomerById(id: string) {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', id)
    .single();
    
  if (error) throw error;
  return data;
}

// Queries para Fornecedores
export async function getSuppliers() {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .order('name');
    
  if (error) throw error;
  return data;
}

export async function getSupplierById(id: string) {
  const { data, error } = await supabase
    .from('suppliers')
    .select('*')
    .eq('id', id)
    .single();
    
  if (error) throw error;
  return data;
}

// Queries para Movimentações de Estoque
export async function getStockMovesByProduct(productId: string) {
  const { data, error } = await supabase
    .from('stock_moves')
    .select(`
      *,
      products (name, sku)
    `)
    .eq('product_id', productId)
    .order('created_at', { ascending: false });
    
  if (error) throw error;
  return data;
}

export async function getStockMoves() {
  try {
    // Primeiro tenta buscar da tabela stock_moves se existir
    const { data: stockMovesData, error: stockMovesError } = await supabase
      .from('stock_moves')
      .select(`
        *,
        products (name, sku, unit)
      `)
      .order('created_at', { ascending: false })
      .limit(100);
    
    if (!stockMovesError && stockMovesData) {
      return stockMovesData;
    }

    // Se não existir tabela stock_moves, simular movimentações baseadas na tabela tcc-senai
    const { data: products, error: productsError } = await supabase
      .from('tcc-senai')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(50);

    if (productsError) {
      console.error('Erro ao buscar produtos para movimentações:', productsError);
      return [];
    }

    if (!products) return [];

    // Simular movimentações baseadas nos dados dos produtos
    const simulatedMoves = products.flatMap(product => {
      const moves = [];
      const entrada = parseInt(product.entrada || '0');
      const saida = parseInt(product.saida || '0');

      if (entrada > 0) {
        moves.push({
          id: `in_${product.id}`,
          kind: 'in' as const,
          quantity: entrada,
          unit_cost: parseFloat(product.Custo_total || '0'),
          reference: `EST-${product.id}`,
          notes: `Entrada de estoque - ${product.desc_item}`,
          created_at: product.created_at || new Date().toISOString(),
          products: {
            name: product.desc_item || 'Produto sem nome',
            sku: product.sku || 'N/A',
            unit: 'UN'
          }
        });
      }

      if (saida > 0) {
        moves.push({
          id: `out_${product.id}`,
          kind: 'out' as const,
          quantity: saida,
          unit_cost: parseFloat(product.Custo_total || '0'),
          reference: `VND-${product.id}`,
          notes: `Saída por venda - ${product.desc_item}`,
          created_at: product.updated_at || new Date().toISOString(),
          products: {
            name: product.desc_item || 'Produto sem nome',
            sku: product.sku || 'N/A',
            unit: 'UN'
          }
        });
      }

      return moves;
    });

    return simulatedMoves.sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  } catch (error) {
    console.error('Erro ao buscar movimentações de estoque:', error);
    return [];
  }
}

export async function getStockSummary() {
  try {
    // Buscar todos os produtos da tabela tcc-senai
    const { data: products, error } = await supabase
      .from('tcc-senai')
      .select('estoque_atual, estoque_mini, Custo_total, saida, entrada');
    
    if (error) {
      console.error('Erro ao buscar produtos para resumo:', error);
      return {
        totalProducts: 0,
        totalValue: 0,
        lowStockCount: 0,
        recentMovesCount: 0
      };
    }

    if (!products || products.length === 0) {
      return {
        totalProducts: 0,
        totalValue: 0,
        lowStockCount: 0,
        recentMovesCount: 0
      };
    }
    
    const totalProducts = products.length;
    
    // Calcular valor total do estoque
    const totalValue = products.reduce((sum, p) => {
      const stock = parseInt(p.estoque_atual || '0');
      const cost = parseFloat(p.Custo_total || '0');
      return sum + (stock * cost);
    }, 0);
    
    // Contar produtos com estoque baixo
    const lowStockCount = products.filter(p => {
      const current = parseInt(p.estoque_atual || '0');
      const minimum = parseInt(p.estoque_mini || '0');
      return current > 0 && current <= minimum;
    }).length;
    
    // Contar movimentações recentes (baseado em entradas e saídas)
    const recentMovesCount = products.reduce((sum, p) => {
      const entradas = parseInt(p.entrada || '0');
      const saidas = parseInt(p.saida || '0');
      return sum + entradas + saidas;
    }, 0);
    
    return {
      totalProducts,
      totalValue,
      lowStockCount,
      recentMovesCount
    };
  } catch (error: any) {
    console.error('Erro na função getStockSummary:', error);
    return {
      totalProducts: 0,
      totalValue: 0,
      lowStockCount: 0,
      recentMovesCount: 0
    };
  }
}

// Queries para Faturas (AR) - usando dados simulados até as tabelas serem criadas
export async function getARInvoices() {
  try {
    // Tentar buscar da view primeiro
    const { data, error } = await supabase
      .from('ar_invoices_view')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      return data;
    }

    // Se a view não existir, tentar buscar da tabela principal
    const { data: invoicesData, error: invoicesError } = await supabase
      .from('ar_invoices')
      .select(`
        *,
        customers (name, document, email)
      `)
      .order('created_at', { ascending: false });

    if (!invoicesError && invoicesData) {
      // Mapear para o formato esperado pela view
      return invoicesData.map(invoice => ({
        ...invoice,
        customer_name: invoice.customers?.name || 'Cliente não encontrado',
        customer_document: invoice.customers?.document || null,
        paid_amount: 0, // Calcular baseado em recebimentos se necessário
        balance: invoice.total_amount // Assumir que o saldo é o valor total
      }));
    }

    // Se não existir nenhuma tabela, retornar dados simulados
    console.warn('Tabelas de faturamento não encontradas, retornando dados simulados');
    return [
      {
        id: '1',
        customer_id: '1',
        invoice_number: 'FAT-001',
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'open' as const,
        total_amount: 1500.00,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        customer_name: 'Cliente Exemplo',
        customer_document: '123.456.789-00',
        paid_amount: 0,
        balance: 1500.00
      }
    ];
  } catch (error) {
    console.error('Erro ao buscar faturas:', error);
    return [];
  }
}

export async function getBills() {
  try {
    // Tentar buscar da view primeiro
    const { data, error } = await supabase
      .from('ap_bills_view')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      return data;
    }

    // Se a view não existir, tentar buscar da tabela principal
    const { data: billsData, error: billsError } = await supabase
      .from('ap_bills')
      .select(`
        *,
        suppliers (name, document, email)
      `)
      .order('created_at', { ascending: false });

    if (!billsError && billsData) {
      // Mapear para o formato esperado pela view
      return billsData.map(bill => ({
        ...bill,
        supplier_name: bill.suppliers?.name || 'Fornecedor não encontrado',
        supplier_document: bill.suppliers?.document || null,
        paid_amount: 0, // Calcular baseado em pagamentos se necessário
        balance: bill.total_amount // Assumir que o saldo é o valor total
      }));
    }

    // Se não existir nenhuma tabela, retornar dados simulados
    console.warn('Tabelas de contas a pagar não encontradas, retornando dados simulados');
    return [
      {
        id: '1',
        supplier_id: '1',
        bill_number: 'COMP-001',
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'open' as const,
        total_amount: 2500.00,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        supplier_name: 'Fornecedor Exemplo',
        supplier_document: '12.345.678/0001-90',
        paid_amount: 0,
        balance: 2500.00
      }
    ];
  } catch (error) {
    console.error('Erro ao buscar contas a pagar:', error);
    return [];
  }
}

export async function getBillsSummary() {
  try {
    const bills = await getBills();
    
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`;
    
    const openBills = bills.filter(bill => bill.status === 'open');
    const overdueBills = bills.filter(bill => bill.status === 'open' && bill.due_date < today);
    const paidThisMonth = bills.filter(bill => bill.status === 'paid' && bill.updated_at >= thisMonth);
    
    const totalOpen = openBills.reduce((sum, bill) => sum + bill.total_amount, 0);
    const totalPaidThisMonth = paidThisMonth.reduce((sum, bill) => sum + bill.total_amount, 0);
    
    return {
      totalBills: bills.length,
      totalAmount: totalOpen + totalPaidThisMonth,
      openAmount: totalOpen,
      paidAmount: totalPaidThisMonth,
      overdueCount: overdueBills.length
    };
  } catch (error) {
    console.error('Erro ao calcular resumo de contas:', error);
    return {
      totalBills: 0,
      totalAmount: 0,
      openAmount: 0,
      paidAmount: 0,
      overdueCount: 0
    };
  }
}

export async function getARInvoiceById(id: string) {
  const { data, error } = await supabase
    .from('ar_invoices')
    .select(`
      *,
      customers (name, document, email),
      ar_invoice_items (
        *,
        products (name, sku, unit)
      )
    `)
    .eq('id', id)
    .single();
    
  if (error) throw error;
  return data;
}

export async function getOpenARInvoices() {
  const { data, error } = await supabase
    .from('ar_invoices_view')
    .select('*')
    .eq('status', 'open')
    .gt('balance', 0)
    .order('due_date');
    
  if (error) throw error;
  return data;
}

// Queries para Contas a Pagar (AP)
export async function getAPBills() {
  const { data, error } = await supabase
    .from('ap_bills_view')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) throw error;
  return data;
}

export async function getAPBillById(id: string) {
  const { data, error } = await supabase
    .from('ap_bills')
    .select(`
      *,
      suppliers (name, document, email),
      ap_bill_items (
        *,
        products (name, sku, unit)
      )
    `)
    .eq('id', id)
    .single();
    
  if (error) throw error;
  return data;
}

export async function getOpenAPBills() {
  const { data, error } = await supabase
    .from('ap_bills_view')
    .select('*')
    .eq('status', 'open')
    .gt('balance', 0)
    .order('due_date');
    
  if (error) throw error;
  return data;
}

// Queries para Dashboard
export async function getDashboardData() {
  return {
    kpis: {
      revenue: 45000,
      revenueChange: 12.5,
      sales: 156,
      salesChange: 8.3,
      stockItems: 1250,
      stockValue: 125000,
      openInvoices: 23,
      openBills: 8,
    },
    alerts: [
      {
        id: 'stock-low',
        type: 'stock_low' as const,
        title: 'Produtos com estoque baixo',
        description: '5 itens estao abaixo do nivel minimo',
        severity: 'medium' as const,
        count: 5,
      },
      {
        id: 'overdue-invoice',
        type: 'overdue_invoice' as const,
        title: 'Faturas em atraso',
        description: '3 faturas venceram e aguardam pagamento',
        severity: 'high' as const,
        count: 3,
      },
    ],
    salesChart: [
      { date: 'Jul/24', sales: 89, revenue: 32000 },
      { date: 'Ago/24', sales: 102, revenue: 38000 },
      { date: 'Set/24', sales: 95, revenue: 35000 },
      { date: 'Out/24', sales: 118, revenue: 42000 },
      { date: 'Nov/24', sales: 108, revenue: 39000 },
      { date: 'Dez/24', sales: 156, revenue: 45000 },
    ],
    financialStatus: {
      receivables: [
        { name: 'Em dia', value: 25000, color: '#22c55e', count: 15 },
        { name: 'Vencendo', value: 8000, color: '#f59e0b', count: 5 },
        { name: 'Vencidas', value: 3000, color: '#ef4444', count: 3 },
      ],
      payables: [
        { name: 'Em dia', value: 15000, color: '#22c55e', count: 8 },
        { name: 'Vencendo', value: 5000, color: '#f59e0b', count: 3 },
        { name: 'Vencidas', value: 2000, color: '#ef4444', count: 2 },
      ],
      summary: {
        totalReceivables: 36000,
        totalPayables: 22000,
        netFlow: 14000,
      },
    },
    topProducts: [
      { name: 'Smartphone Galaxy A54', sales: 45, revenue: 45000, category: 'Eletronicos' },
      { name: 'Notebook Dell Inspiron', sales: 18, revenue: 32400, category: 'Informatica' },
      { name: 'Mouse Gamer RGB', sales: 120, revenue: 12000, category: 'Acessorios' },
      { name: 'Teclado Mecanico', sales: 50, revenue: 8500, category: 'Acessorios' },
      { name: 'Monitor 24" Full HD', sales: 12, revenue: 7200, category: 'Monitores' },
    ],
  };
}

// Busca Global
export async function globalSearch(query: string) {
  const searchTerm = `%${query}%`;
  
  const results = [];

  try {
    // Buscar produtos na tabela tcc-senai
    const { data: products } = await supabase
      .from('tcc-senai')
      .select('id, desc_item, sku, categoria')
      .or(`desc_item.ilike.${searchTerm},sku.ilike.${searchTerm}`)
      .limit(10);

    if (products) {
      results.push(...products.map(product => ({
        id: product.id,
        type: 'product' as const,
        title: product.desc_item || 'Produto sem nome',
        subtitle: `SKU: ${product.sku || 'N/A'} | Categoria: ${product.categoria || 'N/A'}`,
        url: `/produtos/${product.id}`
      })));
    }

    // Buscar clientes
    const { data: customers } = await supabase
      .from('customers')
      .select('id, name, email, document')
      .or(`name.ilike.${searchTerm},email.ilike.${searchTerm},document.ilike.${searchTerm}`)
      .limit(10);

    if (customers) {
      results.push(...customers.map(customer => ({
        id: customer.id,
        type: 'customer' as const,
        title: customer.name,
        subtitle: `${customer.email || ''} | ${customer.document || ''}`,
        url: `/clientes/${customer.id}`
      })));
    }

    // Buscar fornecedores
    const { data: suppliers } = await supabase
      .from('suppliers')
      .select('id, name, email, document')
      .or(`name.ilike.${searchTerm},email.ilike.${searchTerm},document.ilike.${searchTerm}`)
      .limit(10);

    if (suppliers) {
      results.push(...suppliers.map(supplier => ({
        id: supplier.id,
        type: 'supplier' as const,
        title: supplier.name,
        subtitle: `${supplier.email || ''} | ${supplier.document || ''}`,
        url: `/fornecedores/${supplier.id}`
      })));
    }

    // Buscar faturas
    const { data: invoices } = await supabase
      .from('ar_invoices_view')
      .select('id, invoice_number, customer_name, total_amount')
      .or(`invoice_number.ilike.${searchTerm},customer_name.ilike.${searchTerm}`)
      .limit(10);

    if (invoices) {
      results.push(...invoices.map(invoice => ({
        id: invoice.id,
        type: 'invoice' as const,
        title: `Fatura ${invoice.invoice_number}`,
        subtitle: `Cliente: ${invoice.customer_name} | ${new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(invoice.total_amount || 0)}`,
        url: `/faturamento/${invoice.id}`
      })));
    }

    // Buscar contas a pagar
    const { data: bills } = await supabase
      .from('ap_bills_view')
      .select('id, bill_number, supplier_name, total_amount')
      .or(`bill_number.ilike.${searchTerm},supplier_name.ilike.${searchTerm}`)
      .limit(10);

    if (bills) {
      results.push(...bills.map(bill => ({
        id: bill.id,
        type: 'bill' as const,
        title: `Conta ${bill.bill_number || 'S/N'}`,
        subtitle: `Fornecedor: ${bill.supplier_name} | ${new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(bill.total_amount || 0)}`,
        url: `/financeiro/${bill.id}`
      })));
    }

  } catch (error) {
    console.error('Global search error:', error);
  }

  return results;
}
