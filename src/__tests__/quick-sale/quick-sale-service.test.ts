import { QuickSaleService } from '@/lib/services/quick-sale-service';
import { QuickSaleData } from '@/types/quick-sale';

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn(() => ({
          data: [
            {
              id: '1',
              nome_produto: 'Produto Teste',
              preco_venda: '100.50',
              estoque_atual: '10',
              categoria: 'Eletrônicos'
            }
          ],
          error: null
        })),
        eq: jest.fn(() => ({
          single: jest.fn(() => ({
            data: {
              id: '1',
              nome_produto: 'Produto Teste',
              preco_venda: '100.50',
              estoque_atual: '10',
              categoria: 'Eletrônicos'
            },
            error: null
          }))
        }))
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          error: null
        }))
      }))
    })),
    rpc: jest.fn(() => ({
      data: true,
      error: null
    }))
  })
}));

describe('QuickSaleService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getProducts', () => {
    it('deve retornar produtos convertidos corretamente', async () => {
      const products = await QuickSaleService.getProducts();
      
      expect(products).toHaveLength(1);
      expect(products[0]).toEqual({
        id: '1',
        name: 'Produto Teste',
        price: 100.50,
        stock: 10,
        category: 'Eletrônicos'
      });
    });

    it('deve converter preços de string para number', async () => {
      const products = await QuickSaleService.getProducts();
      
      expect(typeof products[0].price).toBe('number');
      expect(products[0].price).toBe(100.50);
    });

    it('deve converter estoque de string para number', async () => {
      const products = await QuickSaleService.getProducts();
      
      expect(typeof products[0].stock).toBe('number');
      expect(products[0].stock).toBe(10);
    });
  });

  describe('getProductById', () => {
    it('deve retornar produto específico por ID', async () => {
      const product = await QuickSaleService.getProductById('1');
      
      expect(product).toEqual({
        id: '1',
        name: 'Produto Teste',
        price: 100.50,
        stock: 10,
        category: 'Eletrônicos'
      });
    });

    it('deve retornar null para produto não encontrado', async () => {
      // Mock para produto não encontrado
      const mockClient = require('@/lib/supabase/client').createClient();
      mockClient.from().select().eq().single.mockReturnValueOnce({
        data: null,
        error: { code: 'PGRST116' }
      });

      const product = await QuickSaleService.getProductById('999');
      expect(product).toBeNull();
    });
  });

  describe('getCustomers', () => {
    it('deve retornar clientes padrão quando tabela não existe', async () => {
      const customers = await QuickSaleService.getCustomers();
      
      expect(customers).toHaveLength(3);
      expect(customers[0].name).toBe('Cliente Padrão');
      expect(customers[1].name).toBe('Consumidor Final');
      expect(customers[2].name).toBe('Cliente Avulso');
    });
  });

  describe('validateSaleData', () => {
    it('deve validar dados de venda válidos', () => {
      const validData: QuickSaleData = {
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '1',
        productName: 'Produto Teste',
        quantity: 2,
        unitPrice: 100.50,
        totalAmount: 201.00,
        paymentMethod: 'dinheiro'
      };

      const errors = QuickSaleService.validateSaleData(validData);
      expect(errors).toHaveLength(0);
    });

    it('deve retornar erros para dados inválidos', () => {
      const invalidData: Partial<QuickSaleData> = {
        customerId: '',
        productId: '',
        quantity: 0,
        unitPrice: -10,
        paymentMethod: undefined as any
      };

      const errors = QuickSaleService.validateSaleData(invalidData);
      
      expect(errors).toContain('Cliente é obrigatório');
      expect(errors).toContain('Produto é obrigatório');
      expect(errors).toContain('Quantidade deve ser maior que zero');
      expect(errors).toContain('Preço unitário inválido');
      expect(errors).toContain('Forma de pagamento é obrigatória');
    });

    it('deve validar quantidade positiva', () => {
      const data: Partial<QuickSaleData> = {
        customerId: '1',
        productId: '1',
        quantity: -5,
        unitPrice: 100,
        paymentMethod: 'dinheiro'
      };

      const errors = QuickSaleService.validateSaleData(data);
      expect(errors).toContain('Quantidade deve ser maior que zero');
    });

    it('deve validar preço positivo', () => {
      const data: Partial<QuickSaleData> = {
        customerId: '1',
        productId: '1',
        quantity: 1,
        unitPrice: 0,
        paymentMethod: 'dinheiro'
      };

      const errors = QuickSaleService.validateSaleData(data);
      expect(errors).toContain('Preço unitário inválido');
    });
  });

  describe('updateStock', () => {
    it('deve atualizar estoque corretamente', async () => {
      // Mock para buscar estoque atual
      const mockClient = require('@/lib/supabase/client').createClient();
      mockClient.from().select().eq().single.mockReturnValueOnce({
        data: {
          estoque_atual: '10',
          saida: '5'
        },
        error: null
      });

      const stockUpdate = await QuickSaleService.updateStock('1', 3);
      
      expect(stockUpdate.productId).toBe('1');
      expect(stockUpdate.previousStock).toBe(10);
      expect(stockUpdate.quantitySold).toBe(3);
      expect(stockUpdate.newStock).toBe(7);
    });

    it('deve lançar erro para estoque insuficiente', async () => {
      // Mock para estoque insuficiente
      const mockClient = require('@/lib/supabase/client').createClient();
      mockClient.from().select().eq().single.mockReturnValueOnce({
        data: {
          estoque_atual: '2',
          saida: '0'
        },
        error: null
      });

      await expect(QuickSaleService.updateStock('1', 5))
        .rejects.toThrow('Estoque insuficiente');
    });
  });

  describe('processSale', () => {
    it('deve processar venda com sucesso', async () => {
      const saleData: QuickSaleData = {
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '1',
        productName: 'Produto Teste',
        quantity: 2,
        unitPrice: 100.50,
        totalAmount: 201.00,
        paymentMethod: 'dinheiro'
      };

      // Mock para produto com estoque suficiente
      const mockClient = require('@/lib/supabase/client').createClient();
      mockClient.from().select().eq().single.mockReturnValueOnce({
        data: {
          id: '1',
          nome_produto: 'Produto Teste',
          preco_venda: '100.50',
          estoque_atual: '10',
          categoria: 'Eletrônicos'
        },
        error: null
      });

      const transaction = await QuickSaleService.processSale(saleData);
      
      expect(transaction.customerId).toBe('1');
      expect(transaction.customerName).toBe('Cliente Teste');
      expect(transaction.totalAmount).toBe(201.00);
      expect(transaction.paymentMethod).toBe('dinheiro');
      expect(transaction.items).toHaveLength(1);
      expect(transaction.items[0].quantity).toBe(2);
    });

    it('deve lançar erro para produto não encontrado', async () => {
      const saleData: QuickSaleData = {
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '999',
        productName: 'Produto Inexistente',
        quantity: 1,
        unitPrice: 100,
        totalAmount: 100,
        paymentMethod: 'dinheiro'
      };

      // Mock para produto não encontrado
      const mockClient = require('@/lib/supabase/client').createClient();
      mockClient.from().select().eq().single.mockReturnValueOnce({
        data: null,
        error: { code: 'PGRST116' }
      });

      await expect(QuickSaleService.processSale(saleData))
        .rejects.toThrow('Produto não encontrado');
    });

    it('deve lançar erro para dados inválidos', async () => {
      const invalidSaleData: Partial<QuickSaleData> = {
        customerId: '',
        productId: '1',
        quantity: 0,
        paymentMethod: 'dinheiro'
      } as QuickSaleData;

      await expect(QuickSaleService.processSale(invalidSaleData))
        .rejects.toThrow('Dados inválidos');
    });
  });
});