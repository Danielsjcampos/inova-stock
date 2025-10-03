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
import { supplierSchema } from "@/lib/validations/supplier";
import { createSupplier, updateSupplier } from "@/app/actions/suppliers";
import type { SupplierFormData, Supplier } from "@/types";

interface SupplierFormProps {
  supplier?: Supplier;
  isEditing?: boolean;
}

export function SupplierForm({ supplier, isEditing = false }: SupplierFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: supplier ? {
      name: supplier.name,
      document: supplier.document || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address as any || {},
    } : {
      address: {},
    },
  });

  const onSubmit = async (data: SupplierFormData) => {
    setIsLoading(true);
    
    try {
      const result = isEditing && supplier
        ? await updateSupplier(supplier.id, data)
        : await createSupplier(data);

      if (result.success) {
        toast({
          title: "Sucesso!",
          description: `Fornecedor ${isEditing ? "atualizado" : "criado"} com sucesso.`,
          variant: "default",
        });
        router.push("/fornecedores");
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
    <Card>
      <CardHeader>
        <CardTitle>
          {isEditing ? "Editar Fornecedor" : "Novo Fornecedor"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Informações Básicas */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informações Básicas</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome *</Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="Nome do fornecedor"
                />
                {errors.name && (
                  <p className="text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="document">CPF/CNPJ</Label>
                <Input
                  id="document"
                  {...register("document")}
                  placeholder="00.000.000/0000-00"
                />
                {errors.document && (
                  <p className="text-sm text-red-600">{errors.document.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="fornecedor@exemplo.com"
                />
                {errors.email && (
                  <p className="text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="(11) 99999-9999"
                />
                {errors.phone && (
                  <p className="text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Endereço */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Endereço</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="address.street">Rua</Label>
                <Input
                  id="address.street"
                  {...register("address.street")}
                  placeholder="Nome da rua"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address.number">Número</Label>
                <Input
                  id="address.number"
                  {...register("address.number")}
                  placeholder="123"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="address.complement">Complemento</Label>
                <Input
                  id="address.complement"
                  {...register("address.complement")}
                  placeholder="Sala, andar, etc."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address.neighborhood">Bairro</Label>
                <Input
                  id="address.neighborhood"
                  {...register("address.neighborhood")}
                  placeholder="Nome do bairro"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="address.city">Cidade</Label>
                <Input
                  id="address.city"
                  {...register("address.city")}
                  placeholder="Nome da cidade"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address.state">Estado</Label>
                <Input
                  id="address.state"
                  {...register("address.state")}
                  placeholder="SP"
                  maxLength={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address.zipcode">CEP</Label>
                <Input
                  id="address.zipcode"
                  {...register("address.zipcode")}
                  placeholder="00000-000"
                />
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
              {isLoading ? "Salvando..." : isEditing ? "Atualizar" : "Criar"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}