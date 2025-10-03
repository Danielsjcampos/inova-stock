'use client';

import { useState, useCallback, useMemo, memo } from 'react';
import { QuickSaleData, Customer, QuickSaleProduct, PaymentMethod } from '@/types/quick-sale';
import { QuickSaleService } from '@/lib/services/quick-sale-service';
import { ErrorHandler } from '@/lib/errors/quick-sale-errors';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CustomerSelect } from './customer-select';
import { ProductSelect } from './product-select';
import { QuantityInput } from './quantity-input';
import { PaymentMethodSelect } from './payment-method-select';
import { Loader2, ShoppingCart, X } from 'lucide-react';

interface OptimizedQuickSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaleComplete: (sale: QuickSaleData) => void;
}

// Componente de resumo memoizado para evitar re-renders desnecessários
const SalesSummary = memo(({ 
  customer, 
  product, 
  quantity, 
  paymentMethod, 
  totalAmount 
}: {
  customer: Customer | null;
  product: QuickSaleProduct | null;
  quantity: number;
  paymentMethod: PaymentMethod | null;
  totalAmount: number;
}) => {
  const formatPrice = useCallback((price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  }, []);

  const formatPaymentMethod = useCallback((method: PaymentMethod) => {
    const methods = {
      'dinheiro': 'Dinheiro',
      'cartao_debito': 'Cartão de Débito',
      'cartao_credito': 'Cartão de Crédito',
      'pix': 'PIX',
      'transferencia': 'Transferência Bancária'
    };
    return methods[method] || method;
  }, []);

  if (!customer || !product || !paymentMethod || quantity <= 0) {
    return null;
  }

  return (
    <div className="bg-primary/5 p-4 rounded-lg space-y-3">
      <h3 className="font-semibold text-lg">Resumo da Venda</h3>
      
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-muted-foreground">Cliente:</span>
          <p className="font-medium">{customer.name}</p>
        </div>
        
        <div>
          <span className="text-muted-foreground">Produto:</span>
          <p className="font-medium">{product.name}</p>
        </div>
        
        <div>
          <span className="text-muted-foreground">Quantidade:</span>
          <p className="font-medium">{quantity} unidade{quantity !== 1 ? 's' : ''}</p>
        </div>
        
        <div>
          <span className="text-muted-foreground">Preço unitário:</span>
          <p className="font-medium">{formatPrice(product.price)}</p>
        </div>
        
        <div className="col-span-2">
          <span className="text-muted-foreground">Forma de pagamento:</span>
          <p className="font-medium">{formatPaymentMethod(paymentMethod)}</p>
        </div>
      </div>
      
      <Separator />
      
      <div className="flex justify-between items-center text-xl font-bold">
        <span>Total:</span>
        <span className="text-green-600">{formatPrice(totalAmount)}</span>
      </div>
    </div>
  );
});

SalesSummary.displayName = 'SalesSummary';

