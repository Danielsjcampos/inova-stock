"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";

interface FinancialData {
  name: string;
  value: number;
  color: string;
  count: number;
}

interface FinancialStatusChartProps {
  data: {
    receivables: FinancialData[];
    payables: FinancialData[];
    summary: {
      totalReceivables: number;
      totalPayables: number;
      netFlow: number;
    };
  };
}

export function FinancialStatusChart({ data }: FinancialStatusChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg shadow-lg p-3">
          <p className="font-medium">{data.name}</p>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="text-primary">Valor:</span> {formatCurrency(data.value)}
            </p>
            <p className="text-sm">
              <span className="text-muted-foreground">Quantidade:</span> {data.count} itens
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const isPositiveFlow = data.summary.netFlow >= 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Status Financeiro</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            {isPositiveFlow ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
            <Badge variant={isPositiveFlow ? "success" : "destructive"}>
              {formatCurrency(Math.abs(data.summary.netFlow))}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Resumo Financeiro */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">A Receber</p>
            <p className="text-lg font-bold text-green-600">
              {formatCurrency(data.summary.totalReceivables)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">A Pagar</p>
            <p className="text-lg font-bold text-red-600">
              {formatCurrency(data.summary.totalPayables)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Saldo</p>
            <p className={`text-lg font-bold ${isPositiveFlow ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(data.summary.netFlow)}
            </p>
          </div>
        </div>

        {/* Gráficos */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Contas a Receber */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-center">Contas a Receber</h4>
            {data.receivables.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.receivables}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {data.receivables.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                <p className="text-sm">Nenhuma conta a receber</p>
              </div>
            )}
          </div>

          {/* Contas a Pagar */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-center">Contas a Pagar</h4>
            {data.payables.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.payables}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {data.payables.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                <p className="text-sm">Nenhuma conta a pagar</p>
              </div>
            )}
          </div>
        </div>

        {/* Legendas */}
        <div className="grid md:grid-cols-2 gap-6 mt-4">
          {/* Legenda Receber */}
          <div>
            <div className="space-y-2">
              {data.receivables.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(item.value)}</p>
                    <p className="text-xs text-muted-foreground">{item.count} itens</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legenda Pagar */}
          <div>
            <div className="space-y-2">
              {data.payables.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(item.value)}</p>
                    <p className="text-xs text-muted-foreground">{item.count} itens</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}