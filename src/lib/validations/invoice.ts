import { z } from "zod";

const invoiceItemSchema = z.object({
  product_id: z
    .string()
    .min(1, "Selecione um produto"),
  quantity: z
    .number()
    .int("Quantidade deve ser um numero inteiro")
    .min(1, "Quantidade deve ser maior que zero"),
  unit_price: z
    .number()
    .min(0, "Preco unitario deve ser positivo")
    .max(999_999.99, "Preco unitario muito alto"),
});

export const invoiceSchema = z
  .object({
    customer_id: z
      .string()
      .min(1, "Cliente eh obrigatorio"),
    number: z
      .string()
      .min(1, "Numero da fatura eh obrigatorio")
      .max(50, "Numero deve ter no maximo 50 caracteres"),
    issue_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de emissao invalida"),
    due_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de vencimento invalida"),
    notes: z
      .string()
      .max(500, "Observacoes devem ter no maximo 500 caracteres")
      .optional(),
    items: z
      .array(invoiceItemSchema)
      .min(1, "Adicione ao menos um item")
      .max(100, "Limite de 100 itens por fatura"),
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

export const receiptSchema = z.object({
  invoice_id: z
    .string()
    .min(1, "Fatura obrigatoria"),
  amount: z
    .number()
    .min(0.01, "Valor deve ser maior que zero")
    .max(999_999.99, "Valor muito alto"),
  receipt_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Data de recebimento invalida"),
  notes: z
    .string()
    .max(500, "Observacoes devem ter no maximo 500 caracteres")
    .optional(),
});

export type InvoiceFormData = z.infer<typeof invoiceSchema>;
export type ReceiptFormData = z.infer<typeof receiptSchema>;
