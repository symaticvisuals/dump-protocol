import * as React from "react";
import { cn } from "../utils";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  collapsed?: boolean;
  onToggle?: () => void;
  expandedWidthClass?: string;
  collapsedWidthClass?: string;
}

const Sidebar = React.forwardRef<HTMLDivElement, SidebarProps>(
  (
    {
      className,
      children,
      collapsed = false,
      onToggle,
      expandedWidthClass = "w-80",
      collapsedWidthClass = "w-24",
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col bg-card/50 backdrop-blur-sm border-r border-border/50 overflow-hidden transition-all duration-300 ease-out",
          collapsed ? collapsedWidthClass : expandedWidthClass,
          className
        )}
        {...props}
      >
        <div className="flex justify-between items-center p-4 border-b border-border/50">
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="flex justify-center items-center bg-gradient-to-br from-primary to-primary/80 shadow-lg rounded-lg w-8 h-8">
                <svg
                  className="w-5 h-5 text-primary-foreground"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="font-bold text-lg">SecureDump</h1>
                <p className="text-muted-foreground text-xs">
                  Universal Platform
                </p>
              </div>
            </div>
          )}
          <button
            onClick={onToggle}
            className="hover:bg-accent p-2 rounded-lg transition-colors"
          >
            <svg
              className={cn(
                "w-4 h-4 text-muted-foreground transition-transform duration-200",
                collapsed ? "rotate-180" : ""
              )}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
              />
            </svg>
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto">{children}</div>

        {/* Sidebar Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-border/50">
            <div className="flex items-center space-x-3 bg-muted/30 p-3 rounded-xl">
              <div className="flex justify-center items-center bg-gradient-to-br from-green-400 to-green-600 rounded-full w-8 h-8">
                <div className="bg-white rounded-full w-2 h-2 animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">Connected</p>
                <p className="text-muted-foreground text-xs">Mumbai Testnet</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

Sidebar.displayName = "Sidebar";

export { Sidebar };
