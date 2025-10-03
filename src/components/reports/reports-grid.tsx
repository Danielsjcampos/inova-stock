"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  TrendingUp, 
  DollarSign, 
  Users, 
  FileText,
  Download,
  Eye,
  BarChart3,
  PieChart,
  Activity
} from "lucide-react";
import Link from "next/link";

interface ReportCard {
  id: string;
  title: string;
  description: string;
  category: 'estoque' | 'vendas' | 'financeiro' | 'clientes';
  icon: React.ReactNode;
  url: string;
  isNew?: boolean;
  isPopular?: boolean;
}

export function ReportsGrid() {
  const reports: ReportCard[] = [
    // Relatórios de Estoque
    {
      id: "stock-turnover",
      title: "Giro de Estoque",
      description: "Análise de rotatividade dos produtos",
      category: "estoque",
      icon: <Activity className="h-5 w-5" />,
      url: "/relatorios/estoque/giro",
      isPopular: true
    },
    {
      id: "abc-curve",
      title: "Curva ABC",
      description: "Classificação de produtos por importância",
      category: "estoque",
      icon: <BarChart3 className="h-5 w-5" />,
      url: "/relatorios/estoque/curva-abc",
      isPopular: true
    },
    {
      id: "stock-breaks",
      title: "Rupturas de Estoque",
      description: "Produtos em falta ou com estoque baixo",
      category: "estoque",
      icon: <Package className="h-5 w-5" />,
      url: "/relatorios/estoque/rupturas"
    },
    {
      id: "stock-coverage",
      title: "Cobertura de Estoque",
      description: "Análise de dias de cobertura por produto",
      category: "estoque",
      icon: <Package className="h-5 w-5" />,
      url: "/relatorios/estoque/cobertura"
    },
    
    // Relatórios de Vendas
    {
      id: "sales-period",
      title: "Vendas por Período",
      description: "Análise de vendas por dia, semana ou mês",
      category: "vendas",
      icon: <TrendingUp className="h-5 w-5" />,
      url: "/relatorios/vendas/periodo",
      isPopular: true
    },
    {
      id: "sales-customer",
      title: "Vendas por Cliente",
      description: "Ranking de clientes por volume de compras",
      category: "vendas",
      icon: <Users className="h-5 w-5" />,
      url: "/relatorios/vendas/cliente"
    },
    {
      id: "sales-product",
      title: "Vendas por Produto",
      description: "Produtos mais vendidos e sua margem",
      category: "vendas",
      icon: <Package className="h-5 w-5" />,
      url: "/relatorios/vendas/produto"
    },
    {
      id: "sales-margin",
      title: "Análise de Margem",
      description: "Margem de lucro por produto e categoria",
      category: "vendas",
      icon: <PieChart className="h-5 w-5" />,
      url: "/relatorios/vendas/margem",
      isNew: true
    },
    
    // Relatórios Financeiros
    {
      id: "aging-list",
      title: "Aging List",
      description: "Contas a receber por vencimento",
      category: "financeiro",
      icon: <FileText className="h-5 w-5" />,
      url: "/relatorios/financeiro/aging-list",
      isPopular: true
    },
    {
      id: "cash-flow",
      title: "Fluxo de Caixa",
      description: "Projeção de entradas e saídas",
      category: "financeiro",
      icon: <DollarSign className="h-5 w-5" />,
      url: "/relatorios/financeiro/fluxo-caixa"
    },
    {
      id: "default-analysis",
      title: "Análise de Inadimplência",
      description: "Clientes em atraso e histórico de pagamentos",
      category: "financeiro",
      icon: <FileText className="h-5 w-5" />,
      url: "/relatorios/financeiro/inadimplencia"
    },
    
    // Relatórios de Clientes
    {
      id: "customer-ranking",
      title: "Ranking de Clientes",
      description: "Clientes por volume e frequência de compras",
      category: "clientes",
      icon: <Users className="h-5 w-5" />,
      url: "/relatorios/clientes/ranking"
    }
  ];

  const getCategoryColor = (category: ReportCard['category']) => {
    switch (category) {
      case 'estoque':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'vendas':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'financeiro':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'clientes':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryLabel = (category: ReportCard['category']) => {
    switch (category) {
      case 'estoque':
        return 'Estoque';
      case 'vendas':
        return 'Vendas';
      case 'financeiro':
        return 'Financeiro';
      case 'clientes':
        return 'Clientes';
      default:
        return 'Geral';
    }
  };

  const groupedReports = reports.reduce((acc, report) => {
    if (!acc[report.category]) {
      acc[report.category] = [];
    }
    acc[report.category].push(report);
    return acc;
  }, {} as Record<string, ReportCard[]>);

  return (
    <div className="space-y-8">
      {Object.entries(groupedReports).map(([category, categoryReports]) => (
        <div key={category}>
          <div className="flex items-center space-x-2 mb-4">
            <h2 className="text-lg font-semibold">
              Relatórios de {getCategoryLabel(category as ReportCard['category'])}
            </h2>
            <Badge variant="outline" className={getCategoryColor(category as ReportCard['category'])}>
              {categoryReports.length} relatórios
            </Badge>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categoryReports.map((report) => (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 rounded-lg bg-muted">
                        {report.icon}
                      </div>
                      <div>
                        <CardTitle className="text-base">{report.title}</CardTitle>
                        <div className="flex items-center space-x-2 mt-1">
                          {report.isNew && (
                            <Badge variant="default" className="text-xs">
                              Novo
                            </Badge>
                          )}
                          {report.isPopular && (
                            <Badge variant="secondary" className="text-xs">
                              Popular
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-4">
                    {report.description}
                  </p>
                  
                  <div className="flex space-x-2">
                    <Button variant="default" size="sm" className="flex-1" asChild>
                      <Link href={report.url}>
                        <Eye className="h-4 w-4 mr-2" />
                        Visualizar
                      </Link>
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
      
      {reports.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">Nenhum relatório disponível</h3>
          <p className="text-muted-foreground">
            Os relatórios aparecerão aqui conforme você adicionar dados ao sistema.
          </p>
        </div>
      )}
    </div>
  );
}