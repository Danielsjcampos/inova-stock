// Tipos de erro específicos para venda rápida

export class QuickSaleError extends Error {
  public readonly code: string;
  public readonly details?: any;

  constructor(message: string, code: string, details?: any) {
    super(message);
    this.name = 'QuickSaleError';
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends QuickSaleError {
  constructor(message: string, field?: string, value?: any) {
    super(message, 'VALIDATION_ERROR', { field, value });
    this.name = 'ValidationError';
  }
}

export class StockError extends QuickSaleError {
  constructor(message: string, productId: string, available: number, requested: number) {
    super(message, 'STOCK_ERROR', { productId, available, requested });
    this.name = 'StockError';
  }
}

export class ProductNotFoundError extends QuickSaleError {
  constructor(productId: string) {
    super(`Produto não encontrado: ${productId}`, 'PRODUCT_NOT_FOUND', { productId });
    this.name = 'ProductNotFoundError';
  }
}

export class CustomerNotFoundError extends QuickSaleError {
  constructor(customerId: string) {
    super(`Cliente não encontrado: ${customerId}`, 'CUSTOMER_NOT_FOUND', { customerId });
    this.name = 'CustomerNotFoundError';
  }
}

export class PaymentError extends QuickSaleError {
  constructor(message: string, paymentMethod: string) {
    super(message, 'PAYMENT_ERROR', { paymentMethod });
    this.name = 'PaymentError';
  }
}

export class DatabaseError extends QuickSaleError {
  constructor(message: string, operation: string, table?: string) {
    super(message, 'DATABASE_ERROR', { operation, table });
    this.name = 'DatabaseError';
  }
}

export class TransactionError extends QuickSaleError {
  constructor(message: string, transactionId: string, step?: string) {
    super(message, 'TRANSACTION_ERROR', { transactionId, step });
    this.name = 'TransactionError';
  }
}

// Utilitários para tratamento de erros

export class ErrorHandler {
  static handleSupabaseError(error: any, operation: string): QuickSaleError {
    if (!error) return new QuickSaleError('Erro desconhecido', 'UNKNOWN_ERROR');

    // Erros específicos do Supabase
    switch (error.code) {
      case 'PGRST116':
        return new ProductNotFoundError('unknown');
      
      case '23505':
        return new DatabaseError('Violação de restrição única', operation);
      
      case '23503':
        return new DatabaseError('Violação de chave estrangeira', operation);
      
      case '42501':
        return new DatabaseError('Permissão negada', operation);
      
      case '42883':
        return new DatabaseError('Função não encontrada', operation);
      
      case 'PGRST301':
        return new DatabaseError('Timeout de conexão', operation);
      
      default:
        return new DatabaseError(
          error.message || 'Erro de banco de dados',
          operation
        );
    }
  }

  static handleValidationErrors(errors: string[]): ValidationError[] {
    return errors.map(error => {
      if (error.includes('Cliente')) {
        return new ValidationError(error, 'customer');
      }
      if (error.includes('Produto')) {
        return new ValidationError(error, 'product');
      }
      if (error.includes('Quantidade')) {
        return new ValidationError(error, 'quantity');
      }
      if (error.includes('Preço')) {
        return new ValidationError(error, 'price');
      }
      if (error.includes('Pagamento')) {
        return new ValidationError(error, 'paymentMethod');
      }
      return new ValidationError(error);
    });
  }

  static getErrorMessage(error: unknown): string {
    if (error instanceof QuickSaleError) {
      return error.message;
    }
    
    if (error instanceof Error) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'Erro desconhecido';
  }

  static getErrorCode(error: unknown): string {
    if (error instanceof QuickSaleError) {
      return error.code;
    }
    
    return 'UNKNOWN_ERROR';
  }

  static isRetryableError(error: unknown): boolean {
    if (!(error instanceof QuickSaleError)) {
      return false;
    }

    const retryableCodes = [
      'DATABASE_ERROR',
      'TRANSACTION_ERROR'
    ];

    return retryableCodes.includes(error.code) && 
           error.details?.operation !== 'permission_denied';
  }

  static shouldShowToUser(error: unknown): boolean {
    if (!(error instanceof QuickSaleError)) {
      return true;
    }

    const userFriendlyCodes = [
      'VALIDATION_ERROR',
      'STOCK_ERROR',
      'PRODUCT_NOT_FOUND',
      'CUSTOMER_NOT_FOUND',
      'PAYMENT_ERROR'
    ];

    return userFriendlyCodes.includes(error.code);
  }

  static formatErrorForUser(error: unknown): string {
    const message = this.getErrorMessage(error);
    
    if (error instanceof StockError) {
      return `Estoque insuficiente. Disponível: ${error.details.available}, Solicitado: ${error.details.requested}`;
    }
    
    if (error instanceof ValidationError) {
      return message;
    }
    
    if (error instanceof ProductNotFoundError) {
      return 'Produto não encontrado ou não disponível';
    }
    
    if (error instanceof CustomerNotFoundError) {
      return 'Cliente não encontrado';
    }
    
    if (error instanceof PaymentError) {
      return `Erro no pagamento: ${message}`;
    }
    
    if (error instanceof DatabaseError) {
      return 'Erro temporário. Tente novamente em alguns instantes.';
    }
    
    if (error instanceof TransactionError) {
      return 'Erro ao processar venda. Tente novamente.';
    }
    
    return message;
  }
}

// Validadores específicos

export class QuickSaleValidator {
  static validateCustomer(customerId: string, customerName: string): void {
    if (!customerId || customerId.trim() === '') {
      throw new ValidationError('ID do cliente é obrigatório', 'customerId', customerId);
    }
    
    if (!customerName || customerName.trim() === '') {
      throw new ValidationError('Nome do cliente é obrigatório', 'customerName', customerName);
    }
    
    if (customerName.length > 100) {
      throw new ValidationError('Nome do cliente muito longo (máximo 100 caracteres)', 'customerName', customerName);
    }
  }

  static validateProduct(productId: string, productName: string, price: number): void {
    if (!productId || productId.trim() === '') {
      throw new ValidationError('ID do produto é obrigatório', 'productId', productId);
    }
    
    if (!productName || productName.trim() === '') {
      throw new ValidationError('Nome do produto é obrigatório', 'productName', productName);
    }
    
    if (price <= 0) {
      throw new ValidationError('Preço deve ser maior que zero', 'price', price);
    }
    
    if (price > 999999.99) {
      throw new ValidationError('Preço muito alto (máximo R$ 999.999,99)', 'price', price);
    }
  }

  static validateQuantity(quantity: number, maxStock: number): void {
    if (!Number.isInteger(quantity)) {
      throw new ValidationError('Quantidade deve ser um número inteiro', 'quantity', quantity);
    }
    
    if (quantity <= 0) {
      throw new ValidationError('Quantidade deve ser maior que zero', 'quantity', quantity);
    }
    
    if (quantity > 9999) {
      throw new ValidationError('Quantidade muito alta (máximo 9999)', 'quantity', quantity);
    }
    
    if (quantity > maxStock) {
      throw new StockError(
        `Estoque insuficiente. Disponível: ${maxStock}, Solicitado: ${quantity}`,
        'unknown',
        maxStock,
        quantity
      );
    }
  }

  static validatePaymentMethod(paymentMethod: string): void {
    const validMethods = ['dinheiro', 'cartao_debito', 'cartao_credito', 'pix', 'transferencia'];
    
    if (!paymentMethod || paymentMethod.trim() === '') {
      throw new ValidationError('Forma de pagamento é obrigatória', 'paymentMethod', paymentMethod);
    }
    
    if (!validMethods.includes(paymentMethod)) {
      throw new ValidationError(
        `Forma de pagamento inválida. Opções: ${validMethods.join(', ')}`,
        'paymentMethod',
        paymentMethod
      );
    }
  }

  static validateTotalAmount(totalAmount: number, unitPrice: number, quantity: number): void {
    const expectedTotal = unitPrice * quantity;
    const tolerance = 0.01; // Tolerância para arredondamento
    
    if (Math.abs(totalAmount - expectedTotal) > tolerance) {
      throw new ValidationError(
        `Total calculado incorretamente. Esperado: ${expectedTotal}, Recebido: ${totalAmount}`,
        'totalAmount',
        { totalAmount, expectedTotal }
      );
    }
  }
}

// Retry handler para operações que podem falhar temporariamente

export class RetryHandler {
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: unknown;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxRetries || !ErrorHandler.isRetryableError(error)) {
          throw error;
        }
        
        // Delay exponencial
        const delay = delayMs * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError;
  }
}

// Logger para erros

export class ErrorLogger {
  static log(error: unknown, context?: any): void {
    const errorInfo = {
      timestamp: new Date().toISOString(),
      error: {
        name: error instanceof Error ? error.name : 'Unknown',
        message: ErrorHandler.getErrorMessage(error),
        code: ErrorHandler.getErrorCode(error),
        stack: error instanceof Error ? error.stack : undefined
      },
      context
    };
    
    console.error('QuickSale Error:', errorInfo);
    
    // Em produção, enviar para serviço de logging
    if (process.env.NODE_ENV === 'production') {
      // TODO: Integrar com serviço de logging (Sentry, LogRocket, etc.)
    }
  }
}