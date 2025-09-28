"use client";


import { useState, useCallback } from "react";
import { Copy, CheckCircle } from "lucide-react";
import type { FileWithPreview, ProcessStep } from "@/components/types";

export function useDataDump() {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDumpingInProgress, setIsDumpingInProgress] = useState(false);
  const [currentDumpId, setCurrentDumpId] = useState<string | null>(null);
  const [dumpingSteps, setDumpingSteps] = useState<ProcessStep[]>([]);

  const handleFilesSelected = useCallback((selectedFiles: FileWithPreview[]) => {
    setFiles(selectedFiles);
  }, []);

  const handleRemoveFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleClearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  const executeStep = useCallback(async (
    step: ProcessStep,
    files: FileWithPreview[]
  ): Promise<void> => {
    const baseDelay = 1000 + Math.random() * 2000; // 1-3 seconds

    switch (step.id) {
      case "validation":
        await new Promise((resolve) => setTimeout(resolve, baseDelay));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Files Count": files.length.toString(),
                    "Total Size": `${(
                      files.reduce((acc, f) => acc + f.size, 0) / 1024
                    ).toFixed(1)} KB`,
                    "File Types": [
                      ...new Set(files.map((f) => f.type || "unknown")),
                    ].join(", "),
                  },
                }
              : s
          )
        );
        break;

      case "preprocessing":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 1.5));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Data Chunks": Math.ceil(
                      files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)
                    ).toString(),
                    Compression: "GZIP",
                    "Metadata Size": "2.4 KB",
                  },
                }
              : s
          )
        );
        break;

      case "key-generation":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 0.8));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Key Algorithm": "AES-256",
                    "Key Derivation": "PBKDF2",
                    Salt: "0x" + Math.random().toString(16).substr(2, 16),
                    "Pyth Price Feed":
                      "0x" + Math.random().toString(16).substr(2, 8) + "...",
                  },
                }
              : s
          )
        );
        break;

      case "encryption":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 2));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    Algorithm: "AES-256-GCM",
                    Mode: "Authenticated Encryption",
                    "IV Length": "12 bytes",
                    "Tag Length": "16 bytes",
                  },
                }
              : s
          )
        );
        break;

      case "ipfs-upload":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 2.5));
        const ipfsHash = "Qm" + Math.random().toString(36).substr(2, 44);
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "IPFS Hash": ipfsHash,
                    Gateway: "https://ipfs.io/ipfs/",
                    "Pin Status": "Pinned",
                    Replication: "3 nodes",
                  },
                  details: (
                    <div className="bg-muted/20 mt-2 p-3 rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">IPFS URL:</span>
                        <code className="bg-background/50 px-2 py-1 rounded font-mono text-xs">
                          https://ipfs.io/ipfs/{ipfsHash}
                        </code>
                        <button className="text-primary hover:text-primary/80">
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ),
                }
              : s
          )
        );
        break;

      case "blockchain-tx":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 1.8));
        const txHash = "0x" + Math.random().toString(16).substr(2, 64);
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Transaction Hash": txHash.substr(0, 20) + "...",
                    "Block Number": Math.floor(
                      Math.random() * 1000000
                    ).toString(),
                    "Gas Used": Math.floor(
                      21000 + Math.random() * 50000
                    ).toString(),
                    Network: "Polygon Mumbai",
                  },
                  details: (
                    <div className="space-y-2 mt-2">
                      <div className="bg-muted/20 p-3 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">
                            Tx Hash:
                          </span>
                          <code className="bg-background/50 px-2 py-1 rounded font-mono text-xs">
                            {txHash}
                          </code>
                          <button className="text-primary hover:text-primary/80">
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground text-xs">
                        <div className="bg-green-500 rounded-full w-2 h-2 animate-pulse" />
                        <span>Waiting for confirmation (1/12 blocks)</span>
                      </div>
                    </div>
                  ),
                }
              : s
          )
        );
        break;

      case "verification":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 1.2));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    Confirmations: "12/12",
                    "Block Hash":
                      "0x" + Math.random().toString(16).substr(2, 16) + "...",
                    "Integrity Check": "PASSED",
                    Availability: "100%",
                  },
                }
              : s
          )
        );
        break;

      case "completion":
        await new Promise((resolve) => setTimeout(resolve, 500));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Dump ID": currentDumpId || "Unknown",
                    Status: "VERIFIED",
                    "Retrieval Key":
                      "0x" + Math.random().toString(16).substr(2, 16) + "...",
                    "Backup Nodes": "5 replicas",
                  },
                }
              : s
          )
        );
        break;

      default:
        await new Promise((resolve) => setTimeout(resolve, baseDelay));
    }
  }, [currentDumpId]);

  const handleStartDataDump = useCallback(async () => {
    if (files.length === 0) return;

    setIsDumpingInProgress(true);
    const dumpId = `dump-${Date.now()}`;
    setCurrentDumpId(dumpId);

    // Initialize all steps
    const steps: ProcessStep[] = [
      {
        id: "validation",
        title: "File Validation",
        description: "Validating file integrity, size limits, and formats",
        status: "pending",
      },
      {
        id: "preprocessing",
        title: "Data Preprocessing",
        description: "Analyzing file structure and preparing for encryption",
        status: "pending",
      },
      {
        id: "key-generation",
        title: "Key Generation",
        description:
          "Generating cryptographic keys using Pyth Network randomness",
        status: "pending",
      },
      {
        id: "encryption",
        title: "WASM Encryption",
        description: "Encrypting data using AES-256-GCM with WebAssembly",
        status: "pending",
      },
      {
        id: "ipfs-upload",
        title: "IPFS Storage",
        description: "Uploading encrypted data to IPFS distributed storage",
        status: "pending",
      },
      {
        id: "blockchain-tx",
        title: "Blockchain Transaction",
        description: "Creating transaction with metadata on Polygon Mumbai",
        status: "pending",
      },
      {
        id: "verification",
        title: "Verification",
        description: "Verifying transaction confirmation and data integrity",
        status: "pending",
      },
      {
        id: "completion",
        title: "Process Complete",
        description: "Data dump successfully completed and verified",
        status: "pending",
      },
    ];

    setDumpingSteps(steps);

    // Execute each step sequentially
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];

      // Start step
      setDumpingSteps((prev) =>
        prev.map((s) =>
          s.id === step.id
            ? { ...s, status: "in-progress", startTime: new Date() }
            : s
        )
      );

      try {
        // Simulate step execution with realistic timing and metadata
        await executeStep(step, files);

        // Complete step
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? { ...s, status: "completed", endTime: new Date() }
              : s
          )
        );

        // Small delay between steps
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        // Handle step failure
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  status: "failed",
                  endTime: new Date(),
                  error:
                    error instanceof Error ? error.message : "Unknown error",
                }
              : s
          )
        );

        setIsDumpingInProgress(false);
        return;
      }
    }

    // Success completion
    setFiles([]);
    setIsDumpingInProgress(false);

    // Show success notification
    const notification = document.createElement("div");
    notification.className =
      "fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-in slide-in-from-right-2 fade-in-0 duration-300";
    
    // Create notification with icon
    const iconSpan = document.createElement("span");
    iconSpan.innerHTML = `<svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>`;
    notification.appendChild(iconSpan);
    
    const textSpan = document.createElement("span");
    textSpan.textContent = `Data dump completed successfully! (ID: ${dumpId})`;
    notification.appendChild(textSpan);
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 5000);
  }, [files, executeStep]);

  return {
    files,
    isDumpingInProgress,
    currentDumpId,
    dumpingSteps,
    handleFilesSelected,
    handleRemoveFile,
    handleClearFiles,
    handleStartDataDump,
  };
}
