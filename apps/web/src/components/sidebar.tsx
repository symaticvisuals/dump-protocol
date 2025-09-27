import * as React from "react";
import { cn } from "@/lib/utils";
import WalletProvider from "./wallet";
import { ChevronLeft, Shield, Sparkles } from "lucide-react";

interface WalletControls {
  status: "disconnected" | "connecting" | "connected" | "error";
  address?: string;
  chainName?: string;
  onConnect: () => void;
  onDisconnect?: () => void;
}

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  collapsed?: boolean;
  onToggle?: () => void;
  expandedWidthClass?: string;
  collapsedWidthClass?: string;
  walletControls?: WalletControls;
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
      walletControls,
      ...props
    },
    ref
  ) => {
    const truncateAddress = (addr: string) =>
      addr.length > 10 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col bg-gradient-to-b from-card/80 via-card/60 to-card/40 backdrop-blur-xl border-r border-border/30 overflow-hidden transition-all duration-500 ease-in-out shadow-xl shadow-black/5",
          collapsed ? collapsedWidthClass : expandedWidthClass,
          className
        )}
        {...props}
      >
        {/* Decorative background patterns */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        {/* Header */}
        <div className="relative flex justify-between items-center p-6 border-b border-border/30 bg-gradient-to-r from-background/50 to-background/30 backdrop-blur-sm">
          {!collapsed && (
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="flex justify-center items-center bg-gradient-to-br from-primary via-primary/90 to-primary/70 shadow-2xl shadow-primary/25 rounded-xl w-12 h-12 ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                  <Shield className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full animate-pulse">
                  <Sparkles className="w-3 h-3 text-white m-0.5" />
                </div>
              </div>
              <div className="space-y-1">
                <h1 className="font-bold text-xl bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  SecureDump
                </h1>
                <p className="text-muted-foreground/80 text-xs font-medium tracking-wide">
                  Universal Platform
                </p>
              </div>
            </div>
          )}
          
          {collapsed && (
            <div className="flex justify-center w-full">
              <div className="relative">
                <div className="flex justify-center items-center bg-gradient-to-br from-primary via-primary/90 to-primary/70 shadow-2xl shadow-primary/25 rounded-xl w-10 h-10 ring-2 ring-primary/20">
                  <Shield className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full animate-pulse">
                  <div className="w-1.5 h-1.5 bg-white rounded-full m-0.75" />
                </div>
              </div>
            </div>
          )}
          
          <button
            onClick={onToggle}
            className="group relative hover:bg-accent/50 p-2.5 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/20"
          >
            <ChevronLeft
              className={cn(
                "w-5 h-5 text-muted-foreground group-hover:text-foreground transition-all duration-300",
                collapsed ? "rotate-180" : ""
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto">{children}</div>

        {/* Sidebar Footer */}
        <div className="relative p-6 border-t border-border/30 bg-gradient-to-r from-background/30 to-background/20 backdrop-blur-sm">
          {walletControls ? (
            <div className="relative bg-gradient-to-r from-muted/40 via-muted/30 to-muted/20 backdrop-blur-sm border border-border/20 px-4 py-4 rounded-2xl shadow-lg shadow-black/5 overflow-hidden">
              {/* Subtle background animation */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse pointer-events-none" />
              
              <div className="relative flex items-center justify-between">
                <div className="flex items-center space-x-4 min-w-0">
                  <div className="relative">
                    <div
                      className={cn(
                        "flex justify-center items-center rounded-full w-10 h-10 ring-2 ring-offset-2 ring-offset-background transition-all duration-300",
                        walletControls.status === "connected"
                          ? "bg-gradient-to-br from-emerald-500 to-emerald-600 ring-emerald-500/30 shadow-lg shadow-emerald-500/20"
                          : walletControls.status === "connecting"
                          ? "bg-gradient-to-br from-yellow-500 to-yellow-600 ring-yellow-500/30 shadow-lg shadow-yellow-500/20"
                          : walletControls.status === "error"
                          ? "bg-gradient-to-br from-red-500 to-red-600 ring-red-500/30 shadow-lg shadow-red-500/20"
                          : "bg-gradient-to-br from-muted-foreground/20 to-muted-foreground/30 ring-muted/30"
                      )}
                    >
                      <div
                        className={cn(
                          "rounded-full w-3 h-3",
                          walletControls.status === "connected"
                            ? "bg-white animate-pulse"
                            : walletControls.status === "connecting"
                            ? "bg-white/90 animate-spin"
                            : walletControls.status === "error"
                            ? "bg-white/90"
                            : "bg-muted-foreground/60"
                        )}
                      />
                    </div>
                  </div>
                  {!collapsed && (
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="font-semibold text-sm truncate">
                        {walletControls.status === "connected"
                          ? truncateAddress(walletControls.address || "")
                          : walletControls.status === "connecting"
                          ? "Connecting…"
                          : walletControls.status === "error"
                          ? "Connection Error"
                          : "Wallet Disconnected"}
                      </p>
                      <p className="text-muted-foreground/80 text-xs truncate font-medium">
                        {walletControls.status === "connected"
                          ? walletControls.chainName || ""
                          : walletControls.status === "error"
                          ? "Try again"
                          : ""}
                      </p>
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <div>
                    {walletControls.status === "connected" ? (
                      <button
                        onClick={walletControls.onDisconnect}
                        className="group relative text-xs bg-gradient-to-r from-destructive to-destructive/90 hover:from-destructive/90 hover:to-destructive text-destructive-foreground px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-destructive/20 overflow-hidden"
                      >
                        <span className="relative z-10">Disconnect</span>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </button>
                    ) : (
                      <button
                        onClick={walletControls.onConnect}
                        className="group relative text-xs bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20 overflow-hidden"
                      >
                        <span className="relative z-10">Connect Wallet</span>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <WalletProvider collapsed={collapsed} />
          )}
        </div>
      </div>
    );
  }
);

Sidebar.displayName = "Sidebar";

export { Sidebar };
export type { WalletControls };
