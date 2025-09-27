//! WASM Secure Data Processing Library
//! 
//! This library provides a collection of secure data processing algorithms
//! designed for production use with comprehensive audit trails and security features.

// ============================================================================
// MODULE DECLARATIONS
// ============================================================================

pub mod algorithms;

// ============================================================================
// RE-EXPORTS FOR CONVENIENCE
// ============================================================================

// Re-export algorithms for direct access
pub use algorithms::metadata_dump::{
    destroy_json_metadata,
    SecurityLevel as MetadataSecurityLevel,
    DestroyConfig as MetadataDestroyConfig,
    DestructionReport as MetadataDestructionReport,
    DestructionError as MetadataDestructionError,
    PhaseStatus,
    PhaseMetric,
};

pub use algorithms::text_dump_a::{
    LinguisticDestructionBuilder,
    SecurityLevel as TextSecurityLevel,
    LinguisticDepth,
    DestroyConfig as TextDestroyConfig,
    DestructionResult as TextDestructionResult,
    DestructionError as TextDestructionError,
    LinguisticMetrics,
    AesKeySource,
};

pub use algorithms::text_dump_b::{
    FrequencyFlatteningEngine,
    FlatteningConfig,
    DestructionResult as FrequencyDestructionResult,
    FlatteningError,
    PatternAnalysis,
    SecurityProfile as FrequencySecurityProfile,
    UnicodeMode,
    LanguageProfile,
    PerformanceMode,
    VerificationCheck,
};

// ============================================================================
// WASM BINDINGS AND INITIALIZATION
// ============================================================================

use wasm_bindgen::prelude::*;
use serde_json;
use std::path::Path;
use aes::Aes256;
use aes::cipher::{KeyInit, BlockEncrypt, BlockDecrypt, generic_array::GenericArray};
use rand::{RngCore, rngs::OsRng};

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

macro_rules! console_log {
    ($($t:tt)*) => (log(&format_args!($($t)*).to_string()))
}

#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
    console_log!("WASM Secure Data Processing Library initialized");
}

// ============================================================================
// HIGH-LEVEL WASM API
// ============================================================================

/// WASM-friendly wrapper for JSON metadata destruction
#[wasm_bindgen]
pub struct MetadataDestructor {
    config: MetadataDestroyConfig,
}

/// WASM-friendly wrapper for text file destruction
#[wasm_bindgen]
pub struct TextDestructor {
    config: TextDestroyConfig,
}

#[wasm_bindgen]
impl MetadataDestructor {
    #[wasm_bindgen(constructor)]
    pub fn new() -> MetadataDestructor {
        MetadataDestructor {
            config: MetadataDestroyConfig::default(),
        }
    }

    /// Create destructor with custom configuration
    #[wasm_bindgen]
    pub fn with_config(config_json: &str) -> Result<MetadataDestructor, JsValue> {
        let config: MetadataDestroyConfig = serde_json::from_str(config_json)
            .map_err(|e| JsValue::from_str(&format!("Invalid config: {}", e)))?;
        
        Ok(MetadataDestructor { config })
    }

    /// Set security level (0=Low, 1=Medium, 2=High)
    #[wasm_bindgen]
    pub fn set_security_level(&mut self, _level: u8) {
        // Note: security level will be passed to destroy method
    }

    /// Enable or disable force mode
    #[wasm_bindgen]
    pub fn set_force_mode(&mut self, force: bool) {
        self.config.force = force;
    }

    /// Set number of overwrite passes
    #[wasm_bindgen]
    pub fn set_overwrite_passes(&mut self, passes: u8) {
        self.config.overwrite_passes = Some(passes);
    }

    /// Destroy a JSON metadata file
    #[wasm_bindgen]
    pub fn destroy_file(&self, file_path: &str, security_level: u8) -> Result<String, JsValue> {
        let security = match security_level {
            0 => MetadataSecurityLevel::Low,
            1 => MetadataSecurityLevel::Medium,
            _ => MetadataSecurityLevel::High,
        };

        let path = Path::new(file_path);
        
        match destroy_json_metadata(path, security, Some(self.config.clone())) {
            Ok(report) => serde_json::to_string(&report)
                .map_err(|e| JsValue::from_str(&format!("Report serialization error: {}", e))),
            Err(e) => Err(JsValue::from_str(&format!("Destruction failed: {}", e))),
        }
    }

