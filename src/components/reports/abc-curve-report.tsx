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
  Star,
  Circle,
  Triangle,
  Package,
  DollarSign,
  TrendingUp,
  BarChart3
} from "lucide-react";

interface ABCData {
  id: string;
  productName: string;
  sku: string;
  category: string;
  revenue: number;
  quantity: number;
  percentage: number;
  cumulativePercentage: number;
  classification: 'A' | 'B' | 'C';
  unitPrice: number;
  margin: number;
}

export function ABCCurveReport() {
  const [data, setData] = useState<ABCData[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("90");
  const [analysisType, setAnalysisType] = useState("revenue");
  const [filterClass, setFilterClass] = useState("all");

  useEffect(() => {
    // Simular carregamento de dados
    const mockData: ABCData[] = [
      {
        id: "1",
        productName: "Smartphone Galaxy A54",
        sku: "SMSG-A54-128",
        category: "Eletrônicos",
        revenue: 45000,
        quantity: 45,
        percentage: 35.2,
        cumulativePercentage: 35.2,
        classification: "A",
        unitPrice: 1000,
        margin: 25
      },
      {
        id: "2",
        productName: "Notebook Dell Inspiron",
        sku: "NB-DELL-I15",
        category: "Informática",
        revenue: 32400,
        quantity: 18,
        percentage: 25.3,
        cumulativePercentage: 60.5,
        classification: "A",
        unitPrice: 1800,
        margin: 20
      },
      {
        id: "3",
        productName: "Mouse Gamer RGB",
        sku: "MS-RGB-001",
        category: "Acessórios",
        revenue: 12000,
        quantity: 120,
        percentage: 9.4,
        cumulativePercentage: 69.9,
        classification: "A",
        unitPrice: 100,
        margin: 40
      },
      {
        id: "4",
        productName: "Teclado Mecânico",
        sku: "KB-MEC-001",
        category: "Acessórios",
        revenue: 8500,
        quantity: 50,
        percentage: 6.6,
        cumulativePercentage: 76.5,
        classification: "B",
        unitPrice: 170,
        margin: 35
      },
      {
        id: "5",
        productName: "Monitor 24\" Full HD",
        sku: "MON-24-FHD",
        category: "Monitores",
        revenue: 7200,
        quantity: 12,
        percentage: 5.6,
        cumulativePercentage: 82.1,
        classification: "B",
        unitPrice: 600,
        margin: 18
      },
      {
        id: "6",
        productName: "Webcam HD 1080p",
        sku: "WC-HD-1080",
        category: "Acessórios",
        revenue: 1500,
        quantity: 15,
        percentage: 1.2,
        cumulativePercentage: 83.3,
        classification: "C",
        unitPrice: 100,
        margin: 30
      },
      {
        id: "7",
        productName: "Cabo HDMI 2m",
        sku: "CB-HDMI-2M",
        category: "Cabos",
        revenue: 850,
        quantity: 85,
        percentage: 0.7,
        cumulativePercentage: 84.0,
        classification: "C",
        unitPrice: 10,
        margin: 50
      }
    ];

    setTimeout(() => {
      setData(mockData);
      setLoading(false);
    }, 1000);
  }, [period, analysisType]);

  const getClassificationBadge = (classification: ABCData['classification']) => {
    switch (classification) {
      case 'A':
        return <Badge variant="default" className="bg-green-600">Classe A</Badge>;
      case 'B':
        return <Badge variant="warning">Classe B</Badge>;
      case 'C':
        return <Badge variant="secondary">Classe C</Badge>;
      default:
        return <Badge variant="outline">N/A</Badge>;
    }
  };

  const getClassificationIcon = (classification: ABCData['classification']) => {
    switch (classification) {
      case 'A':
        return <Star className="h-4 w-4 text-green-600" />;
      case 'B':
        return <Circle className="h-4 w-4 text-yellow-600" />;
      case 'C':
        return <Triangle className="h-4 w-4 text-gray-600" />;
      default:
        return <Package className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const filteredData = filterClass === "all" 
    ? data 
    : data.filter(item => item.classification === filterClass);

  // Calcular estatísticas
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const classACount = data.filter(item => item.classification === 'A').length;
  const classBCount = data.filter(item => item.classification === 'B').length;
  const classCCount = data.filter(item => item.classification === 'C').length;
  
  const classARevenue = data.filter(item => item.classification === 'A')
    .reduce((sum, item) => sum + item.revenue, 0);
  const classBRevenue = data.filter(item => item.classification === 'B')
    .reduce((sum, item) => sum + item.revenue, 0);
  const classCRevenue = data.filter(item => item.classification === 'C')
    .reduce((sum, item) => sum + item.revenue, 0);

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
              <Star className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Classe A</p>
                <p className="text-2xl font-bold">{classACount}</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(classARevenue)} ({((classARevenue / totalRevenue) * 100).toFixed(1)}%)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Circle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Classe B</p>
                <p className="text-2xl font-bold">{classBCount}</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(classBRevenue)} ({((classBRevenue / totalRevenue) * 100).toFixed(1)}%)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Triangle className="h-5 w-5 text-gray-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Classe C</p>
                <p className="text-2xl font-bold">{classCCount}</p>
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(classCRevenue)} ({((classCRevenue / totalRevenue) * 100).toFixed(1)}%)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Receita Total</p>
                <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
                <p className="text-xs text-muted-foreground">{data.length} produtos</p>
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
              <label className="text-sm font-medium mb-2 block">Análise por</label>
              <Select value={analysisType} onValueChange={setAnalysisType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Receita</SelectItem>
                  <SelectItem value="quantity">Quantidade</SelectItem>
                  <SelectItem value="margin">Margem</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Filtrar Classe</label>
              <Select value={filterClass} onValueChange={setFilterClass}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Classes</SelectItem>
                  <SelectItem value="A">Apenas Classe A</SelectItem>
                  <SelectItem value="B">Apenas Classe B</SelectItem>
                  <SelectItem value="C">Apenas Classe C</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Explicação da Curva ABC */}
      <Card>
        <CardHeader>
          <CardTitle>Sobre a Curva ABC</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-start space-x-3">
              <Star className="h-5 w-5 text-green-600 mt-1" />
              <div>
                <h4 className="font-medium text-green-700">Classe A (80% da receita)</h4>
                <p className="text-sm text-muted-foreground">
                  Produtos mais importantes. Requerem controle rigoroso de estoque e atenção especial.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <Circle className="h-5 w-5 text-yellow-600 mt-1" />
              <div>
                <h4 className="font-medium text-yellow-700">Classe B (15% da receita)</h4>
                <p className="text-sm text-muted-foreground">
                  Produtos de importância intermediária. Controle moderado de estoque.
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <Triangle className="h-5 w-5 text-gray-600 mt-1" />
              <div>
                <h4 className="font-medium text-gray-700">Classe C (5% da receita)</h4>
                <p className="text-sm text-muted-foreground">
                  Produtos de menor importância. Controle simples de estoque.
                </p>
              </div>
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
                <TableHead className="text-right">Receita</TableHead>
                <TableHead className="text-right">Quantidade</TableHead>
                <TableHead className="text-right">% Individual</TableHead>
                <TableHead className="text-right">% Acumulado</TableHead>
                <TableHead className="text-right">Margem</TableHead>
                <TableHead>Classificação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      <p className="text-sm text-muted-foreground font-mono">{item.sku}</p>
                    </div>
                  </TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(item.revenue)}
                  </TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{item.percentage.toFixed(1)}%</TableCell>
                  <TableCell className="text-right">{item.cumulativePercentage.toFixed(1)}%</TableCell>
                  <TableCell className="text-right">{item.margin}%</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getClassificationIcon(item.classification)}
                      {getClassificationBadge(item.classification)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}