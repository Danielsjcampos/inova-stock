"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { 
  Building, 
  Globe, 
  Hash, 
  DollarSign, 
  Save, 
  Loader2 
} from "lucide-react";

interface GeneralSettingsData {
  companyName: string;
  companyDocument: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  currency: string;
  timezone: string;
  language: string;
  invoicePrefix: string;
  invoiceStartNumber: number;
  billPrefix: string;
  billStartNumber: number;
  stockMovementPrefix: string;
  autoGenerateNumbers: boolean;
  enableLowStockAlerts: boolean;
  lowStockThreshold: number;
}

export function GeneralSettings() {
  const [settings, setSettings] = useState<GeneralSettingsData>({
    companyName: "Minha Empresa",
    companyDocument: "12.345.678/0001-90",
    companyEmail: "contato@minhaempresa.com",
    companyPhone: "(11) 99999-9999",
    companyAddress: "Rua das Flores, 123 - Centro - São Paulo/SP",
    currency: "BRL",
    timezone: "America/Sao_Paulo",
    language: "pt-BR",
    invoicePrefix: "FAT",
    invoiceStartNumber: 1,
    billPrefix: "CP",
    billStartNumber: 1,
    stockMovementPrefix: "MOV",
    autoGenerateNumbers: true,
    enableLowStockAlerts: true,
    lowStockThreshold: 10
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const savedSettings = localStorage.getItem('generalSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('generalSettings', JSON.stringify(settings));
      
      toast({
        title: "Configurações salvas",
        description: "As configurações foram salvas com sucesso.",
        variant: "default",
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof GeneralSettingsData, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded w-1/4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-10 bg-muted rounded"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Informações da Empresa */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building className="h-5 w-5" />
            <span>Informações da Empresa</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="companyName">Nome da Empresa</Label>
              <Input
                id="companyName"
                value={settings.companyName}
                onChange={(e) => handleInputChange('companyName', e.target.value)}
                placeholder="Nome da sua empresa"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="companyDocument">CNPJ</Label>
              <Input
                id="companyDocument"
                value={settings.companyDocument}
                onChange={(e) => handleInputChange('companyDocument', e.target.value)}
                placeholder="00.000.000/0000-00"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="companyEmail">Email</Label>
              <Input
                id="companyEmail"
                type="email"
                value={settings.companyEmail}
                onChange={(e) => handleInputChange('companyEmail', e.target.value)}
                placeholder="contato@empresa.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="companyPhone">Telefone</Label>
              <Input
                id="companyPhone"
                value={settings.companyPhone}
                onChange={(e) => handleInputChange('companyPhone', e.target.value)}
                placeholder="(00) 00000-0000"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="companyAddress">Endereço</Label>
            <Textarea
              id="companyAddress"
              value={settings.companyAddress}
              onChange={(e) => handleInputChange('companyAddress', e.target.value)}
              placeholder="Endereço completo da empresa"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Configurações Regionais */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Globe className="h-5 w-5" />
            <span>Configurações Regionais</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="currency">Moeda</Label>
              <Select value={settings.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BRL">Real Brasileiro (R$)</SelectItem>
                  <SelectItem value="USD">Dólar Americano ($)</SelectItem>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="timezone">Fuso Horário</Label>
              <Select value={settings.timezone} onValueChange={(value) => handleInputChange('timezone', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/Sao_Paulo">Brasília (GMT-3)</SelectItem>
                  <SelectItem value="America/New_York">Nova York (GMT-5)</SelectItem>
                  <SelectItem value="Europe/London">Londres (GMT+0)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="language">Idioma</Label>
              <Select value={settings.language} onValueChange={(value) => handleInputChange('language', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="es-ES">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Numeração de Documentos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Hash className="h-5 w-5" />
            <span>Numeração de Documentos</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Gerar números automaticamente</Label>
              <p className="text-sm text-muted-foreground">
                Gera automaticamente números sequenciais para documentos
              </p>
            </div>
            <Switch
              checked={settings.autoGenerateNumbers}
              onCheckedChange={(checked) => handleInputChange('autoGenerateNumbers', checked)}
            />
          </div>
          
          <Separator />
          
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="invoicePrefix">Prefixo das Faturas</Label>
              <Input
                id="invoicePrefix"
                value={settings.invoicePrefix}
                onChange={(e) => handleInputChange('invoicePrefix', e.target.value)}
                placeholder="FAT"
                disabled={!settings.autoGenerateNumbers}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="invoiceStartNumber">Número Inicial das Faturas</Label>
              <Input
                id="invoiceStartNumber"
                type="number"
                value={settings.invoiceStartNumber}
                onChange={(e) => handleInputChange('invoiceStartNumber', parseInt(e.target.value) || 1)}
                disabled={!settings.autoGenerateNumbers}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="billPrefix">Prefixo das Contas a Pagar</Label>
              <Input
                id="billPrefix"
                value={settings.billPrefix}
                onChange={(e) => handleInputChange('billPrefix', e.target.value)}
                placeholder="CP"
                disabled={!settings.autoGenerateNumbers}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="billStartNumber">Número Inicial das Contas</Label>
              <Input
                id="billStartNumber"
                type="number"
                value={settings.billStartNumber}
                onChange={(e) => handleInputChange('billStartNumber', parseInt(e.target.value) || 1)}
                disabled={!settings.autoGenerateNumbers}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configurações de Estoque */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5" />
            <span>Configurações de Estoque</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Alertas de Estoque Baixo</Label>
              <p className="text-sm text-muted-foreground">
                Receber notificações quando produtos estiverem com estoque baixo
              </p>
            </div>
            <Switch
              checked={settings.enableLowStockAlerts}
              onCheckedChange={(checked) => handleInputChange('enableLowStockAlerts', checked)}
            />
          </div>
          
          {settings.enableLowStockAlerts && (
            <div className="space-y-2">
              <Label htmlFor="lowStockThreshold">Limite para Estoque Baixo</Label>
              <Input
                id="lowStockThreshold"
                type="number"
                value={settings.lowStockThreshold}
                onChange={(e) => handleInputChange('lowStockThreshold', parseInt(e.target.value) || 0)}
                placeholder="10"
              />
              <p className="text-sm text-muted-foreground">
                Produtos com estoque igual ou menor que este valor serão considerados com estoque baixo
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Botão de Salvar */}
      <div className="flex justify-end">
        <Button onClick={saveSettings} disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Salvar Configurações
            </>
          )}
        </Button>
      </div>
    </div>
  );
}