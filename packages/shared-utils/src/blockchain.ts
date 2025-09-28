import { ethers } from 'ethers';

export interface NetworkConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  blockExplorer: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

export const SUPPORTED_NETWORKS: Record<number, NetworkConfig> = {
  10143: {
    chainId: 10143,
    name: 'Monad Testnet',
    rpcUrl: 'https://10143.rpc.thirdweb.com',
    blockExplorer: 'https://testnet.monadexplorer.com',
    nativeCurrency: {
      name: 'MON',
      symbol: 'MON',
      decimals: 18
    }
  },
  80001: {
    chainId: 80001,
    name: 'Polygon Mumbai Testnet',
    rpcUrl: 'https://rpc-mumbai.maticvigil.com',
    blockExplorer: 'https://mumbai.polygonscan.com',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    }
  },
  1337: {
    chainId: 1337,
    name: 'Localhost',
    rpcUrl: 'http://127.0.0.1:8545',
    blockExplorer: '',
    nativeCurrency: {
      name: 'ETH',
      symbol: 'ETH',
      decimals: 18
    }
  }
};

export class BlockchainUtils {
  /**
   * Template function to connect to a wallet
   * @returns Ethereum provider and signer
   */
  static async connectWallet(): Promise<{
    provider: ethers.BrowserProvider;
    signer: ethers.JsonRpcSigner;
    address: string;
  } | null> {
    try {
      if (typeof window === 'undefined' || !window.ethereum) {
        throw new Error('MetaMask not installed');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      return { provider, signer, address };
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      return null;
    }
  }

  /**
   * Template function to get network information
   * @param provider Ethereum provider
   * @returns Network configuration
   */
  static async getNetworkInfo(provider: ethers.Provider): Promise<NetworkConfig | null> {
    try {
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);
      return SUPPORTED_NETWORKS[chainId] || null;
    } catch (error) {
      console.error('Failed to get network info:', error);
      return null;
    }
  }

  /**
   * Template function to switch network
   * @param chainId Target chain ID
   */
  static async switchNetwork(chainId: number): Promise<boolean> {
    try {
      if (typeof window === 'undefined' || !window.ethereum) {
        return false;
      }

      const network = SUPPORTED_NETWORKS[chainId];
      if (!network) {
        throw new Error('Unsupported network');
      }

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      });

      return true;
    } catch (error: any) {
      // If network doesn't exist, add it
      if (error.code === 4902) {
        return await this.addNetwork(chainId);
      }
      console.error('Failed to switch network:', error);
      return false;
    }
  }

  /**
   * Template function to add a new network to wallet
   * @param chainId Chain ID to add
   */
  static async addNetwork(chainId: number): Promise<boolean> {
    try {
      if (typeof window === 'undefined' || !window.ethereum) {
        return false;
      }

      const network = SUPPORTED_NETWORKS[chainId];
      if (!network) {
        throw new Error('Unsupported network');
      }

      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: `0x${chainId.toString(16)}`,
          chainName: network.name,
          rpcUrls: [network.rpcUrl],
          blockExplorerUrls: network.blockExplorer ? [network.blockExplorer] : [],
          nativeCurrency: network.nativeCurrency,
        }],
      });

      return true;
    } catch (error) {
      console.error('Failed to add network:', error);
      return false;
    }
  }

  /**
   * Template function to format addresses
   * @param address Ethereum address
   * @param chars Number of characters to show (default: 4)
   * @returns Formatted address
   */
  static formatAddress(address: string, chars: number = 4): string {
    if (!ethers.isAddress(address)) {
      return address;
    }
    return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
  }

  /**
   * Template function to format token amounts
   * @param amount Token amount in wei
   * @param decimals Token decimals (default: 18)
   * @param precision Display precision (default: 4)
   * @returns Formatted amount string
   */
  static formatTokenAmount(
    amount: bigint | string,
    decimals: number = 18,
    precision: number = 4
  ): string {
    const formatted = ethers.formatUnits(amount, decimals);
    const num = parseFloat(formatted);
    return num.toFixed(precision).replace(/\.?0+$/, '');
  }
}