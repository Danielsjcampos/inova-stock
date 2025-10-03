"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Package, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Edit, 
  RefreshCw,
  Eye,
  DollarSign
} from "lucide-react";

interface TccSenaiProduct {
  id: number;
  sku: string;
  desc_item: string;
  categoria: string;
  marca: string;
  fornecedor: string;
  estoque_atual: string;
  estoque_mini: string;
  qt_inicial: string;
  entrada: string;
  saida: string;
  preco_venda: string;
  Custo_total: string;
  created_at: string;
  updated_at: string;
}

interface TccSenaiStockTableProps {
  data: TccSenaiProduct[];
  onRefresh: () => void;
}

export function TccSenaiStockTable({ data, onRefresh }: TccSenaiStockTableProps) {
  const [sortField, setSortField] = useState<keyof TccSenaiProduct>('desc_item');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const handleSort = (field: keyof TccSenaiProduct) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    // Para campos numéricos
    if (['estoque_atual', 'estoque_mini', 'entrada', 'saida', 'preco_venda', 'Custo_total'].includes(sortField)) {
      aValue = parseFloat(aValue as string) || 0;
      bValue = parseFloat(bValue as string) || 0;
    }

    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const getStockStatus = (current: string, minimum: string) => {
    const currentStock = parseInt(current) || 0;
    const minStock = parseInt(minimum) || 0;

    if (currentStock === 0) {
      return { status: 'out', label: 'Sem Estoque', color: 'bg-red-500/20 text-red-400 border-red-500/30' };
    } else if (currentStock <= minStock) {
      return { status: 'low', label: 'Estoque Baixo', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' };
    } else {
      return { status: 'ok', label: 'Normal', color: 'bg-green-500/20 text-green-400 border-green-500/30' };
    }
  };

  const calculateTurnover = (entrada: string, saida: string, estoque: string) => {
    const entradas = parseInt(entrada) || 0;
    const saidas = parseInt(saida) || 0;
    const estoqueAtual = parseInt(estoque) || 0;
    
    if (entradas === 0) return 0;
    
    const giro = saidas / ((entradas + estoqueAtual) / 2);
    return giro;
  };

  return (
    <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl border-slate-700/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Package className="h-5 w-5" />
            Produtos em Estoque
          </CardTitle>
          <Button
            onClick={onRefresh}
            variant="outline"
            size="sm"
            className="border-slate-600 hover:bg-slate-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th 
                  className="text-left p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('desc_item')}
                >
                  Produto {sortField === 'desc_item' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-left p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('categoria')}
                >
                  Categoria {sortField === 'categoria' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-center p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('estoque_atual')}
                >
                  Estoque Atual {sortField === 'estoque_atual' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-center p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('estoque_mini')}
                >
                  Estoque Mín. {sortField === 'estoque_mini' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="text-center p-3 text-slate-300">Status</th>
                <th 
                  className="text-center p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('entrada')}
                >
                  Entradas {sortField === 'entrada' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-center p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('saida')}
                >
                  Saídas {sortField === 'saida' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-right p-3 text-slate-300 cursor-pointer hover:text-white"
                  onClick={() => handleSort('preco_venda')}
                >
                  Preço Venda {sortField === 'preco_venda' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="text-center p-3 text-slate-300">Giro</th>
                <th className="text-center p-3 text-slate-300">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((product) => {
                const stockStatus = getStockStatus(product.estoque_atual, product.estoque_mini);
                const turnover = calculateTurnover(product.entrada, product.saida, product.estoque_atual);
                
                return (
                  <tr key={product.id} className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors">
                    <td className="p-3">
                      <div>
                        <div className="text-white font-medium">{product.desc_item || 'Produto sem nome'}</div>
                        <div className="text-xs text-slate-400">
                          SKU: {product.sku || 'N/A'} | {product.marca || 'Sem marca'}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className="text-xs">
                        {product.categoria || 'Sem categoria'}
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      <div className="text-white font-bold text-lg">
                        {parseInt(product.estoque_atual) || 0}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="text-slate-300">
                        {parseInt(product.estoque_mini) || 0}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <Badge className={stockStatus.color}>
                        {stockStatus.status === 'out' && <AlertTriangle className="h-3 w-3 mr-1" />}
                        {stockStatus.status === 'low' && <AlertTriangle className="h-3 w-3 mr-1" />}
                        {stockStatus.status === 'ok' && <Package className="h-3 w-3 mr-1" />}
                        {stockStatus.label}
                      </Badge>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-green-400">
                        <TrendingUp className="h-3 w-3" />
                        <span className="font-medium">{parseInt(product.entrada) || 0}</span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1 text-red-400">
                        <TrendingDown className="h-3 w-3" />
                        <span className="font-medium">{parseInt(product.saida) || 0}</span>
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1 text-blue-400">
                        <DollarSign className="h-3 w-3" />
                        <span className="font-medium">
                          {new Intl.NumberFormat('pt-BR', { 
                            style: 'currency', 
                            currency: 'BRL' 
                          }).format(parseFloat(product.preco_venda) || 0)}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className={`text-sm font-medium ${
                        turnover > 2 ? 'text-green-400' : 
                        turnover > 1 ? 'text-yellow-400' : 
                        'text-red-400'
                      }`}>
                        {turnover.toFixed(1)}x
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-slate-700"
                          title="Ver detalhes"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-slate-700"
                          title="Editar produto"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {sortedData.length === 0 && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-400">Nenhum produto encontrado</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}