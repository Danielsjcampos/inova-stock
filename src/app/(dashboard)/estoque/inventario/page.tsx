import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { InventoryForm } from "@/components/stock/inventory-form";
import { getProductCategories } from "@/lib/supabase/queries";

export default async function Inventario() {
  const categories = await getProductCategories();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Inventário Cíclico" 
        description="Realize contagem de estoque por categoria"
      />
      
      <Suspense fallback={<div>Carregando formulário...</div>}>
        <InventoryForm categories={categories} />
      </Suspense>
    </div>
  );
}