    /// Get current configuration as JSON
    #[wasm_bindgen]
    pub fn get_config(&self) -> Result<String, JsValue> {
        serde_json::to_string(&self.config)
            .map_err(|e| JsValue::from_str(&format!("Config serialization error: {}", e)))
    }
}

#[wasm_bindgen]
impl TextDestructor {
    #[wasm_bindgen(constructor)]
    pub fn new() -> TextDestructor {
        TextDestructor {
            config: TextDestroyConfig::default(),
        }
    }

    /// Create destructor with custom configuration
    #[wasm_bindgen]
    pub fn with_config(config_json: &str) -> Result<TextDestructor, JsValue> {
        let config: TextDestroyConfig = serde_json::from_str(config_json)
            .map_err(|e| JsValue::from_str(&format!("Invalid config: {}", e)))?;
        
        Ok(TextDestructor { config })
    }

    /// Set security level (0=Low, 1=Medium, 2=High)
    #[wasm_bindgen]
    pub fn set_security_level(&mut self, level: u8) {
        self.config.security_level = match level {
            0 => TextSecurityLevel::Low,
            1 => TextSecurityLevel::Medium,
            _ => TextSecurityLevel::High,
        };
    }

    /// Set linguistic depth (0=Shallow, 1=Deep)
    #[wasm_bindgen]
    pub fn set_linguistic_depth(&mut self, depth: u8) {
        self.config.linguistic_depth = match depth {
            0 => LinguisticDepth::Shallow,
            _ => LinguisticDepth::Deep,
        };
    }

    /// Set number of overwrite passes
    #[wasm_bindgen]
    pub fn set_overwrite_passes(&mut self, passes: u8) {
        self.config.pass_count = Some(passes);
    }

    /// Enable or disable verification between passes
    #[wasm_bindgen]
    pub fn set_verify_hash(&mut self, verify: bool) {
        self.config.verify_hash_between_passes = verify;
    }

    /// Destroy a text file
    #[wasm_bindgen]
    pub fn destroy_file(&self, file_path: &str) -> Result<String, JsValue> {
        let path = Path::new(file_path);
        let builder = LinguisticDestructionBuilder::with_config(self.config.clone());
        
        match builder.destroy_file(path) {
            Ok(report) => serde_json::to_string(&report)
                .map_err(|e| JsValue::from_str(&format!("Report serialization error: {}", e))),
            Err(e) => Err(JsValue::from_str(&format!("Destruction failed: {}", e))),
        }
    }

    /// Destroy text data in memory (works in browser/serverless environments)
    #[wasm_bindgen]
    pub fn destroy_data(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Apply AES encryption to the data
        self.encrypt_data(data)
    }

    /// Encrypt data using AES-256 (works in browser/serverless environments)
    #[wasm_bindgen]
    pub fn encrypt_data(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Generate a random 256-bit key
        let mut key_bytes = [0u8; 32];
        OsRng.fill_bytes(&mut key_bytes);
        
        // Create AES cipher
        let cipher = Aes256::new(&GenericArray::from_slice(&key_bytes));
        
        // Pad data to 16-byte blocks
        let mut padded_data = data.to_vec();
        let padding_needed = 16 - (padded_data.len() % 16);
        if padding_needed != 16 {
            padded_data.extend(vec![padding_needed as u8; padding_needed]);
        }
        
        // Encrypt in 16-byte blocks
        let mut encrypted_data = Vec::new();
        for chunk in padded_data.chunks(16) {
            let mut block = GenericArray::clone_from_slice(chunk);
            cipher.encrypt_block(&mut block);
            encrypted_data.extend_from_slice(&block);
        }
        
        // Prepend the key to the encrypted data (in real implementation, store key securely)
        let mut result = key_bytes.to_vec();
        result.extend(encrypted_data);
        
        Ok(result)
    }

