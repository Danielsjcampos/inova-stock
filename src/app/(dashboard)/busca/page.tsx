import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SearchResults } from "@/components/search/search-results";
import { globalSearch } from "@/lib/supabase/queries";

interface BuscaPageProps {
  searchParams: {
    q?: string;
  };
}

export default async function BuscaPage({ searchParams }: BuscaPageProps) {
  const query = searchParams.q || "";
  const results = query.length >= 2 ? await globalSearch(query) : [];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Resultados da Busca" 
        description={query ? `Resultados para "${query}"` : "Digite algo para buscar"}
      />
      
      <Suspense fallback={<div>Carregando resultados...</div>}>
        <SearchResults query={query} results={results} />
      </Suspense>
    </div>
  );
}