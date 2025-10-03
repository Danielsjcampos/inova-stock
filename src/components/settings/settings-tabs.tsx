"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GeneralSettings } from "./general-settings";
import { WebhookSettings } from "./webhook-settings";
import { ThemeSettings } from "./theme-settings";
import { UserSettings } from "./user-settings";
import { 
  Settings, 
  Webhook, 
  Palette, 
  Users,
  Bell,
  Database
} from "lucide-react";

export function SettingsTabs() {
  const [activeTab, setActiveTab] = useState("general");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full grid-cols-6">
        <TabsTrigger value="general" className="flex items-center space-x-2">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Geral</span>
        </TabsTrigger>
        
        <TabsTrigger value="theme" className="flex items-center space-x-2">
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline">Tema</span>
        </TabsTrigger>
        
        <TabsTrigger value="notifications" className="flex items-center space-x-2">
          <Bell className="h-4 w-4" />
          <span className="hidden sm:inline">Notificações</span>
        </TabsTrigger>
        
        <TabsTrigger value="webhooks" className="flex items-center space-x-2">
          <Webhook className="h-4 w-4" />
          <span className="hidden sm:inline">Webhooks</span>
        </TabsTrigger>
        
        <TabsTrigger value="users" className="flex items-center space-x-2">
          <Users className="h-4 w-4" />
          <span className="hidden sm:inline">Usuários</span>
        </TabsTrigger>
        
        <TabsTrigger value="system" className="flex items-center space-x-2">
          <Database className="h-4 w-4" />
          <span className="hidden sm:inline">Sistema</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="general">
        <GeneralSettings />
      </TabsContent>

      <TabsContent value="theme">
        <ThemeSettings />
      </TabsContent>

      <TabsContent value="notifications">
        <div className="text-center py-12">
          <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">Configurações de Notificações</h3>
          <p className="text-muted-foreground">
            Em breve você poderá configurar suas preferências de notificação.
          </p>
        </div>
      </TabsContent>

      <TabsContent value="webhooks">
        <WebhookSettings />
      </TabsContent>

      <TabsContent value="users">
        <UserSettings />
      </TabsContent>

      <TabsContent value="system">
        <div className="text-center py-12">
          <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-medium mb-2">Configurações do Sistema</h3>
          <p className="text-muted-foreground">
            Configurações avançadas do sistema estarão disponíveis em breve.
          </p>
        </div>
      </TabsContent>
    </Tabs>
  );
}