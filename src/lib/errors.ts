// Classes de erro customizadas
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

export class NotFoundError extends Error {
  constructor(resource: string, id?: string) {
    super(`${resource}${id ? ` com ID ${id}` : ''} não encontrado`);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class InsufficientStockError extends BusinessError {
  constructor(productSku: string, available: number, requested: number) {
    super(
      `Estoque insuficiente para o produto ${productSku}. Disponível: ${available}, Solicitado: ${requested}`,
      'INSUFFICIENT_STOCK'
    );
  }
}

export class DuplicateSkuError extends ConflictError {
  constructor(sku: string) {
    super(`Já existe um produto com o SKU ${sku}`);
  }
}

export class DuplicateDocumentError extends ConflictError {
  constructor(document: string, type: 'cliente' | 'fornecedor') {
    super(`Já existe um ${type} com o documento ${document}`);
  }
}

export class DuplicateInvoiceNumberError extends ConflictError {
  constructor(invoiceNumber: string) {
    super(`Já existe uma fatura com o número ${invoiceNumber}`);
  }
}

// Função para tratar erros do Supabase
export function handleSupabaseError(error: any): Error {
  if (!error) return new Error('Erro desconhecido');

  // Erros de violação de constraint
  if (error.code === '23505') {
    if (error.constraint?.includes('products_sku_key')) {
      const sku = error.detail?.match(/Key \(sku\)=\(([^)]+)\)/)?.[1] || 'desconhecido';
      return new DuplicateSkuError(sku);
    }
    
    if (error.constraint?.includes('customers_document_key')) {
      const document = error.detail?.match(/Key \(document\)=\(([^)]+)\)/)?.[1] || 'desconhecido';
      return new DuplicateDocumentError(document, 'cliente');
    }
    
    if (error.constraint?.includes('suppliers_document_key')) {
      const document = error.detail?.match(/Key \(document\)=\(([^)]+)\)/)?.[1] || 'desconhecido';
      return new DuplicateDocumentError(document, 'fornecedor');
    }
    
    if (error.constraint?.includes('ar_invoices_invoice_number_key')) {
      const invoiceNumber = error.detail?.match(/Key \(invoice_number\)=\(([^)]+)\)/)?.[1] || 'desconhecido';
      return new DuplicateInvoiceNumberError(invoiceNumber);
    }
    
    return new ConflictError('Violação de restrição de unicidade');
  }

  // Erros de violação de foreign key
  if (error.code === '23503') {
    return new ValidationError('Referência inválida', 'foreign_key');
  }

  // Erros de violação de check constraint
  if (error.code === '23514') {
    return new ValidationError('Valor inválido para o campo', 'check_constraint');
  }

  // Erro de registro não encontrado
  if (error.code === 'PGRST116') {
    return new NotFoundError('Registro');
  }

  // Retornar erro original se não for reconhecido
  return new Error(error.message || 'Erro no banco de dados');
}

// Função para formatar erros para o frontend
export function formatErrorForClient(error: Error) {
  if (error instanceof ValidationError) {
    return {
      type: 'validation',
      message: error.message,
      field: error.field
    };
  }

  if (error instanceof BusinessError) {
    return {
      type: 'business',
      message: error.message,
      code: error.code
    };
  }

  if (error instanceof NotFoundError) {
    return {
      type: 'not_found',
      message: error.message
    };
  }

  if (error instanceof ConflictError) {
    return {
      type: 'conflict',
      message: error.message
    };
  }

  // Erro genérico
  return {
    type: 'error',
    message: process.env.NODE_ENV === 'development' 
      ? error.message 
      : 'Ocorreu um erro interno. Tente novamente.'
  };
}