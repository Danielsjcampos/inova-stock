import { z } from 'zod';

// Schema para paginação
export const paginationSchema = z.object({
  page: z.number()
    .int('Página deve ser um número inteiro')
    .min(1, 'Página deve ser maior que zero')
    .default(1),
  
  pageSize: z.number()
    .int('Tamanho da página deve ser um número inteiro')
    .min(1, 'Tamanho da página deve ser maior que zero')
    .max(100, 'Tamanho máximo da página é 100')
    .default(10)
});

// Schema para filtros de data
export const dateRangeSchema = z.object({
  date_from: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inicial inválida')
    .optional(),
  
  date_to: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data final inválida')
    .optional()
}).refine((data) => {
  if (data.date_from && data.date_to) {
    const fromDate = new Date(data.date_from);
    const toDate = new Date(data.date_to);
    return toDate >= fromDate;
  }
  return true;
}, {
  message: 'Data final deve ser posterior à data inicial',
  path: ['date_to']
});

// Schema para busca
export const searchSchema = z.object({
  query: z.string()
    .min(1, 'Termo de busca é obrigatório')
    .max(100, 'Termo de busca muito longo')
});

// Schema para filtros de produtos
export const productFiltersSchema = z.object({
  category: z.string().optional(),
  brand: z.string().optional(),
  lowStock: z.boolean().optional(),
  search: z.string().max(100, 'Busca muito longa').optional()
});

// Schema para filtros de faturas
export const invoiceFiltersSchema = z.object({
  status: z.enum(['open', 'paid', 'canceled']).optional(),
  customer_id: z.string().uuid('ID do cliente inválido').optional(),
  ...dateRangeSchema.shape
});

// Schema para filtros de contas
export const billFiltersSchema = z.object({
  status: z.enum(['open', 'paid', 'canceled']).optional(),
  supplier_id: z.string().uuid('ID do fornecedor inválido').optional(),
  ...dateRangeSchema.shape
});

// Schema para configurações
export const configSchema = z.object({
  currency: z.string()
    .min(1, 'Moeda é obrigatória')
    .max(10, 'Código da moeda muito longo')
    .default('BRL'),
  
  timezone: z.string()
    .min(1, 'Fuso horário é obrigatório')
    .default('America/Sao_Paulo'),
  
  invoice_prefix: z.string()
    .max(10, 'Prefixo da fatura muito longo')
    .default('FAT'),
  
  bill_prefix: z.string()
    .max(10, 'Prefixo da conta muito longo')
    .default('COMP'),
  
  webhooks: z.object({
    invoice_created: z.string().url('URL inválida').optional(),
    invoice_paid: z.string().url('URL inválida').optional(),
    bill_created: z.string().url('URL inválida').optional(),
    bill_paid: z.string().url('URL inválida').optional(),
    stock_low: z.string().url('URL inválida').optional()
  }).optional()
});

export type PaginationParams = z.infer<typeof paginationSchema>;
export type DateRangeParams = z.infer<typeof dateRangeSchema>;
export type SearchParams = z.infer<typeof searchSchema>;
export type ProductFilters = z.infer<typeof productFiltersSchema>;
export type InvoiceFilters = z.infer<typeof invoiceFiltersSchema>;
export type BillFilters = z.infer<typeof billFiltersSchema>;
export type ConfigData = z.infer<typeof configSchema>;