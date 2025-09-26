export const CONTRACT_ADDRESSES = {
  80001: { // Mumbai
    SECURE_DATA_DUMP: '0x0000000000000000000000000000000000000000', // Template address
    PYTH: '0x0000000000000000000000000000000000000000', // Template address
  },
  1337: { // Localhost
    SECURE_DATA_DUMP: '0x0000000000000000000000000000000000000000', // Template address
    PYTH: '0x0000000000000000000000000000000000000000', // Template address
  }
};

export const DEFAULT_CHAIN_ID = 80001; // Mumbai testnet

export const ENCRYPTION_CONFIG = {
  KEY_SIZE: 256,
  IV_SIZE: 128,
  ITERATIONS: 1000,
  ALGORITHM: 'AES-256-CBC'
};

export const UI_CONFIG = {
  TOAST_DURATION: 5000,
  DEBOUNCE_DELAY: 300,
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  SUPPORTED_FILE_TYPES: [
    'application/json',
    'text/plain',
    'text/csv',
    'application/pdf',
    'image/png',
    'image/jpeg'
  ]
};

export const ERROR_MESSAGES = {
  WALLET_NOT_CONNECTED: 'Please connect your wallet',
  UNSUPPORTED_NETWORK: 'Please switch to a supported network',
  INSUFFICIENT_BALANCE: 'Insufficient balance for this transaction',
  TRANSACTION_FAILED: 'Transaction failed. Please try again.',
  ENCRYPTION_FAILED: 'Failed to encrypt data',
  DECRYPTION_FAILED: 'Failed to decrypt data',
  FILE_TOO_LARGE: 'File size exceeds maximum limit',
  UNSUPPORTED_FILE_TYPE: 'Unsupported file type'
};