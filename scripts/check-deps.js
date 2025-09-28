#!/usr/bin/env node

/**
 * Dependency Checker Script
 * Checks for required tools and provides installation instructions
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function checkCommand(command, name) {
  try {
    execSync(`which ${command}`, { stdio: 'ignore' });
    console.log(`✅ ${name} is installed`);
    return true;
  } catch (error) {
    console.log(`❌ ${name} is not installed`);
    return false;
  }
}

function checkRustAndCargo() {
  const rustInstalled = checkCommand('rustc', 'Rust');
  const cargoInstalled = checkCommand('cargo', 'Cargo');
  
  if (!rustInstalled || !cargoInstalled) {
    console.log('\n📦 To install Rust and Cargo:');
    console.log('   curl --proto "=https" --tlsv1.2 -sSf https://sh.rustup.rs | sh');
    console.log('   source ~/.cargo/env');
    return false;
  }
  return true;
}

function checkWasmPack() {
  const wasmPackInstalled = checkCommand('wasm-pack', 'wasm-pack');
  
  if (!wasmPackInstalled) {
    console.log('\n📦 To install wasm-pack:');
    console.log('   cargo install wasm-pack');
    return false;
  }
  return true;
}

function checkWasmTarget() {
  try {
    const output = execSync('rustup target list --installed', { encoding: 'utf8' });
    const hasWasmTarget = output.includes('wasm32-unknown-unknown');
    
    if (hasWasmTarget) {
      console.log('✅ WASM target is installed');
      return true;
    } else {
      console.log('❌ WASM target is not installed');
      console.log('\n📦 To install WASM target:');
      console.log('   rustup target add wasm32-unknown-unknown');
      return false;
    }
  } catch (error) {
    console.log('⚠️  Could not check WASM target');
    return false;
  }
}

function main() {
  console.log('🔍 Checking dependencies for WASM build...\n');
  
  let allGood = true;
  
  // Check Node.js
  console.log(`✅ Node.js ${process.version} is installed`);
  
  // Check pnpm
  const pnpmInstalled = checkCommand('pnpm', 'pnpm');
  if (!pnpmInstalled) {
    console.log('\n📦 To install pnpm:');
    console.log('   npm install -g pnpm');
    allGood = false;
  }
  
  // Check Rust ecosystem
  const rustOk = checkRustAndCargo();
  if (rustOk) {
    const wasmPackOk = checkWasmPack();
    const wasmTargetOk = checkWasmTarget();
    allGood = allGood && wasmPackOk && wasmTargetOk;
  } else {
    allGood = false;
  }
  
  console.log('\n' + '='.repeat(50));
  
  if (allGood) {
    console.log('🎉 All dependencies are installed! You can build WASM modules.');
  } else {
    console.log('⚠️  Some dependencies are missing. WASM builds will be skipped.');
    console.log('   The web app will still work, but without WASM encryption.');
    console.log('\n💡 To enable WASM builds, install the missing dependencies above.');
  }
  
  console.log('='.repeat(50));
  
  // Don't exit with error - just warn
  process.exit(0);
}

if (require.main === module) {
  main();
}
