"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import {
  LayoutDashboard,
  Package,
  Users,
  Truck,
  Archive,
  FileText,
  CreditCard,
  BarChart3,
  Settings,
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Produtos",
    href: "/produtos",
    icon: Package,
  },
  {
    name: "Clientes",
    href: "/clientes",
    icon: Users,
  },
  {
    name: "Fornecedores",
    href: "/fornecedores",
    icon: Truck,
  },
  {
    name: "Estoque",
    href: "/estoque",
    icon: Archive,
  },
  {
    name: "Faturamento",
    href: "/faturamento",
    icon: FileText,
  },
  {
    name: "Financeiro",
    href: "/financeiro",
    icon: CreditCard,
  },
  {
    name: "Relatórios",
    href: "/relatorios",
    icon: BarChart3,
  },
  {
    name: "Configurações",
    href: "/configuracoes",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-72 flex-col bg-gradient-to-b from-slate-900/95 via-blue-900/90 to-slate-900/95 backdrop-blur-xl border-r border-slate-700/50">
      {/* Logo */}
      <div className="flex h-20 items-center px-6 border-b border-slate-700/50">
        <Logo size="md" variant="full" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-4 py-6">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 relative overflow-hidden",
                isActive
                  ? "bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 border border-amber-500/30 shadow-lg shadow-amber-500/10"
                  : "text-slate-300 hover:bg-gradient-to-r hover:from-blue-500/10 hover:to-slate-500/5 hover:text-white hover:border hover:border-blue-500/20"
              )}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-400 to-amber-600 rounded-r-full" />
              )}
              
              <div className={cn(
                "flex items-center justify-center w-8 h-8 rounded-lg mr-3 transition-all duration-300",
                isActive 
                  ? "bg-gradient-to-br from-amber-400/20 to-amber-600/10 text-amber-400" 
                  : "text-slate-400 group-hover:text-blue-400 group-hover:bg-blue-500/10"
              )}>
                <item.icon className="h-5 w-5" />
              </div>
              
              <span className="flex-1">{item.name}</span>
              
              {/* Hover effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -skew-x-12 translate-x-full group-hover:translate-x-[-200%]" />
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-4 border border-blue-500/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-white">AI</span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">IA Ativa</p>
              <p className="text-xs text-slate-400">Monitorando estoque</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}