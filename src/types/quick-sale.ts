// Tipos para funcionalidade de venda rápida

export type PaymentMethod = 'dinheiro' | 'cartao_debito' | 'cartao_credito' | 'pix' | 'transferencia';

export interface PaymentOption {
  value: PaymentMethod;
  label: string;
  icon?: string;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  created_at?: string;
}

export interface QuickSaleProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

export interface QuickSaleData {
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface SaleTransaction {
  id: string;
  customerId: string;
  customerName: string;
  items: SaleItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  saleDate: Date;
  userId: string;
  status: 'completed' | 'pending' | 'cancelled';
}

export interface StockUpdate {
  productId: string;
  previousStock: number;
  quantitySold: number;
  newStock: number;
  updateDate: Date;
  transactionId: string;
}

export interface QuickSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaleComplete: (sale: QuickSaleData) => void;
}

export interface QuickSaleFormData {
  customerId: string;
  productId: string;
  quantity: number;
  paymentMethod: PaymentMethod;
}

export interface QuickSaleValidationError {
  field: keyof QuickSaleFormData;
  message: string;
}

export interface QuickSaleState {
  isLoading: boolean;
  products: QuickSaleProduct[];
  customers: Customer[];
  selectedProduct: QuickSaleProduct | null;
  selectedCustomer: Customer | null;
  quantity: number;
  paymentMethod: PaymentMethod | null;
  totalAmount: number;
  errors: QuickSaleValidationError[];
}