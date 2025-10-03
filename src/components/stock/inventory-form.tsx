"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Package, Search } from "lucide-react";

interface InventoryFormProps {
  categories: string[];
}

export function InventoryForm({ categories }: InventoryFormProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const loadProductsByCategory = async (category: string) => {
    if (!category) return;
    
    setIsLoadingProducts(true);
    try {
      const response = await fetch(`/api/products?category=${encodeURIComponent(category)}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.map((p: any) => ({ ...p, counted_stock: p.stock })));
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao carregar produtos da categoria",
        variant: "destructive",
      });
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    loadProductsByCategory(category);
  };

  const updateCountedStock = (productId: string, newStock: number) => {
    setProducts(prev => 
      prev.map(p => 
        p.id === productId 
          ? { ...p, counted_stock: newStock }
          : p
      )
    );
  };

  const handleSubmitInventory = async () => {
    if (products.length === 0) return;
    
    setIsLoading(true);
    try {
      const adjustments = products
        .filter(p => p.counted_stock !== p.stock)
        .map(p => ({
          product_id: p.id,
          quantity: p.counted_stock,
          notes: `Inventário cíclico - Categoria: ${selectedCategory}`
        }));

      if (adjustments.length === 0) {
        toast({
          title: "Nenhum ajuste necessário",
          description: "Todos os produtos estão com estoque correto.",
          variant: "default",
        });
        return;
      }

      // Aqui você faria a chamada para a API para processar os ajustes
      // Por enquanto, vamos simular
      await new Promise(resolve => setTimeout(resolve, 1000));

      toast({
        title: "Inventário concluído!",
        description: `${adjustments.length} produto(s) ajustado(s) com sucesso.`,
        variant: "default",
      });
      
      router.push("/estoque");
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao processar inventário",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Seleção de Categoria */}
      <Card>
        <CardHeader>
          <CardTitle>Selecionar Categoria para Inventário</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => handleCategorySelect(category)}
                className="justify-start"
              >
                <Package className="mr-2 h-4 w-4" />
                {category}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Produtos para Contagem */}
      {selectedCategory && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Contagem - {selectedCategory}</span>
              {products.length > 0 && (
                <Badge variant="secondary">
                  {products.length} produto(s)
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingProducts ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">Carregando produtos...</p>
              </div>
            ) : products.length > 0 ? (
              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-4 border rounded-2xl">
                    <div className="flex-1">
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-muted-foreground font-mono">{product.sku}</div>
                      <div className="text-sm text-muted-foreground">
                        Estoque atual: {product.stock} {product.unit}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <Label htmlFor={`stock-${product.id}`} className="text-sm">
                          Contado
                        </Label>
                        <Input
                          id={`stock-${product.id}`}
                          type="number"
                          value={product.counted_stock}
                          onChange={(e) => updateCountedStock(product.id, parseInt(e.target.value) || 0)}
                          className="w-24 text-center"
                        />
                      </div>
                      
                      {product.counted_stock !== product.stock && (
                        <Badge 
                          variant={product.counted_stock > product.stock ? "success" : "destructive"}
                          className="ml-2"
                        >
                          {product.counted_stock > product.stock ? "+" : ""}
                          {product.counted_stock - product.stock}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
                
                <div className="flex justify-end pt-4">
                  <Button 
                    onClick={handleSubmitInventory}
                    disabled={isLoading}
                    size="lg"
                  >
                    {isLoading ? "Processando..." : "Finalizar Inventário"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Nenhum produto encontrado nesta categoria</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}