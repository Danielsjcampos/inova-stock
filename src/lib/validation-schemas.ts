import { z } from 'zod';

// Utility schemas
const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
const cnpjRegex = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/;
const cepRegex = /^\d{5}-\d{3}$/;

// Base schemas
export const baseEntitySchema = z.object({
  id: z.string().uuid().optional(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

// Product schemas
export const productSchema = baseEntitySchema.extend({
  name: z.string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  
  sku: z.string()
    .min(1, 'SKU é obrigatório')
    .max(50, 'SKU deve ter no máximo 50 caracteres')
    .regex(/^[A-Z0-9-]+$/, 'SKU deve conter apenas letras maiúsculas, números e hífens'),
  
  description: z.string()
    .max(1000, 'Descrição deve ter no máximo 1000 caracteres')
    .optional(),
  
  price: z.number()
    .min(0, 'Preço deve ser maior ou igual a zero')
    .max(999999.99, 'Preço deve ser menor que 1.000.000'),
  
  cost: z.number()
    .min(0, 'Custo deve ser maior ou igual a zero')
    .max(999999.99, 'Custo deve ser menor que 1.000.000')
    .optional(),
  
  stock: z.number()
    .int('Estoque deve ser um número inteiro')
    .min(0, 'Estoque não pode ser negativo'),
  
  min_stock: z.number()
    .int('Estoque mínimo deve ser um número inteiro')
    .min(0, 'Estoque mínimo não pode ser negativo')
    .default(0),
  
  category_id: z.string().uuid('ID da categoria inválido').optional(),
  
  is_active: z.boolean().default(true),
});

export const productFormSchema = productSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});

// Category schemas
export const categorySchema = baseEntitySchema.extend({
  name: z.string()
    .min(1, 'Nome é obrigatório')
    .max(100, 'Nome deve ter no máximo 100 caracteres'),
  
  description: z.string()
    .max(500, 'Descrição deve ter no máximo 500 caracteres')
    .optional(),
  
  is_active: z.boolean().default(true),
});

// Customer schemas
export const customerSchema = baseEntitySchema.extend({
  name: z.string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  
  document: z.string()
    .min(1, 'Documento é obrigatório')
    .refine((doc) => cpfRegex.test(doc) || cnpjRegex.test(doc), {
      message: 'Documento deve ser um CPF ou CNPJ válido'
    }),
  
  email: z.string()
    .email('Email inválido')
    .max(255, 'Email deve ter no máximo 255 caracteres')
    .optional(),
  
  phone: z.string()
    .regex(phoneRegex, 'Telefone deve estar no formato (00) 00000-0000')
    .optional(),
  
  address: z.string()
    .max(500, 'Endereço deve ter no máximo 500 caracteres')
    .optional(),
  
  city: z.string()
    .max(100, 'Cidade deve ter no máximo 100 caracteres')
    .optional(),
  
  state: z.string()
    .length(2, 'Estado deve ter 2 caracteres')
    .optional(),
  
  zip_code: z.string()
    .regex(cepRegex, 'CEP deve estar no formato 00000-000')
    .optional(),
  
  is_active: z.boolean().default(true),
});

// Supplier schemas
export const supplierSchema = customerSchema; // Same structure as customer

// Invoice schemas
export const invoiceItemSchema = z.object({
  id: z.string().uuid().optional(),
  product_id: z.string().uuid('ID do produto inválido'),
  product_name: z.string().optional(),
  quantity: z.number()
    .int('Quantidade deve ser um número inteiro')
    .min(1, 'Quantidade deve ser maior que zero'),
  
  unit_price: z.number()
    .min(0, 'Preço unitário deve ser maior ou igual a zero'),
  
  total_price: z.number()
    .min(0, 'Preço total deve ser maior ou igual a zero'),
});

export const invoiceSchema = baseEntitySchema.extend({
  number: z.string()
    .min(1, 'Número é obrigatório')
    .max(50, 'Número deve ter no máximo 50 caracteres'),
  
  customer_id: z.string().uuid('ID do cliente inválido'),
  
  issue_date: z.string()
    .datetime('Data de emissão inválida'),
  
  due_date: z.string()
    .datetime('Data de vencimento inválida'),
  
  total_amount: z.number()
    .min(0, 'Valor total deve ser maior ou igual a zero'),
  
  paid_amount: z.number()
    .min(0, 'Valor pago deve ser maior ou igual a zero')
    .default(0),
  
  status: z.enum(['open', 'paid', 'canceled'], {
    errorMap: () => ({ message: 'Status deve ser: open, paid ou canceled' })
  }).default('open'),
  
  notes: z.string()
    .max(1000, 'Observações devem ter no máximo 1000 caracteres')
    .optional(),
  
  items: z.array(invoiceItemSchema)
    .min(1, 'Fatura deve ter pelo menos um item'),
});

// Bill schemas
export const billSchema = baseEntitySchema.extend({
  number: z.string()
    .max(50, 'Número deve ter no máximo 50 caracteres')
    .optional(),
  
  supplier_id: z.string().uuid('ID do fornecedor inválido'),
  
  issue_date: z.string()
    .datetime('Data de emissão inválida'),
  
  due_date: z.string()
    .datetime('Data de vencimento inválida'),
  
  total_amount: z.number()
    .min(0, 'Valor total deve ser maior ou igual a zero'),
  
  paid_amount: z.number()
    .min(0, 'Valor pago deve ser maior ou igual a zero')
    .default(0),
  
  status: z.enum(['open', 'paid', 'canceled'], {
    errorMap: () => ({ message: 'Status deve ser: open, paid ou canceled' })
  }).default('open'),
  
  notes: z.string()
    .max(1000, 'Observações devem ter no máximo 1000 caracteres')
    .optional(),
});

// Stock movement schemas
export const stockMovementSchema = baseEntitySchema.extend({
  product_id: z.string().uuid('ID do produto inválido'),
  
  kind: z.enum(['in', 'out', 'adjust'], {
    errorMap: () => ({ message: 'Tipo deve ser: in, out ou adjust' })
  }),
  
  quantity: z.number()
    .int('Quantidade deve ser um número inteiro')
    .min(1, 'Quantidade deve ser maior que zero'),
  
  unit_cost: z.number()
    .min(0, 'Custo unitário deve ser maior ou igual a zero')
    .optional(),
  
  reference: z.string()
    .max(100, 'Referência deve ter no máximo 100 caracteres')
    .optional(),
  
  reason: z.string()
    .max(500, 'Motivo deve ter no máximo 500 caracteres')
    .optional(),
});

// Form validation schemas (without auto-generated fields)
export const productFormValidation = productFormSchema;
export const customerFormValidation = customerSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});
export const supplierFormValidation = supplierSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});
export const invoiceFormValidation = invoiceSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});
export const billFormValidation = billSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});
export const stockMovementFormValidation = stockMovementSchema.omit({ 
  id: true, 
  created_at: true, 
  updated_at: true 
});

