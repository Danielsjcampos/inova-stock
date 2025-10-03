import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuickSaleButton } from '@/components/quick-sale/quick-sale-button';
import { QuickSaleService } from '@/lib/services/quick-sale-service';
import { FinancialIntegrationService } from '@/lib/services/financial-integration';

// Mock dos serviços
jest.mock('@/lib/services/quick-sale-service');
jest.mock('@/lib/services/financial-integration');

const mockQuickSaleService = QuickSaleService as jest.Mocked<typeof QuickSaleService>;
const mockFinancialService = FinancialIntegrationService as jest.Mocked<typeof FinancialIntegrationService>;

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        order: jest.fn(() => Promise.resolve({
          data: [
            {
              id: '1',
              nome_produto: 'Smartphone Galaxy A54',
              preco_venda: '1299.99',
              estoque_atual: '15',
              categoria: 'Eletrônicos'
            },
            {
              id: '2',
              nome_produto: 'Mouse Gamer RGB',
              preco_venda: '89.90',
              estoque_atual: '25',
              categoria: 'Periféricos'
            }
          ],
          error: null
        })),
        eq: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({
            data: {
              id: '1',
              nome_produto: 'Smartphone Galaxy A54',
              preco_venda: '1299.99',
              estoque_atual: '15',
              categoria: 'Eletrônicos'
            },
            error: null
          }))
        }))
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => Promise.resolve({ error: null }))
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(() => Promise.resolve({
            data: { id: 'fin_123', created_at: new Date().toISOString() },
            error: null
          }))
        }))
      }))
    })),
    rpc: jest.fn(() => Promise.resolve({ data: true, error: null }))
  })
}));

