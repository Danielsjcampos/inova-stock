"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { receiptSchema } from "@/lib/validations/invoice";
import { handleSupabaseError } from "@/lib/errors";
import type { ARReceiptFormData } from "@/types";

export async function createReceipt(data: ARReceiptFormData) {
  try {
    const validatedData = receiptSchema.parse(data);
    const supabase = createClient();

    // Criar o recebimento
    const { data: receipt, error: receiptError } = await supabase
      .from("ar_receipts")
      .insert(validatedData)
      .select()
      .single();

    if (receiptError) throw handleSupabaseError(receiptError);

    // Verificar se a fatura foi totalmente paga
    const { data: invoice } = await supabase
      .from("ar_invoices_view")
      .select("total_amount, paid_amount, balance")
      .eq("id", validatedData.invoice_id)
      .single();

    if (invoice && invoice.balance <= 0) {
      // Atualizar status da fatura para "paid"
      await supabase
        .from("ar_invoices")
        .update({ status: "paid" })
        .eq("id", validatedData.invoice_id);
    }

    revalidatePath("/faturamento");
    revalidatePath(`/faturamento/${validatedData.invoice_id}`);
    return { success: true, data: receipt };
  } catch (error) {
    console.error("Error creating receipt:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao registrar recebimento" 
    };
  }
}

export async function deleteReceipt(id: string, invoiceId: string) {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from("ar_receipts")
      .delete()
      .eq("id", id);

    if (error) throw handleSupabaseError(error);

    // Verificar se a fatura deve voltar para "open"
    const { data: invoice } = await supabase
      .from("ar_invoices_view")
      .select("total_amount, paid_amount, balance, status")
      .eq("id", invoiceId)
      .single();

    if (invoice && invoice.balance > 0 && invoice.status === "paid") {
      // Voltar status da fatura para "open"
      await supabase
        .from("ar_invoices")
        .update({ status: "open" })
        .eq("id", invoiceId);
    }

    revalidatePath("/faturamento");
    revalidatePath(`/faturamento/${invoiceId}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting receipt:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao excluir recebimento" 
    };
  }
}