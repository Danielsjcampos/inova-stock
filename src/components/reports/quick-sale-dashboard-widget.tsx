'use client';

import { useState, useEffect } from 'react';
import { QuickSaleReportsService, DashboardMetrics } from '@/lib/services/quick-sale-reports';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  ShoppingCart, 
  DollarSign,
  Users,
  Package,
  Calendar,
  Download,
  RefreshCw
} from 'lucide-react';

interface QuickSaleDashboardWidgetProps {
  className?: string;
}

export function QuickSaleDashboardWidget({ className = '' }: QuickSaleDashboardWidgetProps) {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetrics = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await QuickSaleReportsService.getDashboardMetrics();
      setMetrics(data);
    } catch (err) {
      setError('Erro ao carregar métricas de vendas');
      console.error('Erro ao carregar métricas:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatGrowth = (growth: number) => {
    const isPositive = growth >= 0;
    const Icon = isPositive ? TrendingUp : TrendingDown;
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600';
    
    return (
      <div className={`flex items-center gap-1 ${colorClass}`}>
        <Icon className="h-3 w-3" />
        <span className="text-xs font-medium">
          {Math.abs(growth).toFixed(1)}%
        </span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Vendas Rápidas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="space-y-2">
                  <div className="h-4 bg-muted rounded w-16"></div>
                  <div className="h-6 bg-muted rounded w-20"></div>
                  <div className="h-3 bg-muted rounded w-12"></div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !metrics) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Vendas Rápidas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <p className="text-muted-foreground text-sm mb-2">
              {error || 'Erro ao carregar dados'}
            </p>
            <Button variant="outline" size="sm" onClick={loadMetrics}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Tentar novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Vendas Rápidas
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={loadMetrics}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Métricas principais */}
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Hoje</span>
            </div>
            <div className="text-lg font-bold">
              {formatCurrency(metrics.todaySales.amount)}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {metrics.todaySales.count} vendas
              </span>
              {formatGrowth(metrics.todaySales.growth)}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Semana</span>
            </div>
            <div className="text-lg font-bold">
              {formatCurrency(metrics.weekSales.amount)}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {metrics.weekSales.count} vendas
              </span>
              {formatGrowth(metrics.weekSales.growth)}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Mês</span>
            </div>
            <div className="text-lg font-bold">
              {formatCurrency(metrics.monthSales.amount)}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {metrics.monthSales.count} vendas
              </span>
              {formatGrowth(metrics.monthSales.growth)}
            </div>
          </div>
        </div>

        {/* Top produtos */}
        {metrics.topProducts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Top Produtos</span>
            </div>
            <div className="space-y-2">
              {metrics.topProducts.slice(0, 3).map((product, index) => (
                <div key={product.productId} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center text-xs">
                      {index + 1}
                    </Badge>
                    <span className="text-sm truncate max-w-32">
                      {product.productName}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {product.quantity} un.
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatCurrency(product.amount)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top clientes */}
        {metrics.topCustomers.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Top Clientes</span>
            </div>
            <div className="space-y-2">
              {metrics.topCustomers.slice(0, 3).map((customer, index) => (
                <div key={customer.customerId} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center text-xs">
                      {index + 1}
                    </Badge>
                    <span className="text-sm truncate max-w-32">
                      {customer.customerName}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">
                      {customer.count} vendas
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {formatCurrency(customer.amount)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vendas recentes */}
        {metrics.recentSales.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Vendas Recentes</span>
              </div>
              <Button variant="ghost" size="sm" className="text-xs">
                Ver todas
              </Button>
            </div>
            <div className="space-y-2">
              {metrics.recentSales.slice(0, 3).map((sale) => (
                <div key={sale.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <div>
                    <div className="text-sm font-medium">
                      {sale.customerName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {sale.saleDate.toLocaleDateString('pt-BR')} • {sale.paymentMethod}
                    </div>
                  </div>
                  <div className="text-sm font-medium">
                    {formatCurrency(sale.totalAmount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ações */}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            Ver Relatório
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}