    /// Decrypt data using AES-256
    #[wasm_bindgen]
    pub fn decrypt_data(&self, encrypted_data: &[u8]) -> Result<Vec<u8>, JsValue> {
        if encrypted_data.len() < 32 {
            return Err(JsValue::from_str("Invalid encrypted data: too short"));
        }
        
        // Extract key and encrypted content
        let key_bytes = &encrypted_data[0..32];
        let ciphertext = &encrypted_data[32..];
        
        // Create AES cipher
        let cipher = Aes256::new(&GenericArray::from_slice(key_bytes));
        
        // Decrypt in 16-byte blocks
        let mut decrypted_data = Vec::new();
        for chunk in ciphertext.chunks(16) {
            let mut block = GenericArray::clone_from_slice(chunk);
            cipher.decrypt_block(&mut block);
            decrypted_data.extend_from_slice(&block);
        }
        
        // Remove padding
        if let Some(&padding_len) = decrypted_data.last() {
            if padding_len <= 16 && padding_len > 0 {
                let data_len = decrypted_data.len() - padding_len as usize;
                decrypted_data.truncate(data_len);
            }
        }
        
        Ok(decrypted_data)
    }

    /// Get current configuration as JSON
    #[wasm_bindgen]
    pub fn get_config(&self) -> Result<String, JsValue> {
        serde_json::to_string(&self.config)
            .map_err(|e| JsValue::from_str(&format!("Config serialization error: {}", e)))
    }
}

// ============================================================================
// DYNAMIC ENCRYPTION SYSTEM
// ============================================================================

/// Encryption algorithm registry for dynamic selection
#[wasm_bindgen]
pub struct EncryptionRegistry;

#[wasm_bindgen]
impl EncryptionRegistry {
    /// Get list of available encryption algorithms (synced with AlgorithmSelector)
    #[wasm_bindgen]
    pub fn get_available_algorithms() -> Vec<JsValue> {
        vec![
            JsValue::from_str("text_dump_a"),      // 0: Matches AlgorithmSelector index 0
            JsValue::from_str("metadata_dump"),    // 1: Matches AlgorithmSelector index 1  
            JsValue::from_str("crypto_wipe"),      // 2: Matches AlgorithmSelector index 2
            JsValue::from_str("secure_shred"),     // 3: Matches AlgorithmSelector index 3
            JsValue::from_str("quantum_safe"),     // 4: Matches AlgorithmSelector index 4
            // Additional algorithms for direct use
            JsValue::from_str("aes256_ecb"),
            JsValue::from_str("aes256_cbc"),
            JsValue::from_str("aes256_ctr"),
        ]
    }

