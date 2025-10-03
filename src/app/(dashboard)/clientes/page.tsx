import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { CustomersTable } from "@/components/customers/customers-table";
import { getCustomers } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function Clientes() {
  const customers = await getCustomers();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Clientes" 
        description="Gerencie seus clientes"
      />
      
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/clientes/novo">
            Novo Cliente
          </Link>
        </Button>
      </div>

      <Suspense fallback={<div>Carregando clientes...</div>}>
        <CustomersTable data={customers} />
      </Suspense>
    </div>
  );
}