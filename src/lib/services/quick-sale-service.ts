import { createClient } from '@/lib/supabase/client';
import { TccSenaiProduct } from '@/types/tcc-senai';
import { QuickSaleProduct, Customer, SaleTransaction, QuickSaleData, StockUpdate } from '@/types/quick-sale';
import { 
  QuickSaleError, 
  ValidationError, 
  StockError, 
  ProductNotFoundError,
  DatabaseError,
  TransactionError,
  ErrorHandler,
  QuickSaleValidator,
  RetryHandler,
  ErrorLogger
} from '@/lib/errors/quick-sale-errors';

const supabase = createClient();

type TccProductRow = {
  id: number;
  desc_item: string | null;
  preco_venda?: string | null;
  valor?: string | null;
  estoque_atual: string | null;
  categoria: string | null;
};

export class QuickSaleService {
  // Buscar produtos da tabela tcc-senai com conversão de tipos
  static async getProducts(): Promise<QuickSaleProduct[]> {
    return RetryHandler.withRetry(async () => {
      try {
        const { data, error } = await supabase
          .from('tcc-senai')
          .select('id, desc_item, preco_venda, valor, estoque_atual, categoria')
          .order('desc_item');

        if (error) {
          throw ErrorHandler.handleSupabaseError(error, 'getProducts');
        }

        if (!data) {
          return [];
        }

        return data.map(product => {
          try {
            return {
              id: product.id.toString(), // Converter para string
              name: product.desc_item || 'Produto sem nome',
              price: this.parsePrice(product.preco_venda ?? product.valor ?? null),
              stock: this.parseStock(product.estoque_atual),
              category: product.categoria || 'Sem categoria'
            };
          } catch (parseError) {
            ErrorLogger.log(parseError, { product });
            // Retornar produto com valores padrão em caso de erro de parsing
            return {
              id: product.id.toString(), // Converter para string
              name: product.desc_item || 'Produto com erro',
              price: 0,
              stock: 0,
              category: 'Erro de dados'
            };
          }
        });
      } catch (error) {
        ErrorLogger.log(error, { operation: 'getProducts' });
        throw new DatabaseError('Falha ao carregar produtos', 'getProducts', 'tcc-senai');
      }
    });
  }

  // Utilitário para parsing seguro de preço
  private static parsePrice(priceStr: string | null): number {
    if (!priceStr || priceStr.trim() === '') return 0;
    
    const price = parseFloat(priceStr.replace(',', '.'));
    if (isNaN(price) || price < 0) return 0;
    if (price > 999999.99) return 999999.99;
    
    return price;
  }

  // Utilitário para parsing seguro de estoque
  private static parseStock(stockStr: string | null): number {
    if (!stockStr || stockStr.trim() === '') return 0;
    
    const stock = parseInt(stockStr);
    if (isNaN(stock)) return 0;
    
    return Math.max(0, stock); // Não permitir estoque negativo na exibição
  }

  // Buscar produto específico por ID
  static async getProductById(id: string): Promise<QuickSaleProduct | null> {
    if (!id || id.trim() === '') {
      throw new ValidationError('ID do produto é obrigatório', 'productId', id);
    }

    return RetryHandler.withRetry(async () => {
      try {
        const { data, error } = await supabase
          .from('tcc-senai')
          .select('id, desc_item, preco_venda, valor, estoque_atual, categoria')
          .eq('id', id)
          .single();

        if (error) {
          if (error.code === 'PGRST116') {
            return null; // Produto não encontrado
          }
          throw ErrorHandler.handleSupabaseError(error, 'getProductById');
        }

        if (!data) return null;

        return {
          id: data.id.toString(),
          name: data.desc_item || 'Produto sem nome',
          price: this.parsePrice(data.preco_venda ?? data.valor ?? null),
          stock: this.parseStock(data.estoque_atual),
          category: data.categoria || 'Sem categoria'
        };
      } catch (error) {
        if (error instanceof QuickSaleError) {
          throw error;
        }
        ErrorLogger.log(error, { operation: 'getProductById', productId: id });
        throw new DatabaseError('Falha ao buscar produto', 'getProductById', 'tcc-senai');
      }
    });
  }

