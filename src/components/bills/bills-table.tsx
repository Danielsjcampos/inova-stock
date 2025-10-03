"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { useToast } from "@/components/ui/use-toast";
import { APBillView } from "@/types";
import { MoreHorizontal, Edit, Trash2, Eye, DollarSign } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { deleteBill } from "@/app/actions/bills";
import { useRouter } from "next/navigation";

interface BillsTableProps {
  data: APBillView[];
}

export function BillsTable({ data }: BillsTableProps) {
  const { toast } = useToast();
  const router = useRouter();

  const handleDelete = async (id: string, billNumber: string | null) => {
    const displayNumber = billNumber || "sem número";
    if (!confirm(`Tem certeza que deseja excluir a conta "${displayNumber}"?`)) {
      return;
    }

    try {
      const result = await deleteBill(id);
      
      if (result.success) {
        toast({
          title: "Sucesso!",
          description: "Conta a pagar excluída com sucesso.",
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
    }
  };

  const columns: ColumnDef<APBillView>[] = [
    {
      accessorKey: "bill_number",
      header: "Número",
      cell: ({ row }) => {
        const number = row.getValue("bill_number") as string | null;
        return number ? (
          <div className="font-mono text-sm">{number}</div>
        ) : (
          <span className="text-muted-foreground">-</span>
        );
      },
    },
    {
      accessorKey: "supplier_name",
      header: "Fornecedor",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("supplier_name")}</div>
      ),
    },
    {
      accessorKey: "issue_date",
      header: "Emissão",
      cell: ({ row }) => {
        const date = new Date(row.getValue("issue_date"));
        return date.toLocaleDateString("pt-BR");
      },
    },
    {
      accessorKey: "due_date",
      header: "Vencimento",
      cell: ({ row }) => {
        const date = new Date(row.getValue("due_date"));
        const today = new Date();
        const isOverdue = date < today && row.original.status === 'open';
        
        return (
          <div className={isOverdue ? "text-red-600 font-medium" : ""}>
            {date.toLocaleDateString("pt-BR")}
            {isOverdue && (
              <Badge variant="destructive" className="ml-2 text-xs">
                Vencida
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "total_amount",
      header: "Valor Total",
      cell: ({ row }) => {
        const amount = row.getValue("total_amount") as number;
        return new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(amount);
      },
    },
    {
      accessorKey: "balance",
      header: "Saldo",
      cell: ({ row }) => {
        const balance = row.getValue("balance") as number;
        const isPaid = balance <= 0;
        
        return (
          <div className={isPaid ? "text-green-600" : "text-red-600"}>
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(balance)}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge status={row.getValue("status")} />
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const bill = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Abrir menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(bill.bill_number || bill.supplier_name || "")}
              >
                Copiar Info
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={`/financeiro/${bill.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  Visualizar
                </Link>
              </DropdownMenuItem>
              {bill.status === 'open' && (
                <DropdownMenuItem asChild>
                  <Link href={`/financeiro/${bill.id}/pagar`}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    Pagar
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-red-600"
                onClick={() => handleDelete(bill.id, bill.bill_number)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <DataTable 
      columns={columns} 
      data={data} 
      searchKey="supplier_name"
      searchPlaceholder="Buscar por fornecedor..."
    />
  );
}