"use client";

import {
  Activity,
  Archive,
  BarChart3,
  CheckCircle,
  Clock,
  Copy,
  Database,
  Eye,
  FileText,
  Globe,
  Lock,
  Package,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Upload,
  XCircle,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { sepolia } from "@account-kit/infra";
import AlchemySmartWallet, { createSmartWalletWithUI } from "@/utils/walletService";
import { Button } from "@/components/button";
import { DragUpload } from "@/components/drag-upload";
import { Navigation } from "@/components/navigation";
import { ProcessStepper } from "@/components/process-stepper";
import { Sidebar } from "@/components/sidebar";
import { StatsCard } from "@/components/stats-card";
import type { FileWithPreview, ProcessStep } from "@/components/types";

// Mock data for demonstration
const mockDataDumps = [
  {
    id: "dd-001",
    name: "Financial_Q4_2024.csv",
    size: "2.4 MB",
    status: "verified",
    uploadedAt: "2024-01-15T10:30:00Z",
    txHash: "0x1234...abcd",
    encryption: "AES-256-GCM",
    ipfsHash: "QmX4B2...",
    verificationCount: 3,
  },
  {
    id: "dd-002",
    name: "UserData_Backup.json",
    size: "15.7 MB",
    status: "encrypting",
    uploadedAt: "2024-01-15T11:45:00Z",
    progress: 67,
  },
  {
    id: "dd-003",
    name: "Medical_Records.pdf",
    size: "5.8 MB",
    status: "failed",
    uploadedAt: "2024-01-15T09:15:00Z",
    error: "Network timeout during verification",
  },
];

export default function Home() {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isDumpingInProgress, setIsDumpingInProgress] = useState(false);
  const [currentDumpId, setCurrentDumpId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState("dashboard");
  const [realTimeStats, setRealTimeStats] = useState({
    totalDumps: 1247,
    totalSize: "847.2 GB",
    activeEncryptions: 5,
    successRate: 99.2,
  });
  const [dumpingSteps, setDumpingSteps] = useState<ProcessStep[]>([]);
  const [walletStatus, setWalletStatus] = useState<
    "disconnected" | "connecting" | "connected" | "error"
  >("disconnected");
  const [wallet, setWallet] = useState<AlchemySmartWallet | null>(null);
  const [walletAddress, setWalletAddress] = useState<string | undefined>();

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeStats((prev) => ({
        ...prev,
        totalDumps: prev.totalDumps + Math.floor(Math.random() * 3),
        activeEncryptions: Math.floor(Math.random() * 10),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const navigationItems = [
    {
      name: "Dashboard",
      href: "dashboard",
      icon: <BarChart3 className="w-5 h-5" />,
      active: activeView === "dashboard",
    },
    {
      name: "Upload Data",
      href: "upload",
      icon: <Upload className="w-5 h-5" />,
      active: activeView === "upload",
      badge: files.length > 0 ? files.length.toString() : undefined,
    },
    {
      name: "Data Dumps",
      href: "dumps",
      icon: <Archive className="w-5 h-5" />,
      active: activeView === "dumps",
      badge: "1.2k",
    },
  ];

  const handleFilesSelected = (selectedFiles: FileWithPreview[]) => {
    setFiles(selectedFiles);
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleStartDataDump = async () => {
    if (files.length === 0) return;

    setIsDumpingInProgress(true);
    const dumpId = `dump-${Date.now()}`;
    setCurrentDumpId(dumpId);
    setActiveView("dump-process");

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
    setRealTimeStats((prev) => ({
      ...prev,
      totalDumps: prev.totalDumps + files.length,
    }));

    setFiles([]);
    setIsDumpingInProgress(false);

    // Show success notification
    const notification = document.createElement("div");
    notification.className =
      "fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-in slide-in-from-right-2 fade-in-0 duration-300";
    notification.textContent = `✅ Data dump completed successfully! (ID: ${dumpId})`;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 5000);
  };

  const executeStep = async (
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
  };

  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return (
          <div className="space-y-8">
            {/* Header */}
            <div className="flex sm:flex-row flex-col justify-between sm:items-center gap-4">
              <div>
                <h1 className="bg-clip-text bg-gradient-to-r from-foreground to-foreground/70 font-bold text-transparent text-3xl">
                  Dashboard Overview
                </h1>
                <p className="mt-2 text-muted-foreground">
                  Real-time monitoring of your secure data dumps and system
                  status
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900/30 px-3 py-1.5 rounded-lg">
                  <div className="bg-green-500 rounded-full w-2 h-2 animate-pulse" />
                  <span className="font-medium text-green-700 dark:text-green-300 text-sm">
                    System Healthy
                  </span>
                </div>
                <Button variant="outline" size="sm">
                  <RefreshCw className="mr-2 w-4 h-4" />
                  Refresh
                </Button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="gap-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
              <StatsCard
                title="Total Data Dumps"
                value={realTimeStats.totalDumps.toLocaleString()}
                description="Successfully processed dumps"
                icon={<Database className="w-5 h-5 text-blue-600" />}
                trend={{ value: 12.3, isPositive: true }}
              />
              <StatsCard
                title="Total Storage Used"
                value={realTimeStats.totalSize}
                description="Encrypted data stored"
                icon={<Archive className="w-5 h-5 text-green-600" />}
                trend={{ value: 8.7, isPositive: true }}
              />
              <StatsCard
                title="Active Encryptions"
                value={realTimeStats.activeEncryptions}
                description="Files being processed"
                icon={<Activity className="w-5 h-5 text-orange-600" />}
              />
              <StatsCard
                title="Success Rate"
                value={`${realTimeStats.successRate}%`}
                description="Last 30 days"
                icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
                trend={{ value: 2.1, isPositive: true }}
              />
            </div>

            {/* Recent Activity */}
            <div className="gap-8 grid lg:grid-cols-3">
              <div className="lg:col-span-2 bg-card/50 backdrop-blur-sm p-6 border border-border/50 rounded-2xl">
                <h3 className="flex items-center gap-2 mb-6 font-semibold text-lg">
                  <Clock className="w-5 h-5 text-primary" />
                  Recent Data Dumps
                </h3>
                <div className="space-y-4">
                  {mockDataDumps.map((dump) => (
                    <div
                      key={dump.id}
                      className="flex justify-between items-center bg-background/50 p-4 border border-border/30 rounded-xl"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            dump.status === "verified"
                              ? "bg-green-500"
                              : dump.status === "encrypting"
                              ? "bg-yellow-500 animate-pulse"
                              : "bg-red-500"
                          }`}
                        />
                        <div>
                          <p className="font-medium text-sm">{dump.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {dump.size} •{" "}
                            {new Date(dump.uploadedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {dump.status === "verified" && (
                          <Button variant="outline" size="sm">
                            <Eye className="mr-1 w-3 h-3" />
                            View
                          </Button>
                        )}
                        {dump.status === "encrypting" && (
                          <div className="bg-yellow-100 px-2 py-1 rounded text-yellow-600 text-xs">
                            {dump.progress}%
                          </div>
                        )}
                        {dump.status === "failed" && (
                          <Button variant="outline" size="sm">
                            <RefreshCw className="mr-1 w-3 h-3" />
                            Retry
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {/* Network Status */}
                <div className="bg-card/50 backdrop-blur-sm p-6 border border-border/50 rounded-2xl">
                  <h4 className="flex items-center gap-2 mb-4 font-semibold">
                    <Globe className="w-4 h-4 text-primary" />
                    Network Status
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Polygon Mumbai</span>
                      <div className="flex items-center gap-2">
                        <div className="bg-green-500 rounded-full w-2 h-2" />
                        <span className="text-green-600 text-xs">Online</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">IPFS Gateway</span>
                      <div className="flex items-center gap-2">
                        <div className="bg-green-500 rounded-full w-2 h-2" />
                        <span className="text-green-600 text-xs">Healthy</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Pyth Oracle</span>
                      <div className="flex items-center gap-2">
                        <div className="bg-yellow-500 rounded-full w-2 h-2" />
                        <span className="text-yellow-600 text-xs">Syncing</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-card/50 backdrop-blur-sm p-6 border border-border/50 rounded-2xl">
                  <h4 className="mb-4 font-semibold">Quick Actions</h4>
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      className="justify-start w-full"
                      onClick={() => setActiveView("upload")}
                    >
                      <Upload className="mr-2 w-4 h-4" />
                      Upload New Data
                    </Button>
                    <Button
                      variant="outline"
                      className="justify-start w-full"
                      onClick={() => setActiveView("dumps")}
                    >
                      <Archive className="mr-2 w-4 h-4" />
                      View All Dumps
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "upload":
        return (
          <div className="mx-auto max-w-4xl">
            <div className="relative bg-card/80 shadow-black/5 shadow-xl backdrop-blur-sm p-8 md:p-12 border border-border/50 rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5 pointer-events-none" />
              <div className="top-0 right-0 absolute bg-gradient-to-bl from-primary/10 to-transparent blur-2xl rounded-full w-32 h-32" />

              <div className="z-10 relative">
                <div className="mb-8 text-center">
                  <h2 className="bg-clip-text bg-gradient-to-r from-foreground to-foreground/70 mb-4 font-bold text-transparent text-3xl">
                    Upload & Encrypt Data
                  </h2>
                  <p className="mx-auto max-w-md text-muted-foreground/80">
                    Drag and drop your files or click to browse. All files are
                    encrypted before upload.
                  </p>
                </div>

                <div className="space-y-8">
                  <DragUpload
                    onFilesSelected={handleFilesSelected}
                    multiple={true}
                    maxSize={50 * 1024 * 1024}
                    showPreview={true}
                    previewFiles={files}
                    onRemoveFile={handleRemoveFile}
                  />

                  {files.length > 0 && (
                    <div className="space-y-6 bg-gradient-to-br from-muted/30 to-muted/10 backdrop-blur-sm p-6 border border-border/30 rounded-2xl">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex justify-center items-center bg-primary/10 rounded-lg w-8 h-8">
                          <Lock className="w-4 h-4 text-primary" />
                        </div>
                        <h3 className="font-semibold text-lg">
                          Encryption Settings
                        </h3>
                      </div>

                      <div className="gap-6 grid grid-cols-1 md:grid-cols-2">
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 bg-card/50 p-4 border border-border/30 rounded-xl">
                            <div className="flex justify-center items-center bg-blue-500/10 rounded-lg w-10 h-10">
                              <Shield className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <label className="font-medium text-foreground text-sm">
                                Algorithm
                              </label>
                              <p className="text-muted-foreground text-sm">
                                AES-256-GCM + WASM
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 bg-card/50 p-4 border border-border/30 rounded-xl">
                            <div className="flex justify-center items-center bg-purple-500/10 rounded-lg w-10 h-10">
                              <Globe className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                              <label className="font-medium text-foreground text-sm">
                                Network
                              </label>
                              <p className="text-muted-foreground text-sm">
                                Polygon Mumbai
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center gap-3 bg-card/50 p-4 border border-border/30 rounded-xl">
                            <div className="flex justify-center items-center bg-emerald-500/10 rounded-lg w-10 h-10">
                              <Zap className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <label className="font-medium text-foreground text-sm">
                                Randomness
                              </label>
                              <p className="text-muted-foreground text-sm">
                                Pyth Network VRF
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 bg-card/50 p-4 border border-border/30 rounded-xl">
                            <div className="flex justify-center items-center bg-orange-500/10 rounded-lg w-10 h-10">
                              <Package className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                              <label className="font-medium text-foreground text-sm">
                                Total Files
                              </label>
                              <p className="text-muted-foreground text-sm">
                                {files.length} files •{" "}
                                {(
                                  files.reduce(
                                    (acc, file) => acc + file.size,
                                    0
                                  ) / 1024
                                ).toFixed(1)}{" "}
                                KB
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex sm:flex-row flex-col gap-4 pt-6">
                    <Button
                      onClick={handleStartDataDump}
                      disabled={files.length === 0 || isDumpingInProgress}
                      size="lg"
                      className="group relative flex-1 hover:shadow-primary/25 hover:shadow-xl rounded-xl h-12 overflow-hidden font-semibold hover:scale-[1.02] transition-all duration-300"
                    >
                      <div className="z-10 relative flex justify-center items-center">
                        {isDumpingInProgress ? (
                          <>
                            <div className="mr-3 border-2 border-white/30 border-t-white rounded-full w-5 h-5 animate-spin" />
                            <span className="animate-pulse">Processing...</span>
                          </>
                        ) : (
                          <>
                            <Database className="mr-3 w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                            <span>
                              Start Data Dump{" "}
                              {files.length > 0 && `(${files.length} files)`}
                            </span>
                          </>
                        )}
                      </div>
                      {!isDumpingInProgress && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform -translate-x-full group-hover:translate-x-full duration-1000" />
                      )}
                    </Button>

                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setFiles([])}
                      className="hover:bg-muted/50 hover:shadow-lg px-8 rounded-xl h-12 font-medium hover:scale-105 transition-all duration-200"
                      disabled={files.length === 0}
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "dump-process":
        return (
          <div className="mx-auto max-w-4xl">
            <div className="mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-bold text-2xl">Data Dump Process</h2>
                  <p className="text-muted-foreground">
                    Real-time monitoring of sequential data dumping process
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {!isDumpingInProgress && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveView("upload")}
                    >
                      Back to Upload
                    </Button>
                  )}
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                      isDumpingInProgress
                        ? "bg-blue-100 dark:bg-blue-900/30"
                        : dumpingSteps.some((s) => s.status === "failed")
                        ? "bg-red-100 dark:bg-red-900/30"
                        : "bg-green-100 dark:bg-green-900/30"
                    }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full ${
                        isDumpingInProgress
                          ? "bg-blue-500 animate-pulse"
                          : dumpingSteps.some((s) => s.status === "failed")
                          ? "bg-red-500"
                          : "bg-green-500"
                      }`}
                    />
                    <span
                      className={`text-sm font-medium ${
                        isDumpingInProgress
                          ? "text-blue-700 dark:text-blue-300"
                          : dumpingSteps.some((s) => s.status === "failed")
                          ? "text-red-700 dark:text-red-300"
                          : "text-green-700 dark:text-green-300"
                      }`}
                    >
                      {isDumpingInProgress
                        ? "Processing"
                        : dumpingSteps.some((s) => s.status === "failed")
                        ? "Failed"
                        : "Complete"}
                    </span>
                  </div>
                </div>
              </div>

              {currentDumpId && (
                <div className="bg-muted/30 mt-4 p-3 rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Dump ID:</span>
                    <code className="bg-background/50 px-2 py-1 rounded font-mono">
                      {currentDumpId}
                    </code>
                    <Button variant="ghost" size="sm" className="p-0 w-6 h-6">
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-card/80 shadow-black/5 shadow-xl backdrop-blur-sm p-8 border border-border/50 rounded-3xl">
              <ProcessStepper
                steps={dumpingSteps}
                currentStep={
                  dumpingSteps.find((s) => s.status === "in-progress")?.id
                }
              />

              {dumpingSteps.length === 0 && (
                <div className="py-12 text-center">
                  <div className="flex justify-center items-center bg-muted/20 mx-auto mb-4 rounded-2xl w-16 h-16">
                    <Database className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="mb-2 font-semibold text-lg">Ready to Start</h3>
                  <p className="text-muted-foreground">
                    The data dumping process will begin shortly...
                  </p>
                </div>
              )}
            </div>

            {!isDumpingInProgress &&
              dumpingSteps.length > 0 &&
              !dumpingSteps.some((s) => s.status === "failed") && (
                <div className="mt-6 text-center">
                  <div className="inline-flex items-center gap-2 bg-green-50 dark:bg-green-900/20 px-6 py-3 border border-green-200 dark:border-green-800 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-700 dark:text-green-300">
                      Data dump completed successfully!
                    </span>
                  </div>
                </div>
              )}

            {dumpingSteps.some((s) => s.status === "failed") && (
              <div className="mt-6 text-center">
                <div className="inline-flex items-center gap-2 bg-red-50 dark:bg-red-900/20 px-6 py-3 border border-red-200 dark:border-red-800 rounded-xl">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <span className="font-medium text-red-700 dark:text-red-300">
                    Data dump process failed. Please check the logs above.
                  </span>
                </div>
                <div className="mt-4">
                  <Button onClick={() => setActiveView("upload")}>
                    Try Again
                  </Button>
                </div>
              </div>
            )}
          </div>
        );

      case "dumps":
        return (
          <div className="space-y-6">
            <div className="flex sm:flex-row flex-col justify-between sm:items-center gap-4">
              <div>
                <h2 className="font-bold text-2xl">Data Dumps</h2>
                <p className="text-muted-foreground">
                  Manage and monitor your encrypted data dumps
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Search className="mr-2 w-4 h-4" />
                  Search
                </Button>
                <Button size="sm" onClick={() => setActiveView("upload")}>
                  <Upload className="mr-2 w-4 h-4" />
                  New Upload
                </Button>
              </div>
            </div>

            <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-border/50">
                <div className="gap-4 grid grid-cols-4">
                  <div className="font-medium text-muted-foreground text-sm">
                    File
                  </div>
                  <div className="font-medium text-muted-foreground text-sm">
                    Status
                  </div>
                  <div className="font-medium text-muted-foreground text-sm">
                    Size
                  </div>
                  <div className="font-medium text-muted-foreground text-sm">
                    Actions
                  </div>
                </div>
              </div>
              <div className="divide-y divide-border/50">
                {mockDataDumps.map((dump) => (
                  <div
                    key={dump.id}
                    className="hover:bg-accent/20 p-6 transition-colors"
                  >
                    <div className="items-center gap-4 grid grid-cols-4">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium text-sm">{dump.name}</p>
                          <p className="text-muted-foreground text-xs">
                            {dump.id}
                          </p>
                        </div>
                      </div>
                      <div>
                        <div
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                            dump.status === "verified"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                              : dump.status === "encrypting"
                              ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                          }`}
                        >
                          {dump.status === "verified" ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : dump.status === "encrypting" ? (
                            <Clock className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          {dump.status}
                        </div>
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {dump.size}
                      </div>
                      <div className="flex gap-2">
                        {dump.status === "verified" && (
                          <Button variant="outline" size="sm">
                            <Eye className="mr-1 w-3 h-3" />
                            View Details
                          </Button>
                        )}
                        {dump.status === "failed" && (
                          <Button variant="outline" size="sm">
                            <RefreshCw className="mr-1 w-3 h-3" />
                            Retry
                          </Button>
                        )}
                      </div>
                    </div>
                    {dump.status === "verified" && dump.txHash && (
                      <div className="bg-muted/30 mt-3 p-3 rounded-lg">
                        <div className="gap-4 grid grid-cols-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">
                              Transaction Hash:
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="font-mono">{dump.txHash}</code>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 w-6 h-6"
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">
                              IPFS Hash:
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="font-mono">{dump.ipfsHash}</code>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-0 w-6 h-6"
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex justify-center items-center h-96">
            <div className="text-center">
              <div className="flex justify-center items-center bg-muted/20 mx-auto mb-4 rounded-2xl w-16 h-16">
                <Settings className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="mb-2 font-semibold text-lg">Coming Soon</h3>
              <p className="text-muted-foreground">
                This section is under development
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex bg-gradient-to-br from-background via-background/95 to-background/90 min-h-screen">
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        expandedWidthClass="w-96"
        className="top-0 sticky h-auto"
        walletControls={{
          status: walletStatus,
          address: walletAddress,
          chainName: "Sepolia",
          onConnect: async () => {
            try {
              if (walletStatus === "connected") return;
              setWalletStatus("connecting");
              const apiKey = (process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || "") as string;
              const w = await createSmartWalletWithUI(apiKey, sepolia);
              setWallet(w);
              const addr = w.getAddress();
              setWalletAddress(addr);
              setWalletStatus("connected");
            } catch (e) {
              console.error("Wallet connect failed", e);
              setWalletStatus("error");
            }
          },
          onDisconnect: () => {
            setWallet(null);
            setWalletAddress(undefined);
            setWalletStatus("disconnected");
          },
        }}
      >
        <Navigation
          items={navigationItems}
          onItemClick={(item) => setActiveView(item.href)}
        />
      </Sidebar>

      {/* Main Content */}
      <div className="z-10 relative flex-1">
        <div className="p-8">{renderContent()}</div>
      </div>
    </div>
  );
}
