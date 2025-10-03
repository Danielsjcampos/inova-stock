'use client';

import { useState, useEffect, useMemo } from 'react';
import { Customer } from '@/types/quick-sale';
import { useQuickSaleData } from '@/hooks/use-quick-sale-data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Search } from 'lucide-react';

interface CustomerSelectProps {
  value: string;
  onValueChange: (customerId: string, customer: Customer) => void;
  error?: string;
}

export function CustomerSelect({ value, onValueChange, error }: CustomerSelectProps) {
  const { customers, isLoadingCustomers, searchCustomers } = useQuickSaleData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: ''
  });

  // Memoizar clientes filtrados para otimizar performance
  const filteredCustomers = useMemo(() => {
    return searchCustomers(searchTerm);
  }, [searchCustomers, searchTerm]);

  const handleCustomerSelect = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      onValueChange(customerId, customer);
    }
  };

  const handleAddCustomer = () => {
    if (!newCustomer.name.trim()) return;

    const customer: Customer = {
      id: `temp_${Date.now()}`,
      name: newCustomer.name,
      email: newCustomer.email || undefined,
      phone: newCustomer.phone || undefined
    };

    // Adicionar cliente temporário à lista local
    // Em uma implementação real, isso deveria ser persistido
    onValueChange(customer.id, customer);
    setNewCustomer({ name: '', email: '', phone: '' });
    setShowAddDialog(false);
  };

  const selectedCustomer = useMemo(() => 
    customers.find(c => c.id === value), 
    [customers, value]
  );

  return (
    <div className="space-y-2">
      <Label htmlFor="customer-select">Cliente *</Label>
      
      <div className="flex gap-2">
        <div className="flex-1">
          <Select value={value} onValueChange={handleCustomerSelect}>
            <SelectTrigger className={error ? 'border-red-500' : ''}>
              <SelectValue placeholder="Selecione um cliente">
                {selectedCustomer?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <div className="p-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              
              {isLoadingCustomers ? (
                <SelectItem value="loading" disabled>
                  Carregando clientes...
                </SelectItem>
              ) : filteredCustomers.length === 0 ? (
                <SelectItem value="no-results" disabled>
                  {searchTerm ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado'}
                </SelectItem>
              ) : (
                filteredCustomers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{customer.name}</span>
                      {customer.email && (
                        <span className="text-sm text-muted-foreground">
                          {customer.email}
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button variant="outline" size="icon" type="button">
              <Plus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adicionar Novo Cliente</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="customer-name">Nome *</Label>
                <Input
                  id="customer-name"
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Nome do cliente"
                />
              </div>
              <div>
                <Label htmlFor="customer-email">Email</Label>
                <Input
                  id="customer-email"
                  type="email"
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <Label htmlFor="customer-phone">Telefone</Label>
                <Input
                  id="customer-phone"
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddDialog(false)}
                  type="button"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleAddCustomer}
                  disabled={!newCustomer.name.trim()}
                  type="button"
                >
                  Adicionar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {selectedCustomer && (
        <div className="text-sm text-muted-foreground">
          {selectedCustomer.email && <div>Email: {selectedCustomer.email}</div>}
          {selectedCustomer.phone && <div>Telefone: {selectedCustomer.phone}</div>}
        </div>
      )}
    </div>
  );
}