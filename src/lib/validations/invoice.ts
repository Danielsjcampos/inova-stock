import { z } from 'zod';

const invoiceItemSchema = z.object({
  product_id: z.string()
    .uuid('ID do produto inválido'),
  
  quantity: z.number()
    .int('Quantidade deve ser um número inteiro')
    .min(1, 'Quantidade deve ser maior que zero'),
  
  unit_price: z.number()
    .min(0, 'Preço unitário deve ser positivo')
    .max(999999.99, 'Preço unitário muito alto')
});

export const arInvoiceSchema = z.object({
  customer_id: z.string()
    .uuid('ID do cliente inválido'),
  
  invoice_number: z.string()
    .min(1, 'Número da fatura é obrigatório')
    .max(50, 'Número da fatura deve ter no máximo 50 caracteres'),
  
  issue_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de emissão inválida'),
  
  due_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de vencimento inválida'),
  
  items: z.array(invoiceItemSchema)
    .min(1, 'Deve haver pelo menos um item na fatura')
    .max(100, 'Máximo de 100 itens por fatura')
}).refine((data) => {
  const issueDate = new Date(data.issue_date);
  const dueDate = new Date(data.due_date);
  return dueDate >= issueDate;
}, {
  message: 'Data de vencimento deve ser posterior à data de emissão',
  path: ['due_date']
});

export const arReceiptSchema = z.object({
  invoice_id: z.string()
    .uuid('ID da fatura inválido'),
  
  amount: z.number()
    .min(0.01, 'Valor deve ser maior que zero')
    .max(999999.99, 'Valor muito alto'),
  
  receipt_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de recebimento inválida'),
  
  notes: z.string()
    .max(500, 'Observações devem ter no máximo 500 caracteres')
    .optional()
});

export type ARInvoiceFormData = z.infer<typeof arInvoiceSchema>;
export type ARReceiptFormData = z.infer<typeof arReceiptSchema>;