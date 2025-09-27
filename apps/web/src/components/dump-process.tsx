"use client";

import {
  CheckCircle,
  Copy,
  Database,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/button";
import { ProcessStepper } from "@/components/process-stepper";
import type { ProcessStep } from "@/components/types";

interface DumpProcessProps {
  isDumpingInProgress: boolean;
  currentDumpId: string | null;
  dumpingSteps: ProcessStep[];
  onNavigateToUpload: () => void;
}

export function DumpProcess({
  isDumpingInProgress,
  currentDumpId,
  dumpingSteps,
  onNavigateToUpload,
}: DumpProcessProps) {
  const hasFailedSteps = dumpingSteps.some((s) => s.status === "failed");
  const isComplete = !isDumpingInProgress && dumpingSteps.length > 0 && !hasFailedSteps;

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
                onClick={onNavigateToUpload}
              >
                Back to Upload
              </Button>
            )}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${
                isDumpingInProgress
                  ? "bg-blue-100 dark:bg-blue-900/30"
                  : hasFailedSteps
                  ? "bg-red-100 dark:bg-red-900/30"
                  : "bg-green-100 dark:bg-green-900/30"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  isDumpingInProgress
                    ? "bg-blue-500 animate-pulse"
                    : hasFailedSteps
                    ? "bg-red-500"
                    : "bg-green-500"
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  isDumpingInProgress
                    ? "text-blue-700 dark:text-blue-300"
                    : hasFailedSteps
                    ? "text-red-700 dark:text-red-300"
                    : "text-green-700 dark:text-green-300"
                }`}
              >
                {isDumpingInProgress
                  ? "Processing"
                  : hasFailedSteps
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

      {isComplete && (
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 dark:bg-green-900/20 px-6 py-3 border border-green-200 dark:border-green-800 rounded-xl">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="font-medium text-green-700 dark:text-green-300">
              Data dump completed successfully!
            </span>
          </div>
        </div>
      )}

      {hasFailedSteps && (
        <div className="mt-6 text-center">
          <div className="inline-flex items-center gap-2 bg-red-50 dark:bg-red-900/20 px-6 py-3 border border-red-200 dark:border-red-800 rounded-xl">
            <XCircle className="w-5 h-5 text-red-600" />
            <span className="font-medium text-red-700 dark:text-red-300">
              Data dump process failed. Please check the logs above.
            </span>
          </div>
          <div className="mt-4">
            <Button onClick={onNavigateToUpload}>Try Again</Button>
          </div>
        </div>
      )}
    </div>
  );
}