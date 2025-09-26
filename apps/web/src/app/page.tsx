'use client';

import { useState } from 'react';
import { Shield, Upload, Lock, Zap } from 'lucide-react';
import { Button } from 'shared-ui';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isEncrypting, setIsEncrypting] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleEncrypt = async () => {
    if (!file) return;
    
    setIsEncrypting(true);
    // Template encryption logic will go here
    setTimeout(() => {
      setIsEncrypting(false);
      alert('File encrypted successfully! (Template)');
    }, 2000);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center py-12 mb-16">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Secure Data Dumping Platform
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Universal template for secure, encrypted data storage with blockchain verification and verifiable randomness
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">End-to-End Encryption</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-full">
              <Lock className="w-5 h-5 text-green-600" />
              <span className="text-sm font-medium text-green-900">Blockchain Verified</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 rounded-full">
              <Zap className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">WASM Crypto</span>
            </div>
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="max-w-2xl mx-auto">
        <div className="bg-card border rounded-lg p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-6 text-center">Upload & Encrypt Data</h2>
          
          <div className="space-y-6">
            {/* File Upload */}
            <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                {file ? `Selected: ${file.name}` : 'Drag and drop your file here, or click to browse'}
              </p>
              <input
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                accept=".json,.txt,.csv,.pdf,.png,.jpg,.jpeg"
              />
              <label htmlFor="file-upload">
                <Button variant="outline" className="cursor-pointer">
                  Choose File
                </Button>
              </label>
            </div>

            {/* Encryption Options */}
            {file && (
              <div className="space-y-4 p-6 bg-muted/50 rounded-lg">
                <h3 className="font-semibold">Encryption Settings (Template)</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="font-medium">Algorithm:</label>
                    <p className="text-muted-foreground">AES-256-CBC + WASM</p>
                  </div>
                  <div>
                    <label className="font-medium">Network:</label>
                    <p className="text-muted-foreground">Polygon Mumbai</p>
                  </div>
                  <div>
                    <label className="font-medium">Randomness:</label>
                    <p className="text-muted-foreground">Pyth Network</p>
                  </div>
                  <div>
                    <label className="font-medium">File Size:</label>
                    <p className="text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button 
                onClick={handleEncrypt} 
                disabled={!file || isEncrypting}
                className="flex-1"
              >
                {isEncrypting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2" />
                    Encrypting...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 mr-2" />
                    Encrypt & Upload
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => setFile(null)}>
                Clear
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mt-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Template Features</h2>
          <p className="text-muted-foreground">Customize these components for your specific use case</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">WASM Cryptography</h3>
            <p className="text-muted-foreground text-sm">
              High-performance Rust-based encryption running in WebAssembly for maximum security and speed.
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">Blockchain Integration</h3>
            <p className="text-muted-foreground text-sm">
              Smart contracts on Polygon Mumbai for transparent and verifiable data storage operations.
            </p>
          </div>
          
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">Verifiable Randomness</h3>
            <p className="text-muted-foreground text-sm">
              Pyth Network integration for cryptographically secure and verifiable random number generation.
            </p>
          </div>
        </div>
      </section>

      {/* Template Notice */}
      <section className="mt-16 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-xs font-bold text-yellow-900">!</span>
          </div>
          <div>
            <h3 className="font-semibold text-yellow-900 mb-2">Template Implementation Notice</h3>
            <p className="text-yellow-800 text-sm">
              This is a template implementation with placeholder functions. For production use:
            </p>
            <ul className="text-yellow-800 text-sm mt-2 space-y-1 ml-4 list-disc">
              <li>Replace template encryption with production-ready AES-GCM implementation</li>
              <li>Configure actual Pyth Network contract addresses</li>
              <li>Set up proper error handling and validation</li>
              <li>Implement secure key management</li>
              <li>Add comprehensive testing</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
