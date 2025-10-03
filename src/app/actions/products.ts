"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { productSchema, stockAdjustmentSchema } from "@/lib/validations/product";
import { handleSupabaseError } from "@/lib/errors";
import type { ProductFormData, StockAdjustmentFormData } from "@/types";

export async function createProduct(data: ProductFormData) {
  try {
    const validatedData = productSchema.parse(data);
    const supabase = createClient();

    const { data: product, error } = await supabase
      .from("products")
      .insert(validatedData)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/produtos");
    return { success: true, data: product };
  } catch (error) {
    console.error("Error creating product:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao criar produto" 
    };
  }
}

export async function updateProduct(id: string, data: Partial<ProductFormData>) {
  try {
    const validatedData = productSchema.partial().parse(data);
    const supabase = createClient();

    const { data: product, error } = await supabase
      .from("products")
      .update(validatedData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/produtos");
    revalidatePath(`/produtos/${id}`);
    return { success: true, data: product };
  } catch (error) {
    console.error("Error updating product:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao atualizar produto" 
    };
  }
}

export async function deleteProduct(id: string) {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) throw handleSupabaseError(error);

    revalidatePath("/produtos");
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao excluir produto" 
    };
  }
}

export async function adjustStock(data: StockAdjustmentFormData) {
  try {
    const validatedData = stockAdjustmentSchema.parse(data);
    const supabase = createClient();

    // Primeiro, atualizar o estoque do produto
    const { error: updateError } = await supabase
      .from("products")
      .update({ 
        stock: validatedData.quantity,
        updated_at: new Date().toISOString()
      })
      .eq("id", validatedData.product_id);

    if (updateError) throw handleSupabaseError(updateError);

    // Depois, inserir movimentação de ajuste
    const { error: moveError } = await supabase
      .from("stock_moves")
      .insert({
        product_id: validatedData.product_id,
        kind: "adjust",
        quantity: validatedData.quantity,
        notes: validatedData.notes,
        reference: "AJUSTE-MANUAL",
      });

    if (moveError) throw handleSupabaseError(moveError);

    revalidatePath("/produtos");
    revalidatePath("/estoque");
    revalidatePath(`/produtos/${validatedData.product_id}/estoque`);
    return { success: true };
  } catch (error) {
    console.error("Error adjusting stock:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao ajustar estoque" 
    };
  }
}