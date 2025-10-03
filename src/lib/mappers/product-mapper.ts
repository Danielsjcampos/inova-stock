import { TccSenaiProduct, Product, ProductFormData } from '@/types/tcc-senai';

/**
 * Converte um valor string para número, retornando 0 se inválido
 */
function parseNumber(value: string | null): number {
  if (!value) return 0;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Converte um valor string para inteiro, retornando 0 se inválido
 */
function parseInt(value: string | null): number {
  if (!value) return 0;
  const parsed = Number.parseInt(value, 10);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Mapeia um produto da tabela tcc-senai para a interface normalizada do sistema
 */
export function mapTccSenaiToProduct(tccProduct: TccSenaiProduct): Product {
  return {
    id: tccProduct.id,
    sku: tccProduct.sku || '',
    name: tccProduct.desc_item || '',
    category: tccProduct.categoria || undefined,
    brand: tccProduct.marca || undefined,
    supplier: tccProduct.fornecedor || undefined,
    unit: tccProduct.unidade || 'UN',
    price: parseNumber(tccProduct.valor),
    initialStock: parseInt(tccProduct.qt_inicial),
    stockIn: parseInt(tccProduct.entrada),
    stockOut: parseInt(tccProduct.saida),
    minStock: parseInt(tccProduct.estoque_mini),
    currentStock: parseInt(tccProduct.estoque_atual),
    totalCost: parseNumber(tccProduct.Custo_total),
    createdAt: tccProduct.created_at
  };
}

/**
 * Mapeia dados do formulário para a estrutura da tabela tcc-senai
 */
export function mapProductToTccSenai(product: Partial<ProductFormData>): Partial<TccSenaiProduct> {
  return {
    sku: product.sku,
    desc_item: product.name,
    categoria: product.category,
    marca: product.brand,
    fornecedor: product.supplier,
    unidade: product.unit,
    valor: product.price?.toString(),
    qt_inicial: product.initialStock?.toString(),
    entrada: '0', // Inicializar com 0
    saida: '0', // Inicializar com 0
    estoque_mini: product.minStock?.toString(),
    estoque_atual: product.initialStock?.toString(), // Estoque atual = inicial no cadastro
    Custo_total: product.totalCost?.toString()
  };
}

/**
 * Mapeia um produto normalizado para atualização na tabela tcc-senai
 */
export function mapProductUpdateToTccSenai(product: Partial<Product>): Partial<TccSenaiProduct> {
  const mapped: Partial<TccSenaiProduct> = {};
  
  if (product.sku !== undefined) mapped.sku = product.sku;
  if (product.name !== undefined) mapped.desc_item = product.name;
  if (product.category !== undefined) mapped.categoria = product.category;
  if (product.brand !== undefined) mapped.marca = product.brand;
  if (product.supplier !== undefined) mapped.fornecedor = product.supplier;
  if (product.unit !== undefined) mapped.unidade = product.unit;
  if (product.price !== undefined) mapped.valor = product.price.toString();
  if (product.initialStock !== undefined) mapped.qt_inicial = product.initialStock.toString();
  if (product.stockIn !== undefined) mapped.entrada = product.stockIn.toString();
  if (product.stockOut !== undefined) mapped.saida = product.stockOut.toString();
  if (product.minStock !== undefined) mapped.estoque_mini = product.minStock.toString();
  if (product.currentStock !== undefined) mapped.estoque_atual = product.currentStock.toString();
  if (product.totalCost !== undefined) mapped.Custo_total = product.totalCost.toString();
  
  return mapped;
}

/**
 * Mapeia uma lista de produtos da tabela tcc-senai
 */
export function mapTccSenaiProductList(tccProducts: TccSenaiProduct[]): Product[] {
  return tccProducts.map(mapTccSenaiToProduct);
}

/**
 * Calcula estatísticas de uma lista de produtos
 */
export function calculateProductStats(products: Product[]): {
  totalProducts: number;
  totalValue: number;
  lowStockCount: number;
  categories: string[];
  brands: string[];
  suppliers: string[];
} {
  const categories = new Set<string>();
  const brands = new Set<string>();
  const suppliers = new Set<string>();
  
  let totalValue = 0;
  let lowStockCount = 0;
  
  products.forEach(product => {
    // Calcular valor total do estoque
    totalValue += product.currentStock * product.totalCost;
    
    // Contar produtos com estoque baixo
    if (product.currentStock <= product.minStock) {
      lowStockCount++;
    }
    
    // Coletar categorias, marcas e fornecedores únicos
    if (product.category) categories.add(product.category);
    if (product.brand) brands.add(product.brand);
    if (product.supplier) suppliers.add(product.supplier);
  });
  
  return {
    totalProducts: products.length,
    totalValue,
    lowStockCount,
    categories: Array.from(categories).sort(),
    brands: Array.from(brands).sort(),
    suppliers: Array.from(suppliers).sort()
  };
}

/**
 * Valida se um produto da tabela tcc-senai tem dados mínimos necessários
 */
export function validateTccSenaiProduct(product: Partial<TccSenaiProduct>): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (!product.sku || product.sku.trim() === '') {
    errors.push('SKU é obrigatório');
  }
  
  if (!product.desc_item || product.desc_item.trim() === '') {
    errors.push('Descrição do item é obrigatória');
  }
  
  if (product.valor && isNaN(parseFloat(product.valor))) {
    errors.push('Valor deve ser um número válido');
  }
  
  if (product.qt_inicial && isNaN(parseInt(product.qt_inicial))) {
    errors.push('Quantidade inicial deve ser um número válido');
  }
  
  if (product.estoque_mini && isNaN(parseInt(product.estoque_mini))) {
    errors.push('Estoque mínimo deve ser um número válido');
  }
  
  if (product.estoque_atual && isNaN(parseInt(product.estoque_atual))) {
    errors.push('Estoque atual deve ser um número válido');
  }
  
  if (product.Custo_total && isNaN(parseFloat(product.Custo_total))) {
    errors.push('Custo total deve ser um número válido');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}