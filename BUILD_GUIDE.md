# 🚀 Build Guide - Secure Dump Universal

This guide covers all the build scripts and commands available in the main `package.json` for building WASM modules and the entire project.

## 📋 Prerequisites

### Required
- **Node.js**: >=20.0.0
- **pnpm**: 9.x (package manager)

### Optional (for WASM builds)
- **Rust**: Latest stable version
- **wasm-pack**: Latest version (`cargo install wasm-pack`)

> **Note**: If Rust/wasm-pack are not installed, the build will skip WASM compilation and use pre-built binaries or fallback implementations.

## 🎯 Quick Start

```bash
# Complete setup from scratch
pnpm run setup

# Development with WASM hot reload
pnpm run dev:wasm
```

## 📦 Available Scripts

### 🔧 Installation & Setup

| Command | Description |
|---------|-------------|
| `pnpm run install:all` | Install all dependencies (Node.js + Rust) |
| `pnpm run install:wasm-deps` | Check and install Rust/WASM dependencies |
| `pnpm run setup` | Complete setup: install + build everything |
| `pnpm run reset` | Clean everything and setup from scratch |

### 🏗️ Build Commands

| Command | Description |
|---------|-------------|
| `pnpm run build` | **Production build**: Build WASM + Web app |
| `pnpm run build:all` | Build WASM + shared-utils + copy to web |
| `pnpm run build:wasm` | Build WASM for web target |
| `pnpm run build:wasm:nodejs` | Build WASM for Node.js target |
| `pnpm run build:wasm:bundler` | Build WASM for bundler target |
| `pnpm run build:wasm:all` | Build WASM for all targets |
| `pnpm run build:shared` | Build shared-utils TypeScript |
| `pnpm run build:shared:safe` | Build shared-utils (continues on failure) |

### 📁 File Management

| Command | Description |
|---------|-------------|
| `pnpm run copy:wasm` | Copy WASM files to web app public directory |
| `pnpm run copy:wasm:web` | Copy WASM files specifically for web target |

### 🧪 Testing

| Command | Description |
|---------|-------------|
| `pnpm run test:wasm` | Run WASM tests in headless Firefox |
| `pnpm run test:all` | Run all tests (WASM + Web) |

### 🧹 Cleaning

| Command | Description |
|---------|-------------|
| `pnpm run clean` | Remove all node_modules and lock files |
| `pnpm run clean:wasm` | Remove WASM build artifacts |
| `pnpm run clean:build` | Remove all build artifacts |
| `pnpm run clean:all` | Complete cleanup (build + dependencies) |

### 🔄 Development

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start web development server |
| `pnpm run dev:wasm` | Build WASM + start web dev server |
| `pnpm run watch:wasm` | Watch WASM source files and rebuild on changes |

## 🛠️ Development Workflows

### 🚀 First Time Setup

```bash
# Clone the repository
git clone <repository-url>
cd dump-protocol

# Complete setup
pnpm run setup
```

### 💻 Daily Development

```bash
# Start development with WASM hot reload
pnpm run dev:wasm

# Or in separate terminals:
# Terminal 1: Watch WASM changes
pnpm run watch:wasm

# Terminal 2: Start web dev server
pnpm run dev
```

### 🏭 Production Build

```bash
# Build everything for production
pnpm run build

# Or step by step:
pnpm run build:all    # Build WASM + shared-utils + copy
pnpm run build        # Build web app
```

### 🔧 WASM Development

```bash
# Build WASM only
pnpm run build:wasm

# Build for all targets
pnpm run build:wasm:all

# Test WASM
pnpm run test:wasm

# Copy to web app
pnpm run copy:wasm
```

## 📂 Build Artifacts

### WASM Outputs
- `packages/wasm/pkg/` - Web target
- `packages/wasm/pkg-node/` - Node.js target  
- `packages/wasm/pkg-bundler/` - Bundler target
- `apps/web/public/wasm/` - Copied for web app

### Shared Utils
- `packages/shared-utils/dist/` - Compiled TypeScript

### Web App
- `apps/web/.next/` - Next.js build output

## 🚨 Troubleshooting

### WASM Build Issues

```bash
# Check Rust installation
rustc --version
wasm-pack --version

# Clean and rebuild
pnpm run clean:wasm
pnpm run build:wasm
```

### Dependency Issues

```bash
# Clean everything and reinstall
pnpm run reset
```

### Node.js Version Issues

```bash
# Check Node.js version (should be >=20.0.0)
node --version

# Update if needed
nvm install 20
nvm use 20
```

## 🔄 Hooks & Automation

### Automatic Hooks
- `postinstall`: Automatically checks WASM dependencies after install
- `prebuild`: Automatically builds WASM before web app build

### CI/CD Integration

```yaml
# Example GitHub Actions
- name: Setup
  run: pnpm run setup

- name: Build
  run: pnpm run build

- name: Test
  run: pnpm run test:all
```

## 📊 Build Performance

### Typical Build Times
- WASM build: ~5-10 seconds
- Shared-utils build: ~2-5 seconds
- Web app build: ~30-60 seconds
- Complete setup: ~1-2 minutes

### Optimization Tips
- Use `pnpm run dev:wasm` for development (includes hot reload)
- Use `pnpm run watch:wasm` to only rebuild WASM on changes
- Use `pnpm run build:wasm` instead of `build:wasm:all` if you only need web target

## 🎯 Algorithm-Specific Notes

### Current Algorithms
- `text_dump_a`: Linguistic pattern destruction
- `text_dump_b`: Character frequency flattening

### WASM Integration
- Algorithms are automatically built into WASM
- Dynamic algorithm selection via `AlgorithmSelector`
- Fallback randomness when Pyth Network unavailable

## 📝 Notes

- All scripts use `pnpm` as the package manager
- WASM builds target web by default for Vercel deployment
- Shared-utils build failures are non-blocking in `build:all`
- Node.js version requirement updated to `>=20.0.0` for compatibility
