import { z } from "zod";

const billItemSchema = z.object({
  product_id: z
    .string()
    .min(1, "Selecione um produto"),
  quantity: z
    .number()
    .int("Quantidade deve ser um numero inteiro")
    .min(1, "Quantidade deve ser maior que zero"),
  unit_cost: z
    .number()
    .min(0, "Custo unitario deve ser positivo")
    .max(999_999.99, "Custo unitario muito alto"),
});

export const billSchema = z
  .object({
    supplier_id: z
      .string()
      .min(1, "Fornecedor eh obrigatorio"),
    number: z
      .string()
      .max(50, "Numero deve ter no maximo 50 caracteres")
      .optional(),
    issue_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de emissao invalida"),
    due_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de vencimento invalida"),
    status: z.enum(["open", "paid", "canceled"]).default("open"),
    notes: z
      .string()
      .max(500, "Observacoes devem ter no maximo 500 caracteres")
      .optional(),
    items: z
      .array(billItemSchema)
      .min(1, "Adicione ao menos um item")
      .max(100, "Limite de 100 itens por conta"),
  })
  .refine(
    (data) => {
      const issueDate = new Date(data.issue_date);
      const dueDate = new Date(data.due_date);
      return dueDate >= issueDate;
    },
    {
      message: "Data de vencimento deve ser posterior ou igual a data de emissao",
      path: ["due_date"],
    },
  );

export const paymentSchema = z.object({
  bill_id: z
    .string()
    .min(1, "Conta obrigatoria"),
  amount: z
    .number()
    .min(0.01, "Valor deve ser maior que zero")
    .max(999_999.99, "Valor muito alto"),
  payment_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de pagamento invalida"),
  payment_method: z
    .string()
    .max(100, "Metodo de pagamento deve ter no maximo 100 caracteres")
    .optional(),
  notes: z
    .string()
    .max(500, "Observacoes devem ter no maximo 500 caracteres")
    .optional(),
});

export type BillFormData = z.infer<typeof billSchema>;
export type PaymentFormData = z.infer<typeof paymentSchema>;
