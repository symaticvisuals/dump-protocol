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
  className?: string;
}

const Navigation = React.forwardRef<HTMLDivElement, NavigationProps>(
  ({ items, onItemClick, variant = "sidebar", className, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        className={cn(
          "flex flex-col space-y-1",
          variant === "sidebar" ? "p-4" : "p-2",
          className
        )}
        {...props}
      >
        {items.map((item) => (
          <Button
            key={item.name}
            variant="ghost"
            onClick={() => onItemClick?.(item)}
            className={cn(
              "group flex justify-between items-center rounded-lg w-full transition-all",
              variant === "sidebar" ? "px-4 py-3" : "px-3 py-2",
              item.active
                ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50 border border-transparent"
            )}
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div
                className={cn(
                  "flex justify-center items-center transition-all duration-200",
                  variant === "sidebar" ? "w-5 h-5" : "w-4 h-4",
                  item.active
                    ? "text-primary scale-110"
                    : "text-muted-foreground group-hover:text-foreground group-hover:scale-105"
                )}
              >
                {item.icon}
              </div>
              <div className="flex flex-col flex-1 items-start min-w-0">
                <span className="truncate">{item.name}</span>
                {item.description && variant === "sidebar" && (
                  <span className="text-muted-foreground text-xs truncate">
                    {item.description}
                  </span>
                )}
              </div>
            </div>
            {item.badge && (
              <span
                className={cn(
                  "px-2 py-1 rounded-full font-medium text-xs",
                  item.active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}
              >
                {item.badge}
              </span>
            )}
          </Button>
        ))}
      </nav>
    );
  }
);

Navigation.displayName = "Navigation";

export { Navigation };
export type { NavigationItem, NavigationProps };
