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

    /// Get current configuration as JSON
    #[wasm_bindgen]
    pub fn get_config(&self) -> Result<String, JsValue> {
        serde_json::to_string(&self.config)
            .map_err(|e| JsValue::from_str(&format!("Config serialization error: {}", e)))
    }
}

// ============================================================================
// ALGORITHM DISCOVERY AND MANAGEMENT
// ============================================================================

/// Get list of available algorithms
#[wasm_bindgen]
pub fn get_available_algorithms() -> Vec<JsValue> {
    vec![
        JsValue::from_str("metadata_dump"),
        JsValue::from_str("text_dump_a"),
        JsValue::from_str("text_dump_b"),
        // Future algorithms will be added here
        // JsValue::from_str("secure_shred"),
        // JsValue::from_str("crypto_wipe"),
    ]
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
