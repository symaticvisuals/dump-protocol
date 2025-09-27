#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Paths
const wasmPkgDir = path.join(__dirname, '../../../packages/wasm/pkg');
const publicWasmDir = path.join(__dirname, '../public/wasm');

// Ensure public/wasm directory exists
if (!fs.existsSync(publicWasmDir)) {
  fs.mkdirSync(publicWasmDir, { recursive: true });
}

// Copy all files from wasm/pkg to public/wasm
try {
  const files = fs.readdirSync(wasmPkgDir);
  
  for (const file of files) {
    const srcPath = path.join(wasmPkgDir, file);
    const destPath = path.join(publicWasmDir, file);
    
    if (fs.statSync(srcPath).isFile()) {
      fs.copyFileSync(srcPath, destPath);
      console.log(`✅ Copied ${file}`);
    }
  }
  
  console.log(`🎉 Successfully copied WASM files to public/wasm/`);
} catch (error) {
  console.error('❌ Failed to copy WASM files:', error);
  process.exit(1);
}
