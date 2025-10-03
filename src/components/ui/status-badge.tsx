import { Badge } from "@/components/ui/badge";
import { DocumentStatus } from "@/types";

interface StatusBadgeProps {
  status: DocumentStatus;
}

const statusConfig = {
  open: {
    label: "Em Aberto",
    variant: "warning" as const,
  },
  paid: {
    label: "Pago",
    variant: "success" as const,
  },
  canceled: {
    label: "Cancelado",
    variant: "destructive" as const,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}