import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { BillsTable } from "@/components/bills/bills-table";
import { BillsSummaryCards } from "@/components/bills/bills-summary-cards";
import { getBills, getBillsSummary } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

interface FinanceiroPageProps {
  searchParams: {
    status?: string;
    supplier?: string;
    dateFrom?: string;
    dateTo?: string;
  };
}

export default async function Financeiro({ searchParams }: FinanceiroPageProps) {
  const [bills, summary] = await Promise.all([
    getBills(),
    getBillsSummary(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Contas a Pagar" 
        description="Gerencie suas compras e pagamentos"
      />
      
      {/* Resumo */}
      <BillsSummaryCards data={summary} />
      
      {/* Ações */}
      <div className="flex justify-end">
        <Button asChild>
          <Link href="/financeiro/nova">
            <Plus className="mr-2 h-4 w-4" />
            Nova Conta
          </Link>
        </Button>
      </div>

      {/* Tabela de Contas */}
      <Suspense fallback={<div>Carregando contas...</div>}>
        <BillsTable data={bills} />
      </Suspense>
    </div>
  );
}