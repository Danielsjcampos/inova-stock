"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { customerSchema } from "@/lib/validations/customer";
import { handleSupabaseError } from "@/lib/errors";
import type { CustomerFormData } from "@/types";

export async function createCustomer(data: CustomerFormData) {
  try {
    const validatedData = customerSchema.parse(data);
    const supabase = createClient();

    const { data: customer, error } = await supabase
      .from("customers")
      .insert(validatedData)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/clientes");
    return { success: true, data: customer };
  } catch (error) {
    console.error("Error creating customer:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao criar cliente" 
    };
  }
}

export async function updateCustomer(id: string, data: Partial<CustomerFormData>) {
  try {
    const validatedData = customerSchema.partial().parse(data);
    const supabase = createClient();

    const { data: customer, error } = await supabase
      .from("customers")
      .update(validatedData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw handleSupabaseError(error);

    revalidatePath("/clientes");
    revalidatePath(`/clientes/${id}`);
    return { success: true, data: customer };
  } catch (error) {
    console.error("Error updating customer:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao atualizar cliente" 
    };
  }
}

export async function deleteCustomer(id: string) {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from("customers")
      .delete()
      .eq("id", id);

    if (error) throw handleSupabaseError(error);

    revalidatePath("/clientes");
    return { success: true };
  } catch (error) {
    console.error("Error deleting customer:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Erro ao excluir cliente" 
    };
  }
}