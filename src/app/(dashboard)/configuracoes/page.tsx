import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsTabs } from "@/components/settings/settings-tabs";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Configurações" 
        description="Configure as preferências do sistema"
      />
      
      <Suspense fallback={<div>Carregando configurações...</div>}>
        <SettingsTabs />
      </Suspense>
    </div>
  );
}