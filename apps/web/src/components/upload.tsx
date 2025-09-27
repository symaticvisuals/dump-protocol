"use client";

import {
  Database,
  Globe,
  Lock,
  Package,
  Shield,
  Zap,
} from "lucide-react";
import { Button } from "@/components/button";
import { DragUpload } from "@/components/drag-upload";
import type { FileWithPreview } from "@/components/types";

interface UploadProps {
  files: FileWithPreview[];
  isDumpingInProgress: boolean;
  onFilesSelected: (files: FileWithPreview[]) => void;
  onRemoveFile: (index: number) => void;
  onStartDataDump: () => void;
  onClearFiles: () => void;
}

export function Upload({
  files,
  isDumpingInProgress,
  onFilesSelected,
  onRemoveFile,
  onStartDataDump,
  onClearFiles,
}: UploadProps) {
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
              onFilesSelected={onFilesSelected}
              multiple={true}
              maxSize={50 * 1024 * 1024}
              showPreview={true}
              previewFiles={files}
              onRemoveFile={onRemoveFile}
            />

            {files.length > 0 && (
              <div className="space-y-6 bg-gradient-to-br from-muted/30 to-muted/10 backdrop-blur-sm p-6 border border-border/30 rounded-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex justify-center items-center bg-primary/10 rounded-lg w-8 h-8">
                    <Lock className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">Encryption Settings</h3>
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
                            files.reduce((acc, file) => acc + file.size, 0) /
                            1024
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
                onClick={onStartDataDump}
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
                onClick={onClearFiles}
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
}