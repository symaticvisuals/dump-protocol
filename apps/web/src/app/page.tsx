"use client";

import { Lock, Shield, Upload, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "shared-ui";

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
      alert("File encrypted successfully! (Template)");
    }, 2000);
  };

  return (
    <div className="mx-auto px-4 py-8 container">
      {/* Hero Section */}
      <section className="mb-16 py-12 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-6 font-bold text-transparent text-4xl md:text-6xl">
            Secure Data Dumping Platform
          </h1>
          <p className="mb-8 text-muted-foreground text-xl">
            Universal template for secure, encrypted data storage with
            blockchain verification and verifiable randomness
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-full">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-900 text-sm">
                End-to-End Encryption
              </span>
            </div>
            <div className="flex items-center gap-2 bg-green-50 px-4 py-2 rounded-full">
              <Lock className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-900 text-sm">
                Blockchain Verified
              </span>
            </div>
            <div className="flex items-center gap-2 bg-purple-50 px-4 py-2 rounded-full">
              <Zap className="w-5 h-5 text-purple-600" />
              <span className="font-medium text-purple-900 text-sm">
                WASM Crypto
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section className="mx-auto max-w-2xl">
        <div className="bg-card shadow-sm p-8 border rounded-lg">
          <h2 className="mb-6 font-semibold text-2xl text-center">
            Upload & Encrypt Data
          </h2>

          <div className="space-y-6">
            {/* File Upload */}
            <div className="p-8 border-2 border-muted-foreground/25 border-dashed rounded-lg text-center">
              <Upload className="mx-auto mb-4 w-12 h-12 text-muted-foreground" />
              <p className="mb-4 text-muted-foreground">
                {file
                  ? `Selected: ${file.name}`
                  : "Drag and drop your file here, or click to browse"}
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
              <div className="space-y-4 bg-muted/50 p-6 rounded-lg">
                <h3 className="font-semibold">
                  Encryption Settings (Template)
                </h3>
                <div className="gap-4 grid grid-cols-2 text-sm">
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
                    <p className="text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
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
                    <div className="mr-2 border-2 border-white/20 border-t-white rounded-full w-4 h-4 animate-spin" />
                    Encrypting...
                  </>
                ) : (
                  <>
                    <Lock className="mr-2 w-4 h-4" />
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
        <div className="mb-12 text-center">
          <h2 className="mb-4 font-bold text-3xl">Template Features</h2>
          <p className="text-muted-foreground">
            Customize these components for your specific use case
          </p>
        </div>

        <div className="gap-8 grid md:grid-cols-3">
          <div className="p-6 text-center">
            <div className="flex justify-center items-center bg-blue-100 mx-auto mb-4 rounded-full w-16 h-16">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="mb-2 font-semibold">WASM Cryptography</h3>
            <p className="text-muted-foreground text-sm">
              High-performance Rust-based encryption running in WebAssembly for
              maximum security and speed.
            </p>
          </div>

          <div className="p-6 text-center">
            <div className="flex justify-center items-center bg-green-100 mx-auto mb-4 rounded-full w-16 h-16">
              <Lock className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="mb-2 font-semibold">Blockchain Integration</h3>
            <p className="text-muted-foreground text-sm">
              Smart contracts on Polygon Mumbai for transparent and verifiable
              data storage operations.
            </p>
          </div>

          <div className="p-6 text-center">
            <div className="flex justify-center items-center bg-purple-100 mx-auto mb-4 rounded-full w-16 h-16">
              <Zap className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="mb-2 font-semibold">Verifiable Randomness</h3>
            <p className="text-muted-foreground text-sm">
              Pyth Network integration for cryptographically secure and
              verifiable random number generation.
            </p>
          </div>
        </div>
      </section>

      {/* Template Notice */}
      <section className="bg-yellow-50 mt-16 p-6 border border-yellow-200 rounded-lg">
        <div className="flex items-start gap-3">
          <div className="flex flex-shrink-0 justify-center items-center bg-yellow-400 mt-0.5 rounded-full w-6 h-6">
            <span className="font-bold text-yellow-900 text-xs">!</span>
          </div>
          <div>
            <h3 className="mb-2 font-semibold text-yellow-900">
              Template Implementation Notice
            </h3>
            <p className="text-yellow-800 text-sm">
              This is a template implementation with placeholder functions. For
              production use:
            </p>
            <ul className="space-y-1 mt-2 ml-4 text-yellow-800 text-sm list-disc">
              <li>
                Replace template encryption with production-ready AES-GCM
                implementation
              </li>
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
