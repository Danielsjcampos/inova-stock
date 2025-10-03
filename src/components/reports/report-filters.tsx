"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Calendar,
  Filter,
  X,
  Search
} from "lucide-react";

interface FilterState {
  dateRange: string;
  category: string;
  search: string;
  customStartDate: string;
  customEndDate: string;
}

export function ReportFilters() {
  const [filters, setFilters] = useState<FilterState>({
    dateRange: "last-30-days",
    category: "all",
    search: "",
    customStartDate: "",
    customEndDate: ""
  });

  const [showCustomDates, setShowCustomDates] = useState(false);

  const dateRangeOptions = [
    { value: "today", label: "Hoje" },
    { value: "yesterday", label: "Ontem" },
    { value: "last-7-days", label: "Últimos 7 dias" },
    { value: "last-30-days", label: "Últimos 30 dias" },
    { value: "last-90-days", label: "Últimos 90 dias" },
    { value: "this-month", label: "Este mês" },
    { value: "last-month", label: "Mês passado" },
    { value: "this-year", label: "Este ano" },
    { value: "custom", label: "Período personalizado" }
  ];

  const categoryOptions = [
    { value: "all", label: "Todas as categorias" },
    { value: "estoque", label: "Estoque" },
    { value: "vendas", label: "Vendas" },
    { value: "financeiro", label: "Financeiro" },
    { value: "clientes", label: "Clientes" }
  ];

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    
    if (key === "dateRange") {
      setShowCustomDates(value === "custom");
    }
  };

  const clearFilters = () => {
    setFilters({
      dateRange: "last-30-days",
      category: "all",
      search: "",
      customStartDate: "",
      customEndDate: ""
    });
    setShowCustomDates(false);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.dateRange !== "last-30-days") count++;
    if (filters.category !== "all") count++;
    if (filters.search) count++;
    return count;
  };

  const getDateRangeLabel = () => {
    const option = dateRangeOptions.find(opt => opt.value === filters.dateRange);
    return option?.label || "Período personalizado";
  };

  const getCategoryLabel = () => {
    const option = categoryOptions.find(opt => opt.value === filters.category);
    return option?.label || "Todas as categorias";
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filtros</span>
          </CardTitle>
          
          <div className="flex items-center space-x-2">
            {getActiveFiltersCount() > 0 && (
              <Badge variant="secondary">
                {getActiveFiltersCount()} filtro{getActiveFiltersCount() > 1 ? 's' : ''} ativo{getActiveFiltersCount() > 1 ? 's' : ''}
              </Badge>
            )}
            
            <Button variant="outline" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-2" />
              Limpar
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Busca */}
          <div className="space-y-2">
            <Label htmlFor="search">Buscar Relatório</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Nome do relatório..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Período */}
          <div className="space-y-2">
            <Label htmlFor="dateRange">Período</Label>
            <Select
              value={filters.dateRange}
              onValueChange={(value) => handleFilterChange("dateRange", value)}
            >
              <SelectTrigger>
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Selecione o período" />
              </SelectTrigger>
              <SelectContent>
                {dateRangeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Categoria */}
          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <Select
              value={filters.category}
              onValueChange={(value) => handleFilterChange("category", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Botão de Aplicar */}
          <div className="space-y-2">
            <Label>&nbsp;</Label>
            <Button className="w-full">
              <Filter className="h-4 w-4 mr-2" />
              Aplicar Filtros
            </Button>
          </div>
        </div>

        {/* Datas Personalizadas */}
        {showCustomDates && (
          <div className="grid gap-4 md:grid-cols-2 mt-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="startDate">Data Inicial</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.customStartDate}
                onChange={(e) => handleFilterChange("customStartDate", e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="endDate">Data Final</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.customEndDate}
                onChange={(e) => handleFilterChange("customEndDate", e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Filtros Ativos */}
        {getActiveFiltersCount() > 0 && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <span>Filtros ativos:</span>
              
              {filters.dateRange !== "last-30-days" && (
                <Badge variant="outline">
                  Período: {getDateRangeLabel()}
                </Badge>
              )}
              
              {filters.category !== "all" && (
                <Badge variant="outline">
                  Categoria: {getCategoryLabel()}
                </Badge>
              )}
              
              {filters.search && (
                <Badge variant="outline">
                  Busca: &quot;{filters.search}&quot;
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}