import { PageHeader } from "@/components/layout/page-header";
import { ProductForm } from "@/components/products/product-form";

export default function NovoProduct() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Novo Produto" 
        description="Adicione um novo produto ao seu catálogo"
      />
      
      <div className="max-w-2xl">
        <ProductForm />
      </div>
    </div>
  );
}