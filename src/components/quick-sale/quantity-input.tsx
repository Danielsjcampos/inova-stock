'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Minus, Plus, AlertTriangle, Calculator } from 'lucide-react';

interface QuantityInputProps {
  value: number;
  onValueChange: (quantity: number) => void;
  unitPrice: number;
  maxStock: number;
  productName?: string;
  error?: string;
}

export function QuantityInput({ 
  value, 
  onValueChange, 
  unitPrice, 
  maxStock, 
  productName,
  error 
}: QuantityInputProps) {
  const [inputValue, setInputValue] = useState(value.toString());
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  useEffect(() => {
    setTotalAmount(value * unitPrice);
  }, [value, unitPrice]);

  const handleInputChange = (inputValue: string) => {
    setInputValue(inputValue);
    
    // Permitir campo vazio temporariamente
    if (inputValue === '') {
      onValueChange(0);
      return;
    }

    const numericValue = parseInt(inputValue);
    
    // Validar se é um número válido
    if (!isNaN(numericValue) && numericValue >= 0) {
      onValueChange(numericValue);
    }
  };

  const handleIncrement = () => {
    if (value < maxStock) {
      onValueChange(value + 1);
    }
  };

  const handleDecrement = () => {
    if (value > 1) {
      onValueChange(value - 1);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const isOverStock = value > maxStock;
  const isValidQuantity = value > 0 && value <= maxStock;

  return (
    <div className="space-y-3">
      <Label htmlFor="quantity-input">Quantidade *</Label>
      
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleDecrement}
          disabled={value <= 1}
          className="h-10 w-10"
        >
          <Minus className="h-4 w-4" />
        </Button>
        
        <div className="flex-1">
          <Input
            id="quantity-input"
            type="number"
            min="1"
            max={maxStock}
            value={inputValue}
            onChange={(e) => handleInputChange(e.target.value)}
            className={`text-center text-lg font-medium ${
              error || isOverStock ? 'border-red-500' : ''
            }`}
            placeholder="0"
          />
        </div>
        
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleIncrement}
          disabled={value >= maxStock}
          className="h-10 w-10"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Informações de estoque */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Estoque disponível:</span>
        <Badge variant={maxStock <= 5 ? 'secondary' : 'default'}>
          {maxStock} unidades
        </Badge>
      </div>

      {/* Avisos de validação */}
      {isOverStock && (
        <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded">
          <AlertTriangle className="h-4 w-4" />
          <span>
            Quantidade solicitada ({value}) excede o estoque disponível ({maxStock})
          </span>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {/* Cálculo do total */}
      {unitPrice > 0 && value > 0 && (
        <div className="bg-muted p-3 rounded-lg space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calculator className="h-4 w-4" />
            <span>Cálculo da venda</span>
          </div>
          
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>Produto:</span>
              <span className="font-medium">{productName || 'Produto selecionado'}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span>Preço unitário:</span>
              <span className="font-medium">{formatPrice(unitPrice)}</span>
            </div>
            
            <div className="flex justify-between text-sm">
              <span>Quantidade:</span>
              <span className="font-medium">{value} unidade{value !== 1 ? 's' : ''}</span>
            </div>
            
            <hr className="my-2" />
            
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-green-600">{formatPrice(totalAmount)}</span>
            </div>
          </div>

          {/* Indicador de desconto por quantidade (futuro) */}
          {value >= 10 && (
            <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
              💡 Dica: Considere aplicar desconto para vendas acima de 10 unidades
            </div>
          )}
        </div>
      )}

      {/* Botões de quantidade rápida */}
      {maxStock > 1 && (
        <div className="flex gap-2">
          <span className="text-sm text-muted-foreground self-center">Quantidade rápida:</span>
          {[1, 5, 10].filter(qty => qty <= maxStock).map(qty => (
            <Button
              key={qty}
              type="button"
              variant={value === qty ? 'default' : 'outline'}
              size="sm"
              onClick={() => onValueChange(qty)}
              className="text-xs"
            >
              {qty}
            </Button>
          ))}
          {maxStock > 10 && (
            <Button
              type="button"
              variant={value === maxStock ? 'default' : 'outline'}
              size="sm"
              onClick={() => onValueChange(maxStock)}
              className="text-xs"
            >
              Máx ({maxStock})
            </Button>
          )}
        </div>
      )}
    </div>
  );
}