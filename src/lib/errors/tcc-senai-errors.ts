// Classe base para erros relacionados à tabela tcc-senai
export class TccSenaiError extends Error {
  constructor(message: string, public code: string) {
    super(message);
    this.name = 'TccSenaiError';
  }
}

// Erro quando produto não é encontrado
export class ProductNotFoundError extends TccSenaiError {
  constructor(id: number) {
    super(`Produto com ID ${id} não encontrado na tabela tcc-senai`, 'PRODUCT_NOT_FOUND');
    this.name = 'ProductNotFoundError';
  }
}

// Erro quando SKU já existe
export class DuplicateSkuError extends TccSenaiError {
  constructor(sku: string) {
    super(`SKU '${sku}' já existe na tabela tcc-senai`, 'DUPLICATE_SKU');
    this.name = 'DuplicateSkuError';
  }
}

// Erro quando estoque é insuficiente
export class InsufficientStockError extends TccSenaiError {
  constructor(available: number, requested: number, productName: string) {
    super(
      `Estoque insuficiente para '${productName}'. Disponível: ${available}, Solicitado: ${requested}`,
      'INSUFFICIENT_STOCK'
    );
    this.name = 'InsufficientStockError';
  }
}

// Erro de validação de dados
export class ValidationError extends TccSenaiError {
  constructor(field: string, message: string) {
    super(`Erro de validação no campo '${field}': ${message}`, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

// Erro de conversão de tipo
export class TypeConversionError extends TccSenaiError {
  constructor(field: string, value: string, expectedType: string) {
    super(
      `Erro ao converter campo '${field}' com valor '${value}' para ${expectedType}`,
      'TYPE_CONVERSION_ERROR'
    );
    this.name = 'TypeConversionError';
  }
}

// Erro de operação de estoque
export class StockOperationError extends TccSenaiError {
  constructor(operation: string, productId: number, reason: string) {
    super(
      `Erro na operação de estoque '${operation}' para produto ID ${productId}: ${reason}`,
      'STOCK_OPERATION_ERROR'
    );
    this.name = 'StockOperationError';
  }
}

// Erro de conexão com banco
export class DatabaseConnectionError extends TccSenaiError {
  constructor(operation: string) {
    super(`Erro de conexão com banco durante operação: ${operation}`, 'DATABASE_CONNECTION_ERROR');
    this.name = 'DatabaseConnectionError';
  }
}

// Erro de permissão
export class PermissionError extends TccSenaiError {
  constructor(operation: string) {
    super(`Permissão negada para operação: ${operation}`, 'PERMISSION_ERROR');
    this.name = 'PermissionError';
  }
}

// Função utilitária para tratar erros do Supabase
export function handleSupabaseError(error: any, context: string): TccSenaiError {
  if (error.code === '23505') {
    // Violação de constraint única (provavelmente SKU duplicado)
    const match = error.message.match(/Key \((\w+)\)=\(([^)]+)\)/);
    if (match && match[1] === 'sku') {
      return new DuplicateSkuError(match[2]);
    }
  }
  
  if (error.code === '23503') {
    // Violação de foreign key
    return new TccSenaiError(`Erro de referência: ${error.message}`, 'FOREIGN_KEY_ERROR');
  }
  
  if (error.code === '42P01') {
    // Tabela não existe
    return new TccSenaiError('Tabela tcc-senai não encontrada', 'TABLE_NOT_FOUND');
  }
  
  if (error.code === '42703') {
    // Coluna não existe
    return new TccSenaiError(`Coluna não encontrada: ${error.message}`, 'COLUMN_NOT_FOUND');
  }
  
  // Erro genérico
  return new TccSenaiError(
    `Erro na operação ${context}: ${error.message}`,
    'GENERIC_ERROR'
  );
}

// Função para verificar se um erro é relacionado ao tcc-senai
export function isTccSenaiError(error: any): error is TccSenaiError {
  return error instanceof TccSenaiError;
}

// Função para obter mensagem de erro amigável
export function getFriendlyErrorMessage(error: TccSenaiError): string {
  switch (error.code) {
    case 'PRODUCT_NOT_FOUND':
      return 'Produto não encontrado. Verifique se o ID está correto.';
    case 'DUPLICATE_SKU':
      return 'Este SKU já está sendo usado por outro produto. Escolha um SKU diferente.';
    case 'INSUFFICIENT_STOCK':
      return 'Estoque insuficiente para realizar esta operação.';
    case 'VALIDATION_ERROR':
      return 'Dados inválidos. Verifique os campos preenchidos.';
    case 'TYPE_CONVERSION_ERROR':
      return 'Erro nos dados fornecidos. Verifique se os números estão no formato correto.';
    case 'STOCK_OPERATION_ERROR':
      return 'Erro ao atualizar estoque. Tente novamente.';
    case 'DATABASE_CONNECTION_ERROR':
      return 'Erro de conexão com o banco de dados. Tente novamente em alguns instantes.';
    case 'PERMISSION_ERROR':
      return 'Você não tem permissão para realizar esta operação.';
    case 'TABLE_NOT_FOUND':
      return 'Tabela de produtos não encontrada. Entre em contato com o suporte.';
    case 'COLUMN_NOT_FOUND':
      return 'Estrutura da tabela incompatível. Entre em contato com o suporte.';
    default:
      return 'Ocorreu um erro inesperado. Tente novamente ou entre em contato com o suporte.';
  }
}