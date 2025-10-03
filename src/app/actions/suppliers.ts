"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { supplierSchema } from "@/lib/validations/supplier";
import { handleSupabaseError } from "@/lib/errors";
import type { SupplierFormData } from "@/types";

export async function createSupplier(data: SupplierFormData) {
  try {
    const validatedData = supplierSchema.parse(data);
    const supabase = createClient();

    const { data: supplier, error } = await supabase
      .from("suppliers")
      .insert(validatedData)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/fornecedores");
    return { success: true, data: supplier };
  } catch (error) {
    console.error("Error creating supplier:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao criar fornecedor" 
    };
  }
}

export async function updateSupplier(id: string, data: Partial<SupplierFormData>) {
  try {
    const validatedData = supplierSchema.partial().parse(data);
    const supabase = createClient();

    const { data: supplier, error } = await supabase
      .from("suppliers")
      .update(validatedData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/fornecedores");
    revalidatePath(`/fornecedores/${id}`);
    return { success: true, data: supplier };
  } catch (error) {
    console.error("Error updating supplier:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao atualizar fornecedor" 
    };
  }
}

export async function deleteSupplier(id: string) {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from("suppliers")
      .delete()
      .eq("id", id);

    if (error) throw handleSupabaseError(error);

    revalidatePath("/fornecedores");
    return { success: true };
  } catch (error) {
    console.error("Error deleting supplier:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao excluir fornecedor" 
    };
  }
}