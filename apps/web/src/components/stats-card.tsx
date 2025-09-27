import * as React from "react";
import { cn } from "@/lib/utils";

interface StatsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  loading?: boolean;
}

const StatsCard = React.forwardRef<HTMLDivElement, StatsCardProps>(
  ({ className, title, value, description, icon, trend, loading = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group relative overflow-hidden rounded-2xl border border-border/50 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm p-6 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 hover:scale-[1.02]",
          className
        )}
        {...props}
      >
        {/* Background Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              {icon && (
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300">
                  {icon}
                </div>
              )}
              <h3 className="font-medium text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {title}
              </h3>
            </div>
            {trend && (
              <div className={cn(
                "flex items-center space-x-1 text-xs font-medium px-2 py-1 rounded-full",
                trend.isPositive 
                  ? "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30"
                  : "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30"
              )}>
                <svg 
                  className={cn(
                    "w-3 h-3",
                    trend.isPositive ? "rotate-0" : "rotate-180"
                  )} 
                  fill="currentColor" 
                  viewBox="0 0 20 20"
                >
                  <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
                <span>{Math.abs(trend.value)}%</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            {loading ? (
              <div className="space-y-2">
                <div className="h-8 bg-muted/50 rounded animate-pulse" />
                <div className="h-4 bg-muted/30 rounded animate-pulse w-2/3" />
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                  {value}
                </div>
                {description && (
                  <p className="text-sm text-muted-foreground/80 leading-relaxed">
                    {description}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }
);

StatsCard.displayName = "StatsCard";

export { StatsCard };
export type { StatsCardProps };