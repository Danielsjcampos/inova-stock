import { z } from 'zod';

const billItemSchema = z.object({
  product_id: z.string()
    .uuid('ID do produto inválido'),
  
  quantity: z.number()
    .int('Quantidade deve ser um número inteiro')
    .min(1, 'Quantidade deve ser maior que zero'),
  
  unit_cost: z.number()
    .min(0, 'Custo unitário deve ser positivo')
    .max(999999.99, 'Custo unitário muito alto')
});

export const apBillSchema = z.object({
  supplier_id: z.string()
    .uuid('ID do fornecedor inválido'),
  
  bill_number: z.string()
    .max(50, 'Número da conta deve ter no máximo 50 caracteres')
    .optional(),
  
  issue_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de emissão inválida'),
  
  due_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de vencimento inválida'),
  
  items: z.array(billItemSchema)
    .min(1, 'Deve haver pelo menos um item na conta')
    .max(100, 'Máximo de 100 itens por conta')
}).refine((data) => {
  const issueDate = new Date(data.issue_date);
  const dueDate = new Date(data.due_date);
  return dueDate >= issueDate;
}, {
  message: 'Data de vencimento deve ser posterior à data de emissão',
  path: ['due_date']
});

export const apPaymentSchema = z.object({
  bill_id: z.string()
    .uuid('ID da conta inválido'),
  
  amount: z.number()
    .min(0.01, 'Valor deve ser maior que zero')
    .max(999999.99, 'Valor muito alto'),
  
  payment_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de pagamento inválida'),
  
  notes: z.string()
    .max(500, 'Observações devem ter no máximo 500 caracteres')
    .optional()
});

export type APBillFormData = z.infer<typeof apBillSchema>;
export type APPaymentFormData = z.infer<typeof apPaymentSchema>;