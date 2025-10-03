"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Package,
  BarChart3
} from "lucide-react";

interface StockTurnoverData {
  id: string;
  productName: string;
  sku: string;
  category: string;
  currentStock: number;
  averageStock: number;
  soldQuantity: number;
  turnoverRate: number;
  daysInStock: number;
  classification: 'high' | 'medium' | 'low' | 'stagnant';
  lastSaleDate: string;
}

export function StockTurnoverReport() {
  const [data, setData] = useState<StockTurnoverData[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("90");
  const [sortBy, setSortBy] = useState("turnoverRate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    // Simular carregamento de dados
    const mockData: StockTurnoverData[] = [
      {
        id: "1",
        productName: "Smartphone Galaxy A54",
        sku: "SMSG-A54-128",
        category: "Eletrônicos",
        currentStock: 15,
        averageStock: 25,
        soldQuantity: 45,
        turnoverRate: 1.8,
        daysInStock: 50,
        classification: "high",
        lastSaleDate: "2024-01-15"
      },
      {
        id: "2",
        productName: "Notebook Dell Inspiron",
        sku: "NB-DELL-I15",
        category: "Informática",
        currentStock: 8,
        averageStock: 12,
        soldQuantity: 18,
        turnoverRate: 1.5,
        daysInStock: 60,
        classification: "medium",
        lastSaleDate: "2024-01-10"
      },
      {
        id: "3",
        productName: "Mouse Gamer RGB",
        sku: "MS-RGB-001",
        category: "Acessórios",
        currentStock: 50,
        averageStock: 45,
        soldQuantity: 120,
        turnoverRate: 2.7,
        daysInStock: 33,
        classification: "high",
        lastSaleDate: "2024-01-16"
      },
      {
        id: "4",
        productName: "Cabo HDMI 2m",
        sku: "CB-HDMI-2M",
        category: "Cabos",
        currentStock: 200,
        averageStock: 180,
        soldQuantity: 85,
        turnoverRate: 0.47,
        daysInStock: 191,
        classification: "low",
        lastSaleDate: "2023-12-20"
      },
      {
        id: "5",
        productName: "Webcam HD 1080p",
        sku: "WC-HD-1080",
        category: "Acessórios",
        currentStock: 30,
        averageStock: 35,
        soldQuantity: 5,
        turnoverRate: 0.14,
        daysInStock: 642,
        classification: "stagnant",
        lastSaleDate: "2023-08-15"
      }
    ];

    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, [period]);

  const getClassificationBadge = (classification: StockTurnoverData['classification']) => {
    switch (classification) {
      case 'high':
        return <Badge variant="success">Alto Giro</Badge>;
      case 'medium':
        return <Badge variant="warning">Médio Giro</Badge>;
      case 'low':
        return <Badge variant="secondary">Baixo Giro</Badge>;
      case 'stagnant':
        return <Badge variant="destructive">Parado</Badge>;
      default:
        return <Badge variant="outline">N/A</Badge>;
    }
  };

  const getClassificationIcon = (classification: StockTurnoverData['classification']) => {
    switch (classification) {
      case 'high':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'medium':
        return <Activity className="h-4 w-4 text-yellow-600" />;
      case 'low':
        return <TrendingDown className="h-4 w-4 text-orange-600" />;
      case 'stagnant':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const sortedData = [...data].sort((a, b) => {
    const aValue = a[sortBy as keyof StockTurnoverData];
    const bValue = b[sortBy as keyof StockTurnoverData];
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    }
    
    return sortOrder === 'desc' 
      ? String(bValue).localeCompare(String(aValue))
      : String(aValue).localeCompare(String(bValue));
  });

  // Calcular estatísticas
  const totalProducts = data.length;
  const highTurnover = data.filter(item => item.classification === 'high').length;
  const stagnantProducts = data.filter(item => item.classification === 'stagnant').length;
  const averageTurnover = data.reduce((sum, item) => sum + item.turnoverRate, 0) / totalProducts;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded"></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total de Produtos</p>
                <p className="text-2xl font-bold">{totalProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Alto Giro</p>
                <p className="text-2xl font-bold">{highTurnover}</p>
                <p className="text-xs text-muted-foreground">
                  {((highTurnover / totalProducts) * 100).toFixed(1)}% do total
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Produtos Parados</p>
                <p className="text-2xl font-bold">{stagnantProducts}</p>
                <p className="text-xs text-muted-foreground">
                  {((stagnantProducts / totalProducts) * 100).toFixed(1)}% do total
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Giro Médio</p>
                <p className="text-2xl font-bold">{averageTurnover.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">vezes por período</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium mb-2 block">Período</label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">Últimos 30 dias</SelectItem>
                  <SelectItem value="90">Últimos 90 dias</SelectItem>
                  <SelectItem value="180">Últimos 6 meses</SelectItem>
                  <SelectItem value="365">Último ano</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Ordenar por</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="turnoverRate">Taxa de Giro</SelectItem>
                  <SelectItem value="soldQuantity">Quantidade Vendida</SelectItem>
                  <SelectItem value="daysInStock">Dias em Estoque</SelectItem>
                  <SelectItem value="productName">Nome do Produto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Ordem</label>
              <Select value={sortOrder} onValueChange={(value: "asc" | "desc") => setSortOrder(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Decrescente</SelectItem>
                  <SelectItem value="asc">Crescente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabela */}
      <Card>
        <CardHeader>
          <CardTitle>Detalhamento por Produto</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-right">Estoque Atual</TableHead>
                <TableHead className="text-right">Qtd. Vendida</TableHead>
                <TableHead className="text-right">Taxa de Giro</TableHead>
                <TableHead className="text-right">Dias em Estoque</TableHead>
                <TableHead>Classificação</TableHead>
                <TableHead>Última Venda</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-muted-foreground font-mono">{item.sku}</p>
                    </div>
                  </TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className="text-right">{item.currentStock}</TableCell>
                  <TableCell className="text-right">{item.soldQuantity}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-1">
                      {getClassificationIcon(item.classification)}
                      <span className="font-medium">{item.turnoverRate.toFixed(2)}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{item.daysInStock}</TableCell>
                  <TableCell>{getClassificationBadge(item.classification)}</TableCell>
                  <TableCell>{formatDate(item.lastSaleDate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}