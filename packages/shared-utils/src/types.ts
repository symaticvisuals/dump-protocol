export interface DataDump {
  id: string;
  dataHash: string;
  submitter: string;
  timestamp: number;
  randomSeed: string;
  verified: boolean;
  metadataUri: string;
}

export interface EncryptionResult {
  encryptedData: string;
  key: string;
  iv: string;
  salt: string;
}

export interface WalletConnection {
  address: string;
  chainId: number;
  isConnected: boolean;
}

export interface ContractAddresses {
  secureDataDump: string;
  pyth: string;
}

export interface PythPriceData {
  id: string;
  price: string;
  conf: string;
  expo: number;
  publishTime: number;
}

export interface RandomnessRequest {
  requestId: string;
  dumpId: string;
  timestamp: number;
  fulfilled: boolean;
}