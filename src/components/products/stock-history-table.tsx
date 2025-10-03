"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/tables/data-table";
import { ArrowUp, ArrowDown, Settings } from "lucide-react";

interface StockMove {
  id: string;
  kind: 'in' | 'out' | 'adjust';
  quantity: number;
  unit_cost: number | null;
  reference: string | null;
  notes: string | null;
  created_at: string;
}

const moveTypeConfig = {
  in: {
    label: "Entrada",
    icon: ArrowUp,
    variant: "success" as const,
    color: "text-green-600",
  },
  out: {
    label: "Saída",
    icon: ArrowDown,
    variant: "destructive" as const,
    color: "text-red-600",
  },
  adjust: {
    label: "Ajuste",
    icon: Settings,
    variant: "secondary" as const,
    color: "text-blue-600",
  },
};

const columns: ColumnDef<StockMove>[] = [
  {
    accessorKey: "created_at",
    header: "Data",
    cell: ({ row }) => {
      const date = new Date(row.getValue("created_at"));
      return (
        <div className="text-sm">
          {date.toLocaleDateString("pt-BR")} {date.toLocaleTimeString("pt-BR", { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      );
    },
  },
  {
    accessorKey: "kind",
    header: "Tipo",
    cell: ({ row }) => {
      const kind = row.getValue("kind") as keyof typeof moveTypeConfig;
      const config = moveTypeConfig[kind];
      const Icon = config.icon;
      
      return (
        <div className="flex items-center space-x-2">
          <Icon className={`h-4 w-4 ${config.color}`} />
          <Badge variant={config.variant}>
            {config.label}
          </Badge>
        </div>
      );
    },
  },
  {
    accessorKey: "quantity",
    header: "Quantidade",
    cell: ({ row }) => {
      const quantity = row.getValue("quantity") as number;
      const kind = row.original.kind;
      const sign = kind === 'out' ? '-' : '+';
      const color = kind === 'out' ? 'text-red-600' : 'text-green-600';
      
      return (
        <span className={`font-medium ${color}`}>
          {sign}{quantity}
        </span>
      );
    },
  },
  {
    accessorKey: "unit_cost",
    header: "Custo Unit.",
    cell: ({ row }) => {
      const cost = row.getValue("unit_cost") as number | null;
      
      if (!cost) {
        return <span className="text-muted-foreground">-</span>;
      }
      
      return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(cost);
    },
  },
  {
    accessorKey: "reference",
    header: "Referência",
    cell: ({ row }) => {
      const reference = row.getValue("reference") as string | null;
      
      if (!reference) {
        return <span className="text-muted-foreground">-</span>;
      }
      
      return (
        <Badge variant="outline" className="font-mono text-xs">
          {reference}
        </Badge>
      );
    },
  },
  {
    accessorKey: "notes",
    header: "Observações",
    cell: ({ row }) => {
      const notes = row.getValue("notes") as string | null;
      
      if (!notes) {
        return <span className="text-muted-foreground">-</span>;
      }
      
      return (
        <div className="max-w-xs truncate" title={notes}>
          {notes}
        </div>
      );
    },
  },
];

interface StockHistoryTableProps {
  data: StockMove[];
}

export function StockHistoryTable({ data }: StockHistoryTableProps) {
  return (
    <DataTable 
      columns={columns} 
      data={data} 
      searchKey="reference"
      searchPlaceholder="Buscar por referência..."
    />
  );
}