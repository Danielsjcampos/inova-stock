import { PageHeader } from "@/components/layout/page-header";
import { CustomerForm } from "@/components/customers/customer-form";

export default function NovoCliente() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Novo Cliente" 
        description="Adicione um novo cliente"
      />
      
      <div className="max-w-4xl">
        <CustomerForm />
      </div>
    </div>
  );
}