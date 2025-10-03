"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StockSummaryCards } from "@/components/stock/stock-summary-cards";
import { TccSenaiStockTable } from "@/components/stock/tcc-senai-stock-table";
import { getStockSummary } from "@/lib/supabase/queries";
import { supabase } from "@/lib/supabase/client";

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

export default function Estoque() {
  const [products, setProducts] = useState<TccSenaiProduct[]>([]);
  const [stockSummary, setStockSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Buscar produtos da tabela tcc-senai
      const { data: productsData, error: productsError } = await supabase
        .from('tcc-senai')
        .select('*')
        .order('desc_item');

      if (productsError) {
        console.error('Erro ao buscar produtos:', productsError);
      } else {
        setProducts(productsData || []);
      }

      // Buscar resumo do estoque
      const summary = await getStockSummary();
      setStockSummary(summary);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.desc_item?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.categoria?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Carregando estoque...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Controle de Estoque" 
        description="Acompanhe todas as movimentações de estoque"
      />
      
      {stockSummary && <StockSummaryCards data={stockSummary} />}

      {/* Barra de Busca */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Buscar por produto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="text-sm text-slate-400">
          {filteredProducts.length} de {products.length} produtos
        </div>
      </div>

      <TccSenaiStockTable data={filteredProducts} onRefresh={loadData} />
    </div>
  );
}