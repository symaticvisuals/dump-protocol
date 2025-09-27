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
  Globe,
  RefreshCw,
  Upload,
} from "lucide-react";
import { Button } from "@/components/button";
import { StatsCard } from "@/components/stats-card";

interface DashboardProps {
  realTimeStats: {
    totalDumps: number;
    totalSize: string;
    activeEncryptions: number;
    successRate: number;
  };
  onNavigate: (view: string) => void;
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

export function Dashboard({ realTimeStats, onNavigate }: DashboardProps) {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex sm:flex-row flex-col justify-between sm:items-center gap-4">
        <div>
          <h1 className="bg-clip-text bg-gradient-to-r from-foreground to-foreground/70 font-bold text-transparent text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-muted-foreground">
            Real-time monitoring of your secure data dumps and system status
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
                onClick={() => onNavigate("upload")}
              >
                <Upload className="mr-2 w-4 h-4" />
                Upload New Data
              </Button>
              <Button
                variant="outline"
                className="justify-start w-full"
                onClick={() => onNavigate("dumps")}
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
}