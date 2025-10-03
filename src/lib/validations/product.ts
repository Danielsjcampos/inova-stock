import { z } from 'zod';

export const productSchema = z.object({
  sku: z.string()
    .min(1, 'SKU é obrigatório')
    .max(50, 'SKU deve ter no máximo 50 caracteres')
    .regex(/^[A-Z0-9-_]+$/, 'SKU deve conter apenas letras maiúsculas, números, hífens e underscores'),
  
  name: z.string()
    .min(1, 'Nome é obrigatório')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  
  category: z.string()
    .max(100, 'Categoria deve ter no máximo 100 caracteres')
    .optional(),
  
  brand: z.string()
    .max(100, 'Marca deve ter no máximo 100 caracteres')
    .optional(),
  
  unit: z.string()
    .min(1, 'Unidade é obrigatória')
    .max(20, 'Unidade deve ter no máximo 20 caracteres')
    .default('UN'),
  
  price: z.number()
    .min(0, 'Preço deve ser positivo')
    .max(999999.99, 'Preço muito alto'),
  
  cost_avg: z.number()
    .min(0, 'Custo deve ser positivo')
    .max(999999.99, 'Custo muito alto'),
  
  stock: z.number()
    .int('Estoque deve ser um número inteiro')
    .min(0, 'Estoque deve ser positivo'),
  
  min_stock: z.number()
    .int('Estoque mínimo deve ser um número inteiro')
    .min(0, 'Estoque mínimo deve ser positivo'),
  
  image_url: z.string()
    .url('URL da imagem inválida')
    .optional()
});

export const stockAdjustmentSchema = z.object({
  product_id: z.string()
    .uuid('ID do produto inválido'),
  
  quantity: z.number()
    .int('Quantidade deve ser um número inteiro')
    .min(0, 'Quantidade deve ser positiva'),
  
  notes: z.string()
    .max(500, 'Observações devem ter no máximo 500 caracteres')
    .optional()
});

export type ProductFormData = z.infer<typeof productSchema>;
export type StockAdjustmentFormData = z.infer<typeof stockAdjustmentSchema>;