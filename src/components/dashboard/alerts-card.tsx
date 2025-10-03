import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  Package, 
  Clock,
  TrendingDown
} from "lucide-react";
import Link from "next/link";

interface Alert {
  id: string;
  type: 'stock_low' | 'stock_out' | 'overdue_invoice' | 'overdue_bill';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  count?: number;
}

interface AlertsCardProps {
  data: Alert[];
}

export function AlertsCard({ data }: AlertsCardProps) {
  const getSeverityColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getIcon = (type: Alert['type']) => {
    switch (type) {
      case 'stock_low':
      case 'stock_out':
        return <Package className="h-4 w-4" />;
      case 'overdue_invoice':
      case 'overdue_bill':
        return <Clock className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-green-600" />
            <span>Alertas do Sistema</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <div className="text-green-600 mb-2">
              <Package className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-green-700 mb-1">Tudo em ordem!</h3>
            <p className="text-sm text-muted-foreground">
              Não há alertas no momento. Seu sistema está funcionando perfeitamente.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <span>Alertas do Sistema</span>
          </CardTitle>
          <Badge variant="secondary">
            {data.length} alerta{data.length > 1 ? 's' : ''}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.slice(0, 5).map((alert) => (
            <div key={alert.id} className="flex items-start space-x-3 p-3 rounded-lg border">
              <div className={`p-1 rounded-full ${getSeverityColor(alert.severity)}`}>
                {getIcon(alert.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">{alert.title}</h4>
                  {alert.count && (
                    <Badge variant="outline" className="text-xs">
                      {alert.count}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {alert.description}
                </p>
              </div>
            </div>
          ))}
          
          {data.length > 5 && (
            <div className="text-center pt-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/alertas">
                  Ver todos os {data.length} alertas
                </Link>
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}