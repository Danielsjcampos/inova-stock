"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { useToast } from "@/components/ui/use-toast";
import { Product } from "@/types/tcc-senai";
import { MoreHorizontal, Edit, Trash2, Package } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { deleteProduct } from "@/lib/supabase/queries";
import { useRouter } from "next/navigation";

interface ProductsTableProps {
  data: Product[];
}

export function ProductsTable({ data }: ProductsTableProps) {
  const { toast } = useToast();
  const router = useRouter();

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Tem certeza que deseja excluir o produto "${name}"?`)) {
      return;
    }

    try {
      await deleteProduct(id);
      
      toast({
        title: "Sucesso!",
        description: "Produto excluído com sucesso.",
        variant: "default",
      });
      router.refresh();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Ocorreu um erro inesperado.",
        variant: "destructive",
      });
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: "sku",
      header: "SKU",
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.getValue("sku")}</div>
      ),
    },
    {
      accessorKey: "name",
      header: "Nome",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "category",
      header: "Categoria",
      cell: ({ row }) => {
        const category = row.getValue("category") as string;
        return category ? (
          <Badge variant="outline">{category}</Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        );
      },
    },
    {
      accessorKey: "brand",
      header: "Marca",
      cell: ({ row }) => {
        const brand = row.getValue("brand") as string;
        return brand || <span className="text-muted-foreground">-</span>;
      },
    },
    {
      accessorKey: "supplier",
      header: "Fornecedor",
      cell: ({ row }) => {
        const supplier = row.getValue("supplier") as string;
        return supplier || <span className="text-muted-foreground">-</span>;
      },
    },
    {
      accessorKey: "currentStock",
      header: "Estoque",
      cell: ({ row }) => {
        const currentStock = row.getValue("currentStock") as number;
        const minStock = row.original.minStock;
        const isLowStock = currentStock <= minStock;
        
        return (
          <div className="flex items-center space-x-2">
            <span className={isLowStock ? "text-red-600 font-medium" : ""}>
              {currentStock}
            </span>
            {isLowStock && (
              <Badge variant="destructive" className="text-xs">
                Baixo
              </Badge>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "price",
      header: "Preço",
      cell: ({ row }) => {
        const price = row.getValue("price") as number;
        return new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(price);
      },
    },
    {
      accessorKey: "unit",
      header: "Unidade",
      cell: ({ row }) => (
        <Badge variant="secondary">{row.getValue("unit")}</Badge>
      ),
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const product = row.original;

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
                onClick={() => navigator.clipboard.writeText(product.sku)}
              >
                Copiar SKU
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={`/produtos/${product.id}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/produtos/${product.id}/estoque`}>
                  <Package className="mr-2 h-4 w-4" />
                  Ajustar Estoque
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-red-600"
                onClick={() => handleDelete(product.id, product.name)}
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
      searchKey="name"
      searchPlaceholder="Buscar produtos..."
    />
  );
}