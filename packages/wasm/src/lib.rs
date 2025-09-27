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

// Re-export the metadata dump algorithm for direct access
pub use algorithms::metadata_dump::{
    destroy_json_metadata,
    SecurityLevel,
    DestroyConfig,
    DestructionReport,
    DestructionError,
    PhaseStatus,
    PhaseMetric,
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
    config: DestroyConfig,
}

#[wasm_bindgen]
impl MetadataDestructor {
    #[wasm_bindgen(constructor)]
    pub fn new() -> MetadataDestructor {
        MetadataDestructor {
            config: DestroyConfig::default(),
        }
    }

    /// Create destructor with custom configuration
    #[wasm_bindgen]
    pub fn with_config(config_json: &str) -> Result<MetadataDestructor, JsValue> {
        let config: DestroyConfig = serde_json::from_str(config_json)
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
            0 => SecurityLevel::Low,
            1 => SecurityLevel::Medium,
            _ => SecurityLevel::High,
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

// ============================================================================
// ALGORITHM DISCOVERY AND MANAGEMENT
// ============================================================================

/// Get list of available algorithms
#[wasm_bindgen]
pub fn get_available_algorithms() -> Vec<JsValue> {
    vec![
        JsValue::from_str("metadata_dump"),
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
    // For now, only metadata_dump algorithm
    file_path.ends_with(".metadata.json") || file_path.ends_with(".json")
}

/// Get recommended algorithm for a file
#[wasm_bindgen]
pub fn get_recommended_algorithm(file_path: &str) -> Option<String> {
    if file_path.ends_with(".metadata.json") {
        Some("metadata_dump".to_string())
    } else {
        None
    }
}

/// Validate configuration for an algorithm
#[wasm_bindgen]
pub fn validate_algorithm_config(algorithm_name: &str, config_json: &str) -> Result<bool, JsValue> {
    match algorithm_name {
        "metadata_dump" => {
            let _config: DestroyConfig = serde_json::from_str(config_json)
                .map_err(|e| JsValue::from_str(&format!("Invalid metadata_dump config: {}", e)))?;
            Ok(true)
        }
        _ => Err(JsValue::from_str(&format!("Unknown algorithm: {}", algorithm_name)))
    }
}
