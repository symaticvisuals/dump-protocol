//! Secure Data Processing Algorithms
//! 
//! This module contains a collection of specialized algorithms for secure
//! data processing, destruction, and sanitization operations.

// ============================================================================
// ALGORITHM MODULES
// ============================================================================

/// Secure JSON metadata destruction algorithm
pub mod metadata_dump;

/// Secure text-based file destruction algorithm
pub mod text_dump_a;

/// Character frequency flattening algorithm for text destruction
pub mod text_dump_b;

/// Secure file sharding and random recombination algorithm
pub mod sharding;

// Future algorithm modules will be added here:
// pub mod secure_shred;
// pub mod crypto_wipe;
// pub mod data_sanitizer;

// ============================================================================
// COMMON ALGORITHM TRAITS AND TYPES
// ============================================================================

use serde::{Deserialize, Serialize};
use std::path::Path;

/// Common trait for all secure processing algorithms
pub trait SecureAlgorithm {
    type Config;
    type Report;
    type Error;
    
    /// Execute the algorithm with given configuration
    fn execute(
        file_path: &Path, 
        config: Self::Config
    ) -> Result<Self::Report, Self::Error>;
    
    /// Get algorithm metadata
    fn get_info() -> AlgorithmInfo;
    
    /// Validate configuration
    fn validate_config(config: &Self::Config) -> Result<(), Self::Error>;
}

/// Metadata about an algorithm
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AlgorithmInfo {
    pub name: String,
    pub version: String,
    pub description: String,
    pub supported_file_types: Vec<String>,
    pub security_levels: Vec<String>,
    pub features: Vec<String>,
}

/// Common security levels across algorithms
#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub enum CommonSecurityLevel {
    Low,
    Medium,
    High,
    Maximum,
}

/// Common configuration options shared across algorithms
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CommonConfig {
    pub security_level: CommonSecurityLevel,
    pub verify_operations: bool,
    pub generate_audit_trail: bool,
    pub force_mode: bool,
    pub max_retries: u32,
}

impl Default for CommonConfig {
    fn default() -> Self {
        Self {
            security_level: CommonSecurityLevel::Medium,
            verify_operations: true,
            generate_audit_trail: true,
            force_mode: false,
            max_retries: 3,
        }
    }
}

// ============================================================================
// ALGORITHM REGISTRY AND DISCOVERY
// ============================================================================

/// Registry of all available algorithms
pub struct AlgorithmRegistry;

impl AlgorithmRegistry {
    /// Get list of all available algorithm names
    pub fn get_available_algorithms() -> Vec<&'static str> {
        vec![
            "metadata_dump",
            "text_dump_a",
            "text_dump_b",
            "sharding",
            // Future algorithms will be listed here
        ]
    }
    
    /// Get information about a specific algorithm
    pub fn get_algorithm_info(name: &str) -> Option<AlgorithmInfo> {
        match name {
            "metadata_dump" => Some(AlgorithmInfo {
                name: "metadata_dump".to_string(),
                version: "1.0.0".to_string(),
                description: "Secure JSON metadata file destruction with 5-phase algorithm".to_string(),
                supported_file_types: vec![".metadata.json".to_string()],
                security_levels: vec!["Low".to_string(), "Medium".to_string(), "High".to_string()],
                features: vec![
                    "5-phase destruction algorithm".to_string(),
                    "Cryptographic sanitization".to_string(),
                    "Tamper-evident audit trails".to_string(),
                    "Platform risk detection".to_string(),
                    "Streaming mode for large files".to_string(),
                ],
            }),
            "text_dump_a" => Some(AlgorithmInfo {
                name: "text_dump_a".to_string(),
                version: "1.0.0".to_string(),
                description: "Secure text-based file destruction with linguistic pattern removal and AES-256-CTR overwriting".to_string(),
                supported_file_types: vec![".txt".to_string(), ".md".to_string(), ".log".to_string(), ".csv".to_string()],
                security_levels: vec!["Low".to_string(), "Medium".to_string(), "High".to_string()],
                features: vec![
                    "Linguistic pattern destruction".to_string(),
                    "AES-256-CTR cryptographic overwriting".to_string(),
                    "Character/word/sentence level transformations".to_string(),
                    "Homoglyph substitution".to_string(),
                    "Streaming mode for large files".to_string(),
                    "Tamper-evident audit trails".to_string(),
                ],
            }),
            "text_dump_b" => Some(AlgorithmInfo {
                name: "text_dump_b".to_string(),
                version: "1.0.0".to_string(),
                description: "Character frequency flattening algorithm with AES-256 cryptographic overwrite for secure text destruction".to_string(),
                supported_file_types: vec![".txt".to_string(), ".md".to_string(), ".log".to_string(), ".csv".to_string()],
                security_levels: vec!["Conservative".to_string(), "Standard".to_string(), "Paranoid".to_string()],
                features: vec![
                    "Character frequency analysis and flattening".to_string(),
                    "Statistical entropy maximization".to_string(),
                    "Bigram and trigram pattern destruction".to_string(),
                    "Unicode-aware processing".to_string(),
                    "Multi-pass AES-256 cryptographic overwrite".to_string(),
                    "Chi-squared uniformity testing".to_string(),
                    "Kullback-Leibler divergence measurement".to_string(),
                    "Streaming support for large files".to_string(),
                ],
            }),
            "sharding" => Some(AlgorithmInfo {
                name: "sharding".to_string(),
                version: "1.0.0".to_string(),
                description: "Secure file sharding system that splits files into 10 encrypted shards and recombines them in cryptographically random order".to_string(),
                supported_file_types: vec!["*".to_string()], // Supports all file types
                security_levels: vec!["Standard".to_string(), "High".to_string(), "Maximum".to_string()],
                features: vec![
                    "Fixed 10-shard output".to_string(),
                    "AES-256-CTR per-shard encryption".to_string(),
                    "HMAC-SHA256 authentication".to_string(),
                    "Cryptographically secure random recombination".to_string(),
                    "Collision-resistant order generation".to_string(),
                    "Streaming support for large files".to_string(),
                    "Memory-bounded processing".to_string(),
                    "Integrity verification".to_string(),
                    "Order uniqueness guarantee".to_string(),
                ],
            }),
            _ => None,
        }
    }
    
    /// Check if a file is supported by any algorithm
    pub fn is_file_supported(file_path: &str) -> bool {
        Self::get_available_algorithms()
            .iter()
            .any(|&algo| {
                if let Some(info) = Self::get_algorithm_info(algo) {
                    info.supported_file_types.iter()
                        .any(|ext| file_path.ends_with(ext))
                } else {
                    false
                }
            })
    }
    
    /// Get recommended algorithm for a file
    pub fn get_recommended_algorithm(file_path: &str) -> Option<&'static str> {
        if file_path.ends_with(".metadata.json") {
            Some("metadata_dump")
        } else if file_path.ends_with(".txt") || file_path.ends_with(".md") || 
                 file_path.ends_with(".log") || file_path.ends_with(".csv") {
            // Default to text_dump_a for backward compatibility
            // Users can explicitly choose text_dump_b for frequency flattening
            Some("text_dump_a")
        } else {
            None
        }
    }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/// Convert common security level to algorithm-specific level
