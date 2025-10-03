import { z } from 'zod';

// Schema para validação de campos de texto que representam números
const numericStringSchema = z.string().refine(
  (val) => !isNaN(parseFloat(val)) && isFinite(parseFloat(val)),
  { message: "Deve ser um número válido" }
);

const integerStringSchema = z.string().refine(
  (val) => !isNaN(parseInt(val)) && Number.isInteger(parseFloat(val)),
  { message: "Deve ser um número inteiro válido" }
);

// Schema para a estrutura da tabela tcc-senai
export const tccSenaiProductSchema = z.object({
  id: z.number().optional(),
  created_at: z.string().optional(),
  sku: z.string().min(1, "SKU é obrigatório").max(50, "SKU deve ter no máximo 50 caracteres"),
  desc_item: z.string().min(1, "Descrição do item é obrigatória").max(255, "Descrição deve ter no máximo 255 caracteres"),
  categoria: z.string().max(100, "Categoria deve ter no máximo 100 caracteres").optional().nullable(),
  marca: z.string().max(100, "Marca deve ter no máximo 100 caracteres").optional().nullable(),
  fornecedor: z.string().max(100, "Fornecedor deve ter no máximo 100 caracteres").optional().nullable(),
  unidade: z.string().max(20, "Unidade deve ter no máximo 20 caracteres").default("UN"),
  valor: numericStringSchema.optional().nullable(),
  qt_inicial: integerStringSchema.optional().nullable(),
  entrada: integerStringSchema.optional().nullable(),
  saida: integerStringSchema.optional().nullable(),
  estoque_mini: integerStringSchema.optional().nullable(),
  estoque_atual: integerStringSchema.optional().nullable(),
  Custo_total: numericStringSchema.optional().nullable(),
});

// Schema para criação de produto (campos obrigatórios)
export const createTccSenaiProductSchema = z.object({
  sku: z.string().min(1, "SKU é obrigatório").max(50, "SKU deve ter no máximo 50 caracteres"),
  desc_item: z.string().min(1, "Descrição do item é obrigatória").max(255, "Descrição deve ter no máximo 255 caracteres"),
  categoria: z.string().max(100, "Categoria deve ter no máximo 100 caracteres").optional(),
  marca: z.string().max(100, "Marca deve ter no máximo 100 caracteres").optional(),
  fornecedor: z.string().max(100, "Fornecedor deve ter no máximo 100 caracteres").optional(),
  unidade: z.string().max(20, "Unidade deve ter no máximo 20 caracteres").default("UN"),
  valor: z.string().refine(
    (val) => !val || (!isNaN(parseFloat(val)) && parseFloat(val) >= 0),
    { message: "Valor deve ser um número positivo" }
  ).optional(),
  qt_inicial: z.string().refine(
    (val) => !val || (!isNaN(parseInt(val)) && parseInt(val) >= 0),
    { message: "Quantidade inicial deve ser um número inteiro positivo" }
  ).optional(),
  estoque_mini: z.string().refine(
    (val) => !val || (!isNaN(parseInt(val)) && parseInt(val) >= 0),
    { message: "Estoque mínimo deve ser um número inteiro positivo" }
  ).optional(),
  Custo_total: z.string().refine(
    (val) => !val || (!isNaN(parseFloat(val)) && parseFloat(val) >= 0),
    { message: "Custo total deve ser um número positivo" }
  ).optional(),
});

// Schema para atualização de produto (todos os campos opcionais)
export const updateTccSenaiProductSchema = createTccSenaiProductSchema.partial();

// Schema para movimentação de estoque
export const stockMovementSchema = z.object({
  type: z.enum(['in', 'out', 'adjust'], {
    required_error: "Tipo de movimentação é obrigatório",
    invalid_type_error: "Tipo deve ser 'in', 'out' ou 'adjust'"
  }),
  quantity: z.number().int().positive("Quantidade deve ser um número inteiro positivo"),
  reason: z.string().max(255, "Motivo deve ter no máximo 255 caracteres").optional(),
});

// Schema para filtros de produtos
export const productFiltersSchema = z.object({
  category: z.string().optional(),
  brand: z.string().optional(),
  supplier: z.string().optional(),
  lowStock: z.boolean().optional(),
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

// Schema para formulário de produto normalizado
export const productFormSchema = z.object({
  sku: z.string().min(1, "SKU é obrigatório").max(50, "SKU deve ter no máximo 50 caracteres"),
  name: z.string().min(1, "Nome do produto é obrigatório").max(255, "Nome deve ter no máximo 255 caracteres"),
  category: z.string().max(100, "Categoria deve ter no máximo 100 caracteres").optional(),
  brand: z.string().max(100, "Marca deve ter no máximo 100 caracteres").optional(),
  supplier: z.string().max(100, "Fornecedor deve ter no máximo 100 caracteres").optional(),
  unit: z.string().max(20, "Unidade deve ter no máximo 20 caracteres").default("UN"),
  price: z.number().min(0, "Preço deve ser positivo").default(0),
  initialStock: z.number().int().min(0, "Estoque inicial deve ser positivo").default(0),
  minStock: z.number().int().min(0, "Estoque mínimo deve ser positivo").default(0),
  totalCost: z.number().min(0, "Custo total deve ser positivo").default(0),
});

// Tipos derivados dos schemas
export type TccSenaiProductInput = z.infer<typeof tccSenaiProductSchema>;
export type CreateTccSenaiProductInput = z.infer<typeof createTccSenaiProductSchema>;
export type UpdateTccSenaiProductInput = z.infer<typeof updateTccSenaiProductSchema>;
export type StockMovementInput = z.infer<typeof stockMovementSchema>;
export type ProductFiltersInput = z.infer<typeof productFiltersSchema>;
export type ProductFormInput = z.infer<typeof productFormSchema>;