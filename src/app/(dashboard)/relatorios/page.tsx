import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ReportsGrid } from "@/components/reports/reports-grid";
import { ReportFilters } from "@/components/reports/report-filters";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Relatórios" 
        description="Análises e relatórios do seu negócio"
      />
      
      <Suspense fallback={<div>Carregando filtros...</div>}>
        <ReportFilters />
      </Suspense>
      
      <Suspense fallback={<div>Carregando relatórios...</div>}>
        <ReportsGrid />
      </Suspense>
    </div>
  );
}