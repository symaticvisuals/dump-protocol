# 🗂️ Dump Protocol - Secure File Destruction Platform

A comprehensive platform for cryptographically verifiable file destruction with blockchain verification, zero-knowledge proofs, and secure multi-algorithm encryption.

## 🚀 Features

### 🔐 **Secure File Processing**
- **Multi-Algorithm Encryption**: Dynamic selection between Text Dump A, Text Dump B, and Sharding algorithms
- **AES-256 Encryption**: Industry-standard encryption with secure key generation
- **Metadata Extraction**: Automatic file metadata processing with FFmpeg integration
- **Secure File Sharding**: 10-shard file splitting with cryptographic recombination

### 🌐 **Blockchain Integration**
- **Pyth Network Entropy**: True randomness from Pyth Network deployed on **Monad Testnet** to select the algorithm making it much harder to reverse engineer and construct back.
- **Smart Contract Verification**: Ethereum-compatible contracts for process verification
- **zkVerify Integration**: Zero-knowledge proof verification on zkVerify blockchain
- **Circom Circuits**: Custom ZK circuits for cryptographic proof generation

### 🎯 **Zero-Knowledge Proofs**
- **Groth16 Protocol**: Production-ready zk-SNARK proof system
- **Circuit Verification**: Complete file destruction process verification
- **Blockchain Finalization**: Proofs verified and stored on zkVerify testnet
- **Local & Remote Verification**: Both local snarkjs and blockchain verification

### 🖥️ **Modern Web Interface**
- **Next.js 15**: Latest React framework with App Router
- **Real-time Processing**: Live updates during file processing
- **Drag & Drop Upload**: Intuitive file upload interface
- **Process Visualization**: Step-by-step destruction process display

## 📦 Project Structure

```
dump-protocol/
├── apps/
│   └── web/                    # Next.js web application
│       ├── src/
│       │   ├── components/     # React components
│       │   ├── hooks/          # Custom React hooks
│       │   └── lib/            # Utility libraries
│       └── public/             # Static assets
├── packages/
│   ├── wasm/                   # Rust WebAssembly crypto library
│   │   └── src/
│   │       ├── algorithms/     # Encryption algorithms
│   │       └── lib.rs          # WASM bindings
│   ├── circuit/                # Zero-knowledge circuits
│   │   ├── dump.circom         # Main ZK circuit
│   │   ├── dump-verifier.ts    # Proof verification script
│   │   └── build/              # Compiled circuit artifacts
│   ├── shared-utils/           # Shared utilities and types
│   └── contracts/              # Smart contracts (Foundry)
│       └── src/
│           └── Entropy.sol     # Pyth entropy contract
└── contracts/                  # Legacy contracts
```

