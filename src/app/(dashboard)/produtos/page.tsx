import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ProductsTable } from "@/components/products/products-table";
import { ProductsFilters } from "@/components/products/products-filters";
import { getProducts, getProductCategories, getProductBrands } from "@/lib/supabase/queries";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { ProductFilters } from "@/types/tcc-senai";

interface ProductsPageProps {
  searchParams: {
    category?: string;
    brand?: string;
    lowStock?: string;
  };
}

export default async function Produtos({ searchParams }: ProductsPageProps) {
  const filters: ProductFilters = {
    category: searchParams.category,
    brand: searchParams.brand,
    lowStock: searchParams.lowStock === "true" ? true : undefined,
  };

  const [products, categories, brands] = await Promise.all([
    getProducts(filters),
    getProductCategories(),
    getProductBrands(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Produtos" 
        description="Gerencie seu catálogo de produtos"
      />
      
      <div className="flex justify-between items-center">
        <ProductsFilters categories={categories} brands={brands} />
        <Button asChild>
          <Link href="/produtos/novo">
            Novo Produto
          </Link>
        </Button>
      </div>

      <Suspense fallback={<div>Carregando produtos...</div>}>
        <ProductsTable data={products} />
      </Suspense>
    </div>
  );
}
