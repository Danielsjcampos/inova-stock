import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { getSupplierById } from "@/lib/supabase/queries";
import type { Supplier } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Edit, Mail, Phone, MapPin, Building } from "lucide-react";

interface SupplierPageProps {
  params: {
    id: string;
  };
}

export default async function SupplierPage({ params }: SupplierPageProps) {
  try {
    const supplierData = await getSupplierById(params.id);
    
    if (!supplierData) {
      notFound();
    }

    const supplier = supplierData as Supplier;
    const address = supplier.address as any;

    return (
      <div className="space-y-6">
        <PageHeader 
          title={supplier.name}
          description="Detalhes do fornecedor"
        />
        
        <div className="flex justify-end">
          <Button asChild>
            <Link href={`/fornecedores/${supplier.id}/editar`}>
              <Edit className="mr-2 h-4 w-4" />
              Editar Fornecedor
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informações Básicas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building className="mr-2 h-5 w-5" />
                Informações Básicas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Nome</p>
                <p className="font-medium">{supplier.name}</p>
              </div>
              
              {supplier.document && (
                <div>
                  <p className="text-sm text-muted-foreground">Documento</p>
                  <p className="font-mono">{supplier.document}</p>
                </div>
              )}
              
              {supplier.email && (
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p>{supplier.email}</p>
                  </div>
                </div>
              )}
              
              {supplier.phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Telefone</p>
                    <p>{supplier.phone}</p>
                  </div>
                </div>
              )}
              
              <div>
                <p className="text-sm text-muted-foreground">Cadastrado em</p>
                <p>{new Date(supplier.created_at).toLocaleDateString("pt-BR")}</p>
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

        {/* Visão do Fornecedor - Placeholder para futuras implementações */}
        <Card>
          <CardHeader>
            <CardTitle>Visão do Fornecedor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="text-center p-4 border rounded-2xl">
                <p className="text-2xl font-bold">0</p>
                <p className="text-sm text-muted-foreground">Últimas Compras</p>
              </div>
              <div className="text-center p-4 border rounded-2xl">
                <p className="text-2xl font-bold">R$ 0,00</p>
                <p className="text-sm text-muted-foreground">Títulos a Pagar</p>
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
    console.error("Error loading supplier:", error);
    notFound();
  }
}