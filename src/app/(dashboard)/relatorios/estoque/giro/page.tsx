import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StockTurnoverReport } from "@/components/reports/stock-turnover-report";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function StockTurnoverPage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Relatório de Giro de Estoque" 
        description="Análise de rotatividade dos produtos"
      >
        <div className="flex items-center space-x-2">
          <Button variant="outline" asChild>
            <Link href="/relatorios">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Link>
          </Button>
          
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        </div>
      </PageHeader>
      
      <Suspense fallback={<div>Carregando relatório...</div>}>
        <StockTurnoverReport />
      </Suspense>
    </div>
  );
}