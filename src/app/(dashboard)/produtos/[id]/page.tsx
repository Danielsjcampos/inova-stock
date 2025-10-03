import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ProductForm } from "@/components/products/product-form";
import { getProductById } from "@/lib/supabase/queries";
import type { Product } from "@/types/tcc-senai";

interface EditProductPageProps {
  params: {
    id: string;
  };
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  try {
    const product = await getProductById(parseInt(params.id));
    
    if (!product) {
      notFound();
    }

    return (
      <div className="space-y-6">
        <PageHeader 
          title="Editar Produto" 
          description={`Editando: ${product.name} (${product.sku})`}
        />
        
        <div className="max-w-2xl">
          <ProductForm product={product} isEditing={true} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading product:", error);
    notFound();
  }
}