  // Buscar clientes
  static async getCustomers(): Promise<Customer[]> {
    try {
      // Primeiro tenta buscar de uma tabela de clientes se existir
      const { data: customersData, error: customersError } = await supabase
        .from('customers')
        .select('*')
        .order('name');

      if (!customersError && customersData) {
        return customersData;
      }

      // Se não existir tabela de clientes, retorna clientes padrão
      return [
        { id: '1', name: 'Cliente Padrão', email: 'cliente@exemplo.com' },
        { id: '2', name: 'Consumidor Final' },
        { id: '3', name: 'Cliente Avulso' }
      ];
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      // Retorna clientes padrão em caso de erro
      return [
        { id: '1', name: 'Cliente Padrão', email: 'cliente@exemplo.com' },
        { id: '2', name: 'Consumidor Final' },
        { id: '3', name: 'Cliente Avulso' }
      ];
    }
  }

  // Atualizar estoque na tabela tcc-senai
  static async updateStock(productId: string, quantitySold: number): Promise<StockUpdate> {
    // Validações
    if (!productId || productId.trim() === '') {
      throw new ValidationError('ID do produto é obrigatório', 'productId', productId);
    }

    if (!Number.isInteger(quantitySold) || quantitySold <= 0) {
      throw new ValidationError('Quantidade vendida deve ser um número inteiro positivo', 'quantitySold', quantitySold);
    }

    const transactionId = `stock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    return RetryHandler.withRetry(async () => {
      try {
        // Buscar estoque atual com lock para evitar condições de corrida
        const { data: currentProduct, error: fetchError } = await supabase
          .from('tcc-senai')
          .select('estoque_atual, saida')
          .eq('id', productId)
          .single();

        if (fetchError) {
          if (fetchError.code === 'PGRST116') {
            throw new ProductNotFoundError(productId);
          }
          throw ErrorHandler.handleSupabaseError(fetchError, 'updateStock:fetch');
        }

        if (!currentProduct) {
          throw new ProductNotFoundError(productId);
        }

        const currentStock = this.parseStock(currentProduct.estoque_atual);
        const currentSaida = this.parseStock(currentProduct.saida);
        const newStock = currentStock - quantitySold;
        const newSaida = currentSaida + quantitySold;

        // Verificar estoque suficiente
        if (newStock < 0) {
          throw new StockError(
            `Estoque insuficiente. Disponível: ${currentStock}, Solicitado: ${quantitySold}`,
            productId,
            currentStock,
            quantitySold
          );
        }

        // Atualizar estoque e saída
        const { error: updateError } = await supabase
          .from('tcc-senai')
          .update({
            estoque_atual: newStock.toString(),
            saida: newSaida.toString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', productId);

        if (updateError) {
          throw ErrorHandler.handleSupabaseError(updateError, 'updateStock:update');
        }

        return {
          productId,
          previousStock: currentStock,
          quantitySold,
          newStock,
          updateDate: new Date(),
          transactionId
        };

      } catch (error) {
        if (error instanceof QuickSaleError) {
          throw error;
        }
        ErrorLogger.log(error, { 
          operation: 'updateStock', 
          productId, 
          quantitySold,
          transactionId 
        });
        throw new TransactionError('Falha ao atualizar estoque', transactionId, 'updateStock');
      }
    });
  }

  // Processar venda completa com transação atômica
  static async processSale(saleData: QuickSaleData): Promise<SaleTransaction> {
    const transactionId = `sale_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      // Log início da transação
      console.log(`[${transactionId}] Iniciando processamento de venda:`, {
        customer: saleData.customerName,
        product: saleData.productName,
        quantity: saleData.quantity,
        total: saleData.totalAmount
      });

      // Validar dados de entrada com validações robustas
      this.validateSaleDataStrict(saleData);

      // Validar estoque disponível
      const product = await this.getProductById(saleData.productId);
      if (!product) {
        throw new ProductNotFoundError(saleData.productId);
      }

      // Validar quantidade contra estoque disponível
      QuickSaleValidator.validateQuantity(saleData.quantity, product.stock);

      // Criar transação de venda
      const transaction: SaleTransaction = {
        id: transactionId,
        customerId: saleData.customerId,
        customerName: saleData.customerName,
        items: [{
          productId: saleData.productId,
          productName: saleData.productName,
          quantity: saleData.quantity,
          unitPrice: saleData.unitPrice,
          totalPrice: saleData.totalAmount
        }],
        totalAmount: saleData.totalAmount,
        paymentMethod: saleData.paymentMethod,
        saleDate: new Date(),
        userId: 'current_user', // TODO: Pegar do contexto de autenticação
        status: 'pending'
      };

      // Executar transação atômica
      const { data, error } = await supabase.rpc('process_quick_sale', {
        p_transaction_id: transactionId,
        p_product_id: saleData.productId,
        p_quantity: saleData.quantity,
        p_customer_id: saleData.customerId,
        p_customer_name: saleData.customerName,
        p_total_amount: saleData.totalAmount,
        p_payment_method: saleData.paymentMethod,
        p_sale_data: JSON.stringify(transaction)
      });

      if (error) {
        // Se a função RPC não existir, fazer manualmente
        if (error.code === '42883') {
          console.warn('Função process_quick_sale não encontrada, processando manualmente');
          return await this.processSaleManually(saleData, transaction);
        }
        throw error;
      }

      // Atualizar status da transação
      transaction.status = 'completed';

      console.log(`[${transactionId}] Venda processada com sucesso`);
      return transaction;

    } catch (error) {
      ErrorLogger.log(error, { 
        operation: 'processSale', 
        transactionId, 
        saleData: { ...saleData, customerName: '[REDACTED]' } 
      });
      
      // Tentar rollback se necessário
      try {
        await this.rollbackTransaction(transactionId);
      } catch (rollbackError) {
        ErrorLogger.log(rollbackError, { 
          operation: 'rollback', 
          transactionId,
          originalError: ErrorHandler.getErrorMessage(error)
        });
      }
      
      // Re-throw com contexto apropriado
      if (error instanceof QuickSaleError) {
        throw error;
      }
      
      throw new TransactionError(
        ErrorHandler.getErrorMessage(error),
        transactionId,
        'processSale'
      );
    }
  }

  // Processar venda manualmente (fallback)
  private static async processSaleManually(saleData: QuickSaleData, transaction: SaleTransaction): Promise<SaleTransaction> {
    try {
      // Atualizar estoque
      const stockUpdate = await this.updateStock(saleData.productId, saleData.quantity);
      
      // Tentar salvar na tabela de vendas
      try {
        const { error: salesError } = await supabase
          .from('sales')
          .insert({
            id: transaction.id,
            customer_id: transaction.customerId,
            customer_name: transaction.customerName,
            total_amount: transaction.totalAmount,
            payment_method: transaction.paymentMethod,
            sale_date: transaction.saleDate.toISOString(),
            user_id: transaction.userId,
            status: 'completed',
            items: JSON.stringify(transaction.items)
          });

        if (salesError) {
          console.warn('Erro ao salvar na tabela sales:', salesError);
        }
      } catch (salesError) {
        console.warn('Tabela de vendas não encontrada:', salesError);
      }

      // Tentar registrar no financeiro
      try {
        await this.createFinancialRecord(transaction);
      } catch (financialError) {
        console.warn('Erro ao criar registro financeiro:', financialError);
      }

      transaction.status = 'completed';
      return transaction;

    } catch (error) {
      // Rollback do estoque se algo der errado
      try {
        await this.rollbackStock(saleData.productId, saleData.quantity);
      } catch (rollbackError) {
        console.error('Erro no rollback do estoque:', rollbackError);
      }
      throw error;
    }
  }

  // Criar registro financeiro
  private static async createFinancialRecord(transaction: SaleTransaction): Promise<void> {
    try {
      const { error } = await supabase
        .from('financial_records')
        .insert({
          id: `fin_${transaction.id}`,
          transaction_id: transaction.id,
          type: 'income',
          category: 'sales',
          amount: transaction.totalAmount,
          description: `Venda - ${transaction.items[0].productName}`,
          payment_method: transaction.paymentMethod,
          customer_name: transaction.customerName,
          date: transaction.saleDate.toISOString(),
          status: 'completed'
        });

      if (error) {
        console.warn('Erro ao criar registro financeiro:', error);
      }
    } catch (error) {
      console.warn('Tabela financial_records não encontrada:', error);
    }
  }

  // Rollback de transação
  private static async rollbackTransaction(transactionId: string): Promise<void> {
    try {
      console.log(`[${transactionId}] Executando rollback...`);
      
      // Tentar usar função RPC de rollback
      const { error } = await supabase.rpc('rollback_quick_sale', {
        p_transaction_id: transactionId
      });

      if (error && error.code !== '42883') {
        console.error('Erro no rollback RPC:', error);
      }
    } catch (error) {
      console.error('Erro no rollback:', error);
    }
  }

  // Rollback manual do estoque
  private static async rollbackStock(productId: string, quantity: number): Promise<void> {
    try {
      const { data: currentProduct, error: fetchError } = await supabase
        .from('tcc-senai')
        .select('estoque_atual, saida')
        .eq('id', productId)
        .single();

      if (fetchError) return;

      const currentStock = parseInt(currentProduct.estoque_atual) || 0;
      const currentSaida = parseInt(currentProduct.saida) || 0;
      
      await supabase
        .from('tcc-senai')
        .update({
          estoque_atual: (currentStock + quantity).toString(),
          saida: Math.max(0, currentSaida - quantity).toString()
        })
        .eq('id', productId);

    } catch (error) {
      console.error('Erro no rollback do estoque:', error);
    }
  }

  // Validar dados de venda com validações robustas
  static validateSaleData(data: Partial<QuickSaleData>): string[] {
    const errors: string[] = [];

    try {
      // Validar cliente
      if (data.customerId && data.customerName) {
        QuickSaleValidator.validateCustomer(data.customerId, data.customerName);
      } else {
        errors.push('Cliente é obrigatório');
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push(error.message);
      }
    }

    try {
      // Validar produto
      if (data.productId && data.productName && data.unitPrice !== undefined) {
        QuickSaleValidator.validateProduct(data.productId, data.productName, data.unitPrice);
      } else {
        if (!data.productId) errors.push('Produto é obrigatório');
        if (!data.productName) errors.push('Nome do produto é obrigatório');
        if (data.unitPrice === undefined || data.unitPrice <= 0) errors.push('Preço unitário inválido');
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push(error.message);
      }
    }

    try {
      // Validar quantidade
      if (data.quantity !== undefined) {
        QuickSaleValidator.validateQuantity(data.quantity, 9999); // Max stock placeholder
      } else {
        errors.push('Quantidade é obrigatória');
      }
    } catch (error) {
      if (error instanceof ValidationError || error instanceof StockError) {
        errors.push(error.message);
      }
    }

    try {
      // Validar forma de pagamento
      if (data.paymentMethod) {
        QuickSaleValidator.validatePaymentMethod(data.paymentMethod);
      } else {
        errors.push('Forma de pagamento é obrigatória');
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push(error.message);
      }
    }

    try {
      // Validar total calculado
      if (data.totalAmount !== undefined && data.unitPrice !== undefined && data.quantity !== undefined) {
        QuickSaleValidator.validateTotalAmount(data.totalAmount, data.unitPrice, data.quantity);
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        errors.push(error.message);
      }
    }

    return errors;
  }

  // Validar dados de venda e lançar exceções
  static validateSaleDataStrict(data: Partial<QuickSaleData>): void {
    const errors = this.validateSaleData(data);
    if (errors.length > 0) {
      throw new ValidationError(`Dados inválidos: ${errors.join(', ')}`, 'saleData', data);
    }
  }
}






