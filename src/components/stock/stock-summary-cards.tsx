import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";

interface StockSummary {
  totalProducts: number;
  totalValue: number;
  lowStockCount: number;
  recentMovesCount: number;
}

interface StockSummaryCardsProps {
  data: StockSummary;
}

export function StockSummaryCards({ data }: StockSummaryCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total de Produtos
          </CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.totalProducts}</div>
          <p className="text-xs text-muted-foreground">
            Produtos cadastrados
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Valor Total do Estoque
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(data.totalValue)}
          </div>
          <p className="text-xs text-muted-foreground">
            Valor baseado no custo médio
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Estoque Baixo
          </CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          {data.lowStockCount > 0 && (
            <Badge variant="destructive" className="absolute -top-2 -right-2">
              !
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${data.lowStockCount > 0 ? 'text-red-600' : ''}`}>
            {data.lowStockCount}
          </div>
          <p className="text-xs text-muted-foreground">
            Produtos abaixo do mínimo
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Movimentações Hoje
          </CardTitle>
          <TrendingDown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.recentMovesCount}</div>
          <p className="text-xs text-muted-foreground">
            Entradas e saídas hoje
          </p>
        </CardContent>
      </Card>
    </div>
  );
}