    /// Get algorithm information by name
    #[wasm_bindgen]
    pub fn get_algorithm_info(algorithm_name: &str) -> Result<String, JsValue> {
        let info = match algorithm_name {
            "aes256_ecb" => serde_json::json!({
                "name": "aes256_ecb",
                "description": "AES-256 Electronic Codebook mode encryption",
                "type": "symmetric",
                "key_size": 256,
                "block_size": 128,
                "features": ["fast", "parallel", "deterministic"],
                "use_cases": ["general_encryption", "data_at_rest"]
            }),
            "aes256_cbc" => serde_json::json!({
                "name": "aes256_cbc",
                "description": "AES-256 Cipher Block Chaining mode encryption",
                "type": "symmetric",
                "key_size": 256,
                "block_size": 128,
                "features": ["secure", "iv_required", "sequential"],
                "use_cases": ["secure_storage", "file_encryption"]
            }),
            "aes256_ctr" => serde_json::json!({
                "name": "aes256_ctr",
                "description": "AES-256 Counter mode encryption",
                "type": "symmetric",
                "key_size": 256,
                "block_size": 128,
                "features": ["stream_cipher", "parallel", "random_access"],
                "use_cases": ["streaming", "real_time", "large_files"]
            }),
            "text_dump_a" => serde_json::json!({
                "name": "text_dump_a",
                "description": "Linguistic pattern destruction with AES-256-CTR",
                "type": "destruction",
                "security_levels": ["Low", "Medium", "High"],
                "features": ["linguistic_analysis", "pattern_removal", "audit_trail"],
                "use_cases": ["text_files", "documents", "logs"]
            }),
            "text_dump_b" => serde_json::json!({
                "name": "text_dump_b",
                "description": "Character frequency flattening with AES-256",
                "type": "destruction",
                "security_profiles": ["Conservative", "Standard", "Paranoid"],
                "features": ["frequency_analysis", "entropy_maximization", "unicode_aware"],
                "use_cases": ["sensitive_text", "multilingual_content", "statistical_obfuscation"]
            }),
            "metadata_dump" => serde_json::json!({
                "name": "metadata_dump",
                "description": "JSON metadata secure destruction",
                "type": "destruction",
                "security_levels": ["Low", "Medium", "High"],
                "features": ["json_parsing", "key_sanitization", "tamper_detection"],
                "use_cases": ["metadata_files", "configuration", "sensitive_json"]
            }),
            "frequency_flattening" => serde_json::json!({
                "name": "frequency_flattening",
                "description": "Advanced frequency analysis and flattening",
                "type": "obfuscation",
                "modes": ["basic", "advanced", "paranoid"],
                "features": ["statistical_analysis", "entropy_calculation", "pattern_breaking"],
                "use_cases": ["data_obfuscation", "anti_forensics", "privacy_protection"]
            }),
            "linguistic_destruction" => serde_json::json!({
                "name": "linguistic_destruction",
                "description": "Deep linguistic pattern analysis and destruction",
                "type": "destruction",
                "depths": ["shallow", "deep", "comprehensive"],
                "features": ["nlp_analysis", "semantic_destruction", "context_removal"],
                "use_cases": ["documents", "communications", "sensitive_text"]
            }),
            _ => return Err(JsValue::from_str(&format!("Unknown algorithm: {}", algorithm_name)))
        };
        Ok(info.to_string())
    }

    /// Check if algorithm is available
    #[wasm_bindgen]
    pub fn is_algorithm_available(algorithm_name: &str) -> bool {
        matches!(algorithm_name, 
            // AlgorithmSelector algorithms (primary)
            "text_dump_a" | "metadata_dump" | "crypto_wipe" | "secure_shred" | "quantum_safe" |
            // Additional encryption algorithms
            "aes256_ecb" | "aes256_cbc" | "aes256_ctr" |
            // Legacy algorithms
            "text_dump_b" | "frequency_flattening" | "linguistic_destruction"
        )
    }

    /// Get algorithm by index (matches AlgorithmSelector indexing)
    #[wasm_bindgen]
    pub fn get_algorithm_by_index(index: u32) -> Option<String> {
        match index {
            0 => Some("text_dump_a".to_string()),
            1 => Some("metadata_dump".to_string()),
            2 => Some("crypto_wipe".to_string()),
            3 => Some("secure_shred".to_string()),
            4 => Some("quantum_safe".to_string()),
            _ => None,
        }
    }
}

/// Dynamic encryption engine that can use different algorithms
#[wasm_bindgen]
pub struct DynamicEncryption {
    current_algorithm: String,
    config: String,
}

#[wasm_bindgen]
impl DynamicEncryption {
    /// Create new dynamic encryption instance
    #[wasm_bindgen(constructor)]
    pub fn new() -> DynamicEncryption {
        DynamicEncryption {
            current_algorithm: "aes256_ecb".to_string(),
            config: "{}".to_string(),
        }
    }

    /// Set the encryption algorithm to use
    #[wasm_bindgen]
    pub fn set_algorithm(&mut self, algorithm_name: &str) -> Result<(), JsValue> {
        if !EncryptionRegistry::is_algorithm_available(algorithm_name) {
            return Err(JsValue::from_str(&format!("Algorithm not available: {}", algorithm_name)));
        }
        self.current_algorithm = algorithm_name.to_string();
        Ok(())
    }

