import { PageHeader } from "@/components/layout/page-header";
import { InvoiceForm } from "@/components/invoices/invoice-form";
import { getCustomers, getProducts } from "@/lib/supabase/queries";

export default async function NovaFatura() {
  const [customers, products] = await Promise.all([
    getCustomers(),
    getProducts(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Nova Fatura" 
        description="Crie uma nova fatura de venda"
      />
      
      <div className="max-w-4xl">
        <InvoiceForm customers={customers} products={products} />
      </div>
    </div>
  );
}