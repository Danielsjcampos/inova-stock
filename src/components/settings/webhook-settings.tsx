"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { 
  Webhook, 
  Plus, 
  Edit, 
  Trash2, 
  TestTube,
  CheckCircle,
  XCircle,
  Clock,
  Save,
  Loader2
} from "lucide-react";

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  isActive: boolean;
  secret?: string;
  lastTriggered?: string;
  status: 'success' | 'error' | 'pending' | 'never';
  description?: string;
}

const AVAILABLE_EVENTS = [
  { value: 'invoice.created', label: 'Fatura Criada' },
  { value: 'invoice.paid', label: 'Fatura Paga' },
  { value: 'invoice.canceled', label: 'Fatura Cancelada' },
  { value: 'bill.created', label: 'Conta Criada' },
  { value: 'bill.paid', label: 'Conta Paga' },
  { value: 'stock.low', label: 'Estoque Baixo' },
  { value: 'stock.out', label: 'Produto Esgotado' },
  { value: 'customer.created', label: 'Cliente Criado' },
  { value: 'product.created', label: 'Produto Criado' },
];

export function WebhookSettings() {
  const [webhooks, setWebhooks] = useState<WebhookConfig[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWebhook, setEditingWebhook] = useState<WebhookConfig | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState<string | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = () => {
    const savedWebhooks = localStorage.getItem('webhookSettings');
    if (savedWebhooks) {
      setWebhooks(JSON.parse(savedWebhooks));
    } else {
      // Webhooks de exemplo
      setWebhooks([
        {
          id: '1',
          name: 'Sistema de Pagamentos',
          url: 'https://api.exemplo.com/webhooks/payments',
          events: ['invoice.paid', 'bill.paid'],
          isActive: true,
          status: 'success',
          lastTriggered: '2024-01-15T10:30:00Z',
          description: 'Notifica o sistema de pagamentos sobre transações'
        },
        {
          id: '2',
          name: 'Alertas de Estoque',
          url: 'https://api.exemplo.com/webhooks/stock',
          events: ['stock.low', 'stock.out'],
          isActive: false,
          status: 'never',
          description: 'Envia alertas quando produtos ficam com estoque baixo'
        }
      ]);
    }
  };

  const saveWebhooks = () => {
    localStorage.setItem('webhookSettings', JSON.stringify(webhooks));
  };

  const handleCreateWebhook = () => {
    setEditingWebhook({
      id: '',
      name: '',
      url: '',
      events: [],
      isActive: true,
      status: 'never'
    });
    setIsDialogOpen(true);
  };

  const handleEditWebhook = (webhook: WebhookConfig) => {
    setEditingWebhook({ ...webhook });
    setIsDialogOpen(true);
  };

  const handleSaveWebhook = async () => {
    if (!editingWebhook) return;

    setIsSaving(true);
    try {
      if (editingWebhook.id) {
        // Editar webhook existente
        setWebhooks(prev => prev.map(w => 
          w.id === editingWebhook.id ? editingWebhook : w
        ));
      } else {
        // Criar novo webhook
        const newWebhook = {
          ...editingWebhook,
          id: Date.now().toString()
        };
        setWebhooks(prev => [...prev, newWebhook]);
      }
      
      saveWebhooks();
      setIsDialogOpen(false);
      setEditingWebhook(null);
      
      toast({
        title: "Webhook salvo",
        description: "O webhook foi configurado com sucesso.",
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar o webhook.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWebhook = (id: string) => {
    setWebhooks(prev => prev.filter(w => w.id !== id));
    saveWebhooks();
    
    toast({
      title: "Webhook removido",
      description: "O webhook foi removido com sucesso.",
      variant: "default",
    });
  };

  const handleToggleWebhook = (id: string) => {
    setWebhooks(prev => prev.map(w => 
      w.id === id ? { ...w, isActive: !w.isActive } : w
    ));
    saveWebhooks();
  };

  const handleTestWebhook = async (webhook: WebhookConfig) => {
    setTestingWebhook(webhook.id);
    
    try {
      // Simular teste do webhook
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Atualizar status do webhook
      setWebhooks(prev => prev.map(w => 
        w.id === webhook.id 
          ? { ...w, status: 'success', lastTriggered: new Date().toISOString() }
          : w
      ));
      saveWebhooks();
      
      toast({
        title: "Teste realizado",
        description: "O webhook foi testado com sucesso.",
        variant: "default",
      });
    } catch (error) {
      setWebhooks(prev => prev.map(w => 
        w.id === webhook.id ? { ...w, status: 'error' } : w
      ));
      saveWebhooks();
      
      toast({
        title: "Erro no teste",
        description: "Não foi possível testar o webhook.",
        variant: "destructive",
      });
    } finally {
      setTestingWebhook(null);
    }
  };

  const getStatusIcon = (status: WebhookConfig['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: WebhookConfig['status']) => {
    switch (status) {
      case 'success':
        return <Badge variant="success">Ativo</Badge>;
      case 'error':
        return <Badge variant="destructive">Erro</Badge>;
      case 'pending':
        return <Badge variant="warning">Pendente</Badge>;
      default:
        return <Badge variant="secondary">Nunca usado</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Webhook className="h-5 w-5" />
                <span>Configuração de Webhooks</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Configure URLs para receber notificações automáticas de eventos do sistema
              </p>
            </div>
            <Button onClick={handleCreateWebhook}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Webhook
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Lista de Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle>Webhooks Configurados</CardTitle>
        </CardHeader>
        <CardContent>
          {webhooks.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Eventos</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Último Uso</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {webhooks.map((webhook) => (
                  <TableRow key={webhook.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={webhook.isActive}
                          onCheckedChange={() => handleToggleWebhook(webhook.id)}
                          size="sm"
                        />
                        <div>
                          <p className="font-medium">{webhook.name}</p>
                          {webhook.description && (
                            <p className="text-sm text-muted-foreground">
                              {webhook.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        {webhook.url}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {webhook.events.slice(0, 2).map((event) => (
                          <Badge key={event} variant="outline" className="text-xs">
                            {AVAILABLE_EVENTS.find(e => e.value === event)?.label || event}
                          </Badge>
                        ))}
                        {webhook.events.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{webhook.events.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(webhook.status)}
                        {getStatusBadge(webhook.status)}
                      </div>
                    </TableCell>
                    <TableCell>
                      {webhook.lastTriggered ? (
                        <span className="text-sm text-muted-foreground">
                          {new Date(webhook.lastTriggered).toLocaleString('pt-BR')}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">Nunca</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestWebhook(webhook)}
                          disabled={testingWebhook === webhook.id}
                        >
                          {testingWebhook === webhook.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <TestTube className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditWebhook(webhook)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteWebhook(webhook.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <Webhook className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Nenhum webhook configurado</h3>
              <p className="text-muted-foreground mb-4">
                Configure webhooks para receber notificações automáticas de eventos
              </p>
              <Button onClick={handleCreateWebhook}>
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Webhook
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog de Criação/Edição */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingWebhook?.id ? 'Editar Webhook' : 'Novo Webhook'}
            </DialogTitle>
            <DialogDescription>
              Configure as informações do webhook para receber notificações automáticas
            </DialogDescription>
          </DialogHeader>

          {editingWebhook && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={editingWebhook.name}
                  onChange={(e) => setEditingWebhook(prev => 
                    prev ? { ...prev, name: e.target.value } : null
                  )}
                  placeholder="Nome do webhook"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  type="url"
                  value={editingWebhook.url}
                  onChange={(e) => setEditingWebhook(prev => 
                    prev ? { ...prev, url: e.target.value } : null
                  )}
                  placeholder="https://api.exemplo.com/webhook"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição (Opcional)</Label>
                <Textarea
                  id="description"
                  value={editingWebhook.description || ''}
                  onChange={(e) => setEditingWebhook(prev => 
                    prev ? { ...prev, description: e.target.value } : null
                  )}
                  placeholder="Descrição do webhook"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Eventos</Label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                  {AVAILABLE_EVENTS.map((event) => (
                    <div key={event.value} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={event.value}
                        checked={editingWebhook.events.includes(event.value)}
                        onChange={(e) => {
                          const events = e.target.checked
                            ? [...editingWebhook.events, event.value]
                            : editingWebhook.events.filter(ev => ev !== event.value);
                          setEditingWebhook(prev => 
                            prev ? { ...prev, events } : null
                          );
                        }}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor={event.value} className="text-sm">
                        {event.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingWebhook.isActive}
                  onCheckedChange={(checked) => setEditingWebhook(prev => 
                    prev ? { ...prev, isActive: checked } : null
                  )}
                />
                <Label>Webhook ativo</Label>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSaveWebhook} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}