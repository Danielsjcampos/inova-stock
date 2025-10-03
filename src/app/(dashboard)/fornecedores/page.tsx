import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SuppliersTable } from "@/components/suppliers/suppliers-table";
import { getSuppliers } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function Fornecedores() {
  const suppliers = await getSuppliers();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Fornecedores" 
        description="Gerencie seus fornecedores"
      />
      
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/fornecedores/novo">
            Novo Fornecedor
          </Link>
        </Button>
      </div>

      <Suspense fallback={<div>Carregando fornecedores...</div>}>
        <SuppliersTable data={suppliers} />
      </Suspense>
    </div>
  );
}