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

### 2. Text Dump A (`text_dump_a`)

A production-grade, secure destruction algorithm for text-based files implementing Algorithm A with a three-phase process:

- **Phase 1**: Linguistic Pattern Destruction - Remove character/word/sentence patterns
- **Phase 2**: AES-256-CTR Cryptographic Overwrite - Multiple-pass cryptographic overwriting
- **Phase 3**: Multi-pass Verification & Cleanup - Verify erasure and cleanup resources

**Features:**
- Character-level transformations (homoglyph substitution, case randomization)
- Word-level destruction (boundary breaking, frequency flattening)
- Sentence-level scrambling (order inversion, punctuation breaking)
- AES-256-CTR with 3-7 passes depending on security level
- Streaming mode for large files (>1GB)
- Tamper-evident audit trails

## Usage

### Direct API Usage

**JSON Metadata Destruction:**
```rust
use wasm::{destroy_json_metadata, MetadataSecurityLevel, MetadataDestroyConfig};
use std::path::Path;

// Basic usage
let result = destroy_json_metadata(
    Path::new("sensitive.metadata.json"),
    MetadataSecurityLevel::High,
    None
)?;

// Advanced configuration
let config = MetadataDestroyConfig {
    overwrite_passes: Some(5),
    verify_writes: true,
    force: false,
    streaming_threshold: 100 * 1024 * 1024, // 100MB
    ..Default::default()
};

let result = destroy_json_metadata(
    Path::new("large_file.metadata.json"),
    MetadataSecurityLevel::High,
    Some(config)
)?;

println!("Destruction successful! HMAC: {}", result.tamper_evident_hmac.unwrap());
```

**Text File Destruction:**
```rust
use wasm::{LinguisticDestructionBuilder, TextSecurityLevel, LinguisticDepth, TextDestroyConfig};
use std::path::Path;

// Basic usage
let builder = LinguisticDestructionBuilder::new();
let result = builder.destroy_file(Path::new("sensitive.txt"))?;

// Advanced configuration
let config = TextDestroyConfig {
    security_level: TextSecurityLevel::High,
    linguistic_depth: LinguisticDepth::Deep,
    pass_count: Some(7),
    verify_hash_between_passes: true,
    streaming_threshold: 1024 * 1024 * 1024, // 1GB
    language_focus: Some("en".to_string()),
    ..Default::default()
};

let builder = LinguisticDestructionBuilder::with_config(config);
let result = builder.destroy_file(Path::new("large_text_file.log"))?;

println!("Text destruction successful! Pattern score reduced from {} to {}", 
    result.linguistic_metrics_before.pattern_score,
    result.linguistic_metrics_after.pattern_score);
```

### WASM Interface

**JSON Metadata Destruction:**
```javascript
import init, { MetadataDestructor, TextDestructor, get_available_algorithms, get_algorithm_info } from './wasm_pkg';

async function main() {
    await init();
    
    // Check available algorithms
    const algorithms = get_available_algorithms();
    console.log('Available algorithms:', algorithms); // ["metadata_dump", "text_dump_a"]
    
    // Get algorithm info
    const metadataInfo = get_algorithm_info('metadata_dump');
    console.log('Metadata algorithm info:', JSON.parse(metadataInfo));
    
    // Create metadata destructor
    const metadataConfig = {
        overwrite_passes: 3,
        verify_writes: true,
        force: false,
        max_retries: 3
    };
    
    const metadataDestructor = MetadataDestructor.with_config(JSON.stringify(metadataConfig));
    
    // Destroy a metadata file
    try {
        const report = metadataDestructor.destroy_file('/path/to/file.metadata.json', 2); // High security
        const result = JSON.parse(report);
        console.log('Metadata destruction completed:', result.success);
        console.log('HMAC:', result.tamper_evident_hmac);
    } catch (error) {
        console.error('Metadata destruction failed:', error);
    }
}
```

**Text File Destruction:**
```javascript
async function destroyTextFile() {
    await init();
    
    // Get text algorithm info
    const textInfo = get_algorithm_info('text_dump_a');
    console.log('Text algorithm info:', JSON.parse(textInfo));
    
    // Create text destructor
    const textConfig = {
        security_level: "High",
        linguistic_depth: "Deep",
        pass_count: 7,
        verify_hash_between_passes: true,
        language_focus: "en"
    };
    
    const textDestructor = TextDestructor.with_config(JSON.stringify(textConfig));
    
    // Configure specific settings
    textDestructor.set_security_level(2); // High
    textDestructor.set_linguistic_depth(1); // Deep
    textDestructor.set_verify_hash(true);
    
    // Destroy a text file
    try {
        const report = textDestructor.destroy_file('/path/to/sensitive.txt');
        const result = JSON.parse(report);
        console.log('Text destruction completed:', result.success);
        console.log('Pattern score before:', result.linguistic_metrics_before.pattern_score);
        console.log('Pattern score after:', result.linguistic_metrics_after.pattern_score);
        console.log('Passes executed:', result.passes_executed);
    } catch (error) {
        console.error('Text destruction failed:', error);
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
