import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";
import { getSupplierById } from "@/lib/supabase/queries";
import type { Supplier } from "@/types";

interface EditSupplierPageProps {
  params: {
    id: string;
  };
}

export default async function EditSupplierPage({ params }: EditSupplierPageProps) {
  try {
    const supplierData = await getSupplierById(params.id);
    
    if (!supplierData) {
      notFound();
    }

    const supplier = supplierData as Supplier;

    return (
      <div className="space-y-6">
        <PageHeader 
          title="Editar Fornecedor" 
          description={`Editando: ${supplier.name}`}
        />
        
        <div className="max-w-4xl">
          <SupplierForm supplier={supplier} isEditing={true} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading supplier:", error);
    notFound();
  }
}