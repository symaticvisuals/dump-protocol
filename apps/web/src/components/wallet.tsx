import {
  useWeb3AuthConnect,
  useWeb3AuthDisconnect,
  useWeb3AuthUser,
} from "@web3auth/modal/react";
import React from "react";
import { useRouter } from "next/navigation";
// IMP START - Blockchain Calls
import { useAccount } from "wagmi";
// IMP END - Blockchain Calls
import { Copy, ExternalLink, LogOut, User, Wallet } from "lucide-react";
import { Button } from "./button";

interface WalletProviderProps {
  collapsed?: boolean;
}

function WalletProvider({ collapsed = false }: WalletProviderProps) {
  const router = useRouter();
  
  // IMP START - Login
  const {
    connect,
    isConnected,
    loading: connectLoading,
    error: connectError,
  } = useWeb3AuthConnect();
  // IMP END - Login
  // IMP START - Logout
  const {
    disconnect,
    loading: disconnectLoading,
    error: disconnectError,
  } = useWeb3AuthDisconnect();
  // IMP END - Logout
  const { userInfo } = useWeb3AuthUser();
  // IMP START - Blockchain Calls
  const { address, connector } = useAccount();
  // IMP END - Blockchain Calls

  // Handle logout and redirect to home
  const handleDisconnect = async () => {
    try {
      await disconnect();
      router.push('/'); // Redirect to landing page on logout
    } catch (error) {
      console.error('Disconnect failed:', error);
    }
  };

  // Debug userInfo to see available properties
  React.useEffect(() => {
    if (userInfo) {
      console.log("Web3Auth userInfo:", userInfo);
      console.log("Available properties:", Object.keys(userInfo));
    }
  }, [userInfo]);

  // Get profile image from various possible properties
  const getProfileImage = (): string | null => {
    if (!userInfo) return null;
    const userInfoExtended = userInfo as Record<string, unknown>;
    const imageUrl =
      userInfo.profileImage ||
      userInfoExtended.picture ||
      userInfoExtended.avatar ||
      userInfoExtended.image ||
      userInfoExtended.profile_image ||
      userInfoExtended.avatarUrl ||
      null;

    console.log("getProfileImage returning:", imageUrl);
    return typeof imageUrl === "string" ? imageUrl : null;
  };

  const truncateAddress = (addr: string) =>
    addr?.length > 10 ? `${addr.slice(0, 6)}…${addr.slice(-4)}` : addr;

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const loggedInView = collapsed ? (
    // Collapsed view - minimal display
    <div className="flex flex-col items-center space-y-2">
      {/* Profile Image or Wallet Icon */}
      <div
        className="relative"
        title={userInfo?.email || userInfo?.name || "Connected"}
      >
        {getProfileImage() ? (
          <>
            <img
              src={getProfileImage() || ""}
              alt="Profile"
              crossOrigin="anonymous"
              className="shadow-lg rounded-full ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-background w-10 h-10"
              onLoad={() =>
                console.log(
                  "Profile image loaded successfully in collapsed view"
                )
              }
              onError={(e) => {
                console.log("Profile image failed to load:", getProfileImage());
                (e.target as HTMLImageElement).style.display = "none";
                const fallback = (e.target as HTMLImageElement)
                  .nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = "flex";
              }}
            />
            <div className="hidden justify-center items-center bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/20 shadow-lg rounded-full ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-background w-10 h-10">
              <User className="w-5 h-5 text-white" />
            </div>
          </>
        ) : (
          <div className="flex justify-center items-center bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/20 shadow-lg rounded-full ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-background w-10 h-10">
            <User className="w-5 h-5 text-white" />
          </div>
        )}

        {/* Status indicator */}
        <div className="-right-1 -bottom-1 absolute bg-emerald-500 border-2 border-background rounded-full w-4 h-4 animate-pulse" />
      </div>

      {/* Disconnect button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDisconnect}
        disabled={disconnectLoading}
        className="hover:bg-destructive/10 p-2 rounded-lg hover:text-destructive"
        title={disconnectLoading ? "Disconnecting..." : "Disconnect Wallet"}
      >
        <LogOut className="w-4 h-4" />
      </Button>

      {disconnectError && (
        <div
          className="bg-red-500 rounded-full w-2 h-2 animate-pulse"
          title={disconnectError.message}
        />
      )}
    </div>
  ) : (
    // Expanded view - full display
    <div className="space-y-4">
      {/* Connected Account Card */}
      <div className="bg-gradient-to-r from-emerald-50 dark:from-emerald-900/20 to-emerald-100 dark:to-emerald-900/10 p-4 border border-emerald-200 dark:border-emerald-800/30 rounded-xl">
        <div className="space-y-4">
          {/* User Profile Section */}
          <div className="flex items-center gap-3">
            {getProfileImage() ? (
              <>
                <img
                  src={getProfileImage() || ""}
                  alt="Profile"
                  crossOrigin="anonymous"
                  className="shadow-lg rounded-full ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-background w-12 h-12"
                  onLoad={() =>
                    console.log(
                      "Profile image loaded successfully in expanded view"
                    )
                  }
                  onError={(e) => {
                    console.log(
                      "Profile image failed to load in expanded view:",
                      getProfileImage()
                    );
                    (e.target as HTMLImageElement).style.display = "none";
                    const fallback = (e.target as HTMLImageElement)
                      .nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = "flex";
                  }}
                />
                <div className="hidden justify-center items-center bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/20 shadow-lg rounded-full ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-background w-12 h-12">
                  <User className="w-6 h-6 text-white" />
                </div>
              </>
            ) : (
              <div className="flex justify-center items-center bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/20 shadow-lg rounded-full ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-background w-12 h-12">
                <User className="w-6 h-6 text-white" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-emerald-900 dark:text-emerald-100 text-sm">
                {userInfo?.email || userInfo?.name || "Web3 User"}
              </h3>
              <p className="text-emerald-700 dark:text-emerald-300 text-xs">
                {(userInfo as Record<string, unknown>)?.verifier
                  ? `Authenticated via ${
                      (userInfo as Record<string, unknown>).verifier
                    }`
                  : "Web3 Authenticated"}
              </p>
            </div>
            <div className="flex justify-center items-center bg-emerald-500 rounded-full w-3 h-3 animate-pulse" />
          </div>

          {/* Wallet Details Section */}
          <div className="bg-emerald-100/50 dark:bg-emerald-800/20 p-3 border border-emerald-200/50 dark:border-emerald-700/30 rounded-lg">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="font-medium text-emerald-800 dark:text-emerald-200 text-xs">
                  {connector?.name || "Web3 Wallet"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <code className="bg-emerald-200/50 dark:bg-emerald-800/30 px-2 py-1 rounded font-mono text-emerald-800 dark:text-emerald-200 text-xs">
                  {truncateAddress(address || "")}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-emerald-200/50 dark:hover:bg-emerald-700/30 p-1 w-6 h-6"
                  onClick={() => copyToClipboard(address || "")}
                >
                  <Copy className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Disconnect Action */}
      <Button
        variant="outline"
        size="sm"
        onClick={handleDisconnect}
        disabled={disconnectLoading}
        className="flex justify-center items-center gap-2 hover:bg-destructive/10 hover:border-destructive/30 w-full hover:text-destructive"
      >
        <LogOut className="w-4 h-4" />
        <span className="text-xs">
          {disconnectLoading ? "Disconnecting..." : "Disconnect Wallet"}
        </span>
      </Button>

      {disconnectError && (
        <div className="bg-destructive/10 p-3 border border-destructive/20 rounded-lg">
          <p className="text-destructive text-xs">{disconnectError.message}</p>
        </div>
      )}
    </div>
  );

  const notLoggedInView = collapsed ? (
    // Collapsed view - minimal connect button
    <div className="flex flex-col items-center space-y-2">
      <div className="flex justify-center items-center bg-gradient-to-br from-primary/20 to-primary/10 rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-background w-10 h-10">
        <Wallet className="w-5 h-5 text-primary" />
      </div>

      <Button
        onClick={() => connect()}
        disabled={connectLoading}
        size="sm"
        className="bg-gradient-to-r from-primary hover:from-primary/90 to-primary/90 hover:to-primary p-2 rounded-lg text-primary-foreground"
        title={connectLoading ? "Connecting..." : "Connect Wallet"}
      >
        {connectLoading ? (
          <div className="border-2 border-white/30 border-t-white rounded-full w-4 h-4 animate-spin" />
        ) : (
          <Wallet className="w-4 h-4" />
        )}
      </Button>

      {connectError && (
        <div
          className="bg-red-500 rounded-full w-2 h-2 animate-pulse"
          title={connectError.message}
        />
      )}
    </div>
  ) : (
    // Expanded view - full connect interface
    <div className="space-y-4">
      {/* Connect Wallet Section */}
      <div className="space-y-4 bg-gradient-to-r from-muted/40 via-muted/30 to-muted/20 backdrop-blur-sm p-6 border border-border/20 rounded-xl text-center">
        <div className="flex justify-center">
          <div className="flex justify-center items-center bg-gradient-to-br from-primary/20 to-primary/10 rounded-full w-16 h-16">
            <Wallet className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold text-lg">Connect Your Wallet</h3>
          <p className="text-muted-foreground text-sm">
            Connect your Web3 wallet to start using SecureDump&apos;s encrypted
            storage features
          </p>
        </div>

        <Button
          onClick={() => connect()}
          disabled={connectLoading}
          className="group relative bg-gradient-to-r from-primary hover:from-primary/90 to-primary/90 hover:to-primary hover:shadow-lg hover:shadow-primary/20 px-8 py-3 rounded-xl overflow-hidden font-medium text-primary-foreground hover:scale-105 transition-all duration-300"
        >
          <span className="z-10 relative flex items-center gap-3">
            {connectLoading ? (
              <>
                <div className="border-2 border-white/30 border-t-white rounded-full w-4 h-4 animate-spin" />
                <span>Connecting...</span>
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5" />
                <span>Connect Wallet</span>
              </>
            )}
          </span>
          {!connectLoading && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          )}
        </Button>

        {connectError && (
          <div className="bg-destructive/10 p-3 border border-destructive/20 rounded-lg">
            <p className="text-destructive text-sm">{connectError.message}</p>
          </div>
        )}
      </div>

      {/* Web3Auth Info */}
      <div className="bg-gradient-to-r from-blue-50 dark:from-blue-900/20 to-blue-100 dark:to-blue-900/10 p-4 border border-blue-200 dark:border-blue-800/30 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="flex justify-center items-center bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg w-8 h-8">
            <ExternalLink className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 text-sm">
              Powered by Web3Auth
            </h4>
            <p className="text-blue-700 dark:text-blue-300 text-xs">
              Secure, non-custodial wallet authentication
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full">{isConnected ? loggedInView : notLoggedInView}</div>
  );
}

export default WalletProvider;
