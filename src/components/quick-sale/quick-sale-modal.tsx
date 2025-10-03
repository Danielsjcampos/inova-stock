'use client';

import { useState } from 'react';
import { QuickSaleData, Customer, QuickSaleProduct, PaymentMethod } from '@/types/quick-sale';
import { QuickSaleService } from '@/lib/services/quick-sale-service';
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

interface QuickSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaleComplete: (sale: QuickSaleData) => void;
}

export function QuickSaleModal({ isOpen, onClose, onSaleComplete }: QuickSaleModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<QuickSaleProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setSelectedCustomer(null);
    setSelectedProduct(null);
    setQuantity(1);
    setPaymentMethod(null);
    setErrors({});
    setIsProcessing(false);
  };

  const handleClose = () => {
    if (!isProcessing) {
      resetForm();
      onClose();
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedCustomer) {
      newErrors.customer = 'Cliente é obrigatório';
    }

    if (!selectedProduct) {
      newErrors.product = 'Produto é obrigatório';
    }

    if (!quantity || quantity <= 0) {
      newErrors.quantity = 'Quantidade deve ser maior que zero';
    }

    if (selectedProduct && quantity > selectedProduct.stock) {
      newErrors.quantity = 'Quantidade excede o estoque disponível';
    }

    if (!paymentMethod) {
      newErrors.paymentMethod = 'Forma de pagamento é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!selectedCustomer || !selectedProduct || !paymentMethod) {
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
        totalAmount: quantity * selectedProduct.price,
        paymentMethod
      };

      // Processar a venda
      await QuickSaleService.processSale(saleData);

      // Notificar sucesso
      onSaleComplete(saleData);

      // Fechar modal e resetar form
      handleClose();
    } catch (error) {
      console.error('Erro ao processar venda:', error);
      setErrors({
        general: error instanceof Error ? error.message : 'Erro ao processar venda'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const totalAmount = selectedProduct ? quantity * selectedProduct.price : 0;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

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
            onValueChange={(customerId, customer) => {
              setSelectedCustomer(customer);
              setErrors(prev => ({ ...prev, customer: '' }));
            }}
            error={errors.customer}
          />

          <Separator />

          {/* Seleção de Produto */}
          <ProductSelect
            value={selectedProduct?.id || ''}
            onValueChange={(productId, product) => {
              setSelectedProduct(product);
              setQuantity(1); // Reset quantity when product changes
              setErrors(prev => ({ ...prev, product: '', quantity: '' }));
            }}
            error={errors.product}
          />

          {/* Quantidade (só aparece se produto selecionado) */}
          {selectedProduct && (
            <>
              <Separator />
              <QuantityInput
                value={quantity}
                onValueChange={(newQuantity) => {
                  setQuantity(newQuantity);
                  setErrors(prev => ({ ...prev, quantity: '' }));
                }}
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
            onValueChange={(method) => {
              setPaymentMethod(method);
              setErrors(prev => ({ ...prev, paymentMethod: '' }));
            }}
            error={errors.paymentMethod}
          />

          {/* Resumo da Venda */}
          {selectedProduct && selectedCustomer && quantity > 0 && (
            <>
              <Separator />
              <div className="bg-primary/5 p-4 rounded-lg space-y-3">
                <h3 className="font-semibold text-lg">Resumo da Venda</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Cliente:</span>
                    <p className="font-medium">{selectedCustomer.name}</p>
                  </div>
                  
                  <div>
                    <span className="text-muted-foreground">Produto:</span>
                    <p className="font-medium">{selectedProduct.name}</p>
                  </div>
                  
                  <div>
                    <span className="text-muted-foreground">Quantidade:</span>
                    <p className="font-medium">{quantity} unidade{quantity !== 1 ? 's' : ''}</p>
                  </div>
                  
                  <div>
                    <span className="text-muted-foreground">Preço unitário:</span>
                    <p className="font-medium">{formatPrice(selectedProduct.price)}</p>
                  </div>
                  
                  {paymentMethod && (
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Forma de pagamento:</span>
                      <p className="font-medium">
                        {paymentMethod === 'dinheiro' && 'Dinheiro'}
                        {paymentMethod === 'cartao_debito' && 'Cartão de Débito'}
                        {paymentMethod === 'cartao_credito' && 'Cartão de Crédito'}
                        {paymentMethod === 'pix' && 'PIX'}
                        {paymentMethod === 'transferencia' && 'Transferência Bancária'}
                      </p>
                    </div>
                  )}
                </div>
                
                <Separator />
                
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">{formatPrice(totalAmount)}</span>
                </div>
              </div>
            </>
          )}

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
              disabled={isProcessing || !selectedCustomer || !selectedProduct || !paymentMethod || quantity <= 0}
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