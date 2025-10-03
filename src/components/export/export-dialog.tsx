"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Download, 
  FileText, 
  Table, 
  Loader2,
  Calendar,
  Filter
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface ExportDialogProps {
  type: 'products' | 'customers' | 'suppliers' | 'invoices' | 'bills' | 'stock-moves';
  title: string;
  description?: string;
  children?: React.ReactNode;
}

interface ExportFilters {
  startDate: string;
  endDate: string;
  status: string;
  category: string;
}

export function ExportDialog({ type, title, description, children }: ExportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [filters, setFilters] = useState<ExportFilters>({
    startDate: '',
    endDate: '',
    status: '',
    category: ''
  });
  
  const { toast } = useToast();

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type,
          format,
          filters: {
            ...filters,
            // Remover filtros vazios
            startDate: filters.startDate || undefined,
            endDate: filters.endDate || undefined,
            status: filters.status || undefined,
            category: filters.category || undefined,
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Erro na exportação');
      }

      // Obter o nome do arquivo do cabeçalho
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `export-${type}-${new Date().toISOString().split('T')[0]}.${format}`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename=\"(.+)\"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Criar blob e fazer download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Exportação concluída",
        description: `Arquivo ${filename} baixado com sucesso`,
        variant: "default",
      });

      setIsOpen(false);
      
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Erro na exportação",
        description: "Não foi possível exportar os dados. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case 'products': return 'Produtos';
      case 'customers': return 'Clientes';
      case 'suppliers': return 'Fornecedores';
      case 'invoices': return 'Faturas';
      case 'bills': return 'Contas a Pagar';
      case 'stock-moves': return 'Movimentações de Estoque';
      default: return 'Dados';
    }
  };

  const showDateFilters = ['invoices', 'bills', 'stock-moves'].includes(type);
  const showStatusFilter = ['invoices', 'bills'].includes(type);
  const showCategoryFilter = ['products'].includes(type);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Download className="h-5 w-5" />
            <span>Exportar {title}</span>
          </DialogTitle>
          <DialogDescription>
            {description || `Exporte os dados de ${getTypeLabel().toLowerCase()} em diferentes formatos.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Formato */}
          <div className="space-y-2">
            <Label>Formato do Arquivo</Label>
            <Select value={format} onValueChange={(value: 'csv' | 'json') => setFormat(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">
                  <div className="flex items-center space-x-2">
                    <Table className="h-4 w-4" />
                    <span>CSV (Excel)</span>
                    <Badge variant="secondary" className="text-xs">Recomendado</Badge>
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4" />
                    <span>JSON</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filtros */}
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <Label className="text-sm font-medium">Filtros (Opcional)</Label>
            </div>

            {/* Filtros de Data */}
            {showDateFilters && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-xs">Data Inicial</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate" className="text-xs">Data Final</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>
            )}

            {/* Filtro de Status */}
            {showStatusFilter && (
              <div className="space-y-2">
                <Label className="text-xs">Status</Label>
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos os status</SelectItem>
                    <SelectItem value="open">Em Aberto</SelectItem>
                    <SelectItem value="paid">Pago</SelectItem>
                    <SelectItem value="canceled">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Filtro de Categoria */}
            {showCategoryFilter && (
              <div className="space-y-2">
                <Label className="text-xs">Categoria</Label>
                <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todas as categorias" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todas as categorias</SelectItem>
                    <SelectItem value="Eletrônicos">Eletrônicos</SelectItem>
                    <SelectItem value="Informática">Informática</SelectItem>
                    <SelectItem value="Acessórios">Acessórios</SelectItem>
                    <SelectItem value="Cabos">Cabos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Informações sobre o formato */}
          <div className="text-xs text-muted-foreground bg-muted p-3 rounded-lg">
            {format === 'csv' ? (
              <div>
                <p className="font-medium mb-1">Formato CSV:</p>
                <p>• Compatível com Excel e Google Sheets</p>
                <p>• Codificação UTF-8 com BOM</p>
                <p>• Separador: vírgula (,)</p>
              </div>
            ) : (
              <div>
                <p className="font-medium mb-1">Formato JSON:</p>
                <p>• Estrutura de dados completa</p>
                <p>• Ideal para integração com sistemas</p>
                <p>• Formato legível e estruturado</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleExport} disabled={isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}