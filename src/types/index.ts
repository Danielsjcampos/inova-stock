import { Database } from './database';

// Tipos base das tabelas
export type Product = Database['public']['Tables']['products']['Row'];
export type ProductInsert = Database['public']['Tables']['products']['Insert'];
export type ProductUpdate = Database['public']['Tables']['products']['Update'];

export type Customer = Database['public']['Tables']['customers']['Row'];
export type CustomerInsert = Database['public']['Tables']['customers']['Insert'];
export type CustomerUpdate = Database['public']['Tables']['customers']['Update'];

export type Supplier = Database['public']['Tables']['suppliers']['Row'];
export type SupplierInsert = Database['public']['Tables']['suppliers']['Insert'];
export type SupplierUpdate = Database['public']['Tables']['suppliers']['Update'];

export type StockMove = Database['public']['Tables']['stock_moves']['Row'];
export type StockMoveInsert = Database['public']['Tables']['stock_moves']['Insert'];
export type StockMoveUpdate = Database['public']['Tables']['stock_moves']['Update'];

export type ARInvoice = Database['public']['Tables']['ar_invoices']['Row'];
export type ARInvoiceInsert = Database['public']['Tables']['ar_invoices']['Insert'];
export type ARInvoiceUpdate = Database['public']['Tables']['ar_invoices']['Update'];

export type ARInvoiceItem = Database['public']['Tables']['ar_invoice_items']['Row'];
export type ARInvoiceItemInsert = Database['public']['Tables']['ar_invoice_items']['Insert'];
export type ARInvoiceItemUpdate = Database['public']['Tables']['ar_invoice_items']['Update'];

export type APBill = Database['public']['Tables']['ap_bills']['Row'];
export type APBillInsert = Database['public']['Tables']['ap_bills']['Insert'];
export type APBillUpdate = Database['public']['Tables']['ap_bills']['Update'];

export type APBillItem = Database['public']['Tables']['ap_bill_items']['Row'];
export type APBillItemInsert = Database['public']['Tables']['ap_bill_items']['Insert'];
export type APBillItemUpdate = Database['public']['Tables']['ap_bill_items']['Update'];

export type ARReceipt = Database['public']['Tables']['ar_receipts']['Row'];
export type ARReceiptInsert = Database['public']['Tables']['ar_receipts']['Insert'];
export type ARReceiptUpdate = Database['public']['Tables']['ar_receipts']['Update'];

export type APPayment = Database['public']['Tables']['ap_payments']['Row'];
export type APPaymentInsert = Database['public']['Tables']['ap_payments']['Insert'];
export type APPaymentUpdate = Database['public']['Tables']['ap_payments']['Update'];

// Tipos das views
export type ProductView = Database['public']['Views']['products_view']['Row'];
export type ARInvoiceView = Database['public']['Views']['ar_invoices_view']['Row'];
export type APBillView = Database['public']['Views']['ap_bills_view']['Row'];

// Tipos compostos para formulários
export type ProductWithItems = Product & {
  stock_moves?: StockMove[];
};

export type ARInvoiceWithItems = ARInvoice & {
  customer?: Customer;
  ar_invoice_items?: (ARInvoiceItem & {
    product?: Product;
  })[];
  ar_receipts?: ARReceipt[];
};

export type APBillWithItems = APBill & {
  supplier?: Supplier;
  ap_bill_items?: (APBillItem & {
    product?: Product;
  })[];
  ap_payments?: APPayment[];
};

// Tipos para formulários
export interface ProductFormData {
  sku: string;
  name: string;
  category?: string;
  brand?: string;
  unit: string;
  price: number;
  cost_avg: number;
  stock: number;
  min_stock: number;
  image_url?: string;
}

export interface CustomerFormData {
  name: string;
  document?: string;
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    zipcode?: string;
  };
  credit_limit: number;
}

export interface SupplierFormData {
  name: string;
  document?: string;
  email?: string;
  phone?: string;
  address?: {
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    zipcode?: string;
  };
}

export interface StockAdjustmentFormData {
  product_id: string;
  quantity: number;
  notes?: string;
}

export interface ARInvoiceFormData {
  customer_id: string;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  items: {
    product_id: string;
    quantity: number;
    unit_price: number;
  }[];
}

export interface APBillFormData {
  supplier_id: string;
  bill_number?: string;
  issue_date: string;
  due_date: string;
  items: {
    product_id: string;
    quantity: number;
    unit_cost: number;
  }[];
}

export interface ARReceiptFormData {
  invoice_id: string;
  amount: number;
  receipt_date: string;
  notes?: string;
}

export interface APPaymentFormData {
  bill_id: string;
  amount: number;
  payment_date: string;
  notes?: string;
}

// Tipos para filtros e paginação
export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface ProductFilters {
  category?: string;
  brand?: string;
  lowStock?: boolean;
  search?: string;
}

export interface CustomerFilters {
  search?: string;
}

export interface SupplierFilters {
  search?: string;
}

export interface ARInvoiceFilters {
  status?: 'open' | 'paid' | 'canceled';
  customer_id?: string;
  date_from?: string;
  date_to?: string;
}

export interface APBillFilters {
  status?: 'open' | 'paid' | 'canceled';
  supplier_id?: string;
  date_from?: string;
  date_to?: string;
}

// Tipos para dashboard
export interface DashboardKPIs {
  monthlyRevenue: number;
  monthlySales: number;
  totalStock: number;
  lowStockCount: number;
  openInvoicesCount: number;
  openBillsCount: number;
}

export interface ChartData {
  name: string;
  value: number;
  date?: string;
}

// Tipos para busca global
export interface GlobalSearchResult {
  products: {
    id: string;
    sku: string;
    name: string;
    stock: number;
  }[];
  customers: {
    id: string;
    name: string;
    document: string | null;
  }[];
  invoices: {
    id: string;
    invoice_number: string;
    total_amount: number;
    status: string;
  }[];
}

// Tipos para relatórios
export interface ReportFilters {
  date_from: string;
  date_to: string;
  category?: string;
  customer_id?: string;
  supplier_id?: string;
}

export interface StockReport {
  product_id: string;
  sku: string;
  name: string;
  category: string | null;
  current_stock: number;
  min_stock: number;
  avg_cost: number;
  total_value: number;
  moves_count: number;
  last_move_date: string | null;
}

export interface SalesReport {
  period: string;
  total_sales: number;
  total_amount: number;
  avg_ticket: number;
  top_products: {
    product_id: string;
    sku: string;
    name: string;
    quantity_sold: number;
    total_amount: number;
  }[];
}

// Tipos para erros
export interface ApiError {
  message: string;
  code?: string;
  field?: string;
}

export interface FormError {
  field: string;
  message: string;
}

// Tipos para status
export type DocumentStatus = 'open' | 'paid' | 'canceled';
export type StockMoveKind = 'in' | 'out' | 'adjust';

// Tipos para configurações
export interface AppConfig {
  currency: string;
  timezone: string;
  invoice_prefix: string;
  bill_prefix: string;
  webhooks: {
    invoice_created?: string;
    invoice_paid?: string;
    bill_created?: string;
    bill_paid?: string;
    stock_low?: string;
  };
}