## 🛠 Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/) (v8+)
- [Rust](https://rustup.rs/) (latest stable)
- [Circom](https://docs.circom.io/getting-started/installation/) (v2.1.6+)
- [snarkjs](https://github.com/iden3/snarkjs) (for proof generation)

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd dump-protocol

# Install all dependencies
pnpm install

# Build WASM packages
pnpm run build:wasm

# Build shared utilities
pnpm run build:shared
```

### 2. Environment Setup

Create `.env.local` in `apps/web/`:

```bash
# zkVerify API Configuration
ZKVERIFY_API_KEY=your_zkverify_api_key_here
NEXT_PUBLIC_ZKVERIFY_API_KEY=your_zkverify_api_key_here

# Blockchain Configuration
NEXT_PUBLIC_MONAD_RPC_URL=https://testnet-rpc.monad.xyz
NEXT_PUBLIC_PYTH_CONTRACT_ADDRESS=0x...  # Deployed on Monad testnet

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Circuit Setup (First Time)

```bash
cd packages/circuit

# Compile the circuit
circom dump.circom --r1cs --wasm --sym -o build

# Download powers of tau (one-time setup)
wget https://hermez.s3-eu-west-1.amazonaws.com/powersOfTau28_hez_final_14.ptau

# Generate trusted setup
snarkjs groth16 setup build/dump.r1cs powersOfTau28_hez_final_14.ptau dump_0000.zkey

# Generate verification key
snarkjs zkey export verificationkey dump_0000.zkey verification_key.json
```

### 4. Start Development

```bash
# Start the development server
pnpm dev

# The application will be available at http://localhost:3000
```

## 🔧 Development Commands

### General Commands
```bash
pnpm dev                       # Start web development server
pnpm build                     # Build all packages
pnpm lint                      # Lint code
pnpm clean                     # Clean build artifacts
```

### WASM Development
```bash
pnpm build:wasm               # Build all WASM packages
pnpm test:wasm                # Test WASM functionality
```

### Circuit Development
```bash
cd packages/circuit

# Generate witness from input
npm run dump:witness

# Generate proof
npm run dump:prove

# Verify proof locally
npm run dump:verify

# Verify proof on zkVerify
npm run dump:zkverify

# Complete workflow
npm run dump:workflow

# Full process (witness + proof + verification)
npm run dump:full
```

### Smart Contracts
```bash
cd contracts

# Compile contracts
forge build

# Run tests
forge test

# Deploy to testnet
forge script script/Deploy.s.sol --rpc-url $RPC_URL --private-key $PRIVATE_KEY --broadcast
```

## 🏗 Architecture Overview

### 🎯 **File Processing Pipeline**

1. **Upload & Metadata Extraction**
   - File upload with drag & drop interface
   - Automatic metadata extraction using FFmpeg
   - File size and type validation

2. **Algorithm Selection**
   - Dynamic algorithm selection using Pyth Network randomness
   - Fallback to secure pseudorandom if Pyth unavailable
   - Support for Text Dump A, Text Dump B, and Sharding algorithms

3. **Secure Processing**
   - Multi-stage encryption with AES-256
   - File sharding into 10 encrypted pieces (Sharding algorithm)
   - Cryptographic hash chain generation

4. **Zero-Knowledge Proof Generation**
   - Witness generation from processing data
   - Groth16 proof creation using snarkjs
   - Circuit validation of entire destruction process

5. **Blockchain Verification**
   - Local proof verification using snarkjs
   - Remote verification on zkVerify blockchain
   - Transaction finalization and storage

### 🔐 **Encryption Algorithms**

#### **Text Dump A**
- Simple XOR-based encryption with key rotation
- Suitable for text files and small data

#### **Text Dump B**
- Enhanced XOR with multiple key layers
- Improved security for sensitive text data

#### **Sharding Algorithm**
- Splits files into exactly 10 encrypted shards
- Cryptographic recombination in random order
- Guarantees different output than original
- Memory-efficient streaming for large files

### 🧮 **Zero-Knowledge Circuit**

The `dump.circom` circuit verifies:

- **Timing Validation**: Process completed within time limits
- **Process Integrity**: Hash chain verification
- **Metadata Destruction**: Proof of metadata modification
- **Encryption Verification**: Confirmation of encryption process
- **Sharding Verification**: Shard creation and recombination
- **Algorithm Execution**: Proof of destruction algorithm execution

### 🌐 **Blockchain Integration**

#### **Pyth Network (Monad Testnet)**
- Deployed entropy contract for true randomness
- Algorithm selection based on verifiable random values
- Fallback mechanism for network unavailability

#### **zkVerify Integration**
- Groth16 proof submission to zkVerify relayer
- Optimistic verification for fast feedback
- Blockchain finalization for permanent record

## 🧪 Testing

### Frontend Testing
```bash
pnpm --filter web test
```

### WASM Testing
```bash
cd packages/wasm
cargo test
```

### Circuit Testing
```bash
cd packages/circuit
npm run dump:workflow input.json
```

### Contract Testing
```bash
cd contracts
forge test -vvv
```

## 🚀 Production Deployment

### 1. Build for Production

```bash
# Build all packages
pnpm build

# Build optimized WASM
pnpm build:wasm

# Verify circuit setup
cd packages/circuit && npm run dump:verify
```

### 2. Deploy Smart Contracts

```bash
# Deploy to mainnet
cd contracts
forge script script/Deploy.s.sol --rpc-url $MAINNET_RPC --private-key $PRIVATE_KEY --broadcast --verify
```

### 3. Deploy Frontend

```bash
# Build web app
pnpm --filter web build

# Deploy to Vercel
vercel --prod
```

## 🔍 **Verification & Transparency**

### **For Judges and Auditors**

The application demonstrates **secure file encryption** with **verifiable destruction**:

1. **Download Verification**: Files are downloaded in their **encrypted state**, proving the encryption is working
2. **Zero-Knowledge Proofs**: Complete cryptographic proofs of the destruction process
3. **Blockchain Records**: Immutable records on zkVerify blockchain
4. **Open Source**: All code is available for audit and verification

### **Testing the Encryption**

1. Upload any file through the web interface
2. Process it using any of the three algorithms
3. Download the result - it will be **encrypted/destroyed**
4. Verify the zero-knowledge proof on zkVerify blockchain

## ⚠️ Security Considerations

### 🔒 **Production Readiness**
- ✅ **AES-256 Encryption**: Production-grade encryption
- ✅ **Secure Random Generation**: Cryptographically secure randomness
- ✅ **Zero-Knowledge Proofs**: Mathematically verified destruction
- ✅ **Blockchain Verification**: Immutable proof records

### 🛡 **Additional Security Measures**
- Input validation and sanitization
- Memory-safe Rust implementation
- Secure key derivation and management
- Protection against timing attacks

## 📚 API Documentation

### WASM Functions

```typescript
// Load WASM module
const wasm = await loadWasmModule();

// Select algorithm dynamically
const algorithm = await selectAlgorithm();

// Process file with selected algorithm
const result = await processWithAlgorithm(file, algorithm);
```

### Circuit Verification

```typescript
// Generate and verify proof
const verifier = new DumpCircuitVerifier();
const result = await verifier.completeWorkflow("input.json");

// Verify on zkVerify blockchain
const zkResult = await verifier.verifyWithZkVerify(proof, publicSignals);
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Pyth Network** for verifiable randomness on Monad testnet
- **zkVerify** for zero-knowledge proof verification
- **Circom** and **snarkjs** for ZK circuit development
- **Next.js** and **Vercel** for the web platform
- **Rust** and **WebAssembly** for high-performance cryptography

## 📞 Support

For questions and support:

- Create an [Issue](https://github.com/yourusername/dump-protocol/issues)
- Check the circuit documentation in `packages/circuit/`
- Review the WASM implementation in `packages/wasm/`

---

**🔐 Cryptographically Verifiable File Destruction with Zero-Knowledge Proofs**

*Demonstrating secure encryption - files are downloaded in encrypted state for verification*