import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  active?: boolean;
  description?: string;
}

interface NavigationProps {
  items: NavigationItem[];
  onItemClick?: (item: NavigationItem) => void;
  variant?: "sidebar" | "compact";
  collapsed?: boolean;
  className?: string;
}

const Navigation = React.forwardRef<HTMLDivElement, NavigationProps>(
  ({ items, onItemClick, variant = "sidebar", collapsed = false, className, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        className={cn(
          "flex flex-col space-y-2",
          variant === "sidebar" ? (collapsed ? "p-3" : "p-6") : "p-3",
          className
        )}
        {...props}
      >
        {items.map((item, index) => (
          <div
            key={item.name}
            className="relative"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <Button
              variant="ghost"
              onClick={() => onItemClick?.(item)}
              className={cn(
                "group relative flex w-full transition-all duration-300 overflow-hidden",
                collapsed 
                  ? "justify-center items-center px-3 py-3 rounded-xl" 
                  : variant === "sidebar" 
                    ? "justify-between items-center px-5 py-4 rounded-xl" 
                    : "justify-between items-center px-4 py-3 rounded-lg",
                item.active
                  ? "bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5 text-primary border border-primary/30 shadow-lg shadow-primary/10 hover:shadow-primary/20 hover:border-primary/40"
                  : "text-muted-foreground hover:text-foreground hover:bg-gradient-to-r hover:from-accent/40 hover:via-accent/20 hover:to-accent/10 border border-transparent hover:border-border/30 hover:shadow-lg hover:shadow-black/5"
              )}
            >
              {/* Background gradient effect */}
              <div
                className={cn(
                  "absolute inset-0 transition-all duration-500",
                  item.active
                    ? "bg-gradient-to-r from-primary/5 via-transparent to-primary/5"
                    : "bg-gradient-to-r from-transparent via-white/0 to-transparent group-hover:via-white/5"
                )}
              />
              
              {/* Animated border for active state */}
              {item.active && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-primary/80 to-primary rounded-r-full" />
              )}
              
              {collapsed ? (
                <div className="relative z-10 flex justify-center items-center">
                  <div
                    className={cn(
                      "flex justify-center items-center transition-all duration-300 relative",
                      "w-6 h-6",
                      item.active
                        ? "text-primary scale-110"
                        : "text-muted-foreground group-hover:text-foreground group-hover:scale-110"
                    )}
                    title={item.name}
                  >
                    <div
                      className={cn(
                        "absolute inset-0 rounded-lg transition-all duration-300",
                        item.active
                          ? "bg-primary/10 scale-150"
                          : "bg-transparent group-hover:bg-foreground/5 group-hover:scale-125"
                      )}
                    />
                    <div className="relative z-10">
                      {item.icon}
                    </div>
                  </div>
                  {item.badge && (
                    <div className="absolute -top-2 -right-2">
                      <span className="flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative z-10 flex items-center space-x-4 min-w-0">
                  <div
                    className={cn(
                      "flex justify-center items-center transition-all duration-300 relative",
                      variant === "sidebar" ? "w-6 h-6" : "w-5 h-5",
                      item.active
                        ? "text-primary scale-110"
                        : "text-muted-foreground group-hover:text-foreground group-hover:scale-110"
                    )}
                  >
                    <div
                      className={cn(
                        "absolute inset-0 rounded-lg transition-all duration-300",
                        item.active
                          ? "bg-primary/10 scale-150"
                          : "bg-transparent group-hover:bg-foreground/5 group-hover:scale-125"
                      )}
                    />
                    <div className="relative z-10">
                      {item.icon}
                    </div>
                  </div>
                  <div className="flex flex-col flex-1 items-start min-w-0">
                    <span
                      className={cn(
                        "truncate font-medium transition-all duration-300",
                        variant === "sidebar" ? "text-sm" : "text-xs",
                        item.active ? "font-semibold" : "group-hover:font-semibold"
                      )}
                    >
                      {item.name}
                    </span>
                    {item.description && variant === "sidebar" && (
                      <span className="text-muted-foreground/70 text-xs truncate font-normal group-hover:text-muted-foreground/90 transition-colors">
                        {item.description}
                      </span>
                    )}
                  </div>
                </div>
              )}
              
              {item.badge && !collapsed && (
                <div className="relative z-10">
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-full font-medium text-xs transition-all duration-300 ring-1",
                      item.active
                        ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/20 ring-primary/30"
                        : "bg-gradient-to-r from-muted to-muted/80 text-muted-foreground group-hover:from-primary/20 group-hover:to-primary/10 group-hover:text-primary group-hover:ring-primary/20 ring-border/50"
                    )}
                  >
                    {item.badge}
                  </span>
                </div>
              )}
              
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 group-hover:animate-pulse" />
            </Button>
          </div>
        ))}
      </nav>
    );
  }
);

Navigation.displayName = "Navigation";

export { Navigation };
export type { NavigationItem, NavigationProps };
