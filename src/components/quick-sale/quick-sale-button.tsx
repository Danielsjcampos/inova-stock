'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { QuickSaleModal } from './quick-sale-modal';
import { SaleSuccessNotification } from './sale-success-notification';
import { QuickSaleData } from '@/types/quick-sale';
import { Zap, ShoppingCart } from 'lucide-react';

interface QuickSaleButtonProps {
  onSaleComplete?: (sale: QuickSaleData) => void;
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function QuickSaleButton({ 
  onSaleComplete, 
  variant = 'default',
  size = 'default',
  className = ''
}: QuickSaleButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [lastSale, setLastSale] = useState<QuickSaleData | null>(null);

  const handleSaleComplete = (sale: QuickSaleData) => {
    setIsModalOpen(false);
    setLastSale(sale);
    setShowSuccessNotification(true);
    onSaleComplete?.(sale);
  };

  return (
    <>
      <Button
        onClick={() => setIsModalOpen(true)}
        variant={variant}
        size={size}
        className={`gap-2 ${className}`}
      >
        <Zap className="h-4 w-4" />
        Venda Rápida
      </Button>

      <QuickSaleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaleComplete={handleSaleComplete}
      />

      {lastSale && (
        <SaleSuccessNotification
          isOpen={showSuccessNotification}
          onClose={() => setShowSuccessNotification(false)}
          saleData={lastSale}
          transactionId={`sale_${Date.now()}`}
        />
      )}
    </>
  );
}

// Versão compacta para usar em cards ou espaços menores
export function QuickSaleButtonCompact({ 
  onSaleComplete, 
  className = ''
}: QuickSaleButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [lastSale, setLastSale] = useState<QuickSaleData | null>(null);

  const handleSaleComplete = (sale: QuickSaleData) => {
    setIsModalOpen(false);
    setLastSale(sale);
    setShowSuccessNotification(true);
    onSaleComplete?.(sale);
  };

  return (
    <>
      <Button
        onClick={() => setIsModalOpen(true)}
        size="sm"
        className={`gap-1 ${className}`}
      >
        <ShoppingCart className="h-3 w-3" />
        Vender
      </Button>

      <QuickSaleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaleComplete={handleSaleComplete}
      />

      {lastSale && (
        <SaleSuccessNotification
          isOpen={showSuccessNotification}
          onClose={() => setShowSuccessNotification(false)}
          saleData={lastSale}
          transactionId={`sale_${Date.now()}`}
        />
      )}
    </>
  );
}

// Versão com ícone apenas para espaços muito limitados
export function QuickSaleButtonIcon({ 
  onSaleComplete, 
  className = ''
}: QuickSaleButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);
  const [lastSale, setLastSale] = useState<QuickSaleData | null>(null);

  const handleSaleComplete = (sale: QuickSaleData) => {
    setIsModalOpen(false);
    setLastSale(sale);
    setShowSuccessNotification(true);
    onSaleComplete?.(sale);
  };

  return (
    <>
      <Button
        onClick={() => setIsModalOpen(true)}
        size="icon"
        className={className}
        title="Venda Rápida"
      >
        <Zap className="h-4 w-4" />
      </Button>

      <QuickSaleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSaleComplete={handleSaleComplete}
      />

      {lastSale && (
        <SaleSuccessNotification
          isOpen={showSuccessNotification}
          onClose={() => setShowSuccessNotification(false)}
          saleData={lastSale}
          transactionId={`sale_${Date.now()}`}
        />
      )}
    </>
  );
}