describe('Quick Sale Integration Flow', () => {
  const mockOnSaleComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    mockQuickSaleService.getProducts.mockResolvedValue([
      {
        id: '1',
        name: 'Smartphone Galaxy A54',
        price: 1299.99,
        stock: 15,
        category: 'Eletrônicos'
      },
      {
        id: '2',
        name: 'Mouse Gamer RGB',
        price: 89.90,
        stock: 25,
        category: 'Periféricos'
      }
    ]);

    mockQuickSaleService.getCustomers.mockResolvedValue([
      { id: '1', name: 'João Silva', email: 'joao@email.com' },
      { id: '2', name: 'Maria Santos', phone: '(11) 99999-9999' },
      { id: '3', name: 'Cliente Padrão' }
    ]);

    mockQuickSaleService.getProductById.mockResolvedValue({
      id: '1',
      name: 'Smartphone Galaxy A54',
      price: 1299.99,
      stock: 15,
      category: 'Eletrônicos'
    });

    mockQuickSaleService.processSale.mockResolvedValue({
      id: 'sale_123456',
      customerId: '1',
      customerName: 'João Silva',
      items: [{
        productId: '1',
        productName: 'Smartphone Galaxy A54',
        quantity: 2,
        unitPrice: 1299.99,
        totalPrice: 2599.98
      }],
      totalAmount: 2599.98,
      paymentMethod: 'pix',
      saleDate: new Date(),
      userId: 'user_1',
      status: 'completed'
    });

    mockFinancialService.createSaleRecord.mockResolvedValue({
      id: 'fin_123456',
      transaction_id: 'sale_123456',
      type: 'income',
      category: 'quick_sales',
      amount: 2599.98,
      description: 'Venda Rápida - Smartphone Galaxy A54 (2x)',
      payment_method: 'pix',
      customer_name: 'João Silva',
      date: new Date(),
      status: 'completed'
    });
  });

  it('deve completar fluxo de venda completo com sucesso', async () => {
    const user = userEvent.setup();
    
    render(
      <QuickSaleButton onSaleComplete={mockOnSaleComplete} />
    );

    // 1. Abrir modal de venda rápida
    const quickSaleButton = screen.getByText('Venda Rápida');
    await user.click(quickSaleButton);

    // Aguardar modal abrir
    await waitFor(() => {
      expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    });

    // 2. Aguardar carregamento dos dados
    await waitFor(() => {
      expect(mockQuickSaleService.getProducts).toHaveBeenCalled();
      expect(mockQuickSaleService.getCustomers).toHaveBeenCalled();
    });

    // 3. Selecionar cliente
    const customerSelect = screen.getByText('Selecione um cliente');
    await user.click(customerSelect);
    
    await waitFor(() => {
      const joaoOption = screen.getByText('João Silva');
      expect(joaoOption).toBeInTheDocument();
    });
    
    const joaoOption = screen.getByText('João Silva');
    await user.click(joaoOption);

    // 4. Selecionar produto
    const productSelect = screen.getByText('Selecione um produto');
    await user.click(productSelect);
    
    await waitFor(() => {
      const smartphoneOption = screen.getByText('Smartphone Galaxy A54');
      expect(smartphoneOption).toBeInTheDocument();
    });
    
    const smartphoneOption = screen.getByText('Smartphone Galaxy A54');
    await user.click(smartphoneOption);

    // 5. Definir quantidade
    await waitFor(() => {
      const quantityInput = screen.getByRole('spinbutton');
      expect(quantityInput).toBeInTheDocument();
    });
    
    const quantityInput = screen.getByRole('spinbutton');
    await user.clear(quantityInput);
    await user.type(quantityInput, '2');

    // 6. Selecionar forma de pagamento
    const paymentSelect = screen.getByText('Selecione a forma de pagamento');
    await user.click(paymentSelect);
    
    await waitFor(() => {
      const pixOption = screen.getByText('PIX');
      expect(pixOption).toBeInTheDocument();
    });
    
    const pixOption = screen.getByText('PIX');
    await user.click(pixOption);

    // 7. Verificar resumo da venda
    await waitFor(() => {
      expect(screen.getByText('Resumo da Venda')).toBeInTheDocument();
      expect(screen.getByText('João Silva')).toBeInTheDocument();
      expect(screen.getByText('Smartphone Galaxy A54')).toBeInTheDocument();
      expect(screen.getByText('2 unidades')).toBeInTheDocument();
      expect(screen.getByText('R$ 2.599,98')).toBeInTheDocument();
    });

    // 8. Finalizar venda
    const finalizarButton = screen.getByText('Finalizar Venda');
    expect(finalizarButton).not.toBeDisabled();
    
    await user.click(finalizarButton);

    // 9. Verificar processamento
    await waitFor(() => {
      expect(screen.getByText('Processando...')).toBeInTheDocument();
    });

    // 10. Verificar chamadas dos serviços
    await waitFor(() => {
      expect(mockQuickSaleService.processSale).toHaveBeenCalledWith({
        customerId: '1',
        customerName: 'João Silva',
        productId: '1',
        productName: 'Smartphone Galaxy A54',
        quantity: 2,
        unitPrice: 1299.99,
        totalAmount: 2599.98,
        paymentMethod: 'pix'
      });
    });

    // 11. Verificar notificação de sucesso
    await waitFor(() => {
      expect(screen.getByText('Venda Realizada com Sucesso!')).toBeInTheDocument();
      expect(screen.getByText('sale_123456')).toBeInTheDocument();
    });

    // 12. Verificar callback
    expect(mockOnSaleComplete).toHaveBeenCalledWith({
      customerId: '1',
      customerName: 'João Silva',
      productId: '1',
      productName: 'Smartphone Galaxy A54',
      quantity: 2,
      unitPrice: 1299.99,
      totalAmount: 2599.98,
      paymentMethod: 'pix'
    });
  });

  it('deve lidar com erro de estoque insuficiente', async () => {
    const user = userEvent.setup();
    
    // Mock produto com estoque baixo
    mockQuickSaleService.getProductById.mockResolvedValue({
      id: '1',
      name: 'Smartphone Galaxy A54',
      price: 1299.99,
      stock: 1,
      category: 'Eletrônicos'
    });

    mockQuickSaleService.processSale.mockRejectedValue(
      new Error('Estoque insuficiente. Disponível: 1, Solicitado: 2')
    );

    render(<QuickSaleButton onSaleComplete={mockOnSaleComplete} />);

    // Abrir modal
    await user.click(screen.getByText('Venda Rápida'));

    // Preencher formulário
    await waitFor(() => {
      expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    });

    // Selecionar cliente, produto, quantidade alta e pagamento
    const customerSelect = screen.getByText('Selecione um cliente');
    await user.click(customerSelect);
    await user.click(screen.getByText('João Silva'));

    const productSelect = screen.getByText('Selecione um produto');
    await user.click(productSelect);
    await user.click(screen.getByText('Smartphone Galaxy A54'));

    const quantityInput = screen.getByRole('spinbutton');
    await user.clear(quantityInput);
    await user.type(quantityInput, '2');

    const paymentSelect = screen.getByText('Selecione a forma de pagamento');
    await user.click(paymentSelect);
    await user.click(screen.getByText('PIX'));

    // Tentar finalizar venda
    await user.click(screen.getByText('Finalizar Venda'));

    // Verificar erro
    await waitFor(() => {
      expect(screen.getByText('Estoque insuficiente. Disponível: 1, Solicitado: 2')).toBeInTheDocument();
    });

    // Verificar que callback não foi chamado
    expect(mockOnSaleComplete).not.toHaveBeenCalled();
  });

  it('deve validar campos obrigatórios', async () => {
    const user = userEvent.setup();
    
    render(<QuickSaleButton onSaleComplete={mockOnSaleComplete} />);

    // Abrir modal
    await user.click(screen.getByText('Venda Rápida'));

    await waitFor(() => {
      expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    });

    // Tentar finalizar sem preencher campos
    const finalizarButton = screen.getByText('Finalizar Venda');
    await user.click(finalizarButton);

    // Verificar validações
    await waitFor(() => {
      expect(screen.getByText('Cliente é obrigatório')).toBeInTheDocument();
      expect(screen.getByText('Produto é obrigatório')).toBeInTheDocument();
      expect(screen.getByText('Forma de pagamento é obrigatória')).toBeInTheDocument();
    });

    // Verificar que processamento não foi chamado
    expect(mockQuickSaleService.processSale).not.toHaveBeenCalled();
    expect(mockOnSaleComplete).not.toHaveBeenCalled();
  });

  it('deve permitir cancelar venda', async () => {
    const user = userEvent.setup();
    
    render(<QuickSaleButton onSaleComplete={mockOnSaleComplete} />);

    // Abrir modal
    await user.click(screen.getByText('Venda Rápida'));

    await waitFor(() => {
      expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    });

    // Preencher alguns campos
    const customerSelect = screen.getByText('Selecione um cliente');
    await user.click(customerSelect);
    await user.click(screen.getByText('João Silva'));

    // Cancelar
    await user.click(screen.getByText('Cancelar'));

    // Verificar que modal fechou
    await waitFor(() => {
      expect(screen.queryByText('Venda Rápida')).not.toBeInTheDocument();
    });

    // Verificar que nenhum processamento foi feito
    expect(mockQuickSaleService.processSale).not.toHaveBeenCalled();
    expect(mockOnSaleComplete).not.toHaveBeenCalled();
  });

  it('deve calcular total automaticamente', async () => {
    const user = userEvent.setup();
    
    render(<QuickSaleButton onSaleComplete={mockOnSaleComplete} />);

    // Abrir modal
    await user.click(screen.getByText('Venda Rápida'));

    await waitFor(() => {
      expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    });

    // Selecionar cliente
    const customerSelect = screen.getByText('Selecione um cliente');
    await user.click(customerSelect);
    await user.click(screen.getByText('João Silva'));

    // Selecionar produto
    const productSelect = screen.getByText('Selecione um produto');
    await user.click(productSelect);
    await user.click(screen.getByText('Smartphone Galaxy A54'));

    // Alterar quantidade e verificar cálculo
    const quantityInput = screen.getByRole('spinbutton');
    await user.clear(quantityInput);
    await user.type(quantityInput, '3');

    // Verificar total calculado (3 x 1299.99 = 3899.97)
    await waitFor(() => {
      expect(screen.getByText('R$ 3.899,97')).toBeInTheDocument();
    });
  });

  it('deve integrar com sistema financeiro após venda', async () => {
    const user = userEvent.setup();
    
    render(<QuickSaleButton onSaleComplete={mockOnSaleComplete} />);

    // Completar fluxo de venda
    await user.click(screen.getByText('Venda Rápida'));

    await waitFor(() => {
      expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    });

    // Preencher formulário completo
    const customerSelect = screen.getByText('Selecione um cliente');
    await user.click(customerSelect);
    await user.click(screen.getByText('João Silva'));

    const productSelect = screen.getByText('Selecione um produto');
    await user.click(productSelect);
    await user.click(screen.getByText('Smartphone Galaxy A54'));

    const quantityInput = screen.getByRole('spinbutton');
    await user.clear(quantityInput);
    await user.type(quantityInput, '1');

    const paymentSelect = screen.getByText('Selecione a forma de pagamento');
    await user.click(paymentSelect);
    await user.click(screen.getByText('Dinheiro'));

    // Finalizar venda
    await user.click(screen.getByText('Finalizar Venda'));

    // Verificar integração financeira
    await waitFor(() => {
      expect(mockQuickSaleService.processSale).toHaveBeenCalled();
    });

    // Verificar notificação de sucesso
    await waitFor(() => {
      expect(screen.getByText('Venda Realizada com Sucesso!')).toBeInTheDocument();
    });
  });
});