'use client';

import { useState, useEffect } from 'react';
import { QuickSaleData } from '@/types/quick-sale';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle2, 
  Printer, 
  Share2, 
  Download,
  ShoppingCart,
  User,
  Package,
  CreditCard,
  Calendar,
  Hash
} from 'lucide-react';

interface SaleSuccessNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  saleData: QuickSaleData;
  transactionId?: string;
}

export function SaleSuccessNotification({ 
  isOpen, 
  onClose, 
  saleData,
  transactionId 
}: SaleSuccessNotificationProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const formatPaymentMethod = (method: string) => {
    const methods = {
      'dinheiro': 'Dinheiro',
      'cartao_debito': 'Cartão de Débito',
      'cartao_credito': 'Cartão de Crédito',
      'pix': 'PIX',
      'transferencia': 'Transferência Bancária'
    };
    return methods[method as keyof typeof methods] || method;
  };

  const handlePrint = () => {
    const printContent = `
      INOVA-STOCK - COMPROVANTE DE VENDA
      ================================
      
      Transação: ${transactionId || 'N/A'}
      Data: ${new Date().toLocaleString('pt-BR')}
      
      CLIENTE
      Nome: ${saleData.customerName}
      
      PRODUTO
      ${saleData.productName}
      Quantidade: ${saleData.quantity}
      Preço unitário: ${formatPrice(saleData.unitPrice)}
      
      PAGAMENTO
      Forma: ${formatPaymentMethod(saleData.paymentMethod)}
      Total: ${formatPrice(saleData.totalAmount)}
      
      ================================
      Obrigado pela preferência!
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Comprovante de Venda</title>
            <style>
              body { font-family: monospace; padding: 20px; }
              pre { white-space: pre-wrap; }
            </style>
          </head>
          <body>
            <pre>${printContent}</pre>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Venda Realizada - Inova-Stock',
      text: `Venda concluída: ${saleData.productName} para ${saleData.customerName} - ${formatPrice(saleData.totalAmount)}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        console.log('Compartilhamento cancelado');
      }
    } else {
      // Fallback para copiar para clipboard
      navigator.clipboard.writeText(shareData.text);
      alert('Informações copiadas para a área de transferência!');
    }
  };

  const handleDownloadReceipt = () => {
    const receiptData = {
      transactionId: transactionId || 'N/A',
      date: new Date().toISOString(),
      customer: saleData.customerName,
      product: saleData.productName,
      quantity: saleData.quantity,
      unitPrice: saleData.unitPrice,
      total: saleData.totalAmount,
      paymentMethod: saleData.paymentMethod
    };

    const dataStr = JSON.stringify(receiptData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `venda_${transactionId || Date.now()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        {/* Efeito de confetti */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-green-400 rounded-full animate-bounce"
                  style={{
                    left: `${Math.random() * 100 - 50}px`,
                    animationDelay: `${Math.random() * 2}s`,
                    animationDuration: `${1 + Math.random()}s`
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <DialogHeader>
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <DialogTitle className="text-center text-xl font-bold text-green-600">
            Venda Realizada com Sucesso!
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* ID da Transação */}
          {transactionId && (
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <Hash className="h-4 w-4" />
                <span>ID da Transação</span>
              </div>
              <p className="font-mono text-sm font-medium">{transactionId}</p>
            </div>
          )}

          {/* Resumo da Venda */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Cliente:</span>
              <span className="font-medium">{saleData.customerName}</span>
            </div>

            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Produto:</span>
              <span className="font-medium">{saleData.productName}</span>
            </div>

            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Quantidade:</span>
              <span className="font-medium">{saleData.quantity} unidade{saleData.quantity !== 1 ? 's' : ''}</span>
            </div>

            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Pagamento:</span>
              <Badge variant="outline">
                {formatPaymentMethod(saleData.paymentMethod)}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Data:</span>
              <span className="font-medium">{new Date().toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <Separator />

          {/* Total */}
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total da Venda:</span>
              <span className="text-2xl font-bold text-green-600">
                {formatPrice(saleData.totalAmount)}
              </span>
            </div>
          </div>

          {/* Ações */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="flex-1"
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleShare}
              className="flex-1"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Compartilhar
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadReceipt}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Baixar
            </Button>
          </div>

          {/* Botão de Fechar */}
          <Button onClick={onClose} className="w-full">
            Continuar
          </Button>

          {/* Mensagem de agradecimento */}
          <p className="text-center text-sm text-muted-foreground">
            Obrigado por usar o Inova-Stock! 🎉
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}