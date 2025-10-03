import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";

interface AlertCardProps {
  title: string;
  message: string;
  type: "warning" | "error" | "info";
  count?: number;
}

const alertConfig = {
  warning: {
    icon: AlertTriangle,
    variant: "warning" as const,
    bgColor: "bg-yellow-50 dark:bg-yellow-950/20",
    borderColor: "border-yellow-200 dark:border-yellow-800",
  },
  error: {
    icon: AlertCircle,
    variant: "destructive" as const,
    bgColor: "bg-red-50 dark:bg-red-950/20",
    borderColor: "border-red-200 dark:border-red-800",
  },
  info: {
    icon: Info,
    variant: "secondary" as const,
    bgColor: "bg-blue-50 dark:bg-blue-950/20",
    borderColor: "border-blue-200 dark:border-blue-800",
  },
};

export function AlertCard({ title, message, type, count }: AlertCardProps) {
  const config = alertConfig[type];
  const Icon = config.icon;

  return (
    <Card className={`${config.bgColor} ${config.borderColor}`}>
      <CardHeader className="flex flex-row items-center space-y-0 pb-2">
        <Icon className="h-5 w-5 mr-2" />
        <CardTitle className="text-sm font-medium flex-1">
          {title}
        </CardTitle>
        {count !== undefined && (
          <Badge variant={config.variant}>
            {count}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{message}</p>
      </CardContent>
    </Card>
  );
}