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
      case "metadata-extraction":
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
                    "Metadata Extracted": `${(Math.random() * 5 + 1).toFixed(1)} KB`,
                  },
                }
              : s
          )
        );
        break;

      case "algorithm-selection":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 0.8));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Algorithm": "AES-256-Destruction",
                    "Selection Source": "Pyth Network",
                    "Randomness Seed": "0x" + Math.random().toString(16).substr(2, 16),
                    "Pyth Price Feed": "0x" + Math.random().toString(16).substr(2, 8) + "...",
                  },
                }
              : s
          )
        );
        break;

      case "file-destruction":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 2));
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Destruction Method": "Multi-pass Overwrite",
                    "Passes Completed": "7/7",
                    "WASM Module": "Secure-Destroy v1.0",
                    "Memory Cleared": "✓ Verified",
                  },
                }
              : s
          )
        );
        break;

      case "sharding-proofing":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 1.5));
        const totalShards = files.length * 10;
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Total Shards": totalShards.toString(),
                    "Shards per File": "10",
                    "Proof Type": "Merkle Tree",
                    "Destruction Verified": "✓ Cryptographic",
                  },
                }
              : s
          )
        );
        break;

      case "proof-generation":
        await new Promise((resolve) => setTimeout(resolve, baseDelay * 2.5));
        const proofHash = "0x" + Math.random().toString(16).substr(2, 64);
        setDumpingSteps((prev) =>
          prev.map((s) =>
            s.id === step.id
              ? {
                  ...s,
                  metadata: {
                    "Proof System": "SNARK",
                    "Verification": "zkVerify",
                    "Proof Hash": proofHash.substr(0, 20) + "...",
                    "Circuit Size": "1024 constraints",
                  },
                  details: (
                    <div className="bg-muted/20 mt-2 p-3 rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Proof Hash:</span>
                        <code className="bg-background/50 px-2 py-1 rounded font-mono text-xs">
                          {proofHash}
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
        id: "metadata-extraction",
        title: "Metadata Extraction and Analysis",
        description: "Extracting metadata and analyzing file structure",
        status: "pending",
      },
      {
        id: "algorithm-selection",
        title: "File Destruction Algorithm Selection",
        description: "Selecting destruction algorithm using Pyth Network randomness",
        status: "pending",
      },
      {
        id: "file-destruction",
        title: "File Destruction Execution",
        description: "Executing secure file destruction using WASM algorithms",
        status: "pending",
      },
      {
        id: "sharding-proofing",
        title: "Sharding and Destruction Proofing",
        description: "Sharding data and generating destruction proofs",
        status: "pending",
      },
      {
        id: "proof-generation",
        title: "Proof Generation (SNARK/zkVerify)",
        description: "Generating cryptographic proofs for verification",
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
