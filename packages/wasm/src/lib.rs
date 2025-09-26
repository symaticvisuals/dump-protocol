use wasm_bindgen::prelude::*;
use sha3::{Digest, Keccak256};
use sha2::Sha256;
use aes::{Aes256, cipher::{KeyInit, BlockEncrypt, BlockDecrypt, generic_array::GenericArray}};
use rand::{RngCore, thread_rng};
use serde::{Serialize, Deserialize};

// Initialize panic hook for better error messages
#[wasm_bindgen(start)]
pub fn init() {
    console_error_panic_hook::set_once();
}

#[derive(Serialize, Deserialize)]
pub struct EncryptedData {
    pub data: Vec<u8>,
    pub nonce: Vec<u8>,
    pub tag: Vec<u8>,
}

#[wasm_bindgen]
pub struct CryptoEngine {
    key: [u8; 32],
}

#[wasm_bindgen]
impl CryptoEngine {
    #[wasm_bindgen(constructor)]
    pub fn new() -> CryptoEngine {
        let mut key = [0u8; 32];
        thread_rng().fill_bytes(&mut key);
        CryptoEngine { key }
    }

    /// Generate a secure random key
    #[wasm_bindgen]
    pub fn generate_key() -> Vec<u8> {
        let mut key = vec![0u8; 32];
        thread_rng().fill_bytes(&mut key);
        key
    }

    /// Hash data using Keccak256
    #[wasm_bindgen]
    pub fn keccak256_hash(&self, data: &[u8]) -> Vec<u8> {
        let mut hasher = Keccak256::new();
        hasher.update(data);
        hasher.finalize().to_vec()
    }

    /// Hash data using SHA256
    #[wasm_bindgen]
    pub fn sha256_hash(&self, data: &[u8]) -> Vec<u8> {
        let mut hasher = Sha256::new();
        hasher.update(data);
        hasher.finalize().to_vec()
    }

    /// Template function for AES encryption (simplified)
    #[wasm_bindgen]
    pub fn encrypt_data_template(&self, data: &[u8]) -> Vec<u8> {
        // This is a template function - in production would use proper AES-GCM
        let mut result = data.to_vec();
        
        // XOR with key for demonstration (NOT secure, template only)
        for (i, byte) in result.iter_mut().enumerate() {
            *byte ^= self.key[i % 32];
        }
        
        result
    }

    /// Template function for data verification
    #[wasm_bindgen]
    pub fn verify_data_integrity(&self, data: &[u8], expected_hash: &[u8]) -> bool {
        let computed_hash = self.sha256_hash(data);
        computed_hash == expected_hash
    }

    /// Generate secure random bytes
    #[wasm_bindgen]
    pub fn generate_random_bytes(&self, length: usize) -> Vec<u8> {
        let mut bytes = vec![0u8; length];
        thread_rng().fill_bytes(&mut bytes);
        bytes
    }

    /// Template function for key derivation
    #[wasm_bindgen]
    pub fn derive_key_from_password(&self, password: &str, salt: &[u8]) -> Vec<u8> {
        // Simple PBKDF2-like template (NOT secure for production)
        let mut combined = password.as_bytes().to_vec();
        combined.extend_from_slice(salt);
        self.sha256_hash(&combined)
    }
}

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

macro_rules! console_log {
    ($($t:tt)*) => (log(&format_args!($($t)*).to_string()))
}

#[wasm_bindgen]
pub fn greet(name: &str) {
    console_log!("Hello, {}! WASM crypto engine initialized.", name);
}