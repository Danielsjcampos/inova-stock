import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { CustomerForm } from "@/components/customers/customer-form";
import { getCustomerById } from "@/lib/supabase/queries";
import type { Customer } from "@/types";

interface EditCustomerPageProps {
  params: {
    id: string;
  };
}

export default async function EditCustomerPage({ params }: EditCustomerPageProps) {
  try {
    const customerData = await getCustomerById(params.id);
    
    if (!customerData) {
      notFound();
    }

    const customer = customerData as Customer;

    return (
      <div className="space-y-6">
        <PageHeader 
          title="Editar Cliente" 
          description={`Editando: ${customer.name}`}
        />
        
        <div className="max-w-4xl">
          <CustomerForm customer={customer} isEditing={true} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading customer:", error);
    notFound();
  }
}