"use client";

import {
  Archive,
  BarChart3,
  Settings,
  Upload,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Navigation } from "@/components/navigation";
import { Sidebar } from "@/components/sidebar";
import { Dashboard } from "@/components/dashboard";
import { Upload as UploadComponent } from "@/components/upload";
import { DumpProcess } from "@/components/dump-process";
import { DataDumps } from "@/components/data-dumps";
import { useDataDump } from "@/hooks/use-data-dump";


export default function DashboardPage() {
  const {
    files,
    isDumpingInProgress,
    currentDumpId,
    dumpingSteps,
    handleFilesSelected,
    handleRemoveFile,
    handleClearFiles,
    handleStartDataDump,
  } = useDataDump();
  
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeView, setActiveView] = useState("dashboard");
  const [realTimeStats, setRealTimeStats] = useState({
    totalDumps: 1247,
    totalSize: "847.2 GB",
    activeEncryptions: 5,
    successRate: 99.2,
  });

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

  // Update real-time stats when files change
  useEffect(() => {
    if (files.length > 0 && !isDumpingInProgress) {
      setRealTimeStats((prev) => ({
        ...prev,
        totalDumps: prev.totalDumps + files.length,
      }));
    }
  }, [files.length, isDumpingInProgress]);

  // Switch to dump process view when dumping starts
  useEffect(() => {
    if (isDumpingInProgress) {
      setActiveView("dump-process");
    }
  }, [isDumpingInProgress]);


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



  const renderContent = () => {
    switch (activeView) {
      case "dashboard":
        return (
          <Dashboard
            realTimeStats={realTimeStats}
            onNavigate={setActiveView}
          />
        );

      case "upload":
        return (
          <UploadComponent
            files={files}
            isDumpingInProgress={isDumpingInProgress}
            onFilesSelected={handleFilesSelected}
            onRemoveFile={handleRemoveFile}
            onStartDataDump={handleStartDataDump}
            onClearFiles={handleClearFiles}
          />
        );

      case "dump-process":
        return (
          <DumpProcess
            isDumpingInProgress={isDumpingInProgress}
            currentDumpId={currentDumpId}
            dumpingSteps={dumpingSteps}
            onNavigateToUpload={() => setActiveView("upload")}
          />
        );

      case "dumps":
        return (
          <DataDumps
            onNavigateToUpload={() => setActiveView("upload")}
          />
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
    <div className="flex bg-gradient-to-br from-background via-background/95 to-background/90 h-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        expandedWidthClass="w-96"
        className="top-0 sticky h-screen"
      >
        <Navigation
          items={navigationItems}
          onItemClick={(item) => setActiveView(item.href)}
          collapsed={sidebarCollapsed}
        />
      </Sidebar>

      {/* Main Content */}
      <div className="z-10 relative flex-1 overflow-y-auto">
        <div className="p-8">{renderContent()}</div>
      </div>

    </div>
  );
}