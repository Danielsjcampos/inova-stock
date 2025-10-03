"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  BarChart3,
  Package,
  TrendingUp,
  Zap,
  Shield,
  Clock,
  Users,
  DollarSign,
  Activity,
  CheckCircle,
  PlayCircle,
} from "lucide-react";

// Componente de gráfico animado
function AnimatedChart() {
  const [data, setData] = useState([20, 35, 45, 30, 55, 40, 65, 50, 75, 60, 85, 70]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => prev.map(val => Math.max(10, Math.min(90, val + (Math.random() - 0.5) * 20))));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-32 flex items-end gap-1 justify-center">
      {data.map((value, index) => (
        <div
          key={index}
          className="w-4 bg-gradient-to-t from-amber-500 to-amber-300 rounded-t transition-all duration-1000 ease-in-out"
          style={{ height: `${value}%` }}
        />
      ))}
    </div>
  );
}

// Componente de métricas em tempo real
function LiveMetrics() {
  const [metrics, setMetrics] = useState({
    vendas: 1247,
    estoque: 98.5,
    pedidos: 23,
    lucro: 15.8
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        vendas: prev.vendas + Math.floor(Math.random() * 5),
        estoque: Math.max(95, Math.min(100, prev.estoque + (Math.random() - 0.5) * 2)),
        pedidos: prev.pedidos + Math.floor(Math.random() * 3),
        lucro: Math.max(10, Math.min(20, prev.lucro + (Math.random() - 0.5) * 1))
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 rounded-xl p-4 border border-green-500/20">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="h-4 w-4 text-green-400" />
          <span className="text-xs text-green-300">Vendas Hoje</span>
        </div>
        <div className="text-2xl font-bold text-white">{metrics.vendas.toLocaleString()}</div>
      </div>
      
      <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-xl p-4 border border-blue-500/20">
        <div className="flex items-center gap-2 mb-2">
          <Package className="h-4 w-4 text-blue-400" />
          <span className="text-xs text-blue-300">Precisão Estoque</span>
        </div>
        <div className="text-2xl font-bold text-white">{metrics.estoque.toFixed(1)}%</div>
      </div>
      
      <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/10 rounded-xl p-4 border border-purple-500/20">
        <div className="flex items-center gap-2 mb-2">
          <Activity className="h-4 w-4 text-purple-400" />
          <span className="text-xs text-purple-300">Pedidos Ativos</span>
        </div>
        <div className="text-2xl font-bold text-white">{metrics.pedidos}</div>
      </div>
      
      <div className="bg-gradient-to-br from-amber-500/20 to-amber-600/10 rounded-xl p-4 border border-amber-500/20">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="h-4 w-4 text-amber-400" />
          <span className="text-xs text-amber-300">Margem</span>
        </div>
        <div className="text-2xl font-bold text-white">{metrics.lucro.toFixed(1)}%</div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="bg-slate-950 text-slate-100 overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-slate-800/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center">
                <Package className="h-6 w-6 text-slate-900" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
                Inova-Stock
              </h1>
            </div>
            
            <nav className="hidden md:flex items-center gap-8">
              <Link href="#recursos" className="text-slate-300 hover:text-amber-400 transition-colors">
                Recursos
              </Link>
              <Link href="#beneficios" className="text-slate-300 hover:text-amber-400 transition-colors">
                Benefícios
              </Link>
              <Link href="#demo" className="text-slate-300 hover:text-amber-400 transition-colors">
                Demo
              </Link>
              <Link href="#contato" className="text-slate-300 hover:text-amber-400 transition-colors">
                Contato
              </Link>
            </nav>

            <Link
              href="/dashboard"
              className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 px-6 py-2 rounded-lg font-semibold hover:from-amber-400 hover:to-amber-500 transition-all duration-300 shadow-lg hover:shadow-amber-500/25 hover:scale-105"
            >
              Entrar
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={`space-y-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
              <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-2 text-sm">
                <Zap className="h-4 w-4 text-amber-400" />
                <span className="text-amber-300">Controle de Estoque Inteligente</span>
              </div>
              
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Estoque
                </span>
                <br />
                <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
                  Inteligente
                </span>
                <br />
                <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  em Tempo Real
                </span>
              </h1>
              
              <p className="text-xl text-slate-300 leading-relaxed max-w-xl">
                Revolucione seu varejo com controle de estoque automatizado, 
                análises preditivas e dashboards em tempo real com o Inova-Stock. 
                <span className="text-amber-400 font-semibold">Aumente sua eficiência em 300%</span>.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/dashboard"
                  className="group bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 px-8 py-4 rounded-xl font-semibold hover:from-amber-400 hover:to-amber-500 transition-all duration-300 shadow-xl hover:shadow-amber-500/25 hover:scale-105 flex items-center justify-center gap-2"
                >
                  Começar Agora
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                
                <button className="group border border-slate-600 text-slate-300 px-8 py-4 rounded-xl font-semibold hover:border-amber-500 hover:text-amber-400 transition-all duration-300 flex items-center justify-center gap-2">
                  <PlayCircle className="h-5 w-5" />
                  Ver Demo
                </button>
              </div>
              
              <div className="flex items-center gap-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">99.8%</div>
                  <div className="text-sm text-slate-400">Precisão</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">2.5s</div>
                  <div className="text-sm text-slate-400">Resposta</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">24/7</div>
                  <div className="text-sm text-slate-400">Monitoramento</div>
                </div>
              </div>
            </div>
            
            {/* Dashboard Preview */}
            <div className={`relative ${isVisible ? 'animate-fade-in-right' : 'opacity-0'}`}>
              <div className="bg-gradient-to-br from-slate-900/50 to-slate-800/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="text-sm text-slate-400">Dashboard - Tempo Real</div>
                  <div className="ml-auto flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400">Online</span>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div className="bg-slate-800/50 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">Vendas em Tempo Real</h3>
                    <AnimatedChart />
                  </div>
                  
                  <LiveMetrics />
                </div>
              </div>
              
              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold animate-bounce">
                +15% hoje
              </div>
              <div className="absolute -bottom-4 -left-4 bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-semibold animate-pulse">
                Estoque OK
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="recursos" className="py-20 bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Controle Total do Seu Estoque
            </h2>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              Tecnologia de ponta para varejistas modernos que querem eficiência, 
              precisão e crescimento acelerado.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Automação Inteligente",
                description: "Reposição automática baseada em IA, alertas preditivos e otimização de compras em tempo real.",
                color: "from-yellow-500 to-orange-500"
              },
              {
                icon: BarChart3,
                title: "Analytics Avançado",
                description: "Dashboards interativos, relatórios personalizados e insights acionáveis para decisões rápidas.",
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: Shield,
                title: "Segurança Enterprise",
                description: "Criptografia de ponta, backups automáticos e controle de acesso granular.",
                color: "from-green-500 to-emerald-500"
              },
              {
                icon: Clock,
                title: "Tempo Real",
                description: "Sincronização instantânea entre lojas, atualizações em tempo real e notificações imediatas.",
                color: "from-purple-500 to-pink-500"
              },
              {
                icon: Users,
                title: "Multi-usuário",
                description: "Colaboração em equipe, permissões personalizadas e histórico completo de ações.",
                color: "from-indigo-500 to-blue-500"
              },
              {
                icon: TrendingUp,
                title: "Crescimento Escalável",
                description: "Suporte para milhões de produtos, múltiplas lojas e integração com qualquer sistema.",
                color: "from-red-500 to-pink-500"
              }
            ].map((feature, index) => (
              <div
                key={index}
                className="group bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 hover:border-amber-500/50 transition-all duration-300 hover:scale-105"
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-300 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="beneficios" className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-6">
                Resultados que Transformam Seu Negócio
              </h2>
              <div className="space-y-6">
                {[
                  {
                    title: "Redução de 85% em Rupturas de Estoque",
                    description: "IA preditiva antecipa demandas e otimiza reposição automaticamente."
                  },
                  {
                    title: "Aumento de 300% na Eficiência Operacional",
                    description: "Automação completa elimina tarefas manuais e erros humanos."
                  },
                  {
                    title: "ROI de 400% no Primeiro Ano",
                    description: "Economia em custos operacionais e aumento nas vendas."
                  },
                  {
                    title: "Decisões 10x Mais Rápidas",
                    description: "Dashboards em tempo real com insights acionáveis instantâneos."
                  }
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="w-6 h-6 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-2">{benefit.title}</h3>
                      <p className="text-slate-300">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 p-8">
                <h3 className="text-2xl font-bold text-white mb-6 text-center">
                  Impacto Imediato
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold bg-gradient-to-r from-green-400 to-green-600 bg-clip-text text-transparent mb-2">
                      -85%
                    </div>
                    <div className="text-sm text-slate-400">Rupturas</div>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent mb-2">
                      +300%
                    </div>
                    <div className="text-sm text-slate-400">Eficiência</div>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent mb-2">
                      400%
                    </div>
                    <div className="text-sm text-slate-400">ROI</div>
                  </div>
                  <div className="text-center">
                    <div className="text-4xl font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent mb-2">
                      10x
                    </div>
                    <div className="text-sm text-slate-400">Velocidade</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500/10 to-amber-600/10 border-y border-amber-500/20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Pronto para Revolucionar Seu Estoque?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Junte-se a milhares de varejistas que já transformaram seus negócios com o Inova-Stock.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 px-8 py-4 rounded-xl font-semibold hover:from-amber-400 hover:to-amber-500 transition-all duration-300 shadow-xl hover:shadow-amber-500/25 hover:scale-105"
            >
              Começar Gratuitamente
            </Link>
            <button className="border border-amber-500 text-amber-400 px-8 py-4 rounded-xl font-semibold hover:bg-amber-500 hover:text-slate-900 transition-all duration-300">
              Agendar Demonstração
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center">
                <Package className="h-5 w-5 text-slate-900" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
                Inova-Stock
              </span>
            </div>
            <div className="text-slate-400 text-sm">
              © 2024 Inova-Stock. Todos os direitos reservados.
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-right {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }
        
        .animate-fade-in-right {
          animation: fade-in-right 0.8s ease-out 0.2s both;
        }
      `}</style>
    </div>
  );
}