// Search and filter schemas
export const searchSchema = z.object({
  query: z.string().max(255, 'Busca deve ter no máximo 255 caracteres').optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
  sort_by: z.string().optional(),
  sort_order: z.enum(['asc', 'desc']).default('desc'),
});

export const dateRangeSchema = z.object({
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
}).refine((data) => {
  if (data.start_date && data.end_date) {
    return new Date(data.start_date) <= new Date(data.end_date);
  }
  return true;
}, {
  message: 'Data inicial deve ser anterior à data final',
  path: ['end_date'],
});

// Settings schemas
export const generalSettingsSchema = z.object({
  company_name: z.string().min(1, 'Nome da empresa é obrigatório'),
  company_document: z.string().min(1, 'CNPJ é obrigatório'),
  company_email: z.string().email('Email inválido').optional(),
  company_phone: z.string().optional(),
  company_address: z.string().optional(),
  currency: z.string().default('BRL'),
  timezone: z.string().default('America/Sao_Paulo'),
  language: z.string().default('pt-BR'),
});

// Webhook schemas
export const webhookSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Nome é obrigatório'),
  url: z.string().url('URL inválida'),
  events: z.array(z.string()).min(1, 'Selecione pelo menos um evento'),
  is_active: z.boolean().default(true),
  secret: z.string().optional(),
});

// Export validation functions
export type ProductForm = z.infer<typeof productFormValidation>;
export type CustomerForm = z.infer<typeof customerFormValidation>;
export type SupplierForm = z.infer<typeof supplierFormValidation>;
export type InvoiceForm = z.infer<typeof invoiceFormValidation>;
export type BillForm = z.infer<typeof billFormValidation>;
export type StockMovementForm = z.infer<typeof stockMovementFormValidation>;
export type SearchParams = z.infer<typeof searchSchema>;
export type DateRange = z.infer<typeof dateRangeSchema>;
export type GeneralSettings = z.infer<typeof generalSettingsSchema>;
export type WebhookConfig = z.infer<typeof webhookSchema>;