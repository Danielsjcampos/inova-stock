"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { stockAdjustmentSchema } from "@/lib/validations/product";
import { adjustStock } from "@/app/actions/products";
import type { StockAdjustmentFormData } from "@/types";

interface StockAdjustmentFormProps {
  productId: string;
  currentStock: number;
}

export function StockAdjustmentForm({ productId, currentStock }: StockAdjustmentFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<StockAdjustmentFormData>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      product_id: productId,
      quantity: currentStock,
    },
  });

  const newQuantity = watch("quantity");
  const difference = newQuantity - currentStock;

  const onSubmit = async (data: StockAdjustmentFormData) => {
    setIsLoading(true);
    
    try {
      const result = await adjustStock(data);

      if (result.success) {
        toast({
          title: "Sucesso!",
          description: "Estoque ajustado com sucesso.",
          variant: "default",
        });
        router.refresh();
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="quantity">Nova Quantidade *</Label>
        <Input
          id="quantity"
          type="number"
          {...register("quantity", { valueAsNumber: true })}
          placeholder="0"
        />
        {errors.quantity && (
          <p className="text-sm text-red-600">{errors.quantity.message}</p>
        )}
        
        {difference !== 0 && (
          <div className="text-sm">
            <span className="text-muted-foreground">Diferença: </span>
            <span className={difference > 0 ? "text-green-600" : "text-red-600"}>
              {difference > 0 ? "+" : ""}{difference}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Observações</Label>
        <textarea
          id="notes"
          {...register("notes")}
          placeholder="Motivo do ajuste (opcional)"
          className="flex min-h-[80px] w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
        {errors.notes && (
          <p className="text-sm text-red-600">{errors.notes.message}</p>
        )}
      </div>

      <div className="flex justify-end space-x-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancelar
        </Button>
        <Button 
          type="submit" 
          disabled={isLoading || difference === 0}
        >
          {isLoading ? "Ajustando..." : "Ajustar Estoque"}
        </Button>
      </div>
    </form>
  );
}