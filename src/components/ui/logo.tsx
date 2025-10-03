import { Zap } from "lucide-react";

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon';
  className?: string;
}

export function Logo({ size = 'md', variant = 'full', className = '' }: LogoProps) {
  const dimensions = {
    sm: { icon: 'h-6 w-6', text: 'text-lg', container: 'w-8 h-8' },
    md: { icon: 'h-7 w-7', text: 'text-xl', container: 'w-10 h-10' },
    lg: { icon: 'h-8 w-8', text: 'text-2xl', container: 'w-12 h-12' }
  };
  
  const IconComponent = () => (
    <div className={`${dimensions[size].container} bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg`}>
      <Zap className={`${dimensions[size].icon} text-slate-900`} />
    </div>
  );

  if (variant === 'icon') {
    return <IconComponent />;
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <IconComponent />
      <div>
        <h1 className={`${dimensions[size].text} font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent`}>
          Inova-Stock
        </h1>
        {size !== 'sm' && (
          <p className="text-xs text-slate-400">Sistema de Gestão</p>
        )}
      </div>
    </div>
  );
}