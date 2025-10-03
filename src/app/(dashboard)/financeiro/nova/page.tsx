import { PageHeader } from "@/components/layout/page-header";
import { BillForm } from "@/components/bills/bill-form";
import { getSuppliers, getProducts } from "@/lib/supabase/queries";

export default async function NovaConta() {
  const [suppliers, products] = await Promise.all([
    getSuppliers(),
    getProducts(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Nova Conta a Pagar" 
        description="Registre uma nova compra"
      />
      
      <div className="max-w-4xl">
        <BillForm suppliers={suppliers} products={products} />
      </div>
    </div>
  );
}