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
import { customerSchema } from "@/lib/validations/customer";
import { createCustomer, updateCustomer } from "@/app/actions/customers";
import type { CustomerFormData, Customer } from "@/types";

interface CustomerFormProps {
  customer?: Customer;
  isEditing?: boolean;
}

export function CustomerForm({ customer, isEditing = false }: CustomerFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer ? {
      name: customer.name,
      document: customer.document || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address as any || {},
      credit_limit: customer.credit_limit,
    } : {
      credit_limit: 0,
      address: {},
    },
  });

  const onSubmit = async (data: CustomerFormData) => {
    setIsLoading(true);
    
    try {
      const result = isEditing && customer
        ? await updateCustomer(customer.id, data)
        : await createCustomer(data);

      if (result.success) {
        toast({
          title: "Sucesso!",
          description: `Cliente ${isEditing ? "atualizado" : "criado"} com sucesso.`,
          variant: "default",
        });
        router.push("/clientes");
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
          {isEditing ? "Editar Cliente" : "Novo Cliente"}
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
                  placeholder="Nome do cliente"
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
                  placeholder="000.000.000-00"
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
                  placeholder="cliente@exemplo.com"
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

            <div className="space-y-2">
              <Label htmlFor="credit_limit">Limite de Crédito</Label>
              <Input
                id="credit_limit"
                type="number"
                step="0.01"
                {...register("credit_limit", { valueAsNumber: true })}
                placeholder="0.00"
              />
              {errors.credit_limit && (
                <p className="text-sm text-red-600">{errors.credit_limit.message}</p>
              )}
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
                  placeholder="Apto, sala, etc."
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