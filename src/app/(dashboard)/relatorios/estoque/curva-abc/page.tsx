import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ABCCurveReport } from "@/components/reports/abc-curve-report";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ABCCurvePage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Curva ABC" 
        description="Classificação de produtos por importância"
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
        <ABCCurveReport />
      </Suspense>
    </div>
  );
}