export function OptimizedQuickSaleModal({ isOpen, onClose, onSaleComplete }: OptimizedQuickSaleModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<QuickSaleProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Memoizar cálculo do total para evitar recálculos desnecessários
  const totalAmount = useMemo(() => {
    return selectedProduct ? quantity * selectedProduct.price : 0;
  }, [selectedProduct, quantity]);

  // Memoizar validação do formulário
  const isFormValid = useMemo(() => {
    return !!(selectedCustomer && selectedProduct && quantity > 0 && paymentMethod);
  }, [selectedCustomer, selectedProduct, quantity, paymentMethod]);

  // Callback memoizado para reset do formulário
  const resetForm = useCallback(() => {
    setSelectedCustomer(null);
    setSelectedProduct(null);
    setQuantity(1);
    setPaymentMethod(null);
    setErrors({});
    setIsProcessing(false);
  }, []);

  // Callback memoizado para fechar modal
  const handleClose = useCallback(() => {
    if (!isProcessing) {
      resetForm();
      onClose();
    }
  }, [isProcessing, resetForm, onClose]);

  // Validação otimizada do formulário
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!selectedCustomer) {
      newErrors.customer = 'Cliente é obrigatório';
    }

    if (!selectedProduct) {
      newErrors.product = 'Produto é obrigatório';
    } else {
      if (!quantity || quantity <= 0) {
        newErrors.quantity = 'Quantidade deve ser maior que zero';
      } else if (quantity > selectedProduct.stock) {
        newErrors.quantity = 'Quantidade excede o estoque disponível';
      }
    }

    if (!paymentMethod) {
      newErrors.paymentMethod = 'Forma de pagamento é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [selectedCustomer, selectedProduct, quantity, paymentMethod]);

  // Handler otimizado para submissão
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !selectedCustomer || !selectedProduct || !paymentMethod) {
      return;
    }

    setIsProcessing(true);

    try {
      const saleData: QuickSaleData = {
        customerId: selectedCustomer.id,
        customerName: selectedCustomer.name,
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantity,
        unitPrice: selectedProduct.price,
        totalAmount,
        paymentMethod
      };

      await QuickSaleService.processSale(saleData);
      onSaleComplete(saleData);
      handleClose();
    } catch (error) {
      const errorMessage = ErrorHandler.formatErrorForUser(error);
      setErrors({ general: errorMessage });
    } finally {
      setIsProcessing(false);
    }
  }, [validateForm, selectedCustomer, selectedProduct, paymentMethod, quantity, totalAmount, onSaleComplete, handleClose]);

  // Handlers memoizados para seleções
  const handleCustomerChange = useCallback((customerId: string, customer: Customer) => {
    setSelectedCustomer(customer);
    setErrors(prev => ({ ...prev, customer: '' }));
  }, []);

  const handleProductChange = useCallback((productId: string, product: QuickSaleProduct) => {
    setSelectedProduct(product);
    setQuantity(1); // Reset quantity when product changes
    setErrors(prev => ({ ...prev, product: '', quantity: '' }));
  }, []);

  const handleQuantityChange = useCallback((newQuantity: number) => {
    setQuantity(newQuantity);
    setErrors(prev => ({ ...prev, quantity: '' }));
  }, []);

  const handlePaymentMethodChange = useCallback((method: PaymentMethod) => {
    setPaymentMethod(method);
    setErrors(prev => ({ ...prev, paymentMethod: '' }));
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              <DialogTitle>Venda Rápida</DialogTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              disabled={isProcessing}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Erro geral */}
          {errors.general && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {errors.general}
            </div>
          )}

          {/* Seleção de Cliente */}
          <CustomerSelect
            value={selectedCustomer?.id || ''}
            onValueChange={handleCustomerChange}
            error={errors.customer}
          />

          <Separator />

          {/* Seleção de Produto */}
          <ProductSelect
            value={selectedProduct?.id || ''}
            onValueChange={handleProductChange}
            error={errors.product}
          />

          {/* Quantidade (só aparece se produto selecionado) */}
          {selectedProduct && (
            <>
              <Separator />
              <QuantityInput
                value={quantity}
                onValueChange={handleQuantityChange}
                unitPrice={selectedProduct.price}
                maxStock={selectedProduct.stock}
                productName={selectedProduct.name}
                error={errors.quantity}
              />
            </>
          )}

          <Separator />

          {/* Forma de Pagamento */}
          <PaymentMethodSelect
            value={paymentMethod}
            onValueChange={handlePaymentMethodChange}
            error={errors.paymentMethod}
          />

          {/* Resumo da Venda */}
          <SalesSummary
            customer={selectedCustomer}
            product={selectedProduct}
            quantity={quantity}
            paymentMethod={paymentMethod}
            totalAmount={totalAmount}
          />

          {/* Botões de Ação */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isProcessing}
              className="flex-1"
            >
              Cancelar
            </Button>
            
            <Button
              type="submit"
              disabled={isProcessing || !isFormValid}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                <>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Finalizar Venda
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}