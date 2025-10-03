import { PageHeader } from "@/components/layout/page-header";
import { SupplierForm } from "@/components/suppliers/supplier-form";

export default function NovoFornecedor() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Novo Fornecedor" 
        description="Adicione um novo fornecedor"
      />
      
      <div className="max-w-4xl">
        <SupplierForm />
      </div>
    </div>
  );
}