import { QuickSaleService } from '@/lib/services/quick-sale-service';
import { createClient } from '@/lib/supabase/client';

// Mock do Supabase
jest.mock('@/lib/supabase/client');
const mockCreateClient = createClient as jest.MockedFunction<typeof createClient>;

describe('TCC-SENAI Integration Tests', () => {
  let mockSupabase: any;

  beforeEach(() => {
    mockSupabase = {
      from: jest.fn(() => ({
        select: jest.fn(() => ({
          order: jest.fn(() => Promise.resolve({
            data: [
              {
                id: '1',
                nome_produto: 'Notebook Dell',
                preco_venda: '2500.00',
                estoque_atual: '8',
                categoria: 'Informática',
                entrada: '10',
                saida: '2'
              },
              {
                id: '2',
                nome_produto: 'Mouse Wireless',
                preco_venda: '45.90',
                estoque_atual: '0',
                categoria: 'Periféricos',
                entrada: '20',
                saida: '20'
              }
            ],
            error: null
          })),
          eq: jest.fn(() => ({
            single: jest.fn(() => Promise.resolve({
              data: {
                id: '1',
                nome_produto: 'Notebook Dell',
                preco_venda: '2500.00',
                estoque_atual: '8',
                categoria: 'Informática',
                entrada: '10',
                saida: '2'
              },
              error: null
            }))
          }))
        })),
        update: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null }))
        }))
      })),
      rpc: jest.fn(() => Promise.resolve({ data: true, error: null }))
    };

    mockCreateClient.mockReturnValue(mockSupabase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Conversão de Dados da Tabela TCC-SENAI', () => {
    it('deve converter campos de texto para números corretamente', async () => {
      const products = await QuickSaleService.getProducts();

      expect(products).toHaveLength(2);
      
      // Verificar conversão do primeiro produto
      expect(products[0]).toEqual({
        id: '1',
        name: 'Notebook Dell',
        price: 2500.00,
        stock: 8,
        category: 'Informática'
      });

      // Verificar tipos
      expect(typeof products[0].price).toBe('number');
      expect(typeof products[0].stock).toBe('number');
    });

    it('deve lidar com valores inválidos ou vazios', async () => {
      // Mock com dados inválidos
      mockSupabase.from().select().order.mockResolvedValueOnce({
        data: [
          {
            id: '3',
            nome_produto: 'Produto Teste',
            preco_venda: '',
            estoque_atual: 'abc',
            categoria: null
          }
        ],
        error: null
      });

      const products = await QuickSaleService.getProducts();

      expect(products[0]).toEqual({
        id: '3',
        name: 'Produto Teste',
        price: 0,
        stock: 0,
        category: 'Sem categoria'
      });
    });

    it('deve filtrar produtos com estoque zero na listagem', async () => {
      const products = await QuickSaleService.getProducts();
      
      // Deve incluir produto sem estoque para mostrar status
      expect(products.find(p => p.stock === 0)).toBeDefined();
      expect(products.find(p => p.name === 'Mouse Wireless')?.stock).toBe(0);
    });
  });

  describe('Atualização de Estoque na Tabela TCC-SENAI', () => {
    it('deve atualizar estoque_atual e saida corretamente', async () => {
      // Mock para buscar estoque atual
      mockSupabase.from().select().eq().single.mockResolvedValueOnce({
        data: {
          estoque_atual: '10',
          saida: '5'
        },
        error: null
      });

      const stockUpdate = await QuickSaleService.updateStock('1', 3);

      // Verificar chamada de update
      expect(mockSupabase.from().update).toHaveBeenCalledWith({
        estoque_atual: '7',
        saida: '8'
      });

      // Verificar retorno
      expect(stockUpdate).toEqual({
        productId: '1',
        previousStock: 10,
        quantitySold: 3,
        newStock: 7,
        updateDate: expect.any(Date),
        transactionId: expect.stringMatching(/^sale_\d+$/)
      });
    });

    it('deve lançar erro para estoque insuficiente', async () => {
      // Mock com estoque baixo
      mockSupabase.from().select().eq().single.mockResolvedValueOnce({
        data: {
          estoque_atual: '2',
          saida: '0'
        },
        error: null
      });

      await expect(QuickSaleService.updateStock('1', 5))
        .rejects.toThrow('Estoque insuficiente');

      // Verificar que update não foi chamado
      expect(mockSupabase.from().update).not.toHaveBeenCalled();
    });

    it('deve lidar com campos de estoque vazios ou inválidos', async () => {
      // Mock com dados inválidos
      mockSupabase.from().select().eq().single.mockResolvedValueOnce({
        data: {
          estoque_atual: '',
          saida: null
        },
        error: null
      });

      const stockUpdate = await QuickSaleService.updateStock('1', 1);

      // Deve tratar como zero e permitir venda negativa (para correção)
      expect(mockSupabase.from().update).toHaveBeenCalledWith({
        estoque_atual: '-1',
        saida: '1'
      });
    });
  });

  describe('Busca de Produtos por ID', () => {
    it('deve buscar produto específico da tabela tcc-senai', async () => {
      const product = await QuickSaleService.getProductById('1');

      expect(mockSupabase.from).toHaveBeenCalledWith('tcc-senai');
      expect(mockSupabase.from().select).toHaveBeenCalledWith(
        'id, nome_produto, preco_venda, estoque_atual, categoria'
      );

      expect(product).toEqual({
        id: '1',
        name: 'Notebook Dell',
        price: 2500.00,
        stock: 8,
        category: 'Informática'
      });
    });

    it('deve retornar null para produto não encontrado', async () => {
      mockSupabase.from().select().eq().single.mockResolvedValueOnce({
        data: null,
        error: { code: 'PGRST116' }
      });

      const product = await QuickSaleService.getProductById('999');
      expect(product).toBeNull();
    });
  });

  describe('Processamento de Venda com Tabela TCC-SENAI', () => {
    it('deve processar venda usando função RPC quando disponível', async () => {
      const saleData = {
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '1',
        productName: 'Notebook Dell',
        quantity: 2,
        unitPrice: 2500.00,
        totalAmount: 5000.00,
        paymentMethod: 'pix' as const
      };

      // Mock produto com estoque suficiente
      mockSupabase.from().select().eq().single.mockResolvedValueOnce({
        data: {
          id: '1',
          nome_produto: 'Notebook Dell',
          preco_venda: '2500.00',
          estoque_atual: '8',
          categoria: 'Informática'
        },
        error: null
      });

      const transaction = await QuickSaleService.processSale(saleData);

      // Verificar chamada da função RPC
      expect(mockSupabase.rpc).toHaveBeenCalledWith('process_quick_sale', {
        p_transaction_id: expect.stringMatching(/^sale_\d+/),
        p_product_id: '1',
        p_quantity: 2,
        p_customer_id: '1',
        p_customer_name: 'Cliente Teste',
        p_total_amount: 5000.00,
        p_payment_method: 'pix',
        p_sale_data: expect.any(String)
      });

      expect(transaction.status).toBe('completed');
    });

    it('deve fazer fallback para processamento manual quando RPC não existe', async () => {
      // Mock erro de função não encontrada
      mockSupabase.rpc.mockRejectedValueOnce({
        code: '42883',
        message: 'function process_quick_sale does not exist'
      });

      // Mock produto com estoque suficiente
      mockSupabase.from().select().eq().single
        .mockResolvedValueOnce({
          data: {
            id: '1',
            nome_produto: 'Notebook Dell',
            preco_venda: '2500.00',
            estoque_atual: '8',
            categoria: 'Informática'
          },
          error: null
        })
        .mockResolvedValueOnce({
          data: {
            estoque_atual: '8',
            saida: '2'
          },
          error: null
        });

      const saleData = {
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '1',
        productName: 'Notebook Dell',
        quantity: 1,
        unitPrice: 2500.00,
        totalAmount: 2500.00,
        paymentMethod: 'dinheiro' as const
      };

      const transaction = await QuickSaleService.processSale(saleData);

      // Verificar que update manual foi chamado
      expect(mockSupabase.from().update).toHaveBeenCalledWith({
        estoque_atual: '7',
        saida: '3'
      });

      expect(transaction.status).toBe('completed');
    });
  });

  describe('Tratamento de Erros da Tabela TCC-SENAI', () => {
    it('deve lidar com erro de conexão com banco', async () => {
      mockSupabase.from().select().order.mockRejectedValueOnce(
        new Error('Connection timeout')
      );

      await expect(QuickSaleService.getProducts())
        .rejects.toThrow('Falha ao carregar produtos');
    });

    it('deve lidar com erro de permissão na tabela', async () => {
      mockSupabase.from().select().order.mockResolvedValueOnce({
        data: null,
        error: { code: '42501', message: 'permission denied' }
      });

      await expect(QuickSaleService.getProducts())
        .rejects.toThrow('Falha ao carregar produtos');
    });

    it('deve fazer rollback em caso de erro durante atualização', async () => {
      // Mock produto válido
      mockSupabase.from().select().eq().single
        .mockResolvedValueOnce({
          data: {
            id: '1',
            nome_produto: 'Notebook Dell',
            preco_venda: '2500.00',
            estoque_atual: '8',
            categoria: 'Informática'
          },
          error: null
        })
        .mockResolvedValueOnce({
          data: {
            estoque_atual: '8',
            saida: '2'
          },
          error: null
        });

      // Mock erro no update
      mockSupabase.from().update().eq.mockRejectedValueOnce(
        new Error('Database error')
      );

      const saleData = {
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '1',
        productName: 'Notebook Dell',
        quantity: 1,
        unitPrice: 2500.00,
        totalAmount: 2500.00,
        paymentMethod: 'dinheiro' as const
      };

      await expect(QuickSaleService.processSale(saleData))
        .rejects.toThrow();
    });
  });

  describe('Performance e Otimização', () => {
    it('deve usar índices apropriados para consultas', async () => {
      await QuickSaleService.getProducts();

      // Verificar que consulta usa ordenação (que deve ter índice)
      expect(mockSupabase.from().select().order).toHaveBeenCalledWith('nome_produto');
    });

    it('deve limitar campos selecionados para otimizar consulta', async () => {
      await QuickSaleService.getProducts();

      // Verificar que apenas campos necessários são selecionados
      expect(mockSupabase.from().select).toHaveBeenCalledWith(
        'id, nome_produto, preco_venda, estoque_atual, categoria'
      );
    });

    it('deve usar single() para consultas por ID', async () => {
      await QuickSaleService.getProductById('1');

      // Verificar uso de single() para otimizar consulta
      expect(mockSupabase.from().select().eq().single).toHaveBeenCalled();
    });
  });
});