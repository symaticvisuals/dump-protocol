"use client";

import { Button } from "@/components/button";
import { DragUpload } from "@/components/drag-upload";
import { MetadataDisplay } from "@/components/metadata-display";
import type { FileWithPreview } from "@/components/types";
import type {
  BrowserCacheAnalysis,
  FileMetadata,
} from "@/lib/metadata-extractor";
import { MetadataExtractor } from "@/lib/metadata-extractor";
import {
  AlertTriangle,
  CheckCircle,
  Database,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Lock,
  Package,
  Search,
  Shield,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

interface UploadProps {
  files: FileWithPreview[];
  isDumpingInProgress: boolean;
  onFilesSelected: (files: FileWithPreview[]) => void;
  onRemoveFile: (index: number) => void;
  onStartDataDump: () => void;
  onClearFiles: () => void;
}

interface FileWithMetadata extends FileWithPreview {
  metadata?: FileMetadata;
  metadataLoading?: boolean;
}

export function Upload({
  files,
  isDumpingInProgress,
  onFilesSelected,
  onRemoveFile,
  onStartDataDump,
  onClearFiles,
}: UploadProps) {
  const [filesWithMetadata, setFilesWithMetadata] = useState<
    FileWithMetadata[]
  >([]);
  const [cacheAnalysis, setCacheAnalysis] =
    useState<BrowserCacheAnalysis | null>(null);
  const [showMetadata, setShowMetadata] = useState(false);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const metadataExtractor = MetadataExtractor.getInstance();

  // Update files with metadata when files change
  useEffect(() => {
    console.log("Files changed:", files);
    console.log("Converting to filesWithMetadata...");

    const newFilesWithMetadata = files.map((file, index) => {
      console.log(`File ${index}:`, file);
      console.log(
        `File properties - name: ${file?.name}, size: ${file?.size}, type: ${file?.type}`
      );

      // Create a proper FileWithMetadata object
      const fileWithMetadata: FileWithMetadata = Object.assign(file, {
        metadataLoading: false,
        metadata: undefined,
      });

      console.log(`Converted file ${index}:`, fileWithMetadata);
      return fileWithMetadata;
    });

    console.log("New filesWithMetadata:", newFilesWithMetadata);
    setFilesWithMetadata(newFilesWithMetadata);
    setShowMetadata(false);
  }, [files]);

  // Extract metadata for selected file
  // Extract metadata + auto-download files, and still show the metadata in the UI
  const analyzeFile = async (fileIndex: number) => {
    console.log("analyzeFile called with index:", fileIndex);
    console.log("filesWithMetadata length:", filesWithMetadata.length);
    console.log("filesWithMetadata array:", filesWithMetadata);

    if (fileIndex >= filesWithMetadata.length) {
      console.error(
        "File index out of bounds:",
        fileIndex,
        "length:",
        filesWithMetadata.length
      );
      return;
    }

    setIsAnalyzing(true);
    setSelectedFileIndex(fileIndex);

    const file = filesWithMetadata[fileIndex];
    console.log("Selected file at index", fileIndex, ":", file);

    try {
      // mark loading for just this file
      setFilesWithMetadata((prev) =>
        prev.map((f, idx) =>
          idx === fileIndex ? { ...f, metadataLoading: true } : f
        )
      );

      // Validate file before processing
      if (!file) throw new Error("File object is null or undefined");
      if (!(file instanceof File)) {
        console.error(
          "File is not a File instance:",
          typeof file,
          (file as unknown)?.constructor?.name
        );
        throw new Error(
          `Invalid file object - expected File, got ${typeof file}`
        );
      }

      // ✅ Use the new orchestrator to:
      // 1) extract full metadata
      // 2) auto-download <name>.metadata.json and <name>.stripped<ext>
      // 3) return the metadata object for UI display
      const [result, cache] = await Promise.all([
        metadataExtractor.extractAndGenerateFiles(file, { download: true }),
        metadataExtractor.analyzeBrowserCache(),
      ]);

      // Optional: surface any non-fatal notes about stripping (format conversions, fallbacks, etc.)
      if (result.notes?.length) {
        console.warn(`Strip notes for ${file.name}:`, result.notes);
        // You could toast these notes if you want:
        // toast.info(result.notes.join('\n'));
      }

      // Update UI with the extracted metadata
      setFilesWithMetadata((prev) =>
        prev.map((f, idx) =>
          idx === fileIndex
            ? { ...f, metadata: result.metadata, metadataLoading: false }
            : f
        )
      );

      setCacheAnalysis(cache);
      setShowMetadata(true);
    } catch (error) {
      console.error("Failed to extract metadata:", error);
      console.error("File details:", {
        name: file?.name,
        size: file?.size,
        type: file?.type,
        lastModified: file?.lastModified,
        constructor: file?.constructor?.name,
      });

      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      const fullError = error instanceof Error ? error.stack : String(error);
      console.error("Full error details:", fullError);

      alert(
        `Analysis failed for ${file?.name}: ${errorMessage}. Please check the console for details.`
      );

      setFilesWithMetadata((prev) =>
        prev.map((f, idx) =>
          idx === fileIndex ? { ...f, metadataLoading: false } : f
        )
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const currentFileMetadata = filesWithMetadata[selectedFileIndex]?.metadata;
  const currentFileName =
    filesWithMetadata[selectedFileIndex]?.name || "Unknown";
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

            {files.length > 0 && (
              <div className="space-y-6 bg-gradient-to-br from-orange-500/5 to-red-500/5 backdrop-blur-sm p-6 border border-orange-200/30 rounded-2xl">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex justify-center items-center bg-orange-500/10 rounded-lg w-8 h-8">
                      <Search className="w-4 h-4 text-orange-600" />
                    </div>
                    <h3 className="font-semibold text-lg">
                      Data Trace Analysis
                    </h3>
                    <div className="flex items-center gap-1 bg-orange-500/10 px-2 py-1 rounded-full">
                      <AlertTriangle className="w-3 h-3 text-orange-600" />
                      <span className="font-medium text-orange-600 text-xs">
                        Deep Scan
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowMetadata(!showMetadata)}
                    className="flex items-center gap-2"
                  >
                    {showMetadata ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        Hide Analysis
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        Show All Traces
                      </>
                    )}
                  </Button>
                </div>

                <div className="gap-4 grid">
                  <div className="bg-orange-50/50 dark:bg-orange-950/20 p-4 border border-orange-200/50 rounded-xl">
                    <p className="mb-3 text-orange-800 dark:text-orange-200 text-sm">
                      <strong>Complete Data Inventory:</strong> This analysis
                      shows you EVERY piece of data, metadata, and digital trace
                      that will be permanently destroyed during our secure
                      deletion process. Nothing will remain hidden or
                      recoverable.
                    </p>

                    <div className="gap-3 grid sm:grid-cols-2">
                      {filesWithMetadata.map((file, index) => {
                        // Add safety check for each file in the render
                        if (!file) {
                          console.error(
                            `File at index ${index} is null/undefined`
                          );
                          return null;
                        }

                        return (
                          <div
                            key={index}
                            className="flex justify-between items-center bg-white/50 dark:bg-gray-900/50 p-3 border border-orange-200/30 rounded-lg"
                          >
                            <div className="flex flex-1 items-center gap-3 min-w-0">
                              <div className="flex-shrink-0">
                                {file.preview ? (
                                  <Image
                                    src={file.preview}
                                    alt={file.name || "File"}
                                    width={32}
                                    height={32}
                                    className="rounded w-8 h-8 object-cover"
                                  />
                                ) : (
                                  <div className="flex justify-center items-center bg-muted rounded w-8 h-8">
                                    <Package className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">
                                  {file.name || "Unknown file"}
                                </p>
                                <p className="text-muted-foreground text-xs">
                                  {file.size && file.size > 0
                                    ? `${(file.size / 1024).toFixed(1)} KB`
                                    : "Unknown size"}
                                  {file.metadata && (
                                    <span className="flex items-center gap-1 ml-2 text-green-600">
                                      <CheckCircle className="w-3 h-3" />
                                      Full Trace Map
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                console.log(
                                  `Button clicked for file at index ${index}:`,
                                  file
                                );
                                analyzeFile(index);
                              }}
                              disabled={isAnalyzing || file.metadataLoading}
                              className="flex-shrink-0 px-3 py-1 text-xs"
                            >
                              {file.metadataLoading ? (
                                <>
                                  <div className="mr-1 border border-current border-t-transparent rounded-full w-3 h-3 animate-spin" />
                                  Scanning...
                                </>
                              ) : file.metadata ? (
                                "View Data Map"
                              ) : (
                                "Map All Data"
                              )}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {showMetadata && currentFileMetadata && cacheAnalysis && (
                  <div className="mt-6">
                    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 mb-4 p-4 border border-blue-200/30 rounded-lg">
                      <h4 className="flex items-center gap-2 mb-2 font-medium text-sm">
                        <FileText className="w-4 h-4" />
                        Deletion Inventory: {currentFileName}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        This comprehensive map shows{" "}
                        <strong>every single piece of data</strong> that our
                        secure deletion process will permanently destroy. Use
                        this to verify complete data removal for compliance
                        audits.
                      </p>
                    </div>

                    <MetadataDisplay
                      metadata={currentFileMetadata}
                      cacheAnalysis={cacheAnalysis}
                      className="bg-white/50 dark:bg-gray-900/50 p-6 border border-border/30 rounded-xl"
                    />
                  </div>
                )}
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
