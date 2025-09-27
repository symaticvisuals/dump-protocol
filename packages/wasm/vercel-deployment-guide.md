# WASM Deployment Guide for Vercel

## Problem
The WASM encryption works locally but fails on Vercel, only changing filenames instead of encrypting data.

## Root Cause
The original implementation uses file system operations (`std::path::Path`) which don't work in serverless environments like Vercel.

## Solution
Use the new in-memory data processing functions instead of file-based operations.

## Updated API Usage

### ❌ Old Way (File-based - doesn't work on Vercel)
```javascript
import init, { TextDestructor } from './pkg/wasm.js';

await init();
const destructor = new TextDestructor();
const result = destructor.destroy_file('/path/to/file.txt'); // Fails on Vercel
```

### ✅ New Way (Memory-based - works everywhere)
```javascript
import init, { TextDestructor } from './pkg/wasm.js';

await init();
const destructor = new TextDestructor();

// Read file data into memory first
const fileData = new Uint8Array(await file.arrayBuffer());

// Use memory-based encryption
const encryptedData = destructor.encrypt_data(fileData);
const decryptedData = destructor.decrypt_data(encryptedData);
```

## Complete Example

```javascript
// Initialize WASM module
import init, { TextDestructor } from './pkg/wasm.js';

async function encryptFile(file) {
  // Initialize WASM
  await init();
  
  // Create destructor instance
  const destructor = new TextDestructor();
  
  try {
    // Read file into memory
    const fileData = new Uint8Array(await file.arrayBuffer());
    
    // Encrypt the data
    const encryptedData = destructor.encrypt_data(fileData);
    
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

async function decryptFile(encryptedFile) {
  await init();
  const destructor = new TextDestructor();
  
  try {
    const encryptedData = new Uint8Array(await encryptedFile.arrayBuffer());
    const decryptedData = destructor.decrypt_data(encryptedData);
    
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
```

## Vercel Configuration

### 1. Update `next.config.js`
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['wasm']
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
      };
    }
    
    // Handle WASM files
    config.experiments = {
      ...config.experiments,
      asyncWebAssembly: true,
    };
    
    return config;
  },
  // Ensure WASM files are served with correct MIME type
  async headers() {
    return [
      {
        source: '/_next/static/chunks/:path*.wasm',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/wasm',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

### 2. Update `vercel.json`
```json
{
  "functions": {
    "app/api/**/*.js": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*\\.wasm)",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/wasm"
        }
      ]
    }
  ]
}
```

## Available Functions

### TextDestructor Methods
- `encrypt_data(data: Uint8Array): Uint8Array` - Encrypt data using AES-256
- `decrypt_data(encryptedData: Uint8Array): Uint8Array` - Decrypt AES-256 encrypted data
- `destroy_data(data: Uint8Array): Uint8Array` - Apply destruction algorithms to data

### Configuration Methods
- `set_security_level(level: number)` - Set security level (0=Low, 1=Medium, 2=High)
- `set_linguistic_depth(depth: number)` - Set linguistic processing depth
- `set_overwrite_passes(passes: number)` - Set number of overwrite passes

## Testing

### Local Testing
```bash
cd packages/wasm
wasm-pack build --target web --out-dir pkg
```

### Vercel Testing
1. Deploy to Vercel
2. Check browser console for WASM loading errors
3. Verify MIME types are correct in Network tab
4. Test encryption/decryption functionality

## Troubleshooting

### Common Issues
1. **WASM not loading**: Check MIME type configuration
2. **File operations failing**: Use memory-based functions instead
3. **Random number generation**: Ensure `getrandom` feature is enabled
4. **Build errors**: Check Rust target and wasm-pack version

### Debug Steps
1. Check browser console for errors
2. Verify WASM file is being served correctly
3. Test with simple data first
4. Use browser dev tools to inspect network requests
