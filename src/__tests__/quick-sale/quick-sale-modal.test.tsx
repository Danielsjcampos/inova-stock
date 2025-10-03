import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuickSaleModal } from '@/components/quick-sale/quick-sale-modal';
import { QuickSaleService } from '@/lib/services/quick-sale-service';

// Mock do QuickSaleService
jest.mock('@/lib/services/quick-sale-service');
const mockQuickSaleService = QuickSaleService as jest.Mocked<typeof QuickSaleService>;

// Mock dos componentes filhos
jest.mock('@/components/quick-sale/customer-select', () => ({
  CustomerSelect: ({ onValueChange, error }: any) => (
    <div data-testid="customer-select">
      <button onClick={() => onValueChange('1', { id: '1', name: 'Cliente Teste' })}>
        Selecionar Cliente
      </button>
      {error && <span data-testid="customer-error">{error}</span>}
    </div>
  )
}));

jest.mock('@/components/quick-sale/product-select', () => ({
  ProductSelect: ({ onValueChange, error }: any) => (
    <div data-testid="product-select">
      <button onClick={() => onValueChange('1', { 
        id: '1', 
        name: 'Produto Teste', 
        price: 100, 
        stock: 10, 
        category: 'Teste' 
      })}>
        Selecionar Produto
      </button>
      {error && <span data-testid="product-error">{error}</span>}
    </div>
  )
}));

jest.mock('@/components/quick-sale/quantity-input', () => ({
  QuantityInput: ({ value, onValueChange, error }: any) => (
    <div data-testid="quantity-input">
      <input 
        type="number" 
        value={value} 
        onChange={(e) => onValueChange(parseInt(e.target.value) || 0)}
        data-testid="quantity-field"
      />
      {error && <span data-testid="quantity-error">{error}</span>}
    </div>
  )
}));

jest.mock('@/components/quick-sale/payment-method-select', () => ({
  PaymentMethodSelect: ({ onValueChange, error }: any) => (
    <div data-testid="payment-method-select">
      <button onClick={() => onValueChange('dinheiro')}>
        Selecionar Dinheiro
      </button>
      {error && <span data-testid="payment-error">{error}</span>}
    </div>
  )
}));

