"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { invoiceSchema } from "@/lib/validations/invoice";
import { handleSupabaseError } from "@/lib/errors";
import type { ARInvoiceFormData } from "@/types";

export async function createInvoice(data: ARInvoiceFormData) {
  try {
    const validatedData = invoiceSchema.parse(data);
    const supabase = createClient();

    // Calcular total da fatura
    const totalAmount = validatedData.items.reduce(
      (sum, item) => sum + (item.quantity * item.unit_price), 
      0
    );

    // Criar a fatura
    const { data: invoice, error: invoiceError } = await supabase
      .from("ar_invoices")
      .insert({
        customer_id: validatedData.customer_id,
        invoice_number: validatedData.invoice_number,
        issue_date: validatedData.issue_date,
        due_date: validatedData.due_date,
        total_amount: totalAmount,
      })
      .select()
      .single();

    if (invoiceError) throw handleSupabaseError(invoiceError);

    // Criar os itens da fatura
    const invoiceItems = validatedData.items.map(item => ({
      invoice_id: invoice.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
    }));

    const { error: itemsError } = await supabase
      .from("ar_invoice_items")
      .insert(invoiceItems);

    if (itemsError) throw handleSupabaseError(itemsError);

    revalidatePath("/faturamento");
    return { success: true, data: invoice };
  } catch (error) {
    console.error("Error creating invoice:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao criar fatura" 
    };
  }
}

export async function updateInvoiceStatus(id: string, status: 'open' | 'paid' | 'canceled') {
  try {
    const supabase = createClient();

    const { data: invoice, error } = await supabase
      .from("ar_invoices")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/faturamento");
    revalidatePath(`/faturamento/${id}`);
    return { success: true, data: invoice };
  } catch (error) {
    console.error("Error updating invoice status:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao atualizar status da fatura" 
    };
  }
}

export async function deleteInvoice(id: string) {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from("ar_invoices")
      .delete()
      .eq("id", id);

    if (error) throw handleSupabaseError(error);

    revalidatePath("/faturamento");
    return { success: true };
  } catch (error) {
    console.error("Error deleting invoice:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao excluir fatura" 
    };
  }
}