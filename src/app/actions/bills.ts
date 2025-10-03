"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { billSchema } from "@/lib/validations/bill";
import { handleSupabaseError } from "@/lib/errors";
import type { BillFormData } from "@/types";

export async function createBill(data: BillFormData) {
  try {
    const validatedData = billSchema.parse(data);
    const supabase = createClient();

    // Criar a conta a pagar
    const { data: bill, error: billError } = await supabase
      .from("bills")
      .insert({
        supplier_id: validatedData.supplier_id,
        number: validatedData.number,
        issue_date: validatedData.issue_date,
        due_date: validatedData.due_date,
        status: validatedData.status || 'open',
        notes: validatedData.notes,
      })
      .select()
      .single();

    if (billError) throw handleSupabaseError(billError);

    // Criar os itens da conta
    if (validatedData.items && validatedData.items.length > 0) {
      const billItems = validatedData.items.map(item => ({
        bill_id: bill.id,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_cost: item.unit_cost,
        total: item.quantity * item.unit_cost,
      }));

      const { error: itemsError } = await supabase
        .from("bill_items")
        .insert(billItems);

      if (itemsError) throw handleSupabaseError(itemsError);

      // Criar movimentações de entrada de estoque
      const stockMoves = validatedData.items.map(item => ({
        product_id: item.product_id,
        kind: 'in' as const,
        quantity: item.quantity,
        unit_cost: item.unit_cost,
        reference: `COMPRA-${bill.number}`,
        notes: `Entrada por compra - Conta ${bill.number}`,
      }));

      const { error: stockError } = await supabase
        .from("stock_moves")
        .insert(stockMoves);

      if (stockError) throw handleSupabaseError(stockError);
    }

    revalidatePath("/financeiro");
    revalidatePath("/estoque");
    return { success: true, data: bill };
  } catch (error) {
    console.error("Error creating bill:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao criar conta a pagar" 
    };
  }
}

export async function updateBillStatus(id: string, status: 'open' | 'paid' | 'canceled') {
  try {
    const supabase = createClient();

    const { data: bill, error } = await supabase
      .from("bills")
      .update({ 
        status,
        paid_at: status === 'paid' ? new Date().toISOString() : null,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/financeiro");
    return { success: true, data: bill };
  } catch (error) {
    console.error("Error updating bill status:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao atualizar status da conta" 
    };
  }
}

export async function deleteBill(id: string) {
  try {
    const supabase = createClient();

    // Buscar itens da conta para reverter estoque
    const { data: items, error: itemsError } = await supabase
      .from("bill_items")
      .select("product_id, quantity")
      .eq("bill_id", id);

    if (itemsError) throw handleSupabaseError(itemsError);

    // Buscar número da conta
    const { data: bill, error: billError } = await supabase
      .from("bills")
      .select("number")
      .eq("id", id)
      .single();

    if (billError) throw handleSupabaseError(billError);

    // Reverter movimentações de estoque
    if (items && items.length > 0) {
      const stockMoves = items.map(item => ({
        product_id: item.product_id,
        kind: 'out' as const,
        quantity: item.quantity,
        reference: `ESTORNO-${bill.number}`,
        notes: `Estorno por cancelamento - Conta ${bill.number}`,
      }));

      const { error: stockError } = await supabase
        .from("stock_moves")
        .insert(stockMoves);

      if (stockError) throw handleSupabaseError(stockError);
    }

    // Excluir conta (cascade vai excluir os itens)
    const { error } = await supabase
      .from("bills")
      .delete()
      .eq("id", id);

    if (error) throw handleSupabaseError(error);

    revalidatePath("/financeiro");
    revalidatePath("/estoque");
    return { success: true };
  } catch (error) {
    console.error("Error deleting bill:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao excluir conta" 
    };
  }
}

export async function createPayment(data: {
  bill_id: string;
  amount: number;
  payment_date: string;
  payment_method?: string;
  notes?: string;
}) {
  try {
    const supabase = createClient();

    // Criar o pagamento
    const { data: payment, error: paymentError } = await supabase
      .from("bill_payments")
      .insert(data)
      .select()
      .single();

    if (paymentError) throw handleSupabaseError(paymentError);

    // Verificar se a conta foi totalmente paga
    const { data: payments, error: paymentsError } = await supabase
      .from("bill_payments")
      .select("amount")
      .eq("bill_id", data.bill_id);

    if (paymentsError) throw handleSupabaseError(paymentsError);

    const { data: bill, error: billError } = await supabase
      .from("bills_view")
      .select("total_amount")
      .eq("id", data.bill_id)
      .single();

    if (billError) throw handleSupabaseError(billError);

    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    
    if (totalPaid >= bill.total_amount) {
      await supabase
        .from("bills")
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq("id", data.bill_id);
    }

    revalidatePath("/financeiro");
    return { success: true, data: payment };
  } catch (error) {
    console.error("Error creating payment:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao registrar pagamento" 
    };
  }
}