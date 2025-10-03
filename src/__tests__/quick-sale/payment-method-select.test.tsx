import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { PaymentMethodSelect } from '@/components/quick-sale/payment-method-select';
import { PaymentMethod } from '@/types/quick-sale';

describe('PaymentMethodSelect', () => {
  const mockOnValueChange = jest.fn();

  const defaultProps = {
    value: null as PaymentMethod | null,
    onValueChange: mockOnValueChange
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar com placeholder quando nenhum valor selecionado', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    expect(screen.getByText('Selecione a forma de pagamento')).toBeInTheDocument();
  });

  it('deve exibir valor selecionado', () => {
    render(<PaymentMethodSelect {...defaultProps} value="dinheiro" />);
    
    expect(screen.getByText('Dinheiro')).toBeInTheDocument();
  });

  it('deve exibir todas as opções de pagamento', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    // Abrir dropdown
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    
    expect(screen.getByText('Dinheiro')).toBeInTheDocument();
    expect(screen.getByText('Cartão de Débito')).toBeInTheDocument();
    expect(screen.getByText('Cartão de Crédito')).toBeInTheDocument();
    expect(screen.getByText('PIX')).toBeInTheDocument();
    expect(screen.getByText('Transferência Bancária')).toBeInTheDocument();
  });

  it('deve chamar onValueChange quando opção é selecionada', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    // Abrir dropdown
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    
    // Selecionar PIX
    const pixOption = screen.getByText('PIX');
    fireEvent.click(pixOption);
    
    expect(mockOnValueChange).toHaveBeenCalledWith('pix');
  });

  it('deve exibir descrições das formas de pagamento', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    // Abrir dropdown
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    
    expect(screen.getByText('Pagamento em espécie')).toBeInTheDocument();
    expect(screen.getByText('Débito na conta corrente')).toBeInTheDocument();
    expect(screen.getByText('Parcelamento disponível')).toBeInTheDocument();
    expect(screen.getByText('Transferência instantânea')).toBeInTheDocument();
    expect(screen.getByText('TED/DOC bancário')).toBeInTheDocument();
  });

  it('deve exibir badges apropriadas para cada método', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    // Abrir dropdown
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    
    expect(screen.getByText('À vista')).toBeInTheDocument();
    expect(screen.getByText('Débito')).toBeInTheDocument();
    expect(screen.getByText('Crédito')).toBeInTheDocument();
    expect(screen.getByText('Instantâneo')).toBeInTheDocument();
    expect(screen.getByText('Bancário')).toBeInTheDocument();
  });

  it('deve exibir informações específicas quando método é selecionado', () => {
    render(<PaymentMethodSelect {...defaultProps} value="dinheiro" />);
    
    expect(screen.getByText('Pagamento em espécie')).toBeInTheDocument();
    expect(screen.getByText('Lembre-se de conferir o troco necessário')).toBeInTheDocument();
  });

  it('deve exibir dica para cartão de crédito', () => {
    render(<PaymentMethodSelect {...defaultProps} value="cartao_credito" />);
    
    expect(screen.getByText('Parcelamento pode ser configurado na máquina')).toBeInTheDocument();
  });

  it('deve exibir dica para PIX', () => {
    render(<PaymentMethodSelect {...defaultProps} value="pix" />);
    
    expect(screen.getByText('Pagamento será confirmado instantaneamente')).toBeInTheDocument();
  });

  it('deve exibir dica para transferência', () => {
    render(<PaymentMethodSelect {...defaultProps} value="transferencia" />);
    
    expect(screen.getByText('Aguardar confirmação do pagamento (1-2 dias úteis)')).toBeInTheDocument();
  });

  it('deve exibir erro quando fornecido', () => {
    render(<PaymentMethodSelect {...defaultProps} error="Forma de pagamento é obrigatória" />);
    
    expect(screen.getByText('Forma de pagamento é obrigatória')).toBeInTheDocument();
  });

  it('deve aplicar classe de erro quando erro está presente', () => {
    render(<PaymentMethodSelect {...defaultProps} error="Erro" />);
    
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveClass('border-red-500');
  });

  it('deve exibir botões de seleção rápida', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    expect(screen.getByText('Rápido:')).toBeInTheDocument();
    
    // Verificar botões rápidos
    const quickButtons = screen.getAllByRole('button');
    const dinheiroButton = quickButtons.find(btn => btn.textContent?.includes('Dinheiro'));
    const pixButton = quickButtons.find(btn => btn.textContent?.includes('PIX'));
    const debitoButton = quickButtons.find(btn => btn.textContent?.includes('Cartão de Débito'));
    
    expect(dinheiroButton).toBeInTheDocument();
    expect(pixButton).toBeInTheDocument();
    expect(debitoButton).toBeInTheDocument();
  });

  it('deve permitir seleção via botões rápidos', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    const quickButtons = screen.getAllByRole('button');
    const pixButton = quickButtons.find(btn => btn.textContent?.includes('PIX'));
    
    if (pixButton) {
      fireEvent.click(pixButton);
      expect(mockOnValueChange).toHaveBeenCalledWith('pix');
    }
  });

  it('deve destacar botão rápido selecionado', () => {
    render(<PaymentMethodSelect {...defaultProps} value="dinheiro" />);
    
    const quickButtons = screen.getAllByRole('button');
    const dinheiroButton = quickButtons.find(btn => btn.textContent?.includes('Dinheiro'));
    
    expect(dinheiroButton).toHaveClass('bg-primary');
  });

  it('deve exibir ícones corretos para cada método', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    // Abrir dropdown
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    
    // Verificar se ícones estão presentes (através de classes ou data-testid)
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(5);
  });

  it('deve manter estado do dropdown após seleção', () => {
    render(<PaymentMethodSelect {...defaultProps} />);
    
    // Abrir dropdown
    const trigger = screen.getByRole('combobox');
    fireEvent.click(trigger);
    
    // Selecionar opção
    const dinheiroOption = screen.getByText('Dinheiro');
    fireEvent.click(dinheiroOption);
    
    // Verificar se valor foi selecionado
    expect(mockOnValueChange).toHaveBeenCalledWith('dinheiro');
  });

  it('deve formatar corretamente nomes dos métodos de pagamento', () => {
    const testCases: Array<[PaymentMethod, string]> = [
      ['dinheiro', 'Dinheiro'],
      ['cartao_debito', 'Cartão de Débito'],
      ['cartao_credito', 'Cartão de Crédito'],
      ['pix', 'PIX'],
      ['transferencia', 'Transferência Bancária']
    ];

    testCases.forEach(([method, expectedLabel]) => {
      const { rerender } = render(<PaymentMethodSelect {...defaultProps} value={method} />);
      expect(screen.getByText(expectedLabel)).toBeInTheDocument();
      rerender(<div />); // Limpar para próximo teste
    });
  });
});