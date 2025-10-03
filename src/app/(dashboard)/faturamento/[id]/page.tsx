import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { getARInvoiceById } from "@/lib/supabase/queries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { DollarSign, FileText, User, Calendar } from "lucide-react";
import type { ARInvoice } from "@/types";

interface InvoicePageProps {
  params: {
    id: string;
  };
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  try {
    const invoiceData = await getARInvoiceById(params.id);
    
    if (!invoiceData) {
      notFound();
    }

    const invoice = invoiceData as any; // Temporary fix for complex joined data

    return (
      <div className="space-y-6">
        <PageHeader 
          title={`Fatura ${invoice.invoice_number}`}
          description="Detalhes da fatura"
        />
        
        <div className="flex justify-end space-x-2">
          {invoice.status === 'open' && (
            <Button asChild>
              <Link href={`/faturamento/${invoice.id}/receber`}>
                <DollarSign className="mr-2 h-4 w-4" />
                Registrar Recebimento
              </Link>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informações da Fatura */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-5 w-5" />
                Informações da Fatura
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Número</p>
                <p className="font-mono text-lg">{invoice.invoice_number}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Data de Emissão</p>
                  <p>{new Date(invoice.issue_date).toLocaleDateString("pt-BR")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vencimento</p>
                  <p>{new Date(invoice.due_date).toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <StatusBadge status={invoice.status} />
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground">Valor Total</p>
                <p className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(invoice.total_amount)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Informações do Cliente */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="mr-2 h-5 w-5" />
                Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {invoice.customers && (
                <>
                  <div>
                    <p className="text-sm text-muted-foreground">Nome</p>
                    <p className="font-medium">{invoice.customers.name}</p>
                  </div>
                  
                  {invoice.customers.document && (
                    <div>
                      <p className="text-sm text-muted-foreground">Documento</p>
                      <p className="font-mono">{invoice.customers.document}</p>
                    </div>
                  )}
                  
                  {invoice.customers.email && (
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p>{invoice.customers.email}</p>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Itens da Fatura */}
        <Card>
          <CardHeader>
            <CardTitle>Itens da Fatura</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Produto</th>
                    <th className="text-right py-2">Qtd</th>
                    <th className="text-right py-2">Preço Unit.</th>
                    <th className="text-right py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.ar_invoice_items?.map((item: any) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-2">
                        <div>
                          <div className="font-medium">
                            {item.products?.name || 'Produto não encontrado'}
                          </div>
                          <div className="text-sm text-muted-foreground font-mono">
                            {item.products?.sku}
                          </div>
                        </div>
                      </td>
                      <td className="text-right py-2">
                        {item.quantity} {item.products?.unit}
                      </td>
                      <td className="text-right py-2">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(item.unit_price)}
                      </td>
                      <td className="text-right py-2 font-medium">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(item.total_price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2">
                    <td colSpan={3} className="text-right py-2 font-medium">
                      Total Geral:
                    </td>
                    <td className="text-right py-2 font-bold text-lg">
                      {new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(invoice.total_amount)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    console.error("Error loading invoice:", error);
    notFound();
  }
}