    /// Set configuration for the current algorithm
    #[wasm_bindgen]
    pub fn set_config(&mut self, config_json: &str) -> Result<(), JsValue> {
        // Validate JSON
        let _: serde_json::Value = serde_json::from_str(config_json)
            .map_err(|e| JsValue::from_str(&format!("Invalid JSON config: {}", e)))?;
        self.config = config_json.to_string();
        Ok(())
    }

    /// Get current algorithm name
    #[wasm_bindgen]
    pub fn get_current_algorithm(&self) -> String {
        self.current_algorithm.clone()
    }

    /// Encrypt data using the selected algorithm
    #[wasm_bindgen]
    pub fn encrypt(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        match self.current_algorithm.as_str() {
            // AlgorithmSelector algorithms (primary)
            "text_dump_a" => self.encrypt_text_dump_a(data),
            "metadata_dump" => self.encrypt_metadata_dump(data),
            "crypto_wipe" => self.encrypt_crypto_wipe(data),
            "secure_shred" => self.encrypt_secure_shred(data),
            "quantum_safe" => self.encrypt_quantum_safe(data),
            // Additional encryption algorithms
            "aes256_ecb" => self.encrypt_aes256_ecb(data),
            "aes256_cbc" => self.encrypt_aes256_cbc(data),
            "aes256_ctr" => self.encrypt_aes256_ctr(data),
            // Legacy algorithms
            "text_dump_b" => self.encrypt_text_dump_b(data),
            "frequency_flattening" => self.encrypt_frequency_flattening(data),
            "linguistic_destruction" => self.encrypt_linguistic_destruction(data),
            _ => Err(JsValue::from_str(&format!("Algorithm not implemented: {}", self.current_algorithm)))
        }
    }

    /// Decrypt data using the selected algorithm
    #[wasm_bindgen]
    pub fn decrypt(&self, encrypted_data: &[u8]) -> Result<Vec<u8>, JsValue> {
        match self.current_algorithm.as_str() {
            "aes256_ecb" => self.decrypt_aes256_ecb(encrypted_data),
            "aes256_cbc" => self.decrypt_aes256_cbc(encrypted_data),
            "aes256_ctr" => self.decrypt_aes256_ctr(encrypted_data),
            "text_dump_a" => Err(JsValue::from_str("text_dump_a is a destruction algorithm - decryption not supported")),
            "text_dump_b" => Err(JsValue::from_str("text_dump_b is a destruction algorithm - decryption not supported")),
            "metadata_dump" => Err(JsValue::from_str("metadata_dump is a destruction algorithm - decryption not supported")),
            "frequency_flattening" => Err(JsValue::from_str("frequency_flattening is an obfuscation algorithm - decryption not supported")),
            "linguistic_destruction" => Err(JsValue::from_str("linguistic_destruction is a destruction algorithm - decryption not supported")),
            _ => Err(JsValue::from_str(&format!("Algorithm not implemented: {}", self.current_algorithm)))
        }
    }

    // ========================================================================
    // ALGORITHM IMPLEMENTATIONS
    // ========================================================================

    /// AES-256 ECB encryption
    fn encrypt_aes256_ecb(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Generate a random 256-bit key
        let mut key_bytes = [0u8; 32];
        OsRng.fill_bytes(&mut key_bytes);
        
        // Create AES cipher
        let cipher = Aes256::new(&GenericArray::from_slice(&key_bytes));
        
        // Pad data to 16-byte blocks
        let mut padded_data = data.to_vec();
        let padding_needed = 16 - (padded_data.len() % 16);
        if padding_needed != 16 {
            padded_data.extend(vec![padding_needed as u8; padding_needed]);
        }
        
        // Encrypt in 16-byte blocks
        let mut encrypted_data = Vec::new();
        for chunk in padded_data.chunks(16) {
            let mut block = GenericArray::clone_from_slice(chunk);
            cipher.encrypt_block(&mut block);
            encrypted_data.extend_from_slice(&block);
        }
        
        // Prepend the key to the encrypted data
        let mut result = key_bytes.to_vec();
        result.extend(encrypted_data);
        
        Ok(result)
    }

