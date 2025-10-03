"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, Users, FileText, DollarSign, Search } from "lucide-react";
import Link from "next/link";

interface SearchResult {
  id: string;
  type: 'product' | 'customer' | 'supplier' | 'invoice' | 'bill';
  title: string;
  subtitle: string;
  url: string;
}

interface SearchResultsProps {
  query: string;
  results: SearchResult[];
}

export function SearchResults({ query, results }: SearchResultsProps) {
  const getIcon = (type: SearchResult['type']) => {
    switch (type) {
      case 'product':
        return <Package className="h-5 w-5" />;
      case 'customer':
        return <Users className="h-5 w-5" />;
      case 'supplier':
        return <Users className="h-5 w-5" />;
      case 'invoice':
        return <FileText className="h-5 w-5" />;
      case 'bill':
        return <DollarSign className="h-5 w-5" />;
      default:
        return <Search className="h-5 w-5" />;
    }
  };

  const getTypeLabel = (type: SearchResult['type']) => {
    switch (type) {
      case 'product':
        return 'Produto';
      case 'customer':
        return 'Cliente';
      case 'supplier':
        return 'Fornecedor';
      case 'invoice':
        return 'Fatura';
      case 'bill':
        return 'Conta a Pagar';
      default:
        return '';
    }
  };

  const getTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'product':
        return 'bg-blue-100 text-blue-800';
      case 'customer':
        return 'bg-green-100 text-green-800';
      case 'supplier':
        return 'bg-purple-100 text-purple-800';
      case 'invoice':
        return 'bg-yellow-100 text-yellow-800';
      case 'bill':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Agrupar resultados por tipo
  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.type]) {
      acc[result.type] = [];
    }
    acc[result.type].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  if (!query || query.length < 2) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Search className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Busca Global</h3>
          <p className="text-muted-foreground text-center">
            Digite pelo menos 2 caracteres para buscar por produtos, clientes, fornecedores, faturas e contas.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (results.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Search className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum resultado encontrado</h3>
          <p className="text-muted-foreground text-center">
            Não encontramos nada para &quot;{query}&quot;. Tente usar termos diferentes.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''} para &quot;{query}&quot;
        </p>
      </div>

      {Object.entries(groupedResults).map(([type, typeResults]) => (
        <Card key={type}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getIcon(type as SearchResult['type'])}
              <span>{getTypeLabel(type as SearchResult['type'])}s</span>
              <Badge variant="outline">{typeResults.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {typeResults.map((result) => (
                <Card key={`${result.type}-${result.id}`} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getIcon(result.type)}
                        <Badge className={getTypeColor(result.type)}>
                          {getTypeLabel(result.type)}
                        </Badge>
                      </div>
                    </div>
                    <h4 className="font-semibold mb-1 truncate">{result.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3 truncate">{result.subtitle}</p>
                    <Button variant="outline" size="sm" asChild className="w-full">
                      <Link href={result.url}>Ver Detalhes</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}