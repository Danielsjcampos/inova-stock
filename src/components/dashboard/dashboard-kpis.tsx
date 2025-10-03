import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  FileText,
  TrendingUp,
  TrendingDown
} from "lucide-react";

interface KPIData {
  revenue: number;
  revenueChange: number;
  sales: number;
  salesChange: number;
  stockItems: number;
  stockValue: number;
  openInvoices: number;
  openBills: number;
}

interface DashboardKPIsProps {
  data: KPIData;
}

export function DashboardKPIs({ data }: DashboardKPIsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Receita do Mês</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(data.revenue)}
          </div>
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            {data.revenueChange >= 0 ? (
              <TrendingUp className="h-3 w-3 text-green-600" />
            ) : (
              <TrendingDown className="h-3 w-3 text-red-600" />
            )}
            <span className={data.revenueChange >= 0 ? "text-green-600" : "text-red-600"}>
              {data.revenueChange >= 0 ? "+" : ""}{data.revenueChange.toFixed(1)}%
            </span>
            <span>vs mês anterior</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Vendas do Mês</CardTitle>
          <ShoppingCart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.sales}</div>
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            {data.salesChange >= 0 ? (
              <TrendingUp className="h-3 w-3 text-green-600" />
            ) : (
              <TrendingDown className="h-3 w-3 text-red-600" />
            )}
            <span className={data.salesChange >= 0 ? "text-green-600" : "text-red-600"}>
              {data.salesChange >= 0 ? "+" : ""}{data.salesChange.toFixed(1)}%
            </span>
            <span>faturas emitidas</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Estoque</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.stockItems.toLocaleString("pt-BR")}</div>
          <p className="text-xs text-muted-foreground">
            Valor: {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(data.stockValue)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pendências</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">A Receber:</span>
              <Badge variant="warning">{data.openInvoices}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">A Pagar:</span>
              <Badge variant="destructive">{data.openBills}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}