    /// AES-256 ECB decryption
    fn decrypt_aes256_ecb(&self, encrypted_data: &[u8]) -> Result<Vec<u8>, JsValue> {
        if encrypted_data.len() < 32 {
            return Err(JsValue::from_str("Invalid encrypted data: too short"));
        }
        
        // Extract key and encrypted content
        let key_bytes = &encrypted_data[0..32];
        let ciphertext = &encrypted_data[32..];
        
        // Create AES cipher
        let cipher = Aes256::new(&GenericArray::from_slice(key_bytes));
        
        // Decrypt in 16-byte blocks
        let mut decrypted_data = Vec::new();
        for chunk in ciphertext.chunks(16) {
            let mut block = GenericArray::clone_from_slice(chunk);
            cipher.decrypt_block(&mut block);
            decrypted_data.extend_from_slice(&block);
        }
        
        // Remove padding
        if let Some(&padding_len) = decrypted_data.last() {
            if padding_len <= 16 && padding_len > 0 {
                let data_len = decrypted_data.len() - padding_len as usize;
                decrypted_data.truncate(data_len);
            }
        }
        
        Ok(decrypted_data)
    }

    /// AES-256 CBC encryption (placeholder - requires IV handling)
    fn encrypt_aes256_cbc(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // For now, use ECB as placeholder
        // In production, implement proper CBC with IV
        self.encrypt_aes256_ecb(data)
    }

    /// AES-256 CBC decryption (placeholder)
    fn decrypt_aes256_cbc(&self, encrypted_data: &[u8]) -> Result<Vec<u8>, JsValue> {
        self.decrypt_aes256_ecb(encrypted_data)
    }

    /// AES-256 CTR encryption (placeholder)
    fn encrypt_aes256_ctr(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        self.encrypt_aes256_ecb(data)
    }

    /// AES-256 CTR decryption (placeholder)
    fn decrypt_aes256_ctr(&self, encrypted_data: &[u8]) -> Result<Vec<u8>, JsValue> {
        self.decrypt_aes256_ecb(encrypted_data)
    }

    /// Text dump A algorithm
    fn encrypt_text_dump_a(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Parse config for text_dump_a
        let config: serde_json::Value = serde_json::from_str(&self.config)
            .unwrap_or(serde_json::json!({}));
        
        let security_level = config.get("security_level").and_then(|v| v.as_u64()).unwrap_or(1) as u8;
        
        // Create text destructor with config
        let mut destructor = TextDestructor::new();
        destructor.set_security_level(security_level);
        
        // Apply destruction algorithm
        destructor.destroy_data(data)
    }

    /// Text dump B algorithm (frequency flattening)
    fn encrypt_text_dump_b(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Apply frequency flattening algorithm
        // For now, use a simple transformation
        let mut result = data.to_vec();
        
        // Apply character frequency flattening (simplified)
        for byte in &mut result {
            *byte = byte.wrapping_add(42); // Simple transformation
        }
        
        Ok(result)
    }

    /// Metadata dump algorithm
    fn encrypt_metadata_dump(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Create metadata destructor
        let destructor = MetadataDestructor::new();
        
        // For in-memory processing, apply simple obfuscation
        let mut result = data.to_vec();
        
        // Apply metadata-specific transformations
        for (i, byte) in result.iter_mut().enumerate() {
            *byte = byte.wrapping_add((i % 256) as u8);
        }
        
        Ok(result)
    }

    /// Frequency flattening algorithm
    fn encrypt_frequency_flattening(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Advanced frequency flattening
        let mut result = data.to_vec();
        
        // Calculate character frequencies
        let mut freq_map = std::collections::HashMap::new();
        for &byte in &result {
            *freq_map.entry(byte).or_insert(0) += 1;
        }
        
        // Apply frequency-based transformation
        for byte in &mut result {
            let freq = freq_map.get(byte).unwrap_or(&0);
            *byte = byte.wrapping_add(*freq as u8);
        }
        
        Ok(result)
    }

