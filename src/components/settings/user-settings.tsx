"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  Users, 
  Plus, 
  Shield, 
  Crown, 
  User,
  Settings
} from "lucide-react";

interface UserRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  color: string;
}

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive';
  lastLogin?: string;
  createdAt: string;
}

const USER_ROLES: UserRole[] = [
  {
    id: 'admin',
    name: 'Administrador',
    description: 'Acesso completo ao sistema',
    permissions: ['all'],
    color: 'bg-red-100 text-red-800'
  },
  {
    id: 'manager',
    name: 'Gerente',
    description: 'Acesso a relatórios e configurações',
    permissions: ['reports', 'settings', 'users'],
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'operator',
    name: 'Operador',
    description: 'Acesso a vendas e estoque',
    permissions: ['sales', 'stock', 'customers'],
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'viewer',
    name: 'Visualizador',
    description: 'Apenas visualização de dados',
    permissions: ['view'],
    color: 'bg-gray-100 text-gray-800'
  }
];

const MOCK_USERS: SystemUser[] = [
  {
    id: '1',
    name: 'Daniel Campos',
    email: 'danielsjcampos@gmail.com',
    role: 'admin',
    status: 'active',
    lastLogin: '2024-01-16T10:30:00Z',
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Maria Silva',
    email: 'maria@empresa.com',
    role: 'manager',
    status: 'active',
    lastLogin: '2024-01-15T14:20:00Z',
    createdAt: '2024-01-05T00:00:00Z'
  },
  {
    id: '3',
    name: 'João Santos',
    email: 'joao@empresa.com',
    role: 'operator',
    status: 'inactive',
    createdAt: '2024-01-10T00:00:00Z'
  }
];

export function UserSettings() {
  const [users] = useState<SystemUser[]>(MOCK_USERS);

  const getRoleInfo = (roleId: string) => {
    return USER_ROLES.find(role => role.id === roleId) || USER_ROLES[3];
  };

  const getRoleIcon = (roleId: string) => {
    switch (roleId) {
      case 'admin':
        return <Crown className="h-4 w-4" />;
      case 'manager':
        return <Shield className="h-4 w-4" />;
      case 'operator':
        return <User className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatLastLogin = (dateString?: string) => {
    if (!dateString) return 'Nunca';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Agora há pouco';
    } else if (diffInHours < 24) {
      return `${diffInHours}h atrás`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d atrás`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Informações sobre Usuários */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Gerenciamento de Usuários</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Funcionalidade em desenvolvimento - Versão futura do sistema
              </p>
            </div>
            <Button disabled>
              <Plus className="h-4 w-4 mr-2" />
              Novo Usuário
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Papéis do Sistema */}
      <Card>
        <CardHeader>
          <CardTitle>Papéis e Permissões</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {USER_ROLES.map((role) => (
              <div key={role.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon(role.id)}
                    <h3 className="font-medium">{role.name}</h3>
                  </div>
                  <Badge className={role.color}>
                    {users.filter(u => u.role === role.id).length} usuários
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {role.description}
                </p>
                <div className="flex flex-wrap gap-1">
                  {role.permissions.map((permission) => (
                    <Badge key={permission} variant="outline" className="text-xs">
                      {permission === 'all' ? 'Todas as permissões' : permission}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lista de Usuários */}
      <Card>
        <CardHeader>
          <CardTitle>Usuários do Sistema</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Papel</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Último Acesso</TableHead>
                <TableHead>Criado em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const roleInfo = getRoleInfo(user.role);
                return (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getRoleIcon(user.role)}
                        <Badge className={roleInfo.color}>
                          {roleInfo.name}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.status === 'active' ? 'success' : 'secondary'}>
                        {user.status === 'active' ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {formatLastLogin(user.lastLogin)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" disabled>
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Aviso sobre Funcionalidade Futura */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-2">Funcionalidade em Desenvolvimento</h3>
            <p className="text-muted-foreground mb-4">
              O sistema completo de gerenciamento de usuários, papéis e permissões estará 
              disponível em uma versão futura do sistema.
            </p>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• Criação e edição de usuários</p>
              <p>• Configuração de permissões personalizadas</p>
              <p>• Auditoria de ações dos usuários</p>
              <p>• Integração com sistemas de autenticação externos</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}