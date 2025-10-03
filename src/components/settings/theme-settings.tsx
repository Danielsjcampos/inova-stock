"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { 
  Palette, 
  Monitor, 
  Sun, 
  Moon,
  Save,
  Loader2
} from "lucide-react";

interface ThemeSettingsData {
  theme: 'light' | 'dark' | 'system';
  primaryColor: string;
  fontSize: 'small' | 'medium' | 'large';
  compactMode: boolean;
  animations: boolean;
}

export function ThemeSettings() {
  const [settings, setSettings] = useState<ThemeSettingsData>({
    theme: 'system',
    primaryColor: 'blue',
    fontSize: 'medium',
    compactMode: false,
    animations: true
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const savedSettings = localStorage.getItem('themeSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('themeSettings', JSON.stringify(settings));
      
      // Aplicar tema imediatamente
      applyTheme(settings);
      
      toast({
        title: "Configurações de tema salvas",
        description: "As configurações foram aplicadas com sucesso.",
        variant: "default",
      });
    } catch (error) {
      console.error('Error saving theme settings:', error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar as configurações de tema.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const applyTheme = (themeSettings: ThemeSettingsData) => {
    const root = document.documentElement;
    
    // Aplicar tema
    if (themeSettings.theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.toggle('dark', systemTheme === 'dark');
    } else {
      root.classList.toggle('dark', themeSettings.theme === 'dark');
    }
    
    // Aplicar tamanho da fonte
    root.classList.remove('text-sm', 'text-base', 'text-lg');
    switch (themeSettings.fontSize) {
      case 'small':
        root.classList.add('text-sm');
        break;
      case 'large':
        root.classList.add('text-lg');
        break;
      default:
        root.classList.add('text-base');
    }
    
    // Aplicar modo compacto
    root.classList.toggle('compact-mode', themeSettings.compactMode);
    
    // Aplicar animações
    root.classList.toggle('no-animations', !themeSettings.animations);
  };

  const handleSettingChange = (field: keyof ThemeSettingsData, value: any) => {
    const newSettings = { ...settings, [field]: value };
    setSettings(newSettings);
    
    // Aplicar mudanças imediatamente para preview
    applyTheme(newSettings);
  };

  const colorOptions = [
    { value: 'blue', label: 'Azul', color: 'bg-blue-500' },
    { value: 'green', label: 'Verde', color: 'bg-green-500' },
    { value: 'purple', label: 'Roxo', color: 'bg-purple-500' },
    { value: 'orange', label: 'Laranja', color: 'bg-orange-500' },
    { value: 'red', label: 'Vermelho', color: 'bg-red-500' },
    { value: 'pink', label: 'Rosa', color: 'bg-pink-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Aparência */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="h-5 w-5" />
            <span>Aparência</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Tema */}
          <div className="space-y-3">
            <Label>Tema</Label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant={settings.theme === 'light' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('theme', 'light')}
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <Sun className="h-5 w-5" />
                <span>Claro</span>
              </Button>
              
              <Button
                variant={settings.theme === 'dark' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('theme', 'dark')}
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <Moon className="h-5 w-5" />
                <span>Escuro</span>
              </Button>
              
              <Button
                variant={settings.theme === 'system' ? 'default' : 'outline'}
                onClick={() => handleSettingChange('theme', 'system')}
                className="flex flex-col items-center space-y-2 h-auto py-4"
              >
                <Monitor className="h-5 w-5" />
                <span>Sistema</span>
              </Button>
            </div>
          </div>

          {/* Cor Primária */}
          <div className="space-y-3">
            <Label>Cor Primária</Label>
            <div className="grid grid-cols-3 gap-3">
              {colorOptions.map((color) => (
                <Button
                  key={color.value}
                  variant={settings.primaryColor === color.value ? 'default' : 'outline'}
                  onClick={() => handleSettingChange('primaryColor', color.value)}
                  className="flex items-center space-x-2 justify-start"
                >
                  <div className={`w-4 h-4 rounded-full ${color.color}`} />
                  <span>{color.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Tamanho da Fonte */}
          <div className="space-y-3">
            <Label htmlFor="fontSize">Tamanho da Fonte</Label>
            <Select 
              value={settings.fontSize} 
              onValueChange={(value: 'small' | 'medium' | 'large') => handleSettingChange('fontSize', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="small">Pequeno</SelectItem>
                <SelectItem value="medium">Médio</SelectItem>
                <SelectItem value="large">Grande</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Comportamento */}
      <Card>
        <CardHeader>
          <CardTitle>Comportamento da Interface</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Modo Compacto</Label>
              <p className="text-sm text-muted-foreground">
                Reduz o espaçamento entre elementos para mostrar mais conteúdo
              </p>
            </div>
            <Switch
              checked={settings.compactMode}
              onCheckedChange={(checked) => handleSettingChange('compactMode', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Animações</Label>
              <p className="text-sm text-muted-foreground">
                Habilita transições e animações na interface
              </p>
            </div>
            <Switch
              checked={settings.animations}
              onCheckedChange={(checked) => handleSettingChange('animations', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Visualização</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Exemplo de Card</h3>
              <Button size="sm">Botão</Button>
            </div>
            <p className="text-muted-foreground">
              Este é um exemplo de como a interface ficará com as configurações atuais.
            </p>
            <div className="flex space-x-2">
              <Button variant="default" size="sm">Primário</Button>
              <Button variant="outline" size="sm">Secundário</Button>
              <Button variant="ghost" size="sm">Fantasma</Button>
            </div>
          </div>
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