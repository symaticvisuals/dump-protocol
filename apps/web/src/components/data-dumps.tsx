"use client";

import {
  CheckCircle,
  Clock,
  Copy,
  Eye,
  FileText,
  RefreshCw,
  Search,
  Upload,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/button";

interface DataDumpsProps {
  onNavigateToUpload: () => void;
}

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

export function DataDumps({ onNavigateToUpload }: DataDumpsProps) {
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
          <Button size="sm" onClick={onNavigateToUpload}>
            <Upload className="mr-2 w-4 h-4" />
            New Upload
          </Button>
        </div>
      </div>

      <div className="bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-border/50">
          <div className="gap-4 grid grid-cols-4">
            <div className="font-medium text-muted-foreground text-sm">File</div>
            <div className="font-medium text-muted-foreground text-sm">Status</div>
            <div className="font-medium text-muted-foreground text-sm">Size</div>
            <div className="font-medium text-muted-foreground text-sm">Actions</div>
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
                    <p className="text-muted-foreground text-xs">{dump.id}</p>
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
                <div className="text-muted-foreground text-sm">{dump.size}</div>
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
                        <Button variant="ghost" size="sm" className="p-0 w-6 h-6">
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">IPFS Hash:</span>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="font-mono">{dump.ipfsHash}</code>
                        <Button variant="ghost" size="sm" className="p-0 w-6 h-6">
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
}