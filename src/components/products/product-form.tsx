"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { productFormSchema } from "@/lib/validations/tcc-senai-schemas";
import { createProduct, updateProduct } from "@/lib/supabase/queries";
import { DEFAULT_UNITS } from "@/lib/constants";
import type { ProductFormInput } from "@/lib/validations/tcc-senai-schemas";
import type { Product } from "@/types/tcc-senai";

interface ProductFormProps {
  product?: Product;
  isEditing?: boolean;
}

export function ProductForm({ product, isEditing = false }: ProductFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product ? {
      sku: product.sku,
      name: product.name,
      category: product.category || "",
      brand: product.brand || "",
      supplier: product.supplier || "",
      unit: product.unit,
      price: product.price,
      initialStock: product.initialStock,
      minStock: product.minStock,
      totalCost: product.totalCost,
    } : {
      sku: "",
      name: "",
      category: "",
      brand: "",
      supplier: "",
      unit: "UN",
      price: 0,
      initialStock: 0,
      minStock: 0,
      totalCost: 0,
    },
  });

  const onSubmit = async (data: ProductFormInput) => {
    setIsLoading(true);
    
    try {
      if (isEditing && product) {
        await updateProduct(product.id, data);
      } else {
        await createProduct(data);
      }

      toast({
        title: "Sucesso!",
        description: `Produto ${isEditing ? "atualizado" : "criado"} com sucesso.`,
        variant: "default",
      });
      router.push("/produtos");
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Ocorreu um erro inesperado.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isEditing ? "Editar Produto" : "Novo Produto"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                {...register("sku")}
                placeholder="PROD001"
                className="uppercase"
              />
              {errors.sku && (
                <p className="text-sm text-red-600">{errors.sku.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Nome do produto"
              />
              {errors.name && (
                <p className="text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Input
                id="category"
                {...register("category")}
                placeholder="Categoria do produto"
              />
              {errors.category && (
                <p className="text-sm text-red-600">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand">Marca</Label>
              <Input
                id="brand"
                {...register("brand")}
                placeholder="Marca do produto"
              />
              {errors.brand && (
                <p className="text-sm text-red-600">{errors.brand.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplier">Fornecedor</Label>
              <Input
                id="supplier"
                {...register("supplier")}
                placeholder="Fornecedor do produto"
              />
              {errors.supplier && (
                <p className="text-sm text-red-600">{errors.supplier.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unit">Unidade *</Label>
              <select
                id="unit"
                {...register("unit")}
                className="flex h-10 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {DEFAULT_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              {errors.unit && (
                <p className="text-sm text-red-600">{errors.unit.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Preço de Venda *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                {...register("price", { valueAsNumber: true })}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="text-sm text-red-600">{errors.price.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="totalCost">Custo Total *</Label>
              <Input
                id="totalCost"
                type="number"
                step="0.01"
                {...register("totalCost", { valueAsNumber: true })}
                placeholder="0.00"
              />
              {errors.totalCost && (
                <p className="text-sm text-red-600">{errors.totalCost.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="initialStock">Estoque Inicial *</Label>
              <Input
                id="initialStock"
                type="number"
                {...register("initialStock", { valueAsNumber: true })}
                placeholder="0"
              />
              {errors.initialStock && (
                <p className="text-sm text-red-600">{errors.initialStock.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="minStock">Estoque Mínimo *</Label>
              <Input
                id="minStock"
                type="number"
                {...register("minStock", { valueAsNumber: true })}
                placeholder="0"
              />
              {errors.minStock && (
                <p className="text-sm text-red-600">{errors.minStock.message}</p>
              )}
            </div>
          </div>



          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Salvando..." : isEditing ? "Atualizar" : "Criar"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}