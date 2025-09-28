"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Wallet, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useWeb3AuthConnect,
  useWeb3AuthDisconnect,
  useWeb3AuthUser,
} from "@web3auth/modal/react";
import { useAccount } from "wagmi";

type WalletConnectButtonProps = {
  primaryText?: string;
  secondaryText?: string;
  theme?: "permanency";
  size?: "hero" | "md";
  icon?: "shield-check" | "wallet";
  className?: string;
  onClick?: () => void;
};

export function WalletConnectButton({
  primaryText = "Prove Permanent Deletion",
  secondaryText = "Connect wallet to start secure deletion",
  theme = "permanency",
  size = "hero",
  icon = "shield-check",
  className,
  onClick
}: WalletConnectButtonProps) {
  const router = useRouter();
  
  // Web3Auth hooks
  const {
    connect,
    isConnected,
    loading: connectLoading,
    error: connectError,
  } = useWeb3AuthConnect();
  
  const { disconnect } = useWeb3AuthDisconnect();
  const { userInfo } = useWeb3AuthUser();
  const { address } = useAccount();

  // Redirect to dashboard when connected
  useEffect(() => {
    if (isConnected && address) {
      router.push('/dashboard');
    }
  }, [isConnected, address, router]);

  const handleClick = async () => {
    if (isConnected) {
      // If already connected, go to dashboard
      router.push('/dashboard');
      return;
    }
    
    try {
      await connect();
      onClick?.();
    } catch (error) {
      console.error('Wallet connection failed:', error);
    }
  };

  const sizeClasses = {
    hero: "px-8 py-4 text-lg",
    md: "px-6 py-3 text-base"
  };

  const truncateAddress = (addr: string) =>
    addr?.length > 10 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;

  const getIcon = () => {
    if (connectLoading) return <Loader2 className="w-5 h-5 animate-spin" />;
    if (isConnected) return <CheckCircle className="w-5 h-5" />;
    if (connectError) return <AlertCircle className="w-5 h-5" />;
    
    return icon === "shield-check" ? 
      <ShieldCheck className="w-5 h-5" /> : 
      <Wallet className="w-5 h-5" />;
  };

  const getText = () => {
    if (connectLoading) return "Connecting...";
    if (isConnected && address) return `Connected • ${truncateAddress(address)}`;
    if (connectError) return "Connection Failed";
    return primaryText;
  };

  const getSubtext = () => {
    if (isConnected) return "Ready for secure deletion";
    if (connectError) return "Please try again";
    return secondaryText;
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={handleClick}
        disabled={connectLoading}
        className={cn(
          "relative flex items-center gap-3 font-semibold rounded-xl transition-all duration-300",
          "bg-gradient-to-r from-[var(--color-delete)] to-red-600 text-white",
          "hover:from-red-700 hover:to-red-800 hover:scale-105 hover:shadow-lg",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
          isConnected && "bg-gradient-to-r from-[var(--color-proof)] to-green-600 hover:from-green-700 hover:to-green-800",
          connectError && "bg-gradient-to-r from-orange-500 to-orange-600",
          sizeClasses[size],
          className
        )}
        data-analytics="wallet_connect"
      >
        {getIcon()}
        {getText()}
      </button>
      
      {secondaryText && (
        <p className={cn(
          "text-center text-muted-foreground transition-colors duration-300",
          size === "hero" ? "text-sm" : "text-xs",
          isConnected && "text-[var(--color-proof)]"
        )}>
          {getSubtext()}
        </p>
      )}
    </div>
  );
}