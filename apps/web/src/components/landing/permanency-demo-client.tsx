"use client";

import { useState, useEffect, useRef } from "react";
import { Upload, Dice6, Trash2, Shield, ExternalLink, FileText, CheckCircle, Play, Pause } from "lucide-react";
import { cn } from "@/lib/utils";

type DemoStage = "upload" | "algorithm" | "deleting" | "proof" | "complete";

const demoStages = [
  "Extracting metadata...",
  "Applying cryptographic overwriting...", 
  "Generating deletion proof...",
  "Recording on blockchain...",
  "PERMANENTLY DELETED"
];

const demoFiles = [
  { name: "financial_report.pdf", type: "PDF Document" },
  { name: "patient_records.docx", type: "Word Document" },
  { name: "security_audit.xlsx", type: "Spreadsheet" },
  { name: "confidential_video.mp4", type: "Video File" }
];

export function PermanencyDemoClient() {
  const [currentStage, setCurrentStage] = useState<DemoStage>("upload");
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Start/pause animation when the section enters/leaves viewport
  useEffect(() => {
    if (!containerRef.current || typeof IntersectionObserver === "undefined") return;

    const target = containerRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        // Start when at least 35% visible, pause when not
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          setIsAnimating(!userPaused);
        } else {
          setIsAnimating(false);
        }
      },
      { threshold: [0, 0.1, 0.35, 0.6, 1] }
    );

    observer.observe(target);
    return () => observer.unobserve(target);
  }, [userPaused]);

  // Main animation loop
  useEffect(() => {
    if (!isAnimating) return;

    let timeouts: NodeJS.Timeout[] = [];
    let progressInterval: NodeJS.Timeout | null = null;

    const cycleDemo = () => {
      // Clear any existing timeouts
      timeouts.forEach(clearTimeout);
      if (progressInterval) clearInterval(progressInterval);
      timeouts = [];

      // Reset state to ensure clean start
      setProgress(0);
      
      // Start with file selection
      const currentFile = demoFiles[currentFileIndex];
      setSelectedFile(currentFile.name);
      setCurrentStage("upload");
      
      timeouts.push(setTimeout(() => {
        if (!isAnimating) return;
        setCurrentStage("algorithm");
        
        timeouts.push(setTimeout(() => {
          if (!isAnimating) return;
          setCurrentStage("deleting");
          
          // Animate progress
          let progressValue = 0;
          setProgress(0);
          progressInterval = setInterval(() => {
            if (!isAnimating) {
              if (progressInterval) clearInterval(progressInterval);
              return;
            }
            progressValue += 2;
            setProgress(progressValue);
            
            if (progressValue >= 100) {
              if (progressInterval) clearInterval(progressInterval);
              setCurrentStage("proof");
              
              timeouts.push(setTimeout(() => {
                if (!isAnimating) return;
                setCurrentStage("complete");
                
                timeouts.push(setTimeout(() => {
                  if (!isAnimating) return;
                  // Reset and move to next file
                  setProgress(0);
                  setCurrentFileIndex((prev) => (prev + 1) % demoFiles.length);
                  setSelectedFile(null);
                }, 3000));
              }, 2500));
            }
          }, 80);
        }, 2500));
      }, 2500));
    };

    // Start the first cycle
    cycleDemo();
    
    // Set up interval for continuous cycling
    const cycleInterval = setInterval(() => {
      if (isAnimating) {
        cycleDemo();
      }
    }, 15000);

    return () => {
      clearInterval(cycleInterval);
      timeouts.forEach(clearTimeout);
      if (progressInterval) clearInterval(progressInterval);
    };
  }, [isAnimating, currentFileIndex]);

  return (
    <div ref={containerRef} className="relative bg-card border border-border rounded-2xl p-8 space-y-8">
      
      {/* Animation Control */}
      <div className="absolute top-4 right-4">
        <button
          onClick={() => {
            if (isAnimating) {
              setUserPaused(true);
              setIsAnimating(false);
            } else {
              setUserPaused(false);
              setIsAnimating(true);
            }
          }}
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300",
            "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"
          )}
        >
          {isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          {isAnimating ? "Pause" : "Play"}
        </button>
      </div>
      
      {/* Current File Indicator */}
      {selectedFile && currentStage !== "upload" && (
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted/50 border border-border rounded-full text-sm">
            <FileText className="w-4 h-4 text-primary" />
            <span className="font-medium">Processing: {selectedFile}</span>
          </div>
        </div>
      )}
      
      {/* Upload Stage */}
      {currentStage === "upload" && (
        <div className="space-y-6">
          <div className="text-center space-y-4">
            <Upload className="w-12 h-12 text-primary mx-auto animate-bounce" />
            <h3 className="text-xl font-semibold">Selecting File for Deletion</h3>
            <p className="text-muted-foreground">Auto-cycling through different file types</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {demoFiles.map((file, index) => (
              <div
                key={file.name}
                className={cn(
                  "p-4 border rounded-xl transition-all duration-500 text-left space-y-2",
                  index === currentFileIndex && selectedFile === file.name
                    ? "border-primary bg-primary/10 scale-105 shadow-lg"
                    : "border-border bg-muted/30"
                )}
              >
                <FileText className={cn(
                  "w-8 h-8 transition-colors duration-300",
                  index === currentFileIndex && selectedFile === file.name
                    ? "text-primary"
                    : "text-muted-foreground"
                )} />
                <div className="space-y-1">
                  <div className={cn(
                    "font-medium text-sm transition-colors duration-300",
                    index === currentFileIndex && selectedFile === file.name
                      ? "text-primary"
                      : "text-foreground"
                  )}>
                    {file.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{file.type}</div>
                </div>
                {index === currentFileIndex && selectedFile === file.name && (
                  <div className="text-xs text-primary font-medium animate-pulse">
                    ▶ Selected for deletion
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Algorithm Selection Stage */}
      {currentStage === "algorithm" && (
        <div className="space-y-6 text-center">
          <Dice6 className="w-12 h-12 text-primary mx-auto animate-spin" />
          <h3 className="text-xl font-semibold">Pyth Network Selects Algorithm</h3>
          <p className="text-muted-foreground">
            Verifiable randomness prevents algorithm prediction attacks
          </p>
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
            <span className="text-sm font-medium text-primary">
              Selected: Multi-Pass Cryptographic Overwriting (Algorithm #3)
            </span>
          </div>
        </div>
      )}
      
      {/* Deletion Stage */}
      {currentStage === "deleting" && (
        <div className="space-y-6 text-center">
          <Trash2 className="w-12 h-12 text-[var(--color-delete)] mx-auto" />
          <h3 className="text-xl font-semibold">Secure Deletion In Progress</h3>
          <p className="text-muted-foreground">Multi-stage cryptographic overwriting process</p>
          
          {/* Deletion Stage Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {demoStages.map((stage, index) => {
              const stageProgress = Math.max(0, Math.min(100, (progress - index * 20) * 5));
              const isActive = progress >= index * 20;
              const isComplete = progress >= (index + 1) * 20;
              const isUpcoming = progress < index * 20;
              
              // Get appropriate icon for each stage
              const getStageIcon = (idx: number) => {
                const icons = [
                  <FileText key="file" className="w-6 h-6" />,
                  <Trash2 key="trash" className="w-6 h-6" />,
                  <Shield key="shield" className="w-6 h-6" />,
                  <Upload key="upload" className="w-6 h-6" />,
                  <CheckCircle key="check" className="w-6 h-6" />
                ];
                return icons[idx] || <FileText className="w-6 h-6" />;
              };
              
              return (
                <div
                  key={index}
                  className={cn(
                    "relative p-4 border rounded-xl transition-all duration-500",
                    "hover:shadow-md",
                    isComplete && "border-[var(--color-proof)] bg-[var(--color-proof)]/5 shadow-lg",
                    isActive && !isComplete && "border-primary bg-primary/5 shadow-md scale-105",
                    isUpcoming && "border-border bg-muted/30"
                  )}
                >
                  {/* Stage Icon */}
                  <div className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-3 transition-colors duration-300",
                    isComplete && "bg-[var(--color-proof)] text-white",
                    isActive && !isComplete && "bg-primary text-white",
                    isUpcoming && "bg-muted text-muted-foreground"
                  )}>
                    {isComplete ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : (
                      getStageIcon(index)
                    )}
                  </div>
                  
                  {/* Stage Number */}
                  <div className="text-xs font-bold mb-2 opacity-60">
                    STAGE {index + 1}
                  </div>
                  
                  {/* Stage Text */}
                  <div className={cn(
                    "text-sm font-medium text-center transition-colors duration-300",
                    isComplete && "text-[var(--color-proof)]",
                    isActive && !isComplete && "text-primary",
                    isUpcoming && "text-muted-foreground"
                  )}>
                    {stage}
                  </div>
                  
                  {/* Progress Bar */}
                  {isActive && !isComplete && (
                    <div className="mt-3">
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div 
                          className="h-1.5 bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${stageProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Completion Indicator */}
                  {isComplete && (
                    <div className="absolute -top-2 -right-2">
                      <div className="w-6 h-6 bg-[var(--color-proof)] rounded-full flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  )}
                  
                  {/* Active Pulse Effect */}
                  {isActive && !isComplete && (
                    <div className="absolute inset-0 border border-primary rounded-xl animate-pulse opacity-50" />
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Overall Progress */}
          <div className="max-w-md mx-auto">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>Overall Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="h-2 bg-gradient-to-r from-primary to-[var(--color-proof)] rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}
      
      {/* Proof Stage */}
      {currentStage === "proof" && (
        <div className="space-y-6 text-center">
          <Shield className="w-12 h-12 text-[var(--color-proof)] mx-auto" />
          <h3 className="text-xl font-semibold text-[var(--color-proof)]">
            Deletion Complete - Proof Generated
          </h3>
          <p className="text-muted-foreground">
            Mathematical proof: Your data is gone forever
          </p>
          
          <div className="bg-muted/50 border border-border rounded-xl p-6 text-left space-y-3">
            <div className="text-sm font-mono">
              <span className="text-muted-foreground">File Hash:</span> 
              <span className="ml-2">0xa1b2c3d4e5f6...</span>
            </div>
            <div className="text-sm font-mono">
              <span className="text-muted-foreground">Deletion Proof:</span> 
              <span className="ml-2">0x7f8e9d0c1b2a...</span>
            </div>
            <div className="text-sm font-mono">
              <span className="text-muted-foreground">Blockchain TX:</span> 
              <span className="ml-2">0x9e8d7c6b5a49...</span>
            </div>
          </div>
          
          <button
            className={cn(
              "flex items-center gap-2 mx-auto px-6 py-3 bg-[var(--color-proof)] text-white",
              "rounded-xl hover:bg-green-700 transition-colors duration-300"
            )}
            data-analytics="demo_proof_view"
          >
            View Immutable Record
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      )}
      
      {/* Complete Stage */}
      {currentStage === "complete" && (
        <div className="space-y-6 text-center">
          <CheckCircle className="w-16 h-16 text-[var(--color-proof)] mx-auto animate-pulse" />
          <h3 className="text-2xl font-bold text-[var(--color-proof)]">
            PERMANENTLY DELETED
          </h3>
          <p className="text-muted-foreground">
            File <strong>{selectedFile}</strong> has been cryptographically destroyed 
            and verified on the blockchain. This deletion is mathematically permanent.
          </p>
          
          {isAnimating && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
              <span>Auto-cycling to next file...</span>
            </div>
          )}
          
          {!isAnimating && (
            <button
              onClick={() => setIsAnimating(true)}
              className="px-6 py-3 border border-border rounded-xl hover:border-primary/50 transition-colors duration-300"
            >
              Resume Demo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
