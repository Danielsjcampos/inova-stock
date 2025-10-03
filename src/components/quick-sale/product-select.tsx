'use client';

import { useState, useMemo } from 'react';
import { QuickSaleProduct } from '@/types/quick-sale';
import { useQuickSaleData } from '@/hooks/use-quick-sale-data';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, Package, AlertTriangle } from 'lucide-react';

interface ProductSelectProps {
  value: string;
  onValueChange: (productId: string, product: QuickSaleProduct) => void;
  error?: string;
}

export function ProductSelect({ value, onValueChange, error }: ProductSelectProps) {
  const { products, isLoadingProducts, searchProducts } = useQuickSaleData();
  const [searchTerm, setSearchTerm] = useState('');

  // Memoizar produtos filtrados para otimizar performance
  const filteredProducts = useMemo(() => {
    return searchProducts(searchTerm);
  }, [searchProducts, searchTerm]);

  const handleProductSelect = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      onValueChange(productId, product);
    }
  };

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === value), 
    [products, value]
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { color: 'destructive', text: 'Sem estoque' };
    if (stock <= 5) return { color: 'warning', text: 'Estoque baixo' };
    return { color: 'success', text: 'Em estoque' };
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="product-select">Produto *</Label>
      
      <Select value={value} onValueChange={handleProductSelect}>
        <SelectTrigger className={error ? 'border-red-500' : ''}>
          <SelectValue placeholder="Selecione um produto">
            {selectedProduct && (
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                <span>{selectedProduct.name}</span>
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="max-h-80">
          <div className="p-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar produto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
          
          {isLoadingProducts ? (
            <SelectItem value="loading" disabled>
              Carregando produtos...
            </SelectItem>
          ) : filteredProducts.length === 0 ? (
            <SelectItem value="no-results" disabled>
              {searchTerm ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
            </SelectItem>
          ) : (
            filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product.stock);
              return (
                <SelectItem 
                  key={product.id} 
                  value={product.id}
                  disabled={product.stock === 0}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex flex-col flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{product.name}</span>
                        {product.stock === 0 && (
                          <AlertTriangle className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{product.category}</span>
                        <span>•</span>
                        <span className="font-medium text-green-600">
                          {formatPrice(product.price)}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge 
                        variant={stockStatus.color === 'destructive' ? 'destructive' : 
                                stockStatus.color === 'warning' ? 'secondary' : 'default'}
                        className="text-xs"
                      >
                        {product.stock} un.
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {stockStatus.text}
                      </span>
                    </div>
                  </div>
                </SelectItem>
              );
            })
          )}
        </SelectContent>
      </Select>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {selectedProduct && (
        <div className="p-3 bg-muted rounded-lg space-y-2">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-medium">{selectedProduct.name}</h4>
              <p className="text-sm text-muted-foreground">{selectedProduct.category}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-green-600">
                {formatPrice(selectedProduct.price)}
              </p>
              <p className="text-sm text-muted-foreground">por unidade</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Estoque disponível:</span>
            </div>
            <Badge 
              variant={selectedProduct.stock === 0 ? 'destructive' : 
                      selectedProduct.stock <= 5 ? 'secondary' : 'default'}
            >
              {selectedProduct.stock} unidades
            </Badge>
          </div>

          {selectedProduct.stock <= 5 && selectedProduct.stock > 0 && (
            <div className="flex items-center gap-2 text-amber-600 text-sm">
              <AlertTriangle className="h-4 w-4" />
              <span>Estoque baixo - considere reabastecer</span>
            </div>
          )}

          {selectedProduct.stock === 0 && (
            <div className="flex items-center gap-2 text-red-600 text-sm">
              <AlertTriangle className="h-4 w-4" />
              <span>Produto sem estoque - não é possível vender</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}