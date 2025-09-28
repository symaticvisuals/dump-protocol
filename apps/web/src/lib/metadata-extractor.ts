/**
 * Comprehensive Metadata Extractor
 * Extracts ALL possible metadata, traces, and digital fingerprints from uploaded files
 * Used for secure data dumping to show exactly what data exists before deletion
 *
 * NOTE: This file is browser-focused (Next.js/SPA friendly). Avoids SSR-only APIs.
 *
 * External deps (install as needed):
 *   npm i @ffmpeg/ffmpeg pdf-lib jszip piexifjs spark-md5
 */

// ───────────────────────────────────────────────────────────────────────────────
// Ambient / Poly Types (for TS friendliness across environments)
// ───────────────────────────────────────────────────────────────────────────────

declare global {
  interface NetworkInformation {
    type?: string;
    effectiveType?: string;
    downlink?: number;
    rtt?: number;
    saveData?: boolean;
  }
  interface Navigator {
    connection?: NetworkInformation;
    deviceMemory?: number;
    getBattery?: () => Promise<BatteryManager>;
  }
  interface BatteryManager extends EventTarget {
    charging: boolean;
    chargingTime: number;
    dischargingTime: number;
    level: number; // 0..1
  }
  interface MemoryInfo {
    jsHeapSizeLimit: number;
    totalJSHeapSize: number;
    usedJSHeapSize: number;
  }
  interface WebGLDebugRendererInfo {
    UNMASKED_VENDOR_WEBGL: number;
    UNMASKED_RENDERER_WEBGL: number;
  }
  interface Performance {
    memory?: MemoryInfo;
  }
  interface AudioContext {
    destination: AudioDestinationNode & {
      maxChannelCount?: number;
      numberOfInputs?: number;
      numberOfOutputs?: number;
      channelCount?: number;
    };
    state?: string;
  }
}

// ───────────────────────────────────────────────────────────────────────────────
// Public Interfaces
// ───────────────────────────────────────────────────────────────────────────────

export interface ExtractionResult {
  metadata: FileMetadata;
  metadataBlob: Blob;
  strippedBlob: Blob;
  metadataFilename: string;
  strippedFilename: string;
  notes: string[]; // non-fatal caveats about the strip step
}

export interface FileMetadata {
  // Basic file properties
  basic: {
    name: string;
    size: number;
    type: string;
    lastModified: Date;
    webkitRelativePath?: string;
  };

  // File content analysis
  content: {
    mimeType: string;
    encoding?: string;
    binarySignature: string;
    entropy: number;
    lineEndings?: string;
    bom?: string; // Byte Order Mark
  };

  // EXIF and media metadata
  media?: {
    exif?: Record<string, string>;
    dimensions?: { width: number; height: number };
    duration?: number;
    bitrate?: number;
    codec?: string;
    colorProfile?: string;
    gpsLocation?: { lat: number; lng: number };
    software?: string;
    camera?: string;
    timestamp?: Date;
  };

  // Document metadata
  document?: {
    author?: string;
    creator?: string;
    producer?: string;
    title?: string;
    subject?: string;
    keywords?: string;
    creationDate?: Date;
    modificationDate?: Date;
    pageCount?: number;
    wordCount?: number;
    revision?: string;
    company?: string;
    template?: string;
  };

  // Security-related metadata
  security: {
    md5Hash: string;
    sha1Hash: string;
    sha256Hash: string;
    isExecutable: boolean;
    hasMacros: boolean;
    isEncrypted: boolean;
    hasPasswords: boolean;
    digitalSignature?: string;
    certificates?: string[];
  };

  // System traces
  systemTraces: {
    userAgent: string;
    platform: string;
    timezone: string;
    language: string;
    screenResolution: string;
    colorDepth: number;
    pixelRatio: number;
    hardwareConcurrency: number;
    maxTouchPoints: number;
    cookiesEnabled: boolean;
    doNotTrack?: string;
  };

  // Network traces
  networkTraces: {
    ip?: string;
    connectionType?: string;
    downlink?: number;
    effectiveType?: string;
    rtt?: number;
    saveData?: boolean;
  };

  // Browser storage traces
  browserTraces: {
    localStorage: Array<{ key: string; size: number; preview: string }>;
    sessionStorage: Array<{ key: string; size: number; preview: string }>;
    indexedDB: string[];
    webSQL: boolean;
    cookies: Array<{
      name: string;
      domain: string;
      secure: boolean;
      httpOnly: boolean; // cannot be detected in client; always false
    }>;
    cacheStorage: string[];
  };

  // Memory and performance traces
  memoryTraces: {
    jsHeapSizeLimit?: number;
    totalJSHeapSize?: number;
    usedJSHeapSize?: number;
    deviceMemory?: number;
    processorCount: number;
    maxHeapSize?: number;
  };

  // Canvas fingerprinting
  canvasFingerprint: {
    textFingerprint: string;
    webglFingerprint: string;
    canvasHash: string;
    supportedFormats: string[];
  };

  // Audio context fingerprinting
  audioFingerprint?: {
    sampleRate: number;
    maxChannelCount: number;
    numberOfInputs: number;
    numberOfOutputs: number;
    channelCount: number;
    state: string;
  };

  // WebRTC traces
  webrtcTraces: {
    localIPs: string[];
    stunServers: string[];
    candidates: string[];
    mediaDevices: Array<{ kind: string; label: string; deviceId: string }>;
  };

  // Font and rendering traces
  fontTraces: {
    availableFonts: string[];
    defaultFonts: Record<string, string>;
    fontMetrics: Record<string, number>;
  };

  // Plugin and extension traces
  pluginTraces: {
    plugins: Array<{ name: string; filename: string; version: string }>;
    mimeTypes: Array<{ type: string; suffixes: string; plugin: string }>;
    extensions: string[];
  };

  // Timing and performance
  performanceTraces: {
    navigationTiming: Record<string, number>;
    resourceTiming: Array<{ name: string; duration: number; size: number }>;
    paintTiming: Record<string, number>;
    memoryUsage: Record<string, number>;
  };

  // Additional traces
  additionalTraces: {
    batteryLevel?: number;
    charging?: boolean;
    chargingTime?: number;
    dischargingTime?: number;
    vibrationSupport: boolean;
    gamepadSupport: boolean;
    notificationPermission: string;
    geolocationPermission: string;
  };
}

export interface BrowserCacheAnalysis {
  httpCache: Array<{ url: string; size: number; lastAccessed: Date }>;
  serviceWorkerCache: Array<{ cacheName: string; urls: string[] }>;
  applicationCache: string[];
  storageQuota: {
    quota: number;
    usage: number;
    percentage: number;
  };
}

// ───────────────────────────────────────────────────────────────────────────────
// FFmpeg Types (for dual API support)
// ───────────────────────────────────────────────────────────────────────────────

type FetchFileFn = (
  f: File | Blob | ArrayBuffer | Uint8Array
) => Promise<Uint8Array>;

interface SparkMD5ArrayBuffer {
  hash(buffer: ArrayBuffer): string;
}

interface SparkMD5 {
  ArrayBuffer: SparkMD5ArrayBuffer;
}

interface SparkMD5Module {
  default: SparkMD5;
}

interface PiexifModule {
  remove(binary: string): string;
  default?: {
    remove(binary: string): string;
  };
}

interface FFmpegNew {
  load(options?: {
    coreURL?: string;
    wasmURL?: string;
    workerURL?: string;
  }): Promise<void | boolean>;
  writeFile(path: string, data: Uint8Array): Promise<void | boolean>;
  readFile(path: string): Promise<Uint8Array>;
  exec(args: string[]): Promise<void>;
  deleteFile(path: string): Promise<void>;
}

interface FFmpegLegacy {
  load(): Promise<void>;
  FS(cmd: "writeFile", path: string, data: Uint8Array): void;
  FS(cmd: "readFile", path: string): Uint8Array;
  FS(cmd: "unlink", path: string): void;
  run(...args: string[]): Promise<void>;
}

type FFmpegInstance = FFmpegNew | FFmpegLegacy;

interface FFmpegModuleNew {
  FFmpeg?: new () => FFmpegNew;
}
interface FFmpegModuleLegacy {
  createFFmpeg?: (options: {
    log?: boolean;
    corePath?: string;
  }) => FFmpegLegacy;
  fetchFile?: FetchFileFn;
}
type FFmpegModule = FFmpegModuleNew & FFmpegModuleLegacy;

// ───────────────────────────────────────────────────────────────────────────────
// Utility: tiny helper to safely access window-only APIs
// ───────────────────────────────────────────────────────────────────────────────
const isBrowser =
  typeof window !== "undefined" && typeof document !== "undefined";

// ───────────────────────────────────────────────────────────────────────────────
// Main Class
// ───────────────────────────────────────────────────────────────────────────────

export class MetadataExtractor {
  private static instance: MetadataExtractor;