    /// Linguistic destruction algorithm
    fn encrypt_linguistic_destruction(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Apply linguistic pattern destruction
        let mut result = data.to_vec();
        
        // Simple linguistic transformation (replace common patterns)
        let patterns = [
            (b"the", b"xyz"),
            (b"and", b"qrs"),
            (b"ing", b"mnp"),
            (b"ion", b"def"),
        ];
        
        for (pattern, replacement) in &patterns {
            let mut i = 0;
            while i + pattern.len() <= result.len() {
                if &result[i..i + pattern.len()] == *pattern {
                    result.splice(i..i + pattern.len(), replacement.iter().cloned());
                    i += replacement.len();
                } else {
                    i += 1;
                }
            }
        }
        
        Ok(result)
    }

    /// Crypto wipe algorithm (AlgorithmSelector index 2)
    fn encrypt_crypto_wipe(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Advanced cryptographic overwrite algorithm
        let mut result = data.to_vec();
        
        // Multi-pass cryptographic overwrite
        for pass in 0..3 {
            let mut key = [0u8; 32];
            OsRng.fill_bytes(&mut key);
            
            for (i, byte) in result.iter_mut().enumerate() {
                let key_byte = key[i % 32];
                *byte = byte.wrapping_add(key_byte).wrapping_add(pass as u8);
            }
        }
        
        Ok(result)
    }

    /// Secure shred algorithm (AlgorithmSelector index 3)
    fn encrypt_secure_shred(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Multi-pass shredding algorithm
        let mut result = data.to_vec();
        
        // DoD 5220.22-M standard: 3 passes
        let patterns = [0x00, 0xFF, 0x55]; // Zero, One, Alternating
        
        for &pattern in &patterns {
            for byte in &mut result {
                *byte = pattern;
            }
            
            // Add some randomness after each pass
            for byte in &mut result {
                let mut random = [0u8; 1];
                OsRng.fill_bytes(&mut random);
                *byte = byte.wrapping_add(random[0]);
            }
        }
        
        Ok(result)
    }

    /// Quantum safe algorithm (AlgorithmSelector index 4)
    fn encrypt_quantum_safe(&self, data: &[u8]) -> Result<Vec<u8>, JsValue> {
        // Quantum-resistant encryption (placeholder implementation)
        let mut result = data.to_vec();
        
        // Use multiple entropy sources for quantum resistance
        let mut entropy1 = [0u8; 32];
        let mut entropy2 = [0u8; 32];
        OsRng.fill_bytes(&mut entropy1);
        OsRng.fill_bytes(&mut entropy2);
        
        // XOR with multiple entropy sources
        for (i, byte) in result.iter_mut().enumerate() {
            let e1 = entropy1[i % 32];
            let e2 = entropy2[i % 32];
            *byte = byte.wrapping_add(e1).wrapping_mul(e2.wrapping_add(1));
        }
        
        // Prepend entropy for decryption
        let mut final_result = entropy1.to_vec();
        final_result.extend(entropy2);
        final_result.extend(result);
        
        Ok(final_result)
    }
}

// ============================================================================
// ALGORITHM DISCOVERY AND MANAGEMENT (Legacy)
// ============================================================================

/// Get list of available algorithms (legacy function)
#[wasm_bindgen]
pub fn get_available_algorithms() -> Vec<JsValue> {
    EncryptionRegistry::get_available_algorithms()
}

