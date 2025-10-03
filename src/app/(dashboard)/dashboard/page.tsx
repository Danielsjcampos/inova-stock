"use client";

import { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  DollarSign, 
  Users, 
  ShoppingCart,
  AlertTriangle,
  Activity,
  BarChart3,
  Zap,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2
} from "lucide-react";
import { QuickSaleButton } from "@/components/quick-sale/quick-sale-button";
import { QuickSaleDashboardWidget } from "@/components/reports/quick-sale-dashboard-widget";

// Componente de KPI animado
function AnimatedKPI({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  color = "blue",
  prefix = "",
  suffix = "" 
}: {
  title: string;
  value: number | string;
  change?: number;
  icon: any;
  color?: "blue" | "green" | "amber" | "purple" | "red";
  prefix?: string;
  suffix?: string;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    if (typeof value === 'number') {
      const timer = setTimeout(() => {
        let start = 0;
        const end = value;
        const duration = 2000;
        const increment = end / (duration / 16);
        
        const counter = setInterval(() => {
          start += increment;
          if (start >= end) {
            setDisplayValue(end);
            clearInterval(counter);
          } else {
            setDisplayValue(Math.floor(start));
          }
        }, 16);
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [value]);

  const colorClasses = {
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500", 
    amber: "from-amber-500 to-orange-500",
    purple: "from-purple-500 to-pink-500",
    red: "from-red-500 to-rose-500"
  };

  const bgClasses = {
    blue: "from-blue-500/10 to-cyan-500/5",
    green: "from-green-500/10 to-emerald-500/5",
    amber: "from-amber-500/10 to-orange-500/5", 
    purple: "from-purple-500/10 to-pink-500/5",
    red: "from-red-500/10 to-rose-500/5"
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${bgClasses[color]} backdrop-blur-xl border border-white/10 p-6 group hover:scale-105 transition-all duration-300`}>
      {/* Background glow effect */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
      
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">
            {prefix}
            {typeof value === 'number' ? displayValue.toLocaleString() : value}
            {suffix}
          </p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {change > 0 ? (
                <ArrowUpRight className="h-4 w-4 text-green-400" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-red-400" />
              )}
              <span className={`text-sm ${change > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {Math.abs(change)}%
              </span>
              <span className="text-xs text-slate-500">vs mês anterior</span>
            </div>
          )}
        </div>
        
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shadow-lg`}>
          <Icon className="h-8 w-8 text-white" />
        </div>
      </div>
    </div>
  );
}

// Componente de gráfico de linha animado
function AnimatedLineChart({ data }: { data: any[] }) {
  const [animatedData, setAnimatedData] = useState(data.map(() => 0));
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedData(data.map(d => d.value));
    }, 500);
    return () => clearTimeout(timer);
  }, [data]);

  const maxValue = Math.max(...data.map(d => d.value));
  
  return (
    <div className="h-64 flex items-end gap-2 px-4">
      {data.map((item, index) => (
        <div key={index} className="flex-1 flex flex-col items-center gap-2">
          <div 
            className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-lg transition-all duration-1000 ease-out"
            style={{ 
              height: `${(animatedData[index] / maxValue) * 200}px`,
              minHeight: '4px'
            }}
          />
          <span className="text-xs text-slate-400 rotate-45 origin-left">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// Componente de gráfico de rosca
function DonutChart({ data, title }: { data: any[], title: string }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cumulativePercentage = 0;

  return (
    <div className="flex flex-col items-center">
      <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2"
          />
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100;
            const strokeDasharray = `${percentage} ${100 - percentage}`;
            const strokeDashoffset = -cumulativePercentage;
            cumulativePercentage += percentage;
            
            return (
              <path
                key={index}
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke={item.color}
                strokeWidth="2"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-1000 ease-out"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-xl font-bold text-white">{total}</div>
            <div className="text-xs text-slate-400">Total</div>
          </div>
        </div>
      </div>
      <div className="mt-4 space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-slate-300">{item.name}</span>
            <span className="text-sm text-white font-medium">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Componente de atividade em tempo real
function LiveActivity() {
  const [activities, setActivities] = useState([
    { id: 1, type: 'sale', message: 'Nova venda: Smartphone Galaxy A54', time: '2 min', icon: ShoppingCart, color: 'text-green-400' },
    { id: 2, type: 'stock', message: 'Estoque baixo: Mouse Gamer RGB', time: '5 min', icon: AlertTriangle, color: 'text-amber-400' },
    { id: 3, type: 'payment', message: 'Pagamento recebido: R$ 2.500', time: '8 min', icon: DollarSign, color: 'text-blue-400' },
    { id: 4, type: 'user', message: 'Novo cliente cadastrado', time: '12 min', icon: Users, color: 'text-purple-400' },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newActivity = {
        id: Date.now(),
        type: 'sale',
        message: `Nova venda: Produto ${Math.floor(Math.random() * 100)}`,
        time: 'agora',
        icon: ShoppingCart,
        color: 'text-green-400'
      };
      
      setActivities(prev => [newActivity, ...prev.slice(0, 3)]);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
        <Activity className="h-5 w-5 text-blue-400" />
        Atividade em Tempo Real
      </h3>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800/70 transition-colors">
            <div className={`w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center ${activity.color}`}>
              <activity.icon className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-white">{activity.message}</p>
              <p className="text-xs text-slate-400">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [stockSummary, setStockSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Importar dinamicamente para evitar problemas de SSR
      const { getDashboardData, getStockSummary, getSalesData } = await import('@/lib/services/dashboard-service');
      
      const [dashData, stockData] = await Promise.all([
        getDashboardData(),
        getStockSummary()
      ]);

      setDashboardData(dashData);
      setStockSummary(stockData);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const salesData = [
    { label: 'Jan', value: 45000 },
    { label: 'Fev', value: 52000 },
    { label: 'Mar', value: 48000 },
    { label: 'Abr', value: 61000 },
    { label: 'Mai', value: 55000 },
    { label: 'Jun', value: 67000 },
  ];

  const stockData = stockSummary ? [
    { name: 'Em Estoque', value: stockSummary.totalProducts - stockSummary.lowStockCount - stockSummary.outOfStockCount, color: '#22c55e' },
    { name: 'Estoque Baixo', value: stockSummary.lowStockCount, color: '#f59e0b' },
    { name: 'Sem Estoque', value: stockSummary.outOfStockCount, color: '#ef4444' },
  ] : [
    { name: 'Em Estoque', value: 1250, color: '#22c55e' },
    { name: 'Estoque Baixo', value: 45, color: '#f59e0b' },
    { name: 'Sem Estoque', value: 12, color: '#ef4444' },
  ];

  const financialData = [
    { name: 'Recebido', value: 85000, color: '#22c55e' },
    { name: 'Pendente', value: 25000, color: '#f59e0b' },
    { name: 'Atrasado', value: 8000, color: '#ef4444' },
  ];

  // Dados da Curva ABC baseados na tabela tcc-senai
  const curvaAbcData = dashboardData?.curvaAbc ? [
    { 
      name: 'Classe A', 
      value: dashboardData.curvaAbc.classA.count, 
      color: '#22c55e', 
      percentage: 80, 
      description: 'Produtos mais importantes' 
    },
    { 
      name: 'Classe B', 
      value: dashboardData.curvaAbc.classB.count, 
      color: '#f59e0b', 
      percentage: 15, 
      description: 'Produtos de importância média' 
    },
    { 
      name: 'Classe C', 
      value: dashboardData.curvaAbc.classC.count, 
      color: '#ef4444', 
      percentage: 5, 
      description: 'Produtos de menor importância' 
    },
  ] : [
    { name: 'Classe A', value: 3, color: '#22c55e', percentage: 80, description: 'Produtos mais importantes' },
    { name: 'Classe B', value: 2, color: '#f59e0b', percentage: 15, description: 'Produtos de importância média' },
    { name: 'Classe C', value: 2, color: '#ef4444', percentage: 5, description: 'Produtos de menor importância' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            Dashboard Executivo
          </h1>
          <p className="text-slate-400 mt-2">
            Visão completa do seu negócio em tempo real
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Botão de Venda Rápida */}
          <QuickSaleButton 
            onSaleComplete={(sale) => {
              // Atualizar dados do dashboard após venda
              console.log('Venda concluída:', sale);
              // Forçar refresh da página para atualizar métricas
              window.location.reload();
            }}
            size="lg"
            className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          />
          
          <div className="text-right">
            <div className="text-2xl font-bold text-white">
              {currentTime.toLocaleTimeString('pt-BR')}
            </div>
            <div className="text-sm text-slate-400">
              {currentTime.toLocaleDateString('pt-BR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatedKPI
          title="Receita Total"
          value={dashboardData?.curvaAbc?.totalRevenue || 67000}
          change={12.5}
          icon={DollarSign}
          color="green"
          prefix="R$ "
        />
        <AnimatedKPI
          title="Produtos Vendidos"
          value={dashboardData?.products?.reduce((sum: number, p: any) => sum + p.sales, 0) || 156}
          change={8.3}
          icon={ShoppingCart}
          color="blue"
        />
        <AnimatedKPI
          title="Produtos Ativos"
          value={stockSummary?.totalProducts || 1307}
          change={-2.1}
          icon={Package}
          color="purple"
        />
        <AnimatedKPI
          title="Valor do Estoque"
          value={stockSummary?.totalValue || 125000}
          change={15.7}
          icon={Users}
          color="amber"
          prefix="R$ "
        />
      </div>

      {/* Alertas Críticos */}
      <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-2xl border border-red-500/20 p-6">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="h-6 w-6 text-red-400" />
          <h2 className="text-xl font-semibold text-white">Alertas Críticos</h2>
          <div className="ml-auto bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-sm font-medium">
            {(stockSummary?.lowStockCount || 0) + (stockSummary?.outOfStockCount || 0)} Pendentes
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <Package className="h-4 w-4 text-amber-400" />
              <span className="text-sm text-amber-400">Estoque Baixo</span>
            </div>
            <p className="text-white font-semibold">{stockSummary?.lowStockCount || 12} produtos</p>
            <p className="text-xs text-slate-400">Requer reposição urgente</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-red-400" />
              <span className="text-sm text-red-400">Sem Estoque</span>
            </div>
            <p className="text-white font-semibold">{stockSummary?.outOfStockCount || 5} produtos</p>
            <p className="text-xs text-slate-400">Produtos zerados</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-blue-400">Valor Total</span>
            </div>
            <p className="text-white font-semibold">
              {stockSummary?.totalValue 
                ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stockSummary.totalValue)
                : 'R$ 0,00'
              }
            </p>
            <p className="text-xs text-slate-400">Valor do estoque</p>
          </div>
        </div>
      </div>

      {/* Gráficos Principais */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vendas Mensais */}
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Vendas Mensais</h3>
            <div className="flex items-center gap-2 text-green-400">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">+22% vs ano anterior</span>
            </div>
          </div>
          <AnimatedLineChart data={salesData} />
        </div>

        {/* Atividade em Tempo Real */}
        <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
          <LiveActivity />
        </div>
      </div>

      {/* Análises Detalhadas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status do Estoque */}
        <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
          <DonutChart data={stockData} title="Status do Estoque" />
        </div>

        {/* Curva ABC */}
        <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
          <DonutChart data={curvaAbcData} title="Curva ABC" />
          <div className="mt-4 space-y-2">
            <div className="text-xs text-slate-400 text-center">
              Classificação por importância de vendas
            </div>
            {curvaAbcData.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{item.name}</span>
                <span className="text-white font-medium">{item.percentage}% receita</span>
              </div>
            ))}
          </div>
        </div>

        {/* Widget de Vendas Rápidas */}
        <QuickSaleDashboardWidget className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl border-slate-700/50" />
      </div>

      {/* Top Produtos da Tabela TCC-SENAI */}
      <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-white">Top Produtos - Análise TCC-SENAI</h3>
          <button className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1">
            Ver todos <Eye className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(dashboardData?.products || [
            { 
              name: 'Smartphone Galaxy A54', 
              sku: 'SMRT-A54-128', 
              sales: 45, 
              revenue: 45000, 
              trend: 12, 
              category: 'Eletrônicos',
              classification: 'A',
              stock: 25
            },
            { 
              name: 'Notebook Dell Inspiron', 
              sku: 'NB-DELL-I15', 
              sales: 18, 
              revenue: 32400, 
              trend: -5, 
              category: 'Informática',
              classification: 'A',
              stock: 8
            },
            { 
              name: 'Mouse Gamer RGB', 
              sku: 'MSE-GMR-RGB', 
              sales: 120, 
              revenue: 12000, 
              trend: 25, 
              category: 'Acessórios',
              classification: 'B',
              stock: 45
            },
          ]).map((product: any, index: number) => (
            <div key={index} className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 hover:bg-slate-800/70 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-white line-clamp-2">{product.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">SKU: {product.sku}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                    product.classification === 'A' ? 'bg-green-500/20 text-green-400' :
                    product.classification === 'B' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/20 text-red-400'
                  }`}>
                    {product.classification}
                  </div>
                  <div className={`flex items-center gap-1 ${(product.trend || Math.random() > 0.5 ? 12 : -5) > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {(product.trend || Math.random() > 0.5 ? 12 : -5) > 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span className="text-xs">{Math.abs(product.trend || Math.random() > 0.5 ? 12 : -5)}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Categoria:</span>
                  <span className="text-xs text-white font-medium">{product.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Vendas:</span>
                  <span className="text-xs text-white font-medium">{product.sales}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Estoque:</span>
                  <span className={`text-xs font-medium ${product.stock < 20 ? 'text-red-400' : 'text-green-400'}`}>
                    {product.stock}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Receita:</span>
                  <span className="text-xs text-white font-medium">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.revenue)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">% Receita:</span>
                  <span className="text-xs text-blue-400 font-medium">
                    {product.percentage?.toFixed(1) || '0.0'}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resumo da Curva ABC */}
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl border border-blue-500/20 p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="h-6 w-6 text-blue-400" />
          <h2 className="text-xl font-semibold text-white">Análise Curva ABC - TCC-SENAI</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm text-green-400">Classe A (80% da receita)</span>
            </div>
            <p className="text-white font-semibold">
              {dashboardData?.curvaAbc?.classA?.count || 3} produtos
            </p>
            <p className="text-xs text-slate-400">Produtos mais importantes - Requerem controle rigoroso</p>
            <p className="text-xs text-green-400 mt-1">
              {dashboardData?.curvaAbc?.classA?.revenue 
                ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dashboardData.curvaAbc.classA.revenue)
                : 'R$ 0,00'
              }
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-sm text-yellow-400">Classe B (15% da receita)</span>
            </div>
            <p className="text-white font-semibold">
              {dashboardData?.curvaAbc?.classB?.count || 2} produtos
            </p>
            <p className="text-xs text-slate-400">Produtos de importância média - Controle moderado</p>
            <p className="text-xs text-yellow-400 mt-1">
              {dashboardData?.curvaAbc?.classB?.revenue 
                ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dashboardData.curvaAbc.classB.revenue)
                : 'R$ 0,00'
              }
            </p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-red-400">Classe C (5% da receita)</span>
            </div>
            <p className="text-white font-semibold">
              {dashboardData?.curvaAbc?.classC?.count || 2} produtos
            </p>
            <p className="text-xs text-slate-400">Produtos de menor importância - Controle simples</p>
            <p className="text-xs text-red-400 mt-1">
              {dashboardData?.curvaAbc?.classC?.revenue 
                ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(dashboardData.curvaAbc.classC.revenue)
                : 'R$ 0,00'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