  static getInstance(): MetadataExtractor {
    if (!MetadataExtractor.instance) {
      MetadataExtractor.instance = new MetadataExtractor();
    }
    return MetadataExtractor.instance;
  }

  // ========== PUBLIC: End-to-end orchestrator ==========

  async extractAndGenerateFiles(
    file: File,
    opts?: { download?: boolean }
  ): Promise<ExtractionResult> {
    const metadata = await this.extractAllMetadata(file);

    const metadataBlob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: "application/json",
    });

    const { blob: strippedBlob, notes } = await this.stripAllMetadata(file);

    const base = this.getBaseName(file.name);
    const metadataFilename = `${base}.metadata.json`;

    // Generate stripped filename with appropriate extension based on the stripped blob type
    const originalExtension = this.getExtensionFromBlob(strippedBlob, file.name);
    const strippedFilename = `${base}.stripped${originalExtension}`;

    if (opts?.download && isBrowser) {
      this.downloadBlob(metadataBlob, metadataFilename);
      this.downloadBlob(strippedBlob, strippedFilename);
    }

    return {
      metadata,
      metadataBlob,
      strippedBlob,
      metadataFilename,
      strippedFilename,
      notes,
    };
  }

  // ========== PUBLIC: Browser cache analyzer ==========

  async analyzeBrowserCache(): Promise<BrowserCacheAnalysis> {
    const cacheAnalysis: BrowserCacheAnalysis = {
      httpCache: [],
      serviceWorkerCache: [],
      applicationCache: [],
      storageQuota: { quota: 0, usage: 0, percentage: 0 },
    };

    try {
      // Storage quota
      if (
        isBrowser &&
        "storage" in navigator &&
        "estimate" in navigator.storage
      ) {
        const estimate = await navigator.storage.estimate();
        cacheAnalysis.storageQuota = {
          quota: estimate.quota || 0,
          usage: estimate.usage || 0,
          percentage: estimate.quota
            ? ((estimate.usage || 0) / estimate.quota) * 100
            : 0,
        };
      }

      // Service worker caches
      if (isBrowser && "caches" in window) {
        const cacheNames = await caches.keys();
        for (const cacheName of cacheNames) {
          const cache = await caches.open(cacheName);
          const requests = await cache.keys();
          cacheAnalysis.serviceWorkerCache.push({
            cacheName,
            urls: requests.map((req) => req.url),
          });
        }
      }

      // Application cache (deprecated but detectable)
      if (isBrowser && "applicationCache" in window) {
        cacheAnalysis.applicationCache = [
          "Application cache detected (deprecated)",
        ];
      }
    } catch (error) {
      console.warn("Cache analysis failed:", error);
    }

    return cacheAnalysis;
  }

  // ========== CORE: Full metadata extraction ==========

  async extractAllMetadata(file: File): Promise<FileMetadata> {
    // Validate that file is a proper File/Blob object
    if (
      !file ||
      typeof file !== "object" ||
      !("size" in file) ||
      !("type" in file) ||
      !("name" in file)
    ) {
      throw new Error("Invalid file object provided");
    }

    const maxSize = 50 * 1024 * 1024; // 50MB caution threshold
    if (file.size > maxSize) {
      console.warn(
        `File ${file.name} is ${(file.size / 1024 / 1024).toFixed(
          1
        )}MB, which may cause performance issues`
      );
    }

    console.log(
      `Starting metadata extraction for: ${file.name} (${file.type}, ${(
        file.size / 1024
      ).toFixed(1)}KB)`
    );

    try {
      const [
        basic,
        content,
        media,
        document,
        security,
        systemTraces,
        networkTraces,
        browserTraces,
        memoryTraces,
        canvasFingerprint,
        audioFingerprint,
        webrtcTraces,
        fontTraces,
        pluginTraces,
        performanceTraces,
        additionalTraces,
      ] = await Promise.all([
        this.extractBasicMetadata(file),
        this.extractContentMetadata(file).catch((error) => {
          const msg = error instanceof Error ? error.message : String(error);
          console.warn("Content extraction failed, using fallback:", msg);
          return this.getBasicContentMetadata(file);
        }),
        this.extractMediaMetadata(file),
        this.extractDocumentMetadata(file),
        this.extractSecurityMetadata(file).catch((error) => {
          const msg = error instanceof Error ? error.message : String(error);
          console.warn("Security extraction failed, using fallback:", msg);
          return this.getBasicSecurityMetadata(file);
        }),
        this.extractSystemTraces(),
        this.extractNetworkTraces(),
        this.extractBrowserTraces(),
        this.extractMemoryTraces(),
        this.extractCanvasFingerprint(),
        this.extractAudioFingerprint(),
        this.extractWebRTCTraces(),
        this.extractFontTraces(),
        this.extractPluginTraces(),
        this.extractPerformanceTraces(),
        this.extractAdditionalTraces(),
      ]);

      return {
        basic,
        content,
        media,
        document,
        security,
        systemTraces,
        networkTraces,
        browserTraces,
        memoryTraces,
        canvasFingerprint,
        audioFingerprint,
        webrtcTraces,
        fontTraces,
        pluginTraces,
        performanceTraces,
        additionalTraces,
      };
    } catch (error) {
      console.error("Critical error in metadata extraction:", error);
      throw new Error(
        `Metadata extraction failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ── Basic ────────────────────────────────────────────────────────────────────

  private async extractBasicMetadata(
    file: File
  ): Promise<FileMetadata["basic"]> {
    return {
      name: file.name || "Unknown",
      size: file.size || 0,
      type: file.type || "",
      lastModified: new Date((file as File).lastModified || Date.now()),
      webkitRelativePath: (file as File & { webkitRelativePath?: string })
        .webkitRelativePath,
    };
  }

  // ── Content ──────────────────────────────────────────────────────────────────

  private async extractContentMetadata(
    file: File
  ): Promise<FileMetadata["content"]> {
    if (
      !file ||
      typeof file !== "object" ||
      !("size" in file) ||
      !("type" in file)
    ) {
      throw new Error("Invalid file object for content extraction");
    }

    const maxReadSize = 10 * 1024 * 1024; // 10MB sample
    const actualReadSize = Math.min(file.size, maxReadSize);
    console.log(
      `Content extraction: will read ${actualReadSize} bytes of ${file.size} total bytes`
    );

    // Read bytes
    let arrayBuffer: ArrayBuffer;
    try {
      if (typeof file.arrayBuffer === "function") {
        const fileSlice =
          actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
        arrayBuffer = await fileSlice.arrayBuffer();
      } else {
        arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            if (reader.result instanceof ArrayBuffer) {
              resolve(reader.result);
            } else {
              reject(
                new Error(
                  "Failed to read file as ArrayBuffer (not ArrayBuffer)"
                )
              );
            }
          };
          reader.onerror = () =>
            reject(
              new Error(
                `FileReader error: ${reader.error?.message || "Unknown error"}`
              )
            );
          const fileSlice =
            actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
          reader.readAsArrayBuffer(fileSlice);
        });
      }
    } catch (error) {
      throw new Error(
        `Failed to read file content: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }

    const uint8Array = new Uint8Array(arrayBuffer);

    // Binary signature (first 16 bytes)
    const signature = Array.from(uint8Array.slice(0, 16))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // Entropy calculation
    const entropy = this.calculateEntropy(uint8Array);

    // Detect encoding for text-like files
    let encoding: string | undefined;
    let lineEndings: string | undefined;
    let bom: string | undefined;

    const fileType = file.type || "";
    const fileName = (file.name || "").toLowerCase();
    const isTextFile =
      fileType.startsWith("text/") ||
      fileType.includes("json") ||
      fileType.includes("xml") ||
      fileType.includes("csv") ||
      fileName.endsWith(".txt") ||
      fileName.endsWith(".csv") ||
      fileName.endsWith(".json") ||
      fileName.endsWith(".xml") ||
      fileName.endsWith(".log") ||
      fileName.endsWith(".md") ||
      fileName.endsWith(".yml") ||
      fileName.endsWith(".yaml");

    if (isTextFile) {
      const textDecoder = new TextDecoder("utf-8", { fatal: false });
      const text = textDecoder.decode(uint8Array.slice(0, 2048));

      // Detect BOM
      if (
        uint8Array[0] === 0xef &&
        uint8Array[1] === 0xbb &&
        uint8Array[2] === 0xbf
      ) {
        bom = "UTF-8";
      } else if (uint8Array[0] === 0xff && uint8Array[1] === 0xfe) {
        bom = "UTF-16LE";
      } else if (uint8Array[0] === 0xfe && uint8Array[1] === 0xff) {
        bom = "UTF-16BE";
      }

      // Detect line endings
      if (text.includes("\r\n")) {
        lineEndings = "CRLF (Windows)";
      } else if (text.includes("\n")) {
        lineEndings = "LF (Unix)";
      } else if (text.includes("\r")) {
        lineEndings = "CR (Classic Mac)";
      }

      encoding = "UTF-8"; // heuristic default
    }

    return {
      mimeType: fileType || "application/octet-stream",
      encoding,
      binarySignature: signature,
      entropy,
      lineEndings,
      bom,
    };
  }

  private calculateEntropy(data: Uint8Array): number {
    const frequency = new Array(256).fill(0);
    for (const byte of data) frequency[byte]++;
    let entropy = 0;
    const length = data.length || 1;
    for (const freq of frequency) {
      if (freq > 0) {
        const p = freq / length;
        entropy -= p * Math.log2(p);
      }
    }
    return entropy;
  }

  // ── Media (image/video/audio) ────────────────────────────────────────────────

  private async extractMediaMetadata(
    file: File
  ): Promise<FileMetadata["media"] | undefined> {
    const fileType = file.type || "";
    if (
      !fileType.startsWith("image/") &&
      !fileType.startsWith("video/") &&
      !fileType.startsWith("audio/")
    ) {
      return undefined;
    }

    const metadata: FileMetadata["media"] = {};

    if (!isBrowser) return metadata;

    if (fileType.startsWith("image/")) {
      try {
        // Prefer ImageBitmap for speed; fallback to <img>
        if ("createImageBitmap" in window) {
          const bmp = await createImageBitmap(file);
          metadata.dimensions = { width: bmp.width, height: bmp.height };
          try {
            (bmp as ImageBitmap).close?.();
          } catch {}
        } else {
          const img = new Image();
          const url = URL.createObjectURL(file);
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = url;
          });
          metadata.dimensions = {
            width: img.naturalWidth,
            height: img.naturalHeight,
          };
          URL.revokeObjectURL(url);
        }

        // EXIF requires a lib; we avoid parsing binary here for perf.
        metadata.exif = {
          Info: "EXIF not parsed (no reader used)",
          Hint: "Stripper will remove EXIF",
        };
      } catch (error) {
        console.warn("Failed to extract image metadata:", error);
      }
    }

    if (fileType.startsWith("video/") || fileType.startsWith("audio/")) {
      try {
        const mediaEl = document.createElement(
          fileType.startsWith("video/") ? "video" : "audio"
        );
        const url = URL.createObjectURL(file);
        await new Promise((resolve, reject) => {
          mediaEl.onloadedmetadata = resolve;
          mediaEl.onerror = reject;
          mediaEl.src = url;
        });
        metadata.duration = mediaEl.duration || undefined;
        if (fileType.startsWith("video/")) {
          const video = mediaEl as HTMLVideoElement;
          if (video.videoWidth && video.videoHeight) {
            metadata.dimensions = {
              width: video.videoWidth,
              height: video.videoHeight,
            };
          }
        }
        URL.revokeObjectURL(url);
      } catch (error) {
        console.warn("Failed to extract media metadata:", error);
      }
    }

    return metadata;
    // (Codec/bitrate would need ffprobe; not feasible purely client-side)
  }

  // ── Document metadata (PDF / OOXML / text-like) ─────────────────────────────

  private async extractDocumentMetadata(
    file: File
  ): Promise<FileMetadata["document"] | undefined> {
    const fileType = file.type || "";
    const fileName = (file.name || "").toLowerCase();

    const isDocLike =
      fileType.includes("pdf") ||
      fileType.includes("word") ||
      fileType.includes("excel") ||
      fileType.includes("powerpoint") ||
      fileType.includes("document") ||
      fileType.includes("spreadsheet") ||
      fileType.includes("csv") ||
      fileType.includes("text") ||
      fileName.endsWith(".pdf") ||
      fileName.endsWith(".docx") ||
      fileName.endsWith(".pptx") ||
      fileName.endsWith(".xlsx") ||
      fileName.endsWith(".csv") ||
      fileName.endsWith(".txt") ||
      fileName.endsWith(".md") ||
      fileName.endsWith(".json") ||
      fileName.endsWith(".xml");

    if (!isDocLike) return undefined;

    // PDF
    if (fileType.includes("pdf") || fileName.endsWith(".pdf")) {
      try {
        const { PDFDocument } = await import("pdf-lib");
        const bytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(bytes);
        const doc: FileMetadata["document"] = {
          title: pdf.getTitle() || undefined,
          author: pdf.getAuthor() || undefined,
          subject: pdf.getSubject() || undefined,
          keywords: (() => {
            const keywords = pdf.getKeywords();
            if (keywords === null || keywords === undefined) return undefined;
            if (typeof keywords === "string") return keywords;
            // @ts-expect-error - PDF library type inference issue
            if (Array.isArray(keywords) && keywords.length > 0)
              // @ts-expect-error - Type narrowing issue with Array.join
              return keywords.join(", ");
            return undefined;
          })(),
          producer: pdf.getProducer() || undefined,
          creator: pdf.getCreator() || undefined,
          creationDate: pdf.getCreationDate() || undefined,
          modificationDate: pdf.getModificationDate() || undefined,
          pageCount: pdf.getPageCount(),
        };
        return doc;
      } catch (error) {
        console.warn("PDF metadata read failed:", error);
      }
    }

    // OOXML (docx/pptx/xlsx)
    if (this.isOfficeOpenXml(file.name, file.type)) {
      try {
        const JSZip = (await import("jszip")).default;
        const zip = await JSZip.loadAsync(file);
        const doc: FileMetadata["document"] = {};

        // core.xml
        const coreXmlStr = await zip.file("docProps/core.xml")?.async("string");
        if (coreXmlStr) {
          const core = new DOMParser().parseFromString(
            coreXmlStr,
            "application/xml"
          );
          const get = (local: string) =>
            Array.from(core.getElementsByTagName("*")).find(
              (n) => n.localName === local
            )?.textContent || undefined;

          doc.title = get("title") || doc.title;
          doc.subject = get("subject") || doc.subject;
          doc.keywords = get("keywords") || doc.keywords;
          doc.creator = get("creator") || doc.creator; // dc:creator
          doc.author = doc.creator || doc.author;
          const created = get("created");
          const modified = get("modified");
          if (created) doc.creationDate = new Date(created);
          if (modified) doc.modificationDate = new Date(modified);
          doc.revision = get("revision") || doc.revision;
        }

        // app.xml (company/template, page count for Word/PPT)
        const appXmlStr = await zip.file("docProps/app.xml")?.async("string");
        if (appXmlStr) {
          const app = new DOMParser().parseFromString(
            appXmlStr,
            "application/xml"
          );
          const get = (local: string) =>
            Array.from(app.getElementsByTagName("*")).find(
              (n) => n.localName === local
            )?.textContent || undefined;

          doc.company = get("Company") || doc.company;
          doc.template = get("Template") || doc.template;

          // Word: Pages; PPT: Slides
          const pages = get("Pages");
          const slides = get("Slides");
          const words = get("Words");

          if (pages) doc.pageCount = Number(pages);
          if (!doc.pageCount && slides) doc.pageCount = Number(slides);
          if (words) doc.wordCount = Number(words);
        }

        return doc;
      } catch (error) {
        console.warn("OOXML metadata read failed:", error);
      }
    }

    // Text/CSV/MD (approximate word count)
    if (this.isTextLike(file.name, file.type)) {
      try {
        const maxRead = 5 * 1024 * 1024;
        const bytes = await (file.size > maxRead
          ? file.slice(0, maxRead)
          : file
        ).arrayBuffer();
        const text = new TextDecoder("utf-8", { fatal: false }).decode(
          new Uint8Array(bytes)
        );
        const words = (text.match(/\S+/g) || []).length;
        const doc: FileMetadata["document"] = {
          wordCount: words,
          // pageCount is not meaningful; leave undefined
          // creation/modification dates come from File basic metadata
        };
        // CSV: could infer columns; keep simple
        return doc;
      } catch (error) {
        console.warn("Text-like doc metadata read failed:", error);
      }
    }

    return undefined;
  }

  // ── Security ─────────────────────────────────────────────────────────────────

  private async extractSecurityMetadata(
    file: File
  ): Promise<FileMetadata["security"]> {
    if (
      !file ||
      typeof file !== "object" ||
      !("size" in file) ||
      !("type" in file)
    ) {
      throw new Error("Invalid file object for security extraction");
    }

    const maxReadSize = 50 * 1024 * 1024; // 50MB
    const actualReadSize = Math.min(file.size, maxReadSize);
    console.log(
      `Security extraction: will read ${actualReadSize} bytes of ${file.size} total bytes`
    );

    // Read bytes
    let arrayBuffer: ArrayBuffer;
    if (typeof file.arrayBuffer === "function") {
      const fileSlice =
        actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
      arrayBuffer = await fileSlice.arrayBuffer();
    } else {
      arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (reader.result instanceof ArrayBuffer)
            return resolve(reader.result);
          return reject(new Error("Failed to read file as ArrayBuffer"));
        };
        reader.onerror = () =>
          reject(
            new Error(
              `FileReader error: ${reader.error?.message || "Unknown error"}`
            )
          );
        const fileSlice =
          actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
        reader.readAsArrayBuffer(fileSlice);
      });
    }

    const u8 = new Uint8Array(arrayBuffer);

    // Hashes: MD5 via spark-md5; SHA1/SHA256 via SubtleCrypto
    const [md5Hash, sha1Hash, sha256Hash] = await Promise.all([
      this.hashMD5(arrayBuffer),
      this.calculateDigest(arrayBuffer, "SHA-1"),
      this.calculateDigest(arrayBuffer, "SHA-256"),
    ]);

    const isExecutable = this.isExecutableFile(file.name || "", u8);
    const hasMacros = this.containsMacros(file.type, u8);
    const isEncrypted = this.isEncrypted(u8);
    const hasPasswords = this.hasPasswordProtection(u8);

    return {
      md5Hash,
      sha1Hash,
      sha256Hash,
      isExecutable,
      hasMacros,
      isEncrypted,
      hasPasswords,
    };
  }

  private async calculateDigest(
    buffer: ArrayBuffer,
    algorithm: "SHA-1" | "SHA-256"
  ) {
    if (!isBrowser || !crypto?.subtle) return "n/a";
    const hashBuffer = await crypto.subtle.digest(algorithm, buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  private async hashMD5(buffer: ArrayBuffer): Promise<string> {
    try {
      const sparkMD5Module = (await import("spark-md5")) as SparkMD5Module;
      return sparkMD5Module.default.ArrayBuffer.hash(buffer);
    } catch (error) {
      console.warn("spark-md5 not available; md5 set to 'n/a'", error);
      return "n/a";
    }
  }

  private isExecutableFile(filename: string, data: Uint8Array): boolean {
    const executableExtensions = [
      ".exe",
      ".dll",
      ".bat",
      ".cmd",
      ".com",
      ".scr",
      ".msi",
      ".app",
      ".dmg",
      ".elf",
      ".so",
    ];
    const safeFilename = (filename || "").toLowerCase();
    const hasExecExtension = executableExtensions.some((ext) =>
      safeFilename.endsWith(ext)
    );

    // Check for executable signatures
    const sig = Array.from(data.slice(0, 4));
    const isMZ = sig[0] === 0x4d && sig[1] === 0x5a; // PE
    const isELF =
      sig[0] === 0x7f && sig[1] === 0x45 && sig[2] === 0x4c && sig[3] === 0x46;
    const isMachO =
      (sig[0] === 0xfe &&
        sig[1] === 0xed &&
        sig[2] === 0xfa &&
        (sig[3] === 0xce || sig[3] === 0xcf)) ||
      (sig[0] === 0xcf &&
        sig[1] === 0xfa &&
        sig[2] === 0xed &&
        sig[3] === 0xfe);
    return hasExecExtension || isMZ || isELF || isMachO;
  }

  private containsMacros(
    mimeType: string | undefined,
    data: Uint8Array
  ): boolean {
    const safeType = mimeType || "";
    const macroTypes = [
      "application/vnd.ms-excel.sheet.macroEnabled.12",
      "application/vnd.ms-word.document.macroEnabled.12",
      "application/vnd.ms-powerpoint.presentation.macroEnabled.12",
    ];
    if (macroTypes.includes(safeType)) return true;

    // Look for VBA signatures in first KB (heuristic)
    const text = new TextDecoder("utf-8", { fatal: false }).decode(
      data.slice(0, 4096)
    );
    return /vbaProject|_VBA_PROJECT|macros/i.test(text);
  }

  private isEncrypted(data: Uint8Array): boolean {
    return this.calculateEntropy(data) > 7.5;
  }

  private hasPasswordProtection(data: Uint8Array): boolean {
    const text = new TextDecoder("utf-8", { fatal: false }).decode(
      data.slice(0, 4096)
    );
    return /(password|encrypted|protected)/i.test(text);
  }

  // ── System / Env Traces ─────────────────────────────────────────────────────

  private extractSystemTraces(): FileMetadata["systemTraces"] {
    if (!isBrowser) {
      return {
        userAgent: "n/a",
        platform: "n/a",
        timezone: "n/a",
        language: "n/a",
        screenResolution: "n/a",
        colorDepth: 0,
        pixelRatio: 1,
        hardwareConcurrency: 0,
        maxTouchPoints: 0,
        cookiesEnabled: false,
        doNotTrack: undefined,
      };
    }

    const navigatorWithExtensions = navigator as Navigator & {
      platform?: string;
      doNotTrack?: string;
    };

    return {
      userAgent: navigator.userAgent,
      platform: navigatorWithExtensions.platform || "n/a",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
      hardwareConcurrency: navigator.hardwareConcurrency || 0,
      maxTouchPoints: navigator.maxTouchPoints || 0,
      cookiesEnabled: navigator.cookieEnabled,
      doNotTrack: navigatorWithExtensions.doNotTrack,
    };
  }

  private async extractNetworkTraces(): Promise<FileMetadata["networkTraces"]> {
    const connection = isBrowser
      ? (navigator as Navigator & { connection?: NetworkInformation })
          .connection
      : undefined;
    return {
      connectionType: connection?.type,
      downlink: connection?.downlink,
      effectiveType: connection?.effectiveType,
      rtt: connection?.rtt,
      saveData: connection?.saveData,
    };
  }

  private extractBrowserTraces(): FileMetadata["browserTraces"] {
    const localStorageArr: FileMetadata["browserTraces"]["localStorage"] = [];
    const sessionStorageArr: FileMetadata["browserTraces"]["sessionStorage"] =
      [];
    const cookiesArr: FileMetadata["browserTraces"]["cookies"] = [];

    if (isBrowser) {
      // localStorage
      try {
        for (let i = 0; i < window.localStorage.length; i++) {
          const key = window.localStorage.key(i);
          if (key) {
            const value = window.localStorage.getItem(key) || "";
            localStorageArr.push({
              key,
              size: value.length,
              preview: value.substring(0, 50),
            });
          }
        }
      } catch (error) {
        console.warn("Cannot access localStorage:", error);
      }

      // sessionStorage
      try {
        for (let i = 0; i < window.sessionStorage.length; i++) {
          const key = window.sessionStorage.key(i);
          if (key) {
            const value = window.sessionStorage.getItem(key) || "";
            sessionStorageArr.push({
              key,
              size: value.length,
              preview: value.substring(0, 50),
            });
          }
        }
      } catch (error) {
        console.warn("Cannot access sessionStorage:", error);
      }

      // cookies (httpOnly not detectable in client JS)
      try {
        const raw = document.cookie;
        if (raw) {
          raw.split(";").forEach((cookie) => {
            const [name] = cookie.trim().split("=");
            if (name) {
              cookiesArr.push({
                name,
                domain: document.domain,
                secure: cookie.toLowerCase().includes("secure"),
                httpOnly: false,
              });
            }
          });
        }
      } catch (error) {
        console.warn("Cannot access cookies:", error);
      }
    }

    return {
      localStorage: localStorageArr,
      sessionStorage: sessionStorageArr,
      indexedDB: [], // JS cannot list DB names without app cooperation
      webSQL: isBrowser ? "openDatabase" in window : false,
      cookies: cookiesArr,
      cacheStorage: [], // Listing requires app cooperation (keys only available)
    };
  }

  private extractMemoryTraces(): FileMetadata["memoryTraces"] {
    if (!isBrowser) {
      return { processorCount: 0 };
    }
    const mem = window.performance.memory;

    return {
      jsHeapSizeLimit: mem?.jsHeapSizeLimit,
      totalJSHeapSize: mem?.totalJSHeapSize,
      usedJSHeapSize: mem?.usedJSHeapSize,
      deviceMemory: navigator.deviceMemory,
      processorCount: navigator.hardwareConcurrency || 0,
    };
  }

  private extractCanvasFingerprint(): FileMetadata["canvasFingerprint"] {
    if (!isBrowser) {
      return {
        textFingerprint: "n/a",
        webglFingerprint: "n/a",
        canvasHash: "n/a",
        supportedFormats: [],
      };
    }
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;

    ctx.textBaseline = "top";
    ctx.font = "14px Arial";
    ctx.fillText("Canvas fingerprint text [SECURE]", 2, 2);
    const textDataUrl = canvas.toDataURL();

    // WebGL fingerprinting
    const gl = (canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;

    let webglFingerprint = "";
    if (gl) {
      const debugInfo = gl.getExtension(
        "WEBGL_debug_renderer_info"
      ) as WebGLDebugRendererInfo | null;
      if (debugInfo) {
        const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        webglFingerprint = `${vendor} ${renderer}`;
      }
    }

    const textHash = this.hashString(textDataUrl);
    const webglHash = this.hashString(webglFingerprint);
    const canvasHash = this.hashString(textDataUrl + webglFingerprint);

    const supportedFormats = ["webp", "png", "jpeg"].filter((format) => {
      try {
        return (
          canvas
            .toDataURL(`image/${format}`)
            .indexOf(`data:image/${format}`) === 0
        );
      } catch (error) {
        console.warn(`Failed to check format support for ${format}:`, error);
        return false;
      }
    });

    return {
      textFingerprint: textHash,
      webglFingerprint: webglHash,
      canvasHash,
      supportedFormats,
    };
  }

  private async extractAudioFingerprint(): Promise<
    FileMetadata["audioFingerprint"] | undefined
  > {
    if (!isBrowser) return undefined;
    try {
      const windowWithAudio = window as Window & {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };

      const AC =
        windowWithAudio.AudioContext || windowWithAudio.webkitAudioContext;
      if (!AC) return undefined;

      const audioContext = new AC();
      const destination = audioContext.destination as AudioDestinationNode & {
        maxChannelCount?: number;
        numberOfInputs?: number;
        numberOfOutputs?: number;
        channelCount?: number;
      };

      const contextWithState = audioContext as AudioContext & {
        state?: string;
      };

      const fp = {
        sampleRate: audioContext.sampleRate,
        maxChannelCount: destination.maxChannelCount || 2,
        numberOfInputs: destination.numberOfInputs || 0,
        numberOfOutputs: destination.numberOfOutputs || 2,
        channelCount: destination.channelCount || 2,
        state: contextWithState.state || "unknown",
      };

      if (audioContext.close) {
        await audioContext.close();
      }

      return fp;
    } catch (error) {
      console.warn("Cannot create AudioContext:", error);
      return undefined;
    }
  }

  private async extractWebRTCTraces(): Promise<FileMetadata["webrtcTraces"]> {
    const localIPs: string[] = [];
    const candidates: string[] = [];
    let mediaDevices: Array<{ kind: string; label: string; deviceId: string }> =
      [];

    if (!isBrowser) {
      return {
        localIPs,
        stunServers: ["stun:stun.l.google.com:19302"],
        candidates,
        mediaDevices,
      };
    }

    try {
      // Media devices
      if (navigator.mediaDevices?.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        mediaDevices = devices.map((device) => ({
          kind: device.kind,
          label: device.label || "",
          deviceId: device.deviceId,
        }));
      }

      // WebRTC IP discovery is constrained in modern browsers; handle best-effort only
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      });

      pc.createDataChannel("meta");
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      pc.onicecandidate = (event) => {
        if (event.candidate?.candidate) {
          candidates.push(event.candidate.candidate);
          const ipMatch = event.candidate.candidate.match(
            /([0-9]{1,3}\.){3}[0-9]{1,3}/
          );
          if (ipMatch && !localIPs.includes(ipMatch[0])) {
            localIPs.push(ipMatch[0]);
          }
        }
      };

      // Wait briefly for candidates
      await new Promise((resolve) => setTimeout(resolve, 1000));
      pc.close();
    } catch (error) {
      console.warn("WebRTC traces failed:", error);
    }

    return {
      localIPs,
      stunServers: ["stun:stun.l.google.com:19302"],
      candidates,
      mediaDevices,
    };
  }

  private extractFontTraces(): FileMetadata["fontTraces"] {
    if (!isBrowser) {
      return { availableFonts: [], defaultFonts: {}, fontMetrics: {} };
    }
    const testFonts = [
      "Arial",
      "Times New Roman",
      "Courier New",
      "Helvetica",
      "Georgia",
      "Verdana",
      "Comic Sans MS",
      "Impact",
      "Trebuchet MS",
      "Arial Black",
      "Times",
      "Palatino",
      "Garamond",
      "Bookman",
      "Tahoma",
    ];

    const availableFonts: string[] = [];
    const defaultFonts: Record<string, string> = {};
    const fontMetrics: Record<string, number> = {};

    const testString = "mmmmmmmmmmlli";
    const testSize = "72px";

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    ctx.font = `${testSize} monospace`;
    const defaultWidth = ctx.measureText(testString).width;

    testFonts.forEach((font) => {
      ctx.font = `${testSize} ${font}, monospace`;
      const width = ctx.measureText(testString).width;

      if (width !== defaultWidth) {
        availableFonts.push(font);
        fontMetrics[font] = width;
      }

      const element = document.createElement("span");
      element.style.fontFamily = font;
      element.style.visibility = "hidden";
      element.textContent = "A";
      document.body.appendChild(element);
      const computedFont = window.getComputedStyle(element).fontFamily;
      defaultFonts[font] = computedFont;
      document.body.removeChild(element);
    });

    return {
      availableFonts,
      defaultFonts,
      fontMetrics,
    };
  }

  private extractPluginTraces(): FileMetadata["pluginTraces"] {
    const plugins: Array<{ name: string; filename: string; version: string }> =
      [];
    const mimeTypes: Array<{ type: string; suffixes: string; plugin: string }> =
      [];

    if (isBrowser) {
      try {
        for (let i = 0; i < navigator.plugins.length; i++) {
          const plugin = navigator.plugins[i];
          plugins.push({
            name: plugin.name,
            filename: plugin.filename,
            version: "Unknown", // Plugin version is not reliably available
          });
        }
      } catch (e) {
        console.warn("Plugins not accessible:", e);
      }

      try {
        for (let i = 0; i < navigator.mimeTypes.length; i++) {
          const mt = navigator.mimeTypes[i];
          mimeTypes.push({
            type: mt.type,
            suffixes: mt.suffixes,
            plugin: mt.enabledPlugin?.name || "Unknown",
          });
        }
      } catch (e) {
        console.warn("MimeTypes not accessible:", e);
      }
    }

    return {
      plugins,
      mimeTypes,
      extensions: [], // cannot detect browser extensions reliably
    };
  }

  private extractPerformanceTraces(): FileMetadata["performanceTraces"] {
    const navigationTiming: Record<string, number> = {};
    const resourceTiming: Array<{
      name: string;
      duration: number;
      size: number;
    }> = [];
    const paintTiming: Record<string, number> = {};
    const memoryUsage: Record<string, number> = {};

    if (isBrowser) {
      // Modern navigation timing
      const navEntries = performance.getEntriesByType(
        "navigation"
      ) as PerformanceNavigationTiming[];
      if (navEntries && navEntries[0]) {
        const nav = navEntries[0];
        navigationTiming.domainLookup =
          nav.domainLookupEnd - nav.domainLookupStart;
        navigationTiming.connect = nav.connectEnd - nav.connectStart;
        navigationTiming.request = nav.responseStart - nav.requestStart;
        navigationTiming.response = nav.responseEnd - nav.responseStart;
        navigationTiming.domProcessing = nav.domComplete - nav.domInteractive;
      } else {
        // Legacy fallback
        const performanceWithTiming = performance as Performance & {
          timing?: {
            domainLookupEnd: number;
            domainLookupStart: number;
            connectEnd: number;
            connectStart: number;
            responseStart: number;
            requestStart: number;
            responseEnd: number;
            domComplete: number;
            domLoading: number;
          };
        };

        const t = performanceWithTiming.timing;
        if (t) {
          navigationTiming.domainLookup =
            t.domainLookupEnd - t.domainLookupStart;
          navigationTiming.connect = t.connectEnd - t.connectStart;
          navigationTiming.request = t.responseStart - t.requestStart;
          navigationTiming.response = t.responseEnd - t.responseStart;
          navigationTiming.domProcessing = t.domComplete - t.domLoading;
        }
      }

      // Resource timing
      const resources = performance.getEntriesByType(
        "resource"
      ) as PerformanceResourceTiming[];
      resources.forEach((res) => {
        const resourceWithTransferSize = res as PerformanceResourceTiming & {
          transferSize?: number;
        };

        resourceTiming.push({
          name: res.name,
          duration: res.duration,
          size: resourceWithTransferSize.transferSize || 0,
        });
      });

      // Paint timing
      const paints = performance.getEntriesByType(
        "paint"
      ) as PerformanceEntry[];
      paints.forEach((p) => {
        paintTiming[p.name] = p.startTime;
      });

      // Memory usage (Chrome only)
      const perfMem = performance.memory;
      if (perfMem) {
        memoryUsage.used = perfMem.usedJSHeapSize;
        memoryUsage.total = perfMem.totalJSHeapSize;
        memoryUsage.limit = perfMem.jsHeapSizeLimit;
      }
    }

    return { navigationTiming, resourceTiming, paintTiming, memoryUsage };
  }

  private async extractAdditionalTraces(): Promise<
    FileMetadata["additionalTraces"]
  > {
    let batteryInfo: Partial<FileMetadata["additionalTraces"]> = {};
    if (isBrowser && navigator.getBattery) {
      try {
        const batt = await navigator.getBattery();
        batteryInfo = {
          batteryLevel: Math.round((batt.level || 0) * 100),
          charging: batt.charging,
          chargingTime: batt.chargingTime,
          dischargingTime: batt.dischargingTime,
        };
      } catch (error) {
        console.warn("Battery API not available:", error);
      }
    }

    const notificationWithPermission =
      typeof Notification !== "undefined"
        ? (Notification as typeof Notification & { permission?: string })
        : undefined;

    const notifPerm = notificationWithPermission?.permission || "unsupported";

    return {
      ...batteryInfo,
      vibrationSupport: isBrowser ? "vibrate" in navigator : false,
      gamepadSupport: isBrowser ? "getGamepads" in navigator : false,
      notificationPermission: notifPerm,
      geolocationPermission:
        isBrowser && "geolocation" in navigator ? "available" : "not-available",
    };
  }

  // ────────────────────────────────────────────────────────────────────────────
  // STRIPPING (best-effort, in-browser)
  // ────────────────────────────────────────────────────────────────────────────

  private async stripAllMetadata(
    file: File
  ): Promise<{ blob: Blob; notes: string[] }> {
    const notes: string[] = [];
    const mime = file.type || this.guessMimeFromName(file.name);
    const name = file.name.toLowerCase();
    
    console.log(`Stripping metadata for file: ${file.name}, MIME: ${mime}, Size: ${file.size} bytes`);

    try {
      // IMAGES
      if (mime.startsWith("image/")) {
        if (
          mime === "image/jpeg" ||
          name.endsWith(".jpg") ||
          name.endsWith(".jpeg")
        ) {
          console.log(`Using JPEG EXIF stripping for ${file.name}`);
          const strippedBlob = await this.stripJpegLossless(file);
          console.log(`JPEG stripped: ${file.size} bytes -> ${strippedBlob.size} bytes`);
          return {
            blob: strippedBlob,
            notes: ["EXIF removed (piexifjs)"],
          };
        }
        if (mime === "image/png" || name.endsWith(".png")) {
          return {
            blob: await this.stripPngChunks(file),
            notes: ["Removed PNG iTXt/tEXt/zTXt/eXIf/iCCP/sRGB"],
          };
        }
        if (mime === "image/webp" || name.endsWith(".webp")) {
          return {
            blob: await this.stripWebPChunks(file),
            notes: ["Removed WebP EXIF/XMP/ICCP"],
          };
        }
        console.log(`Using canvas re-encoding for image ${file.name}`);
        const strippedBlob = await this.stripImageViaCanvas(file, mime);
        console.log(`Canvas re-encoded: ${file.size} bytes -> ${strippedBlob.size} bytes`);
        return {
          blob: strippedBlob,
          notes: ["Canvas re-encode used (removes EXIF/profiles)"],
        };
      }

      // PDF
      if (mime === "application/pdf" || name.endsWith(".pdf")) {
        console.log(`Using PDF metadata stripping for ${file.name}`);
        const strippedBlob = await this.stripPdfMetadata(file);
        console.log(`PDF stripped: ${file.size} bytes -> ${strippedBlob.size} bytes`);
        return {
          blob: strippedBlob,
          notes: ["PDF metadata cleared (pdf-lib)"],
        };
      }

      // OOXML
      if (this.isOfficeOpenXml(file.name, mime)) {
        return {
          blob: await this.stripOOXML(file),
          notes: ["Removed docProps, comments, revisions, thumbnails"],
        };
      }

      // TEXT-LIKE
      if (this.isTextLike(file.name, mime)) {
        return {
          blob: await this.stripTextLike(file),
          notes: ["BOM removed, newlines normalized to LF"],
        };
      }

      // MEDIA (A/V) via FFmpeg stream copy
      if (mime.startsWith("video/") || mime.startsWith("audio/")) {
        return {
          blob: await this.stripMediaWithFFmpeg(file),
          notes: ["FFmpeg remux: -map_metadata -1 -map_chapters -1 -c copy"],
        };
      }

      // For unsupported file types, create a minimal stripped version
      // by creating a new blob without preserving any potential metadata
      console.log(`No specific stripping method found for ${file.name}, using minimal copy`);
      const strippedBlob = await this.createMinimalStrippedFile(file);
      console.log(`Minimal copy created: ${file.size} bytes -> ${strippedBlob.size} bytes`);
      return {
        blob: strippedBlob,
        notes: ["No specific stripping method available - created minimal copy without preserving metadata"],
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      notes.push(`Error stripping metadata: ${errorMessage} - fallback to minimal copy`);
      console.error("Metadata stripping failed:", error);
      try {
        return {
          blob: await this.createMinimalStrippedFile(file),
          notes,
        };
      } catch (fallbackError) {
        console.error("Fallback stripping also failed:", fallbackError);
        notes.push("Fallback stripping failed - returning original file");
        return { blob: file, notes };
      }
    }
  }

  // === IMAGE: Canvas re-encode removes EXIF & embedded profiles ===
  private async stripImageViaCanvas(file: File, mime: string): Promise<Blob> {
    if (!isBrowser) {
      // If not in browser, create a minimal copy without canvas processing
      return await this.createMinimalStrippedFile(file);
    }
    const url = URL.createObjectURL(file);
    try {
      // Prefer createImageBitmap (faster), fallback to <img>
      if ("createImageBitmap" in window) {
        const bmp = await createImageBitmap(file);
        const canvas = document.createElement("canvas");
        canvas.width = bmp.width;
        canvas.height = bmp.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(bmp, 0, 0);
        const outMime = ["image/png", "image/jpeg", "image/webp"].includes(mime)
          ? mime
          : "image/png";
        console.log(`Canvas re-encoding to ${outMime}, original: ${file.size} bytes`);
        const blob: Blob = await new Promise(
          (res) =>
            canvas.toBlob(
              (b) => res(b!),
              outMime,
              mime === "image/jpeg" ? 0.85 : undefined  // Lower quality to ensure size reduction
            )!
        );
        console.log(`Canvas re-encoded result: ${blob.size} bytes`);
        try {
          if ("close" in bmp && typeof bmp.close === "function") {
            bmp.close();
          }
        } catch (error) {
          console.warn("Failed to close ImageBitmap:", error);
        }
        return blob;
      } else {
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = url;
        });
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const outMime = ["image/png", "image/jpeg", "image/webp"].includes(mime)
          ? mime
          : "image/png";
        const blob: Blob = await new Promise(
          (res) =>
            canvas.toBlob(
              (b) => res(b!),
              outMime,
              mime === "image/jpeg" ? 0.92 : undefined
            )!
        );
        return blob;
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // === PDF: copy pages into a fresh PDF (no original docProps) ===
  private async stripPdfMetadata(file: File): Promise<Blob> {
    const { PDFDocument } = await import("pdf-lib");
    const bytes = await file.arrayBuffer();

    console.log(`Loading PDF for stripping, original size: ${bytes.byteLength} bytes`);
    
    const src = await PDFDocument.load(bytes, { updateMetadata: false });
    console.log(`Original PDF loaded, pages: ${src.getPageCount()}`);
    
    // Check original metadata
    const originalTitle = src.getTitle();
    const originalAuthor = src.getAuthor();
    const originalSubject = src.getSubject();
    console.log(`Original metadata - Title: "${originalTitle}", Author: "${originalAuthor}", Subject: "${originalSubject}"`);
    
    const out = await PDFDocument.create();
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));

    // Explicitly clear all metadata fields
    out.setTitle("");
    out.setAuthor("");
    out.setSubject("");
    out.setKeywords([]);
    out.setProducer("");
    out.setCreator("");
    
    // Set dates to epoch time (1970-01-01) to effectively "clear" them
    const epochDate = new Date(0);
    out.setCreationDate(epochDate);
    out.setModificationDate(epochDate);

    // Save with compression and optimization settings
    const outBytes = await out.save({ 
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50
    });
    
    console.log(`PDF stripped and saved, new size: ${outBytes.length} bytes`);
    const sizeDiff = bytes.byteLength - outBytes.length;
    console.log(`Size difference: ${sizeDiff} bytes (${((sizeDiff / bytes.byteLength) * 100).toFixed(2)}%)`);
    
    // Verify metadata was actually cleared
    const verifyTitle = out.getTitle();
    const verifyAuthor = out.getAuthor();
    console.log(`Verified stripped metadata - Title: "${verifyTitle}", Author: "${verifyAuthor}"`);
    
    const u8 = new Uint8Array(outBytes);
    return new Blob([u8], { type: "application/pdf" });
  }

  // === OOXML (docx/xlsx/pptx): remove docProps/* and common comment/revision parts ===
  private isOfficeOpenXml(name: string, type: string): boolean {
    const n = name.toLowerCase();
    return (
      n.endsWith(".docx") ||
      n.endsWith(".pptx") ||
      n.endsWith(".xlsx") ||
      type.includes("officedocument")
    );
  }

  private async stripOOXML(file: File): Promise<Blob> {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(file);

    const removePaths = [
      "docProps/core.xml",
      "docProps/app.xml",
      "docProps/custom.xml",
      "docProps/thumbnail.emf",
      "docProps/thumbnail.wmf",
      "docProps/thumbnail.png",
    ];
    removePaths.forEach((p) => {
      if (zip.file(p)) zip.remove(p);
    });

    // Optional comments & revisions
    const maybeRemove = [
      // Word
      "word/comments.xml",
      "word/commentsExtended.xml",
      "word/person.xml",
      "word/revisions.xml",
      "word/people.xml",
      // PowerPoint
      "ppt/comments/commentAuthors.xml",
      "ppt/comments/comment1.xml",
      // Excel
      "xl/comments1.xml",
      "xl/threadedComments/threadedComment1.xml",
    ];
    maybeRemove.forEach((p) => {
      if (zip.file(p)) zip.remove(p);
    });

    // Clean Content_Types overrides for removed parts
    const ctPath = "[Content_Types].xml";
    const ctXml = await zip.file(ctPath)?.async("string");
    if (ctXml) {
      const cleaned = ctXml
        .replace(/<Override[^>]+PartName="\/docProps\/[^"]+"[^>]*\/>\s*/g, "")
        .replace(
          /<Override[^>]+PartName="\/(word|ppt|xl)\/(comments[^"]+|people\.xml|revisions\.xml|commentAuthors\.xml|threadedComments\/[^"]+)"[^>]*\/>\s*/g,
          ""
        );
      zip.file(ctPath, cleaned);
    }

    return await zip.generateAsync({
      type: "blob",
      mimeType: file.type || undefined,
    });
  }

  // === TEXT-LIKE: remove BOM and normalize to LF ===
  private isTextLike(name: string, type: string): boolean {
    const n = name.toLowerCase();
    return (
      type.startsWith("text/") ||
      [".txt", ".csv", ".json", ".xml", ".log", ".md", ".yml", ".yaml"].some(
        (ext) => n.endsWith(ext)
      )
    );
  }

  private async stripTextLike(file: File): Promise<Blob> {
    const buf = await file.arrayBuffer();
    let u8 = new Uint8Array(buf);

    // Remove UTF-8 BOM if present
    if (u8.length >= 3 && u8[0] === 0xef && u8[1] === 0xbb && u8[2] === 0xbf) {
      u8 = u8.slice(3);
    }

    // Normalize newlines to LF
    const text = new TextDecoder("utf-8", { fatal: false }).decode(u8);
    const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    return new Blob([normalized], { type: file.type || "text/plain" });
  }

  // === MEDIA (audio/video) with SAME container: stream copy & strip metadata ===
  private _ffmpeg: FFmpegInstance | null = null;

  private async ensureFFmpeg(): Promise<FFmpegInstance> {
    if (this._ffmpeg) return this._ffmpeg;

    try {
      // Use UMD build to avoid ESM worker dynamic import issues in bundlers
      const mod = await import(
        /* webpackChunkName: "ffmpeg-umd" */
        "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
      );

      // Try new API first (v0.12+)
      if (mod.FFmpeg) {
        const ff = new mod.FFmpeg();
        await ff.load({
          coreURL: "/ffmpeg/ffmpeg-core.js",
          wasmURL: "/ffmpeg/ffmpeg-core.wasm",
          workerURL: "/ffmpeg/ffmpeg-core.worker.js",
        });
        // @ts-expect-error - FFmpeg library version compatibility
        this._ffmpeg = ff as FFmpegInstance;
        // @ts-expect-error - FFmpeg library version compatibility
        return ff as FFmpegInstance;
      }

      // Fallback to legacy API (v0.11 and earlier)
      // @ts-expect-error - Feature detection for legacy FFmpeg API
      if (mod.createFFmpeg) {
        // @ts-expect-error - Feature detection for legacy FFmpeg API
        const ff = mod.createFFmpeg({
          log: false,
          corePath: "/ffmpeg/ffmpeg-core.js",
        });
        await ff.load();
        this._ffmpeg = ff as FFmpegInstance;
        return ff as FFmpegInstance;
      }

      throw new Error(
        "Neither FFmpeg constructor nor createFFmpeg found in module"
      );
    } catch (error) {
      throw new Error(
        `Failed to initialize @ffmpeg/ffmpeg: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  private async stripMediaWithFFmpeg(file: File): Promise<Blob> {
    const ffmpeg = await this.ensureFFmpeg();
    const ext = this.getExtensionFromBlob(file, file.name) || "";
    const inName = `in${ext}`;
    const outName = `out${ext}`;

    // fetchFile helper from @ffmpeg/ffmpeg (or fallback)
    let fetchFileFn: FetchFileFn;
    try {
      const legacy = (await import(
        /* webpackChunkName: "ffmpeg-umd" */
        "@ffmpeg/ffmpeg/dist/umd/ffmpeg.js"
      )) as unknown as FFmpegModule;
      fetchFileFn = legacy.fetchFile || this.createFallbackFetchFile();
    } catch {
      fetchFileFn = this.createFallbackFetchFile();
    }

    const args = [
      "-i",
      inName,
      "-map_metadata",
      "-1",
      "-map_chapters",
      "-1",
      "-c",
      "copy",
    ];

    // Strip ID3 for MP3 explicitly (avoid legacy tags)
    if (/\.(mp3)$/i.test(inName)) {
      args.push("-id3v2_version", "0", "-write_id3v1", "0");
    }
    args.push(outName);

    // New style?
    const isNew = (inst: FFmpegInstance): inst is FFmpegNew => {
      const newInstance = inst as Partial<FFmpegNew>;
      return (
        typeof newInstance.writeFile === "function" &&
        typeof newInstance.exec === "function"
      );
    };

    if (isNew(ffmpeg)) {
      await ffmpeg.writeFile(inName, await fetchFileFn(file));
      await ffmpeg.exec(args);
      const data = await ffmpeg.readFile(outName);
      try {
        await ffmpeg.deleteFile(inName);
      } catch (error) {
        console.warn("Failed to delete input file:", error);
      }
      try {
        await ffmpeg.deleteFile(outName);
      } catch (error) {
        console.warn("Failed to delete output file:", error);
      }
      const dataWithOffset = data as Uint8Array & { byteOffset?: number };
      const ab = data.buffer.slice(
        dataWithOffset.byteOffset || 0,
        (dataWithOffset.byteOffset || 0) + data.byteLength
      );
      const arrayBuffer =
        ab instanceof ArrayBuffer ? ab : new ArrayBuffer(ab.byteLength);
      if (!(ab instanceof ArrayBuffer)) {
        new Uint8Array(arrayBuffer).set(new Uint8Array(ab));
      }
      return new Blob([arrayBuffer], {
        type: file.type || this.guessMimeFromName(file.name),
      });
    }

    // Legacy style?
    const isLegacy = (inst: FFmpegInstance): inst is FFmpegLegacy => {
      const legacyInstance = inst as Partial<FFmpegLegacy>;
      return (
        typeof legacyInstance.FS === "function" &&
        typeof legacyInstance.run === "function"
      );
    };

    if (isLegacy(ffmpeg)) {
      ffmpeg.FS("writeFile", inName, await fetchFileFn(file));
      await ffmpeg.run(...args);
      const data = ffmpeg.FS("readFile", outName);
      try {
        ffmpeg.FS("unlink", inName);
      } catch (error) {
        console.warn("Failed to unlink input file:", error);
      }
      try {
        ffmpeg.FS("unlink", outName);
      } catch (error) {
        console.warn("Failed to unlink output file:", error);
      }
      const dataWithOffset = data as Uint8Array & { byteOffset?: number };
      const ab = data.buffer.slice(
        dataWithOffset.byteOffset || 0,
        (dataWithOffset.byteOffset || 0) + data.byteLength
      );
      const arrayBuffer =
        ab instanceof ArrayBuffer ? ab : new ArrayBuffer(ab.byteLength);
      if (!(ab instanceof ArrayBuffer)) {
        new Uint8Array(arrayBuffer).set(new Uint8Array(ab));
      }
      return new Blob([arrayBuffer], {
        type: file.type || this.guessMimeFromName(file.name),
      });
    }

    throw new Error("FFmpeg instance does not support known APIs");
  }

  // === JPEG (lossless) via piexifjs ===
  private async stripJpegLossless(file: File): Promise<Blob> {
    const piexifModule = (await import("piexifjs")) as PiexifModule;
    const piexif = piexifModule.default || piexifModule;

    if (!piexif.remove) {
      throw new Error("piexifjs remove method not found");
    }

    const arr = new Uint8Array(await file.arrayBuffer());
    // Convert to binary string for piexif
    let bin = "";
    for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    // Remove all EXIF
    const cleared = piexif.remove(bin);
    // Back to Uint8Array
    const out = new Uint8Array(cleared.length);
    for (let i = 0; i < cleared.length; i++) out[i] = cleared.charCodeAt(i);
    const abJpeg = out.buffer.slice(0, out.byteLength);
    return new Blob([abJpeg], { type: file.type || "image/jpeg" });
  }

  // === PNG: remove iTXt/tEXt/zTXt/eXIf/iCCP/sRGB chunks ===
  private async stripPngChunks(file: File): Promise<Blob> {
    const u8 = new Uint8Array(await file.arrayBuffer());
    // PNG signature
    const sig = [137, 80, 78, 71, 13, 10, 26, 10];
    for (let i = 0; i < 8; i++)
      if (u8[i] !== sig[i]) throw new Error("Not PNG");

    const keepChunks = new Set([
      "IHDR",
      "PLTE",
      "IDAT",
      "IEND",
      "bKGD",
      "pHYs",
      "sBIT",
      "tRNS",
      "hIST",
      "gAMA",
    ]);
    let off = 8;
    const out: number[] = [...sig];

    while (off < u8.length) {
      const len =
        (u8[off] << 24) |
        (u8[off + 1] << 16) |
        (u8[off + 2] << 8) |
        u8[off + 3];
      const typeBytes = u8.slice(off + 4, off + 8);
      const type = String.fromCharCode(...typeBytes);
      const data = u8.slice(off + 8, off + 8 + len);
      const crc = u8.slice(off + 8 + len, off + 12 + len);

      // Skip known metadata chunks
      if (keepChunks.has(type)) {
        out.push(u8[off], u8[off + 1], u8[off + 2], u8[off + 3]);
        out.push(...typeBytes);
        out.push(...data);
        out.push(...crc);
      }
      off += 12 + len;
      if (type === "IEND") break;
    }

    const u8png = new Uint8Array(out);
    const abPng = u8png.buffer.slice(
      u8png.byteOffset || 0,
      (u8png.byteOffset || 0) + u8png.byteLength
    );
    return new Blob([abPng], { type: file.type || "image/png" });
  }

  // === WebP: drop RIFF chunks EXIF / XMP / ICCP ===
  private async stripWebPChunks(file: File): Promise<Blob> {
    const u8 = new Uint8Array(await file.arrayBuffer());
    const asStr = (a: Uint8Array) => String.fromCharCode(...a);
    if (asStr(u8.slice(0, 4)) !== "RIFF" || asStr(u8.slice(8, 12)) !== "WEBP") {
      throw new Error("Not WebP RIFF");
    }
    const totalSize = u8.length;
    let off = 12;
    const header = u8.slice(0, 12);
    const chunks: number[] = Array.from(header);

    while (off + 8 <= totalSize) {
      const id = asStr(u8.slice(off, off + 4));
      const size =
        u8[off + 4] |
        (u8[off + 5] << 8) |
        (u8[off + 6] << 16) |
        (u8[off + 7] << 24);
      const dataStart = off + 8;
      const dataEnd = dataStart + size + (size % 2); // padded to even

      // Skip metadata chunks
      if (!["EXIF", "XMP ", "ICCP"].includes(id)) {
        chunks.push(...u8.slice(off, dataEnd));
      }
      off = dataEnd;
    }

    // Fix RIFF size
    const out = new Uint8Array(chunks);
    const riffSize = out.length - 8;
    out[4] = riffSize & 0xff;
    out[5] = (riffSize >> 8) & 0xff;
    out[6] = (riffSize >> 16) & 0xff;
    out[7] = (riffSize >> 24) & 0xff;

    const abWebp = out.buffer.slice(0, out.byteLength);
    return new Blob([abWebp], { type: file.type || "image/webp" });
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Helpers
  // ────────────────────────────────────────────────────────────────────────────

  private getBaseName(name: string): string {
    const i = name.lastIndexOf(".");
    return i >= 0 ? name.slice(0, i) : name;
  }

  private downloadBlob(blob: Blob, filename: string) {
    if (!isBrowser) return;
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }, 0);
  }

  private getBasicContentMetadata(file: File): FileMetadata["content"] {
    const fileType = file.type || "";
    const fileName = (file.name || "").toLowerCase();
    const fileSizeMB = (file.size / 1024 / 1024).toFixed(1);

    return {
      mimeType: fileType || "application/octet-stream",
      encoding:
        fileName.endsWith(".txt") || fileName.endsWith(".csv")
          ? "UTF-8"
          : undefined,
      binarySignature: `Content analysis skipped - ${fileSizeMB}MB file`,
      entropy: 0,
      lineEndings: undefined,
      bom: undefined,
    };
  }

  private getBasicSecurityMetadata(file: File): FileMetadata["security"] {
    const fileSizeMB = (file.size / 1024 / 1024).toFixed(1);
    return {
      md5Hash: `n/a (skipped - ${fileSizeMB}MB file)`,
      sha1Hash: `n/a (skipped - ${fileSizeMB}MB file)`,
      sha256Hash: `n/a (skipped - ${fileSizeMB}MB file)`,
      isExecutable: this.isExecutableFile(file.name || "", new Uint8Array(0)),
      hasMacros: !!file.type?.includes("macro"),
      isEncrypted: false,
      hasPasswords: false,
    };
  }

  private hashString(str: string): string {
    let hash = 0;
    if (!str || !str.length) return "0";
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32-bit int
    }
    return Math.abs(hash).toString(16);
  }

  private guessMimeFromName(name: string): string {
    const n = name.toLowerCase();
    if (n.endsWith(".mp4") || n.endsWith(".m4v") || n.endsWith(".mov"))
      return "video/mp4";
    if (n.endsWith(".webm")) return "video/webm";
    if (n.endsWith(".mkv")) return "video/x-matroska";
    if (n.endsWith(".mp3")) return "audio/mpeg";
    if (n.endsWith(".m4a")) return "audio/mp4";
    if (n.endsWith(".wav")) return "audio/wav";
    if (n.endsWith(".ogg") || n.endsWith(".oga")) return "audio/ogg";
    if (n.endsWith(".flac")) return "audio/flac";
    if (n.endsWith(".jpg") || n.endsWith(".jpeg")) return "image/jpeg";
    if (n.endsWith(".png")) return "image/png";
    if (n.endsWith(".webp")) return "image/webp";
    if (n.endsWith(".pdf")) return "application/pdf";
    return "application/octet-stream";
  }

  private createFallbackFetchFile(): FetchFileFn {
    return async (
      f: File | Blob | ArrayBuffer | Uint8Array
    ): Promise<Uint8Array> => {
      if (f instanceof Uint8Array) {
        return f;
      }
      if (f instanceof ArrayBuffer) {
        return new Uint8Array(f);
      }
      if (
        (typeof File !== "undefined" && f instanceof File) ||
        f instanceof Blob
      ) {
        return new Uint8Array(await f.arrayBuffer());
      }
      throw new Error("Unsupported file type for fetchFile fallback");
    };
  }

  private getExtensionFromBlob(
    blobOrFile: Blob | File,
    originalName: string
  ): string {
    const map: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "application/pdf": ".pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        ".docx",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        ".pptx",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
        ".xlsx",
      "text/plain": ".txt",
      "text/csv": ".csv",
      "application/json": ".json",
      "video/mp4": ".mp4",
      "video/webm": ".webm",
      "video/quicktime": ".mov",
      "audio/mpeg": ".mp3",
      "audio/mp4": ".m4a",
      "audio/wav": ".wav",
      "audio/ogg": ".ogg",
      "audio/flac": ".flac",
    };
    const ext = map[(blobOrFile.type as keyof typeof map) || ""];
    if (ext) return ext;
    const i = originalName.lastIndexOf(".");
    return i >= 0 ? originalName.slice(i) : "";
  }

  private async createMinimalStrippedFile(file: File): Promise<Blob> {
    // For unsupported file types, create a new blob that contains only the raw file data
    // without preserving any File object metadata like lastModified, webkitRelativePath, etc.
    console.log(`Creating minimal stripped file for ${file.name} (${file.size} bytes)`);
    const arrayBuffer = await file.arrayBuffer();
    
    // Create a clean blob with just the file data and basic MIME type
    const cleanMimeType = file.type || "application/octet-stream";
    
    const strippedBlob = new Blob([arrayBuffer], { 
      type: cleanMimeType
    });
    
    console.log(`Minimal stripped file created: ${strippedBlob.size} bytes`);
    
    // Verify the blob is different from the original file
    if (strippedBlob.size === file.size) {
      console.log(`⚠️ Warning: Stripped file has same size as original`);
    } else {
      console.log(`✅ Size difference: ${file.size - strippedBlob.size} bytes`);
    }
    
    return strippedBlob;
  }
}

export default MetadataExtractor;