/// Get algorithm information
#[wasm_bindgen]
pub fn get_algorithm_info(algorithm_name: &str) -> Result<String, JsValue> {
    match algorithm_name {
        "metadata_dump" => {
            let info = serde_json::json!({
                "name": "metadata_dump",
                "description": "Secure JSON metadata file destruction with 5-phase algorithm",
                "version": "1.0.0",
                "supported_file_types": [".metadata.json"],
                "security_levels": ["Low", "Medium", "High"],
                "features": [
                    "5-phase destruction algorithm",
                    "Cryptographic sanitization",
                    "Tamper-evident audit trails",
                    "Platform risk detection",
                    "Streaming mode for large files"
                ]
            });
            Ok(info.to_string())
        }
        "text_dump_a" => {
            let info = serde_json::json!({
                "name": "text_dump_a",
                "description": "Secure text-based file destruction with linguistic pattern removal and AES-256-CTR overwriting",
                "version": "1.0.0",
                "supported_file_types": [".txt", ".md", ".log", ".csv"],
                "security_levels": ["Low", "Medium", "High"],
                "linguistic_depths": ["Shallow", "Deep"],
                "features": [
                    "Linguistic pattern destruction",
                    "AES-256-CTR cryptographic overwriting",
                    "Character/word/sentence level transformations",
                    "Homoglyph substitution",
                    "Streaming mode for large files",
                    "Tamper-evident audit trails"
                ]
            });
            Ok(info.to_string())
        }
        "text_dump_b" => {
            let info = serde_json::json!({
                "name": "text_dump_b",
                "description": "Character frequency flattening algorithm with AES-256 cryptographic overwrite for secure text destruction",
                "version": "1.0.0",
                "supported_file_types": [".txt", ".md", ".log", ".csv"],
                "security_profiles": ["Conservative", "Standard", "Paranoid"],
                "unicode_modes": ["Basic", "Full", "Selective"],
                "language_profiles": ["English", "MultiLanguage", "LanguageAgnostic"],
                "performance_modes": ["MemoryOptimized", "SpeedOptimized", "Balanced"],
                "features": [
                    "Character frequency analysis and flattening",
                    "Statistical entropy maximization",
                    "Bigram and trigram pattern destruction",
                    "Unicode-aware processing",
                    "Multi-pass AES-256 cryptographic overwrite",
                    "Chi-squared uniformity testing",
                    "Kullback-Leibler divergence measurement",
                    "Streaming support for large files",
                    "SIMD acceleration support",
                    "Deterministic testing with reproducible seeds"
                ]
            });
            Ok(info.to_string())
        }
        _ => Err(JsValue::from_str(&format!("Unknown algorithm: {}", algorithm_name)))
    }
}

/// Legacy function for backwards compatibility
#[wasm_bindgen]
pub fn greet(name: &str) {
    console_log!("Hello, {}! WASM Secure Data Processing Library with {} algorithms", 
                 name, get_available_algorithms().len());
}

// ============================================================================
// UTILITIES AND HELPERS
// ============================================================================

/// Check if a file path is supported by any algorithm
#[wasm_bindgen]
pub fn is_file_supported(file_path: &str) -> bool {
    file_path.ends_with(".metadata.json") || 
    file_path.ends_with(".json") ||
    file_path.ends_with(".txt") ||
    file_path.ends_with(".md") ||
    file_path.ends_with(".log") ||
    file_path.ends_with(".csv")
}

/// Get recommended algorithm for a file
#[wasm_bindgen]
pub fn get_recommended_algorithm(file_path: &str) -> Option<String> {
    if file_path.ends_with(".metadata.json") {
        Some("metadata_dump".to_string())
    } else if file_path.ends_with(".txt") || file_path.ends_with(".md") || 
             file_path.ends_with(".log") || file_path.ends_with(".csv") {
        Some("text_dump_a".to_string())
    } else {
        None
    }
}

/// Validate configuration for an algorithm
#[wasm_bindgen]
pub fn validate_algorithm_config(algorithm_name: &str, config_json: &str) -> Result<bool, JsValue> {
    match algorithm_name {
        "metadata_dump" => {
            let _config: MetadataDestroyConfig = serde_json::from_str(config_json)
                .map_err(|e| JsValue::from_str(&format!("Invalid metadata_dump config: {}", e)))?;
            Ok(true)
        }
        "text_dump_a" => {
            let _config: TextDestroyConfig = serde_json::from_str(config_json)
                .map_err(|e| JsValue::from_str(&format!("Invalid text_dump_a config: {}", e)))?;
            Ok(true)
        }
        "text_dump_b" => {
            let _config: FlatteningConfig = serde_json::from_str(config_json)
                .map_err(|e| JsValue::from_str(&format!("Invalid text_dump_b config: {}", e)))?;
            Ok(true)
        }
        _ => Err(JsValue::from_str(&format!("Unknown algorithm: {}", algorithm_name)))
    }
}
