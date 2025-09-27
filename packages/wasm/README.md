# WASM Secure Data Processing Library

A modular collection of secure data processing algorithms designed for production use with comprehensive audit trails and security features.

## Architecture

The library is organized into a modular architecture that supports multiple algorithms:

```
src/
├── lib.rs                      # Main library interface and WASM bindings
└── algorithms/
    ├── mod.rs                  # Algorithm registry and common traits
    └── metadata_dump.rs        # JSON metadata destruction algorithm
```

## Available Algorithms

### 1. Metadata Dump (`metadata_dump`)

A production-grade, secure destruction algorithm for `.metadata.json` files implementing a five-phase process:

- **Phase 0**: Preflight & Safety Checks
- **Phase 1**: JSON Structural Mapping  
- **Phase 2**: Targeted Metadata Corruption
- **Phase 3**: JSON Format Validation Breaking
- **Phase 4**: Cryptographic Sanitization (3-pass overwrite)
- **Phase 5**: Resource Cleanup

## Usage

### Direct API Usage

```rust
use wasm::{destroy_json_metadata, SecurityLevel, DestroyConfig};
use std::path::Path;

// Basic usage
let result = destroy_json_metadata(
    Path::new("sensitive.metadata.json"),
    SecurityLevel::High,
    None
)?;

// Advanced configuration
let config = DestroyConfig {
    overwrite_passes: Some(5),
    verify_writes: true,
    force: false,
    streaming_threshold: 100 * 1024 * 1024, // 100MB
    ..Default::default()
};

let result = destroy_json_metadata(
    Path::new("large_file.metadata.json"),
    SecurityLevel::High,
    Some(config)
)?;

println!("Destruction successful! HMAC: {}", result.tamper_evident_hmac.unwrap());
```

### WASM Interface

```javascript
import init, { MetadataDestructor, get_available_algorithms, get_algorithm_info } from './wasm_pkg';

async function main() {
    await init();
    
    // Check available algorithms
    const algorithms = get_available_algorithms();
    console.log('Available algorithms:', algorithms);
    
    // Get algorithm info
    const info = get_algorithm_info('metadata_dump');
    console.log('Algorithm info:', JSON.parse(info));
    
    // Create destructor with custom config
    const config = {
        overwrite_passes: 3,
        verify_writes: true,
        force: false,
        max_retries: 3
    };
    
    const destructor = MetadataDestructor.with_config(JSON.stringify(config));
    
    // Destroy a file
    try {
        const report = destructor.destroy_file('/path/to/file.metadata.json', 2); // High security
        const result = JSON.parse(report);
        console.log('Destruction completed:', result.success);
        console.log('HMAC:', result.tamper_evident_hmac);
    } catch (error) {
        console.error('Destruction failed:', error);
    }
}
```

### Using the Algorithm Trait System

```rust
use wasm::algorithms::{SecureAlgorithm, metadata_dump::MetadataDumpAlgorithm};
use std::path::Path;

// Execute using the trait
let config = DestroyConfig::default();
let result = MetadataDumpAlgorithm::execute(
    Path::new("file.metadata.json"),
    config
)?;

// Get algorithm information
let info = MetadataDumpAlgorithm::get_info();
println!("Algorithm: {} v{}", info.name, info.version);

// Validate configuration
MetadataDumpAlgorithm::validate_config(&config)?;
```

## Security Features

- **Tamper-evident audit trails**: HMAC-secured action logs
- **Ephemeral secret management**: Keys zeroized after use  
- **No data leakage**: Destroyed content never appears in logs
- **Platform risk detection**: Warns about SSD, COW filesystems, cloud storage
- **Multi-level security**: Low/Medium/High with increasing forensic resistance
- **Streaming support**: Handles large files with bounded memory usage

## Building

```bash
# Standard Rust build
cargo build --release

# WASM build (requires wasm-pack)
wasm-pack build --target web --release

# Run tests
cargo test
```

## Adding New Algorithms

To add a new algorithm to the library:

1. Create a new file in `src/algorithms/` (e.g., `secure_shred.rs`)
2. Implement the `SecureAlgorithm` trait
3. Add the module to `src/algorithms/mod.rs`
4. Update the algorithm registry in `mod.rs`
5. Add WASM bindings in `src/lib.rs` if needed

Example algorithm structure:

```rust
// src/algorithms/secure_shred.rs
use super::{SecureAlgorithm, AlgorithmInfo};
use std::path::Path;

pub struct SecureShredAlgorithm;

impl SecureAlgorithm for SecureShredAlgorithm {
    type Config = ShredConfig;
    type Report = ShredReport;
    type Error = ShredError;
    
    fn execute(file_path: &Path, config: Self::Config) -> Result<Self::Report, Self::Error> {
        // Implementation here
    }
    
    fn get_info() -> AlgorithmInfo {
        AlgorithmInfo {
            name: "secure_shred".to_string(),
            version: "1.0.0".to_string(),
            description: "Multi-pass file shredding algorithm".to_string(),
            supported_file_types: vec!["*".to_string()],
            security_levels: vec!["Low".to_string(), "Medium".to_string(), "High".to_string()],
            features: vec!["Multi-pass overwriting".to_string()],
        }
    }
    
    fn validate_config(config: &Self::Config) -> Result<(), Self::Error> {
        // Validation logic
        Ok(())
    }
}
```

## License

This library is designed for secure data processing applications and should be used in compliance with applicable data protection regulations.
