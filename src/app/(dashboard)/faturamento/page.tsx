import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { InvoicesTable } from "@/components/invoices/invoices-table";
import { getARInvoices } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function Faturamento() {
  const invoices = await getARInvoices();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Faturamento (AR)" 
        description="Gerencie suas faturas e recebimentos"
      />
      
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/faturamento/nova">
            Nova Fatura
          </Link>
        </Button>
      </div>

      <Suspense fallback={<div>Carregando faturas...</div>}>
        <InvoicesTable data={invoices} />
      </Suspense>
    </div>
  );
}