pub fn map_security_level<T>(common_level: CommonSecurityLevel) -> T 
where 
    T: From<CommonSecurityLevel>
{
    T::from(common_level)
}

/// Validate file path for processing
pub fn validate_file_path(file_path: &Path) -> Result<(), String> {
    if !file_path.exists() {
        return Err("File does not exist".to_string());
    }
    
    if !file_path.is_file() {
        return Err("Path is not a file".to_string());
    }
    
    Ok(())
}

/// Get file extension from path
pub fn get_file_extension(file_path: &Path) -> Option<String> {
    file_path
        .extension()
        .and_then(|ext| ext.to_str())
        .map(|s| format!(".{}", s))
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

/// Common error types across algorithms
#[derive(Debug, thiserror::Error)]
pub enum CommonError {
    #[error("File not found: {0}")]
    FileNotFound(String),
    #[error("Permission denied: {0}")]
    PermissionDenied(String),
    #[error("Invalid configuration: {0}")]
    InvalidConfig(String),
    #[error("Algorithm not supported: {0}")]
    AlgorithmNotSupported(String),
    #[error("Operation failed: {0}")]
    OperationFailed(String),
}

// ============================================================================
// TESTS
// ============================================================================

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_algorithm_registry() {
        let algorithms = AlgorithmRegistry::get_available_algorithms();
        assert!(!algorithms.is_empty());
        assert!(algorithms.contains(&"metadata_dump"));
    }
    
    #[test]
    fn test_algorithm_info() {
        let info = AlgorithmRegistry::get_algorithm_info("metadata_dump");
        assert!(info.is_some());
        
        let info = info.unwrap();
        assert_eq!(info.name, "metadata_dump");
        assert!(!info.features.is_empty());
    }
    
    #[test]
    fn test_file_support() {
        assert!(AlgorithmRegistry::is_file_supported("test.metadata.json"));
        assert!(AlgorithmRegistry::is_file_supported("test.txt"));
        assert!(!AlgorithmRegistry::is_file_supported("test.bin"));
    }
    
    #[test]
    fn test_recommended_algorithm() {
        let algo = AlgorithmRegistry::get_recommended_algorithm("data.metadata.json");
        assert_eq!(algo, Some("metadata_dump"));
        
        let algo = AlgorithmRegistry::get_recommended_algorithm("data.txt");
        assert_eq!(algo, Some("text_dump_a"));
        
        let algo = AlgorithmRegistry::get_recommended_algorithm("data.bin");
        assert_eq!(algo, None);
    }
}
