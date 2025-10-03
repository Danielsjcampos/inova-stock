import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { getCustomerById } from "@/lib/supabase/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Edit, Mail, Phone, MapPin, CreditCard } from "lucide-react";
import type { Customer } from "@/types";

interface CustomerPageProps {
  params: {
    id: string;
  };
}

export default async function CustomerPage({ params }: CustomerPageProps) {
  try {
    const customerData = await getCustomerById(params.id);
    
    if (!customerData) {
      notFound();
    }

    const customer = customerData as Customer;
    const address = customer.address as any;

    return (
      <div className="space-y-6">
        <PageHeader 
          title={customer.name}
          description="Detalhes do cliente"
        />
        
        <div className="flex justify-end">
          <Button asChild>
            <Link href={`/clientes/${customer.id}/editar`}>
              <Edit className="mr-2 h-4 w-4" />
              Editar Cliente
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informações Básicas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="mr-2 h-5 w-5" />
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Nome</p>
                <p className="font-medium">{customer.name}</p>
              </div>
              
              {customer.document && (
                <div>
                  <p className="text-sm text-muted-foreground">Documento</p>
                  <p className="font-mono">{customer.document}</p>
                </div>
              )}
              
              {customer.email && (
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{customer.email}</p>
                  </div>
                </div>
              )}
              
              {customer.phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Telefone</p>
                    <p>{customer.phone}</p>
                  </div>
                </div>
              )}
              
              <div>
                <p className="text-sm text-muted-foreground">Limite de Crédito</p>
                <p className="text-lg font-semibold text-green-600">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(customer.credit_limit)}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Cadastrado em</p>
                <p>{new Date(customer.created_at).toLocaleDateString("pt-BR")}</p>
              </div>
            </CardContent>
          </Card>

          {/* Endereço */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="mr-2 h-5 w-5" />
                Endereço
              </CardTitle>
            </CardHeader>
            <CardContent>
              {address && (address.street || address.city) ? (
                <div className="space-y-2">
                  {address.street && (
                    <p>
                      {address.street}
                      {address.number && `, ${address.number}`}
                    </p>
                  )}
                  {address.complement && (
                    <p className="text-muted-foreground">{address.complement}</p>
                  )}
                  {address.neighborhood && (
                    <p>{address.neighborhood}</p>
                  )}
                  {(address.city || address.state) && (
                    <p>
                      {address.city}
                      {address.state && ` - ${address.state}`}
                    </p>
                  )}
                  {address.zipcode && (
                    <p className="font-mono">{address.zipcode}</p>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">Endereço não informado</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Visão 360 - Placeholder para futuras implementações */}
        <Card>
          <CardHeader>
            <CardTitle>Visão 360 do Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 border rounded-2xl">
                <p className="text-2xl font-bold">0</p>
                <p className="text-sm text-muted-foreground">Últimas Compras</p>
              </div>
              <div className="text-center p-4 border rounded-2xl">
                <p className="text-2xl font-bold">R$ 0,00</p>
                <p className="text-sm text-muted-foreground">Saldo em Aberto</p>
              </div>
              <div className="text-center p-4 border rounded-2xl">
                <p className="text-2xl font-bold">R$ 0,00</p>
                <p className="text-sm text-muted-foreground">Ticket Médio</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Dados detalhados serão implementados nos próximos módulos
            </p>
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("Error loading customer:", error);
    notFound();
  }
}