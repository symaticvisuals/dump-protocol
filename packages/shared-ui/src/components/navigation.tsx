import * as React from "react";
import { cn } from "../utils";

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  active?: boolean;
}

interface NavigationProps {
  items: NavigationItem[];
  onItemClick?: (item: NavigationItem) => void;
}

const Navigation = React.forwardRef<HTMLDivElement, NavigationProps>(
  ({ items, onItemClick, ...props }, ref) => {
    return (
      <nav 
        ref={ref}
        className="flex flex-col space-y-1 p-4"
        {...props}
      >
        {items.map((item, index) => (
          <button
            key={item.name}
            onClick={() => onItemClick?.(item)}
            className={cn(
              "flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group",
              item.active
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
            )}
          >
            <div className="flex items-center space-x-3">
              <div className={cn(
                "flex items-center justify-center w-5 h-5 transition-transform duration-200",
                item.active ? "scale-110" : "group-hover:scale-105"
              )}>
                {item.icon}
              </div>
              <span>{item.name}</span>
            </div>
            {item.badge && (
              <span className={cn(
                "px-2 py-1 text-xs font-semibold rounded-full",
                item.active
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-primary/10 text-primary"
              )}>
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>
    );
  }
);

Navigation.displayName = "Navigation";

export { Navigation };
export type { NavigationItem, NavigationProps };