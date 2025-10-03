import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuantityInput } from '@/components/quick-sale/quantity-input';

describe('QuantityInput', () => {
  const mockOnValueChange = jest.fn();

  const defaultProps = {
    value: 1,
    onValueChange: mockOnValueChange,
    unitPrice: 100,
    maxStock: 10,
    productName: 'Produto Teste'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve renderizar com valor inicial', () => {
    render(<QuantityInput {...defaultProps} />);
    
    expect(screen.getByDisplayValue('1')).toBeInTheDocument();
    expect(screen.getByText('Estoque disponível:')).toBeInTheDocument();
    expect(screen.getByText('10 unidades')).toBeInTheDocument();
  });

  it('deve permitir alteração de quantidade via input', async () => {
    render(<QuantityInput {...defaultProps} />);
    
    const input = screen.getByDisplayValue('1');
    await userEvent.clear(input);
    await userEvent.type(input, '5');
    
    expect(mockOnValueChange).toHaveBeenCalledWith(5);
  });

  it('deve incrementar quantidade com botão +', () => {
    render(<QuantityInput {...defaultProps} />);
    
    const incrementButton = screen.getByRole('button', { name: /plus/i });
    fireEvent.click(incrementButton);
    
    expect(mockOnValueChange).toHaveBeenCalledWith(2);
  });

  it('deve decrementar quantidade com botão -', () => {
    render(<QuantityInput {...defaultProps} value={3} />);
    
    const decrementButton = screen.getByRole('button', { name: /minus/i });
    fireEvent.click(decrementButton);
    
    expect(mockOnValueChange).toHaveBeenCalledWith(2);
  });

  it('deve desabilitar botão - quando quantidade é 1', () => {
    render(<QuantityInput {...defaultProps} value={1} />);
    
    const decrementButton = screen.getByRole('button', { name: /minus/i });
    expect(decrementButton).toBeDisabled();
  });

  it('deve desabilitar botão + quando quantidade atinge estoque máximo', () => {
    render(<QuantityInput {...defaultProps} value={10} />);
    
    const incrementButton = screen.getByRole('button', { name: /plus/i });
    expect(incrementButton).toBeDisabled();
  });

  it('deve calcular e exibir total corretamente', () => {
    render(<QuantityInput {...defaultProps} value={3} />);
    
    expect(screen.getByText('R$ 300,00')).toBeInTheDocument();
    expect(screen.getByText('3 unidades')).toBeInTheDocument();
  });

  it('deve exibir aviso quando quantidade excede estoque', () => {
    render(<QuantityInput {...defaultProps} value={15} />);
    
    expect(screen.getByText(/Quantidade solicitada \(15\) excede o estoque disponível \(10\)/)).toBeInTheDocument();
  });

  it('deve exibir erro personalizado', () => {
    render(<QuantityInput {...defaultProps} error="Erro personalizado" />);
    
    expect(screen.getByText('Erro personalizado')).toBeInTheDocument();
  });

  it('deve exibir botões de quantidade rápida', () => {
    render(<QuantityInput {...defaultProps} />);
    
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Máx (10)')).toBeInTheDocument();
  });

  it('deve permitir seleção de quantidade rápida', () => {
    render(<QuantityInput {...defaultProps} />);
    
    const quickButton = screen.getByText('5');
    fireEvent.click(quickButton);
    
    expect(mockOnValueChange).toHaveBeenCalledWith(5);
  });

  it('deve destacar botão de quantidade rápida selecionado', () => {
    render(<QuantityInput {...defaultProps} value={5} />);
    
    const quickButton = screen.getByText('5');
    expect(quickButton).toHaveClass('bg-primary');
  });

  it('deve exibir dica de desconto para quantidades altas', () => {
    render(<QuantityInput {...defaultProps} value={10} />);
    
    expect(screen.getByText(/Considere aplicar desconto para vendas acima de 10 unidades/)).toBeInTheDocument();
  });

  it('deve lidar com estoque baixo', () => {
    render(<QuantityInput {...defaultProps} maxStock={3} />);
    
    const stockBadge = screen.getByText('3 unidades');
    expect(stockBadge).toHaveClass('bg-secondary');
  });

  it('deve permitir campo vazio temporariamente', async () => {
    render(<QuantityInput {...defaultProps} />);
    
    const input = screen.getByDisplayValue('1');
    await userEvent.clear(input);
    
    expect(mockOnValueChange).toHaveBeenCalledWith(0);
  });

  it('deve ignorar valores não numéricos', async () => {
    render(<QuantityInput {...defaultProps} />);
    
    const input = screen.getByDisplayValue('1');
    await userEvent.clear(input);
    await userEvent.type(input, 'abc');
    
    // Não deve chamar onValueChange para valores inválidos
    expect(mockOnValueChange).toHaveBeenCalledWith(0); // Apenas para clear
  });

  it('deve exibir nome do produto no cálculo', () => {
    render(<QuantityInput {...defaultProps} productName="Smartphone Galaxy" />);
    
    expect(screen.getByText('Smartphone Galaxy')).toBeInTheDocument();
  });

  it('deve exibir produto genérico quando nome não fornecido', () => {
    render(<QuantityInput {...defaultProps} productName={undefined} />);
    
    expect(screen.getByText('Produto selecionado')).toBeInTheDocument();
  });

  it('deve filtrar botões de quantidade rápida baseado no estoque', () => {
    render(<QuantityInput {...defaultProps} maxStock={3} />);
    
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.queryByText('5')).not.toBeInTheDocument();
    expect(screen.queryByText('10')).not.toBeInTheDocument();
    expect(screen.getByText('Máx (3)')).toBeInTheDocument();
  });

  it('deve atualizar valor exibido quando prop value muda', () => {
    const { rerender } = render(<QuantityInput {...defaultProps} value={1} />);
    
    expect(screen.getByDisplayValue('1')).toBeInTheDocument();
    
    rerender(<QuantityInput {...defaultProps} value={7} />);
    
    expect(screen.getByDisplayValue('7')).toBeInTheDocument();
  });
});