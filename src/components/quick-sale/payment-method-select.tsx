'use client';

import { PaymentMethod, PaymentOption } from '@/types/quick-sale';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Banknote, 
  CreditCard, 
  Smartphone, 
  ArrowRightLeft,
  Wallet
} from 'lucide-react';

interface PaymentMethodSelectProps {
  value: PaymentMethod | null;
  onValueChange: (paymentMethod: PaymentMethod) => void;
  error?: string;
}

const paymentOptions: PaymentOption[] = [
  {
    value: 'dinheiro',
    label: 'Dinheiro',
    icon: 'banknote'
  },
  {
    value: 'cartao_debito',
    label: 'Cartão de Débito',
    icon: 'card'
  },
  {
    value: 'cartao_credito',
    label: 'Cartão de Crédito',
    icon: 'card'
  },
  {
    value: 'pix',
    label: 'PIX',
    icon: 'smartphone'
  },
  {
    value: 'transferencia',
    label: 'Transferência Bancária',
    icon: 'transfer'
  }
];

const getPaymentIcon = (iconType: string) => {
  switch (iconType) {
    case 'banknote':
      return <Banknote className="h-4 w-4" />;
    case 'card':
      return <CreditCard className="h-4 w-4" />;
    case 'smartphone':
      return <Smartphone className="h-4 w-4" />;
    case 'transfer':
      return <ArrowRightLeft className="h-4 w-4" />;
    default:
      return <Wallet className="h-4 w-4" />;
  }
};

const getPaymentDescription = (method: PaymentMethod) => {
  switch (method) {
    case 'dinheiro':
      return 'Pagamento em espécie';
    case 'cartao_debito':
      return 'Débito na conta corrente';
    case 'cartao_credito':
      return 'Parcelamento disponível';
    case 'pix':
      return 'Transferência instantânea';
    case 'transferencia':
      return 'TED/DOC bancário';
    default:
      return '';
  }
};

const getPaymentBadge = (method: PaymentMethod) => {
  switch (method) {
    case 'dinheiro':
      return { variant: 'default' as const, text: 'À vista' };
    case 'cartao_debito':
      return { variant: 'secondary' as const, text: 'Débito' };
    case 'cartao_credito':
      return { variant: 'outline' as const, text: 'Crédito' };
    case 'pix':
      return { variant: 'default' as const, text: 'Instantâneo' };
    case 'transferencia':
      return { variant: 'secondary' as const, text: 'Bancário' };
    default:
      return { variant: 'default' as const, text: '' };
  }
};

export function PaymentMethodSelect({ value, onValueChange, error }: PaymentMethodSelectProps) {
  const selectedOption = paymentOptions.find(option => option.value === value);

  return (
    <div className="space-y-2">
      <Label htmlFor="payment-method-select">Forma de Pagamento *</Label>
      
      <Select value={value || ''} onValueChange={(value) => onValueChange(value as PaymentMethod)}>
        <SelectTrigger className={error ? 'border-red-500' : ''}>
          <SelectValue placeholder="Selecione a forma de pagamento">
            {selectedOption && (
              <div className="flex items-center gap-2">
                {getPaymentIcon(selectedOption.icon || 'wallet')}
                <span>{selectedOption.label}</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {paymentOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {getPaymentIcon(option.icon || 'wallet')}
                  <div className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {getPaymentDescription(option.value)}
                    </span>
                  </div>
                </div>
                <Badge variant={getPaymentBadge(option.value).variant} className="ml-2">
                  {getPaymentBadge(option.value).text}
                </Badge>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {value && (
        <div className="p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            {getPaymentIcon(selectedOption?.icon || 'wallet')}
            <span className="font-medium">{selectedOption?.label}</span>
            <Badge variant={getPaymentBadge(value).variant}>
              {getPaymentBadge(value).text}
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground">
            {getPaymentDescription(value)}
          </p>

          {/* Informações específicas por método de pagamento */}
          {value === 'dinheiro' && (
            <div className="mt-2 text-sm text-blue-600 bg-blue-50 p-2 rounded">
              💡 Lembre-se de conferir o troco necessário
            </div>
          )}

          {value === 'cartao_credito' && (
            <div className="mt-2 text-sm text-green-600 bg-green-50 p-2 rounded">
              ℹ️ Parcelamento pode ser configurado na máquina
            </div>
          )}

          {value === 'pix' && (
            <div className="mt-2 text-sm text-purple-600 bg-purple-50 p-2 rounded">
              ⚡ Pagamento será confirmado instantaneamente
            </div>
          )}

          {value === 'transferencia' && (
            <div className="mt-2 text-sm text-orange-600 bg-orange-50 p-2 rounded">
              ⏰ Aguardar confirmação do pagamento (1-2 dias úteis)
            </div>
          )}
        </div>
      )}

      {/* Métodos de pagamento mais usados */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-sm text-muted-foreground self-center">Rápido:</span>
        {['dinheiro', 'pix', 'cartao_debito'].map((method) => {
          const option = paymentOptions.find(opt => opt.value === method);
          if (!option) return null;
          
          return (
            <button
              key={method}
              type="button"
              onClick={() => onValueChange(method as PaymentMethod)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs border transition-colors ${
                value === method 
                  ? 'bg-primary text-primary-foreground border-primary' 
                  : 'bg-background hover:bg-muted border-border'
              }`}
            >
              {getPaymentIcon(option.icon || 'wallet')}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}