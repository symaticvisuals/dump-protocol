// Example usage of the WASM encryption module
// This works both locally and on Vercel

import init, { TextDestructor } from './pkg/wasm.js';

// Initialize the WASM module
async function initWasm() {
  try {
    await init();
    console.log('WASM module initialized successfully');
    return true;
  } catch (error) {
    console.error('Failed to initialize WASM:', error);
    return false;
  }
}

// Encrypt file data (works in serverless environments)
async function encryptFileData(file) {
  const initialized = await initWasm();
  if (!initialized) {
    throw new Error('WASM initialization failed');
  }

  const destructor = new TextDestructor();
  
  try {
    // Read file into memory
    const fileData = new Uint8Array(await file.arrayBuffer());
    console.log(`Original file size: ${fileData.length} bytes`);
    
    // Encrypt the data
    const encryptedData = destructor.encrypt_data(fileData);
    console.log(`Encrypted data size: ${encryptedData.length} bytes`);
    
    // Create new file with encrypted content
    const encryptedFile = new File([encryptedData], `encrypted_${file.name}`, {
      type: 'application/octet-stream'
    });
    
    return encryptedFile;
  } catch (error) {
    console.error('Encryption failed:', error);
    throw error;
  }
}

// Decrypt file data
async function decryptFileData(encryptedFile) {
  const initialized = await initWasm();
  if (!initialized) {
    throw new Error('WASM initialization failed');
  }

  const destructor = new TextDestructor();
  
  try {
    const encryptedData = new Uint8Array(await encryptedFile.arrayBuffer());
    console.log(`Encrypted file size: ${encryptedData.length} bytes`);
    
    const decryptedData = destructor.decrypt_data(encryptedData);
    console.log(`Decrypted data size: ${decryptedData.length} bytes`);
    
    // Restore original filename
    const originalName = encryptedFile.name.replace('encrypted_', '');
    const decryptedFile = new File([decryptedData], originalName, {
      type: 'text/plain'
    });
    
    return decryptedFile;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw error;
  }
}

// Test with sample data
async function testEncryption() {
  const initialized = await initWasm();
  if (!initialized) return;

  const destructor = new TextDestructor();
  
  // Test data
  const originalText = "Hello, World! This is a test message for encryption.";
  const originalData = new TextEncoder().encode(originalText);
  
  console.log('Original text:', originalText);
  console.log('Original data length:', originalData.length);
  
  try {
    // Encrypt
    const encryptedData = destructor.encrypt_data(originalData);
    console.log('Encrypted data length:', encryptedData.length);
    console.log('Encrypted data (first 32 bytes):', Array.from(encryptedData.slice(0, 32)));
    
    // Decrypt
    const decryptedData = destructor.decrypt_data(encryptedData);
    const decryptedText = new TextDecoder().decode(decryptedData);
    
    console.log('Decrypted text:', decryptedText);
    console.log('Decryption successful:', originalText === decryptedText);
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Export functions for use in your application
export {
  initWasm,
  encryptFileData,
  decryptFileData,
  testEncryption
};

// Run test if this file is executed directly
if (typeof window !== 'undefined') {
  // Browser environment
  window.addEventListener('load', () => {
    console.log('Running WASM encryption test...');
    testEncryption();
  });
} else if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  // Node.js environment
  console.log('Running WASM encryption test in Node.js...');
  testEncryption();
}
