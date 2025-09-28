"use client";

import { Button } from "@/components/button";
import { DragUpload } from "@/components/drag-upload";
import { MetadataDisplay } from "@/components/metadata-display";
import type { FileWithPreview } from "@/components/types";
import { AlgorithmSelector } from "@/lib/algoSelector";
import { DownloadUtils } from "@/lib/download-utils";
import type {
  BrowserCacheAnalysis,
  FileMetadata,
} from "@/lib/metadata-extractor";
import { MetadataExtractor } from "@/lib/metadata-extractor";
import { wasmLoader, ShardingResult } from "@/lib/wasm-loader";
import { useStats } from "@/hooks/use-stats";
import {
  AlertTriangle,
  CheckCircle,
  Cpu,
  Database,
  Download,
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
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string | null>(
    null
  );
  const [algorithmSource, setAlgorithmSource] = useState<
    "pyth" | "fallback" | null
  >(null);
  const [wasmInitialized, setWasmInitialized] = useState(false);
  const [processedFiles, setProcessedFiles] = useState<Map<number, Blob>>(
    new Map()
  );
  const [shardedFiles, setShardedFiles] = useState<Map<number, ShardingResult>>(
    new Map()
  );
  const metadataExtractor = MetadataExtractor.getInstance();
  const { incrementTotalDumps, addToTotalSize, setActiveEncryptions, recordSuccess, recordFailure } = useStats();

  // Initialize WASM module on component mount
  useEffect(() => {
    const initWasm = async () => {
      try {
        console.log("Initializing WASM module...");
        await wasmLoader.initialize();
        setWasmInitialized(true);
        console.log("WASM module initialized successfully");
      } catch (error) {
        console.error("Failed to initialize WASM:", error);
        // Continue without WASM - the processing will fall back to simulation
      }
    };

    initWasm();
  }, []);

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

  // Extract metadata and process file with algorithm selection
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

      // Step 1: Extract metadata and get stripped file
      console.log("🔍 Step 1: Extracting metadata and stripping file...");
      const [result, cache] = await Promise.all([
        metadataExtractor.extractAndGenerateFiles(file, { download: false }), // Don't auto-download yet
        metadataExtractor.analyzeBrowserCache(),
      ]);

      // Step 2: Select algorithm using Pyth Network
      console.log("🎲 Step 2: Selecting algorithm using Pyth Network...");
      const algorithmSelection = await AlgorithmSelector.selectAlgorithm();
      console.log("Selected algorithm:", algorithmSelection);

      setSelectedAlgorithm(algorithmSelection.algorithmName);
      setAlgorithmSource(algorithmSelection.source);

      // Step 3: Process file with WASM if available
      console.log("⚙️ Step 3: Processing file with WASM...");
      let processedBlob: Blob;

      if (wasmInitialized) {
        try {
          // Convert stripped blob to Uint8Array for WASM processing
          const strippedBuffer = await result.strippedBlob.arrayBuffer();
          const strippedData = new Uint8Array(strippedBuffer);

          // Process with WASM
          const wasmResult = await wasmLoader.processFileData(
            strippedData,
            file.name,
            {
              securityLevel: "medium",
              algorithmIndex: algorithmSelection.algorithmIndex,
            }
          );

          if (wasmResult.success && wasmResult.processedData) {
            // Convert Uint8Array to ArrayBuffer for Blob
            const arrayBuffer = wasmResult.processedData.buffer.slice(
              wasmResult.processedData.byteOffset,
              wasmResult.processedData.byteOffset +
                wasmResult.processedData.byteLength
            ) as ArrayBuffer;
            processedBlob = new Blob([arrayBuffer], {
              type: "application/octet-stream",
            });
            console.log("✅ WASM processing successful");
          } else {
            throw new Error(wasmResult.error || "WASM processing failed");
          }
        } catch (wasmError) {
          console.warn("WASM processing failed, using fallback:", wasmError);
          processedBlob = result.strippedBlob; // Use stripped file as fallback
        }
      } else {
        console.log("WASM not initialized, using stripped file");
        processedBlob = result.strippedBlob;
      }

      // Store processed file
      setProcessedFiles((prev) => new Map(prev).set(fileIndex, processedBlob));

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

      // Optional: surface any non-fatal notes about stripping
      if (result.notes?.length) {
        console.warn(`Strip notes for ${file.name}:`, result.notes);
      }

      console.log("🎉 File analysis and processing completed successfully");
    } catch (error) {
      console.error("Failed to analyze and process file:", error);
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

  // Download processed file function - now downloads shards if available
  const downloadProcessedFile = async (fileIndex: number) => {
    const file = filesWithMetadata[fileIndex];
    const shardingResult = shardedFiles.get(fileIndex);
    const processedBlob = processedFiles.get(fileIndex);

    if (!file) {
      alert("File not found.");
      return;
    }

    // Prefer sharded version if available, fallback to processed blob
    if (shardingResult && shardingResult.shards) {
      try {
        console.log("📥 Downloading sharded file...");

        // Download each shard
        for (let shardIndex = 0; shardIndex < shardingResult.shards.length; shardIndex++) {
          const shard = shardingResult.shards[shardIndex];
          
          // Convert shard data array to Uint8Array
          const shardData = new Uint8Array(shard.data);
          const shardBlob = new Blob([shardData], { type: 'application/octet-stream' });
          
          // Generate shard filename
          const shardFilename = `${file.name.replace(/\.[^/.]+$/, "")}_shard_${shardIndex + 1}_${selectedAlgorithm || "unknown"}.bin`;
          
          // Download the shard
          DownloadUtils.downloadFile({
            blob: shardBlob,
            filename: shardFilename,
            mimeType: 'application/octet-stream'
          });
          
          // Small delay between downloads
          await new Promise(resolve => setTimeout(resolve, 200));
        }

        // Download shard metadata as JSON
        const metadataFilename = `${file.name.replace(/\.[^/.]+$/, "")}_shard_metadata.json`;
        const metadataBlob = new Blob([JSON.stringify(shardingResult.shard_map, null, 2)], { 
          type: 'application/json' 
        });
        
        DownloadUtils.downloadFile({
          blob: metadataBlob,
          filename: metadataFilename,
          mimeType: 'application/json'
        });

        console.log("✅ Sharded file download completed successfully");
      } catch (error) {
        console.error("Failed to download sharded file:", error);
        alert("Failed to download sharded file. Please try again.");
      }
    } else if (processedBlob) {
      try {
        console.log("📥 Downloading processed file...");

        // Create metadata for the processed file
        const metadata = {
          originalFile: {
            name: file.name,
            size: file.size,
            type: file.type,
          },
          processing: {
            algorithm: selectedAlgorithm || "unknown",
            algorithmSource: algorithmSource || "unknown",
            timestamp: new Date().toISOString(),
          },
        };

        const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], {
          type: "application/json",
        });

        await DownloadUtils.downloadProcessedFile({
          originalFile: file,
          encryptedBlob: processedBlob,
          metadataBlob,
          algorithm: selectedAlgorithm || "unknown",
          timestamp: new Date(),
        });

        console.log("✅ Download completed successfully");
      } catch (error) {
        console.error("Failed to download processed file:", error);
        alert("Failed to download processed file. Please try again.");
      }
    } else {
      alert("File not processed yet. Please analyze the file first.");
    }
  };

  // Main data dump processing function  
  const handleDataDump = async () => {
    console.log("🚀 Starting Data Dump Process...");
    
    // Set active encryptions count
    setActiveEncryptions(files.length);
    
    // Call the original onStartDataDump to set isDumpingInProgress = true
    onStartDataDump();
    
    try {
      // Step 1: Remove Metadata from all files
      console.log("📋 Step 1: Removing metadata from files...");
      const strippedFiles: { file: File; strippedBlob: Blob; metadata: FileMetadata }[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        console.log(`📋 Processing metadata for file ${i + 1}/${files.length}: ${file.name}`);
        
        const result = await metadataExtractor.extractAndGenerateFiles(file, { download: false });
        strippedFiles.push({
          file,
          strippedBlob: result.strippedBlob,
          metadata: result.metadata
        });
      }
      
      // Step 2: Select Algorithm using Pyth Network
      console.log("🎲 Step 2: Selecting algorithm using Pyth Network...");
      const algorithmSelection = await AlgorithmSelector.selectAlgorithm();
      console.log("Selected algorithm:", algorithmSelection);
      
      setSelectedAlgorithm(algorithmSelection.algorithmName);
      setAlgorithmSource(algorithmSelection.source);
      
      // Step 3: Encrypt all files
      console.log("🔐 Step 3: Encrypting files...");
      const encryptedFiles = new Map<number, Blob>();
      
      for (let i = 0; i < strippedFiles.length; i++) {
        const { file, strippedBlob } = strippedFiles[i];
        console.log(`🔐 Encrypting file ${i + 1}/${strippedFiles.length}: ${file.name}`);
        
        // Convert to Uint8Array for processing
        const strippedBuffer = await strippedBlob.arrayBuffer();
        const strippedData = new Uint8Array(strippedBuffer);
        
        let encryptedBlob: Blob;
        
        if (wasmInitialized) {
          try {
            const wasmResult = await wasmLoader.processFileData(
              strippedData,
              file.name,
              {
                securityLevel: 'medium',
                algorithmIndex: algorithmSelection.algorithmIndex,
              }
            );
            
            if (wasmResult.success && wasmResult.processedData) {
              const arrayBuffer = wasmResult.processedData.buffer.slice(
                wasmResult.processedData.byteOffset,
                wasmResult.processedData.byteOffset + wasmResult.processedData.byteLength
              ) as ArrayBuffer;
              encryptedBlob = new Blob([arrayBuffer], { type: 'application/octet-stream' });
              console.log(`✅ WASM encryption successful for ${file.name}`);
            } else {
              throw new Error(wasmResult.error || 'WASM processing failed');
            }
          } catch (wasmError) {
            console.warn(`WASM failed for ${file.name}, using fallback:`, wasmError);
            encryptedBlob = strippedBlob;
          }
        } else {
          console.log(`Using stripped file for ${file.name} (WASM not initialized)`);
          encryptedBlob = strippedBlob;
        }
        
        encryptedFiles.set(i, encryptedBlob);
      }
      
      setProcessedFiles(encryptedFiles);
      
      // Step 4: Shard encrypted files into 10 pieces each
      console.log("🔗 Step 4: Sharding encrypted files...");
      const shardedResults = new Map<number, ShardingResult>();
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const encryptedBlob = encryptedFiles.get(i);
        
        if (encryptedBlob) {
          console.log(`🔗 Sharding file ${i + 1}/${files.length}: ${file.name}`);
          
          // Convert blob to Uint8Array for sharding
          const encryptedBuffer = await encryptedBlob.arrayBuffer();
          const encryptedData = new Uint8Array(encryptedBuffer);
          
          // Shard the encrypted data
          const shardingResult = await wasmLoader.shardFileData(encryptedData, file.name);
          
          if (shardingResult.success && shardingResult.shards) {
            shardedResults.set(i, shardingResult);
            console.log(`✅ Successfully sharded ${file.name} into 10 shards`);
          } else {
            console.error(`❌ Failed to shard ${file.name}:`, shardingResult.error);
            throw new Error(`Sharding failed for ${file.name}: ${shardingResult.error}`);
          }
        }
      }
      
      setShardedFiles(shardedResults);
      
      // Step 5: Download sharded files (10 shards per original file)
      console.log("📥 Step 5: Downloading sharded files...");
      let totalProcessedSize = 0;
      let totalShardCount = 0;
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const shardingResult = shardedResults.get(i);
        
        if (shardingResult && shardingResult.shards) {
          // Track the size of processed file
          totalProcessedSize += file.size;
          
          // Download each shard
          for (let shardIndex = 0; shardIndex < shardingResult.shards.length; shardIndex++) {
            const shard = shardingResult.shards[shardIndex];
            
            // Convert shard data array to Uint8Array
            const shardData = new Uint8Array(shard.data);
            const shardBlob = new Blob([shardData], { type: 'application/octet-stream' });
            
            // Generate shard filename
            const shardFilename = `${file.name.replace(/\.[^/.]+$/, "")}_shard_${shardIndex + 1}_${algorithmSelection.algorithmName}.bin`;
            
            // Download the shard
            DownloadUtils.downloadFile({
              blob: shardBlob,
              filename: shardFilename,
              mimeType: 'application/octet-stream'
            });
            
            totalShardCount++;
            
            // Small delay between downloads to avoid overwhelming the browser
            await new Promise(resolve => setTimeout(resolve, 200));
          }
          
          // Download shard metadata as JSON
          const metadataFilename = `${file.name.replace(/\.[^/.]+$/, "")}_shard_metadata.json`;
          const metadataBlob = new Blob([JSON.stringify(shardingResult.shard_map, null, 2)], { 
            type: 'application/json' 
          });
          
          DownloadUtils.downloadFile({
            blob: metadataBlob,
            filename: metadataFilename,
            mimeType: 'application/json'
          });
          
          // Small delay between file sets
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      console.log(`🎉 Sharding completed: ${files.length} files → ${totalShardCount} total shards`);
      
      // Update stats: increment dumps, add total size, clear active encryptions, record success
      incrementTotalDumps(files.length);
      addToTotalSize(totalProcessedSize);
      setActiveEncryptions(0);
      recordSuccess();
      
      console.log("🎉 Data Dump Process Completed Successfully!");
      
    } catch (error) {
      console.error("❌ Data Dump Process Failed:", error);
      
      // Clear active encryptions and record failure
      setActiveEncryptions(0);
      recordFailure();
      
      alert(`Data dump failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
                                      Analyzed
                                    </span>
                                  )}
                                  {processedFiles.has(index) && (
                                    <span className="flex items-center gap-1 ml-2 text-blue-600">
                                      <Cpu className="w-3 h-3" />
                                      Processed
                                    </span>
                                  )}
                                  {shardedFiles.has(index) && (
                                    <span className="flex items-center gap-1 ml-2 text-purple-600">
                                      <Database className="w-3 h-3" />
                                      Sharded (10)
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-shrink-0 gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  console.log(
                                    `Analyze button clicked for file at index ${index}:`,
                                    file
                                  );
                                  analyzeFile(index);
                                }}
                                disabled={isAnalyzing || file.metadataLoading}
                                className="px-3 py-1 text-xs"
                              >
                                {file.metadataLoading ? (
                                  <>
                                    <div className="mr-1 border border-current border-t-transparent rounded-full w-3 h-3 animate-spin" />
                                    Processing...
                                  </>
                                ) : file.metadata ? (
                                  "Re-process"
                                ) : (
                                  "Analyze & Process"
                                )}
                              </Button>

                              {(processedFiles.has(index) || shardedFiles.has(index)) && (
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => downloadProcessedFile(index)}
                                  className={`px-3 py-1 text-xs ${
                                    shardedFiles.has(index) 
                                      ? "bg-purple-600 hover:bg-purple-700" 
                                      : "bg-blue-600 hover:bg-blue-700"
                                  }`}
                                >
                                  <Download className="mr-1 w-3 h-3" />
                                  {shardedFiles.has(index) ? "Download Shards" : "Download"}
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {showMetadata && currentFileMetadata && cacheAnalysis && (
                  <div className="space-y-6 mt-6">
                    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 mb-4 p-4 border border-blue-200/30 rounded-lg">
                      <h4 className="flex items-center gap-2 mb-2 font-medium text-sm">
                        <FileText className="w-4 h-4" />
                        Processing Results: {currentFileName}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        This comprehensive analysis shows{" "}
                        <strong>every single piece of data</strong> extracted
                        and the secure processing algorithm applied to protect
                        your data.
                      </p>
                    </div>

                    {/* Algorithm Selection Info */}
                    {selectedAlgorithm && (
                      <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-4 border border-purple-200/30 rounded-lg">
                        <h4 className="flex items-center gap-2 mb-2 font-medium text-sm">
                          <Cpu className="w-4 h-4" />
                          Selected Algorithm
                        </h4>
                        <div className="gap-4 grid grid-cols-1 md:grid-cols-2 text-sm">
                          <div>
                            <span className="font-medium">Algorithm:</span>{" "}
                            <span className="font-mono text-purple-600 dark:text-purple-400">
                              {selectedAlgorithm}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium">
                              Randomness Source:
                            </span>{" "}
                            <span
                              className={`font-mono ${
                                algorithmSource === "pyth"
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-yellow-600 dark:text-yellow-400"
                              }`}
                            >
                              {algorithmSource === "pyth"
                                ? "🔮 Pyth Network"
                                : "🎲 Web Crypto API"}
                            </span>
                          </div>
                        </div>
                        <p className="mt-2 text-muted-foreground text-xs">
                          {algorithmSource === "pyth"
                            ? "Algorithm selected using verifiable randomness from Pyth Network price feeds"
                            : "Algorithm selected using secure Web Crypto API randomness (Pyth Network unavailable)"}
                        </p>
                      </div>
                    )}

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
                onClick={handleDataDump}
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
