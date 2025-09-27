import { cn } from "@/lib/utils";
import { Flame, Link, Dice6, Shield, Zap, Globe } from "lucide-react";

const iconMap = {
  "flame": <Flame className="w-6 h-6" />,
  "link": <Link className="w-6 h-6" />,
  "dice-6": <Dice6 className="w-6 h-6" />,
  "shield": <Shield className="w-6 h-6" />,
  "zap": <Zap className="w-6 h-6" />,
  "globe": <Globe className="w-6 h-6" />
};

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  permanencyFactor: string;
  className?: string;
}

export function FeatureCard({ 
  icon, 
  title, 
  description, 
  permanencyFactor,
  className 
}: FeatureCardProps) {
  return (
    <div className={cn(
      "group relative bg-gradient-to-br from-card via-card/95 to-card/90",
      "border border-border/50 rounded-xl p-6 backdrop-blur-sm",
      "hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 hover:-translate-y-2",
      "hover:bg-gradient-to-br hover:from-card hover:via-card/98 hover:to-primary/5",
      "transition-all duration-500 ease-out",
      "focus-within:ring-2 focus-within:ring-primary/20",
      "before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-br",
      "before:from-transparent before:via-transparent before:to-primary/5",
      "before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-500",
      className
    )}>
      {/* Subtle background glow */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-transparent via-transparent to-muted/10 opacity-50" />
      
      {/* Content wrapper */}
      <div className="relative z-10">
        {/* Icon */}
        <div className="flex items-center justify-center w-14 h-14 mb-6 text-primary bg-gradient-to-br from-muted/40 to-muted/20 rounded-xl group-hover:from-primary/20 group-hover:to-primary/10 transition-all duration-500 border border-border/30 group-hover:border-primary/20">
          {iconMap[icon as keyof typeof iconMap] || icon}
        </div>
        
        {/* Content */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors duration-300">
            {title}
          </h3>
          
          <p className="text-muted-foreground text-sm leading-relaxed">
            {description}
          </p>
          
          {/* Permanency Factor Badge */}
          <div className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-gradient-to-r from-[var(--color-proof)]/10 to-[var(--color-proof)]/5 text-[var(--color-proof)] border border-[var(--color-proof)]/20 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 bg-[var(--color-proof)] rounded-full mr-2 animate-pulse"></span>
            {permanencyFactor}
          </div>
        </div>
      </div>
    </div>
  );
}