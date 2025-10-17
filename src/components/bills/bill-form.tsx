"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { billSchema, type BillFormData } from "@/lib/validations/bill";
import { createBill } from "@/app/actions/bills";
import { Plus, Trash2 } from "lucide-react";
import type { Supplier } from "@/types";
import type { Product } from "@/types/tcc-senai";

interface BillFormProps {
  suppliers: Supplier[];
  products: Product[];
}

export function BillForm({ suppliers, products }: BillFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<BillFormData>({
    resolver: zodResolver(billSchema),
    defaultValues: {
      issue_date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ product_id: "", quantity: 1, unit_cost: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");
  const totalAmount = watchedItems.reduce(
    (sum, item) => sum + (item.quantity * item.unit_cost), 
    0
  );

  const onSubmit = async (data: BillFormData) => {
    setIsLoading(true);
    
    try {
      const result = await createBill(data);

      if (result.success) {
        toast({
          title: "Sucesso!",
          description: "Conta a pagar criada com sucesso.",
          variant: "default",
        });
        router.push("/financeiro");
      } else {
        toast({
          title: "Erro",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro inesperado.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getProductCost = (productId: string) => {
    const product = products.find(p => String(p.id) === productId);
    return product?.totalCost ?? 0;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nova Conta a Pagar</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Informações da Conta */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="supplier_id">Fornecedor *</Label>
              <select
                id="supplier_id"
                {...register("supplier_id")}
                className="flex h-10 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="">Selecione um fornecedor</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
              {errors.supplier_id && (
                <p className="text-sm text-red-600">{errors.supplier_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="number">Número da Nota</Label>
              <Input
                id="number"
                {...register("number")}
                placeholder="NF-001 (opcional)"
              />
              {errors.number && (
                <p className="text-sm text-red-600">{errors.number.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="issue_date">Data de Emissão *</Label>
              <Input
                id="issue_date"
                type="date"
                {...register("issue_date")}
              />
              {errors.issue_date && (
                <p className="text-sm text-red-600">{errors.issue_date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="due_date">Data de Vencimento *</Label>
              <Input
                id="due_date"
                type="date"
                {...register("due_date")}
              />
              {errors.due_date && (
                <p className="text-sm text-red-600">{errors.due_date.message}</p>
              )}
            </div>
          </div>

          {/* Itens da Conta */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Itens da Compra</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ product_id: "", quantity: 1, unit_cost: 0 })}
              >
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Item
              </Button>
            </div>

            {fields.map((field, index) => (
              <Card key={field.id} className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                  <div className="space-y-2">
                    <Label htmlFor={`items.${index}.product_id`}>Produto *</Label>
                    <select
                      id={`items.${index}.product_id`}
                      {...register(`items.${index}.product_id`)}
                      onChange={(e) => {
                        const cost = getProductCost(e.target.value);
                        // Atualizar o custo automaticamente
                        const event = { target: { value: cost.toString() } };
                        register(`items.${index}.unit_cost`).onChange(event);
                      }}
                      className="flex h-10 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">Selecione um produto</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} ({product.sku})
                        </option>
                      ))}
                    </select>
                    {errors.items?.[index]?.product_id && (
                      <p className="text-sm text-red-600">
                        {errors.items[index]?.product_id?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`items.${index}.quantity`}>Quantidade *</Label>
                    <Input
                      id={`items.${index}.quantity`}
                      type="number"
                      {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                      placeholder="1"
                    />
                    {errors.items?.[index]?.quantity && (
                      <p className="text-sm text-red-600">
                        {errors.items[index]?.quantity?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`items.${index}.unit_cost`}>Custo Unit. *</Label>
                    <Input
                      id={`items.${index}.unit_cost`}
                      type="number"
                      step="0.01"
                      {...register(`items.${index}.unit_cost`, { valueAsNumber: true })}
                      placeholder="0.00"
                    />
                    {errors.items?.[index]?.unit_cost && (
                      <p className="text-sm text-red-600">
                        {errors.items[index]?.unit_cost?.message}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="text-sm font-medium">
                      Total: {new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.unit_cost || 0))}
                    </div>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}

            {/* Total Geral */}
            <div className="flex justify-end">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Geral</p>
                <p className="text-2xl font-bold">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(totalAmount)}
                </p>
              </div>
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
              {isLoading ? "Criando..." : "Criar Conta a Pagar"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
