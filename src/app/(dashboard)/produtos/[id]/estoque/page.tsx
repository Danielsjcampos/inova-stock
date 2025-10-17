import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { StockAdjustmentForm } from "@/components/products/stock-adjustment-form";
import { StockHistoryTable } from "@/components/products/stock-history-table";
import { getProductById, getStockMovesByProduct } from "@/lib/supabase/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/types/tcc-senai";

interface StockAdjustmentPageProps {
  params: {
    id: string;
  };
}

export default async function StockAdjustmentPage({ params }: StockAdjustmentPageProps) {
  try {
    const productId = Number(params.id);

    if (Number.isNaN(productId)) {
      notFound();
    }

    const [productData, stockMoves] = await Promise.all([
      getProductById(productId),
      getStockMovesByProduct(params.id)
    ]);
    
    if (!productData) {
      notFound();
    }

    const product: Product = productData;
    const isLowStock = product.currentStock <= product.minStock;
    const averageCost =
      product.currentStock > 0
        ? product.totalCost / product.currentStock
        : product.totalCost;

    return (
      <div className="space-y-6">
        <PageHeader 
          title="Ajustar Estoque" 
          description={`Produto: ${product.name} (${product.sku})`}
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informações do Produto */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações Atuais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Estoque Atual</p>
                <div className="flex items-center space-x-2">
                  <p className={`text-2xl font-bold ${isLowStock ? 'text-red-600' : ''}`}>
                    {product.currentStock}
                  </p>
                  <span className="text-muted-foreground">{product.unit}</span>
                  {isLowStock && (
                    <Badge variant="destructive">Baixo</Badge>
                  )}
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Estoque Mínimo</p>
                <p className="text-lg font-medium">{product.minStock} {product.unit}</p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Custo Médio</p>
                <p className="text-lg font-medium">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(averageCost)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Formulário de Ajuste */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Ajustar Estoque</CardTitle>
            </CardHeader>
            <CardContent>
              <StockAdjustmentForm productId={params.id} currentStock={product.currentStock} />
            </CardContent>
          </Card>
        </div>

        {/* Histórico de Movimentações */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Histórico de Movimentações</CardTitle>
          </CardHeader>
          <CardContent>
            <StockHistoryTable data={stockMoves} />
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("Error loading product stock data:", error);
    notFound();
  }
}
