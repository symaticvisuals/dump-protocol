import CryptoJS from 'crypto-js';

export interface EncryptedData {
  data: string;
  iv: string;
  salt: string;
}

export class CryptoUtils {
  /**
   * Template function to encrypt data using AES
   * @param data Data to encrypt
   * @param password Password for encryption
   * @returns Encrypted data object
   */
  static encryptData(data: string, password: string): EncryptedData {
    const salt = CryptoJS.lib.WordArray.random(256/8);
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: 256/32,
      iterations: 1000
    });
    
    const iv = CryptoJS.lib.WordArray.random(128/8);
    const encrypted = CryptoJS.AES.encrypt(data, key, { 
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return {
      data: encrypted.toString(),
      iv: iv.toString(),
      salt: salt.toString()
    };
  }

  /**
   * Template function to decrypt data using AES
   * @param encryptedData Encrypted data object
   * @param password Password for decryption
   * @returns Decrypted string
   */
  static decryptData(encryptedData: EncryptedData, password: string): string {
    const salt = CryptoJS.enc.Hex.parse(encryptedData.salt);
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: 256/32,
      iterations: 1000
    });
    
    const iv = CryptoJS.enc.Hex.parse(encryptedData.iv);
    const decrypted = CryptoJS.AES.decrypt(encryptedData.data, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    
    return decrypted.toString(CryptoJS.enc.Utf8);
  }

  /**
   * Generate a cryptographic hash of data
   * @param data Data to hash
   * @returns SHA256 hash
   */
  static hashData(data: string): string {
    return CryptoJS.SHA256(data).toString();
  }

  /**
   * Generate a secure random key
   * @param length Key length in bytes (default: 32)
   * @returns Random key as hex string
   */
  static generateSecureKey(length: number = 32): string {
    return CryptoJS.lib.WordArray.random(length).toString();
  }

  /**
   * Verify data integrity using hash comparison
   * @param data Original data
   * @param hash Expected hash
   * @returns True if data matches hash
   */
  static verifyDataIntegrity(data: string, hash: string): boolean {
    const computedHash = this.hashData(data);
    return computedHash === hash;
  }
}