describe('QuickSaleModal', () => {
  const mockOnClose = jest.fn();
  const mockOnSaleComplete = jest.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onSaleComplete: mockOnSaleComplete
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockQuickSaleService.processSale.mockResolvedValue({
      id: 'sale_123',
      customerId: '1',
      customerName: 'Cliente Teste',
      items: [{
        productId: '1',
        productName: 'Produto Teste',
        quantity: 2,
        unitPrice: 100,
        totalPrice: 200
      }],
      totalAmount: 200,
      paymentMethod: 'dinheiro',
      saleDate: new Date(),
      userId: 'user_1',
      status: 'completed'
    });
  });

  it('deve renderizar o modal quando aberto', () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    expect(screen.getByText('Venda Rápida')).toBeInTheDocument();
    expect(screen.getByTestId('customer-select')).toBeInTheDocument();
    expect(screen.getByTestId('product-select')).toBeInTheDocument();
    expect(screen.getByTestId('quantity-input')).toBeInTheDocument();
    expect(screen.getByTestId('payment-method-select')).toBeInTheDocument();
  });

  it('não deve renderizar quando fechado', () => {
    render(<QuickSaleModal {...defaultProps} isOpen={false} />);
    
    expect(screen.queryByText('Venda Rápida')).not.toBeInTheDocument();
  });

  it('deve permitir seleção de cliente', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    const selectButton = screen.getByText('Selecionar Cliente');
    fireEvent.click(selectButton);
    
    // Verificar se o resumo aparece após seleção
    await waitFor(() => {
      expect(screen.getByText('Cliente Teste')).toBeInTheDocument();
    });
  });

  it('deve permitir seleção de produto', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    const selectButton = screen.getByText('Selecionar Produto');
    fireEvent.click(selectButton);
    
    await waitFor(() => {
      expect(screen.getByText('Produto Teste')).toBeInTheDocument();
    });
  });

  it('deve permitir alteração de quantidade', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    const quantityInput = screen.getByTestId('quantity-field');
    await userEvent.clear(quantityInput);
    await userEvent.type(quantityInput, '3');
    
    expect(quantityInput).toHaveValue(3);
  });

  it('deve permitir seleção de forma de pagamento', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    const selectButton = screen.getByText('Selecionar Dinheiro');
    fireEvent.click(selectButton);
    
    await waitFor(() => {
      expect(screen.getByText('Dinheiro')).toBeInTheDocument();
    });
  });

  it('deve exibir resumo da venda quando todos os campos estão preenchidos', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    // Selecionar cliente
    fireEvent.click(screen.getByText('Selecionar Cliente'));
    
    // Selecionar produto
    fireEvent.click(screen.getByText('Selecionar Produto'));
    
    // Alterar quantidade
    const quantityInput = screen.getByTestId('quantity-field');
    await userEvent.clear(quantityInput);
    await userEvent.type(quantityInput, '2');
    
    // Selecionar pagamento
    fireEvent.click(screen.getByText('Selecionar Dinheiro'));
    
    await waitFor(() => {
      expect(screen.getByText('Resumo da Venda')).toBeInTheDocument();
      expect(screen.getByText('R$ 200,00')).toBeInTheDocument();
    });
  });

  it('deve validar campos obrigatórios antes de submeter', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    const submitButton = screen.getByText('Finalizar Venda');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByTestId('customer-error')).toHaveTextContent('Cliente é obrigatório');
      expect(screen.getByTestId('product-error')).toHaveTextContent('Produto é obrigatório');
      expect(screen.getByTestId('payment-error')).toHaveTextContent('Forma de pagamento é obrigatória');
    });
  });

  it('deve processar venda com sucesso', async () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    // Preencher todos os campos
    fireEvent.click(screen.getByText('Selecionar Cliente'));
    fireEvent.click(screen.getByText('Selecionar Produto'));
    
    const quantityInput = screen.getByTestId('quantity-field');
    await userEvent.clear(quantityInput);
    await userEvent.type(quantityInput, '2');
    
    fireEvent.click(screen.getByText('Selecionar Dinheiro'));
    
    // Submeter formulário
    const submitButton = screen.getByText('Finalizar Venda');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockQuickSaleService.processSale).toHaveBeenCalledWith({
        customerId: '1',
        customerName: 'Cliente Teste',
        productId: '1',
        productName: 'Produto Teste',
        quantity: 2,
        unitPrice: 100,
        totalAmount: 200,
        paymentMethod: 'dinheiro'
      });
      
      expect(mockOnSaleComplete).toHaveBeenCalled();
    });
  });

  it('deve exibir erro quando processamento falha', async () => {
    mockQuickSaleService.processSale.mockRejectedValueOnce(
      new Error('Estoque insuficiente')
    );
    
    render(<QuickSaleModal {...defaultProps} />);
    
    // Preencher todos os campos
    fireEvent.click(screen.getByText('Selecionar Cliente'));
    fireEvent.click(screen.getByText('Selecionar Produto'));
    fireEvent.click(screen.getByText('Selecionar Dinheiro'));
    
    // Submeter formulário
    const submitButton = screen.getByText('Finalizar Venda');
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Estoque insuficiente')).toBeInTheDocument();
    });
  });

  it('deve fechar modal ao clicar em cancelar', () => {
    render(<QuickSaleModal {...defaultProps} />);
    
    const cancelButton = screen.getByText('Cancelar');
    fireEvent.click(cancelButton);
    
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('deve resetar formulário ao fechar modal', async () => {
    const { rerender } = render(<QuickSaleModal {...defaultProps} />);
    
    // Preencher alguns campos
    fireEvent.click(screen.getByText('Selecionar Cliente'));
    fireEvent.click(screen.getByText('Selecionar Produto'));
    
    // Fechar modal
    rerender(<QuickSaleModal {...defaultProps} isOpen={false} />);
    
    // Reabrir modal
    rerender(<QuickSaleModal {...defaultProps} isOpen={true} />);
    
    // Verificar se campos foram resetados
    expect(screen.queryByText('Cliente Teste')).not.toBeInTheDocument();
    expect(screen.queryByText('Produto Teste')).not.toBeInTheDocument();
  });

  it('deve desabilitar botão de submit durante processamento', async () => {
    // Mock para simular processamento lento
    mockQuickSaleService.processSale.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    );
    
    render(<QuickSaleModal {...defaultProps} />);
    
    // Preencher campos
    fireEvent.click(screen.getByText('Selecionar Cliente'));
    fireEvent.click(screen.getByText('Selecionar Produto'));
    fireEvent.click(screen.getByText('Selecionar Dinheiro'));
    
    // Submeter formulário
    const submitButton = screen.getByText('Finalizar Venda');
    fireEvent.click(submitButton);
    
    // Verificar se botão está desabilitado e mostra loading
    await waitFor(() => {
      expect(screen.getByText('Processando...')).toBeInTheDocument();
      expect(submitButton).toBeDisabled();
    });
  });
});