/**
 * Comprehensive Metadata Extractor
 * Extracts ALL possible metadata, traces, and digital fingerprints from uploaded files
 * Used for secure data dumping to show exactly what data exists before deletion
 */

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
    cookies: Array<{ name: string; domain: string; secure: boolean; httpOnly: boolean }>;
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

export class MetadataExtractor {
  private static instance: MetadataExtractor;

  static getInstance(): MetadataExtractor {
    if (!MetadataExtractor.instance) {
      MetadataExtractor.instance = new MetadataExtractor();
    }
    return MetadataExtractor.instance;
  }

  async extractAllMetadata(file: File): Promise<FileMetadata> {
    // Validate that file is a proper File/Blob object
    if (!file || typeof file !== 'object' || !('size' in file) || !('type' in file) || !('name' in file)) {
      throw new Error('Invalid file object provided');
    }

    // Check file size limits for metadata extraction
    const maxSize = 50 * 1024 * 1024; // 50MB limit
    if (file.size > maxSize) {
      console.warn(`File ${file.name} is ${(file.size / 1024 / 1024).toFixed(1)}MB, which may cause performance issues`);
    }

    console.log(`Starting metadata extraction for: ${file.name} (${file.type}, ${(file.size / 1024).toFixed(1)}KB)`);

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
        additionalTraces
      ] = await Promise.all([
        this.extractBasicMetadata(file),
        this.extractContentMetadata(file).catch(error => {
          console.warn('Content extraction failed, using fallback:', error.message);
          return this.getBasicContentMetadata(file);
        }),
        this.extractMediaMetadata(file),
        this.extractDocumentMetadata(file),
        this.extractSecurityMetadata(file).catch(error => {
          console.warn('Security extraction failed, using fallback:', error.message);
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
        this.extractAdditionalTraces()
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
        additionalTraces
      };
    } catch (error) {
      console.error('Critical error in metadata extraction:', error);
      throw new Error(`Metadata extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async extractBasicMetadata(file: File): Promise<FileMetadata['basic']> {
    return {
      name: file.name || 'Unknown',
      size: file.size || 0,
      type: file.type || '',
      lastModified: new Date(file.lastModified || Date.now()),
      webkitRelativePath: (file as File & { webkitRelativePath?: string }).webkitRelativePath
    };
  }

  private async extractContentMetadata(file: File): Promise<FileMetadata['content']> {
    // Validate file object
    if (!file || typeof file !== 'object' || !('size' in file) || !('type' in file)) {
      throw new Error('Invalid file object for content extraction');
    }

    // For very large files, only read a sample for analysis
    const maxReadSize = 10 * 1024 * 1024; // 10MB max for content analysis
    const actualReadSize = Math.min(file.size, maxReadSize);
    console.log(`Content extraction: will read ${actualReadSize} bytes of ${file.size} total bytes`);

    // Handle older browsers that don't support file.arrayBuffer()
    let arrayBuffer: ArrayBuffer;
    try {
      if (typeof file.arrayBuffer === 'function') {
        console.log('Using file.arrayBuffer() method for content extraction');
        // For large files, create a slice to read only part of the file
        const fileSlice = actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
        arrayBuffer = await fileSlice.arrayBuffer();
      } else {
        console.log('Using FileReader fallback for content extraction');
        // Fallback for older browsers
        arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          const reader = new FileReader();
          
          reader.onload = () => {
            console.log('FileReader onload triggered for content extraction');
            if (reader.result instanceof ArrayBuffer) {
              console.log(`Successfully read ${reader.result.byteLength} bytes for content`);
              resolve(reader.result);
            } else {
              reject(new Error('Failed to read file as ArrayBuffer - result is not ArrayBuffer'));
            }
          };
          
          reader.onerror = (event) => {
            console.error('FileReader error in content extraction:', event);
            reject(new Error(`FileReader error: ${reader.error?.message || 'Unknown error'}`));
          };
          
          reader.onabort = () => {
            console.error('FileReader aborted in content extraction');
            reject(new Error('FileReader operation was aborted'));
          };
          
          console.log(`Starting content extraction for: ${file.name} (${actualReadSize} bytes)`);
          // For large files, read only a slice
          const fileSlice = actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
          reader.readAsArrayBuffer(fileSlice);
        });
      }
      console.log(`Content extraction: obtained ArrayBuffer of ${arrayBuffer.byteLength} bytes`);
    } catch (error) {
      console.error('Error reading file for content extraction:', error);
      throw new Error(`Failed to read file content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Binary signature (magic numbers)
    const signature = Array.from(uint8Array.slice(0, 16))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    // Entropy calculation
    const entropy = this.calculateEntropy(uint8Array);

    // Detect encoding for text files
    let encoding: string | undefined;
    let lineEndings: string | undefined;
    let bom: string | undefined;

    const fileType = file.type || '';
    const fileName = (file.name || '').toLowerCase();
    const isTextFile = fileType.startsWith('text/') || 
                      fileType.includes('json') || 
                      fileType.includes('xml') ||
                      fileType.includes('csv') ||
                      fileName.endsWith('.txt') ||
                      fileName.endsWith('.csv') ||
                      fileName.endsWith('.json') ||
                      fileName.endsWith('.xml') ||
                      fileName.endsWith('.log');

    if (isTextFile) {
      const textDecoder = new TextDecoder('utf-8', { fatal: false });
      const text = textDecoder.decode(uint8Array.slice(0, 1024));
      
      // Detect BOM
      if (uint8Array[0] === 0xEF && uint8Array[1] === 0xBB && uint8Array[2] === 0xBF) {
        bom = 'UTF-8';
      } else if (uint8Array[0] === 0xFF && uint8Array[1] === 0xFE) {
        bom = 'UTF-16LE';
      } else if (uint8Array[0] === 0xFE && uint8Array[1] === 0xFF) {
        bom = 'UTF-16BE';
      }

      // Detect line endings
      if (text.includes('\r\n')) {
        lineEndings = 'CRLF (Windows)';
      } else if (text.includes('\n')) {
        lineEndings = 'LF (Unix)';
      } else if (text.includes('\r')) {
        lineEndings = 'CR (Classic Mac)';
      }

      encoding = 'UTF-8'; // Simplified for now
    }

    return {
      mimeType: fileType || 'application/octet-stream',
      encoding,
      binarySignature: signature,
      entropy,
      lineEndings,
      bom
    };
  }

  private calculateEntropy(data: Uint8Array): number {
    const frequency = new Array(256).fill(0);
    for (const byte of data) {
      frequency[byte]++;
    }

    let entropy = 0;
    const length = data.length;
    for (const freq of frequency) {
      if (freq > 0) {
        const probability = freq / length;
        entropy -= probability * Math.log2(probability);
      }
    }

    return entropy;
  }

  private async extractMediaMetadata(file: File): Promise<FileMetadata['media'] | undefined> {
    const fileType = file.type || '';
    if (!fileType.startsWith('image/') && !fileType.startsWith('video/') && !fileType.startsWith('audio/')) {
      return undefined;
    }

    const metadata: FileMetadata['media'] = {};

    if (fileType.startsWith('image/')) {
      try {
        // Create image element to get dimensions
        const img = new Image();
        const url = URL.createObjectURL(file);
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = url;
        });

        metadata.dimensions = { width: img.width, height: img.height };
        URL.revokeObjectURL(url);

        // TODO: Add EXIF extraction using exif-js or similar library
        metadata.exif = { 'Note': 'EXIF extraction requires additional library' };
      } catch (error) {
        console.warn('Failed to extract image metadata:', error);
      }
    }

    if (fileType.startsWith('video/') || fileType.startsWith('audio/')) {
      try {
        const video = document.createElement('video');
        const url = URL.createObjectURL(file);
        
        await new Promise((resolve, reject) => {
          video.onloadedmetadata = resolve;
          video.onerror = reject;
          video.src = url;
        });

        metadata.duration = video.duration;
        if (fileType.startsWith('video/')) {
          metadata.dimensions = { width: video.videoWidth, height: video.videoHeight };
        }
        
        URL.revokeObjectURL(url);
      } catch (error) {
        console.warn('Failed to extract media metadata:', error);
      }
    }

    return metadata;
  }

  private async extractDocumentMetadata(file: File): Promise<FileMetadata['document'] | undefined> {
    const fileType = file.type || '';
    const fileName = (file.name || '').toLowerCase();
    
    // Enhanced detection for your target file types
    const isDocument = fileType.includes('pdf') || 
                      fileType.includes('word') || 
                      fileType.includes('excel') || 
                      fileType.includes('powerpoint') ||
                      fileType.includes('document') ||
                      fileType.includes('spreadsheet') ||
                      fileType.includes('csv') ||
                      fileType.includes('text') ||
                      fileName.endsWith('.pdf') ||
                      fileName.endsWith('.doc') ||
                      fileName.endsWith('.docx') ||
                      fileName.endsWith('.xls') ||
                      fileName.endsWith('.xlsx') ||
                      fileName.endsWith('.csv') ||
                      fileName.endsWith('.txt') ||
                      fileName.endsWith('.zip') ||
                      fileName.endsWith('.rar');
    
    if (!isDocument) {
      return undefined;
    }

    // TODO: Implement actual document metadata extraction
    // This would require libraries like pdf-lib, mammoth.js, etc.
    return {
      'Note': 'Document metadata extraction requires specialized libraries'
    } as FileMetadata['document'];
  }

  private async extractSecurityMetadata(file: File): Promise<FileMetadata['security']> {
    // Validate file object
    if (!file || typeof file !== 'object' || !('size' in file) || !('type' in file)) {
      throw new Error('Invalid file object for security extraction');
    }

    // For security analysis, we need more data but still limit for performance
    const maxReadSize = 50 * 1024 * 1024; // 50MB max for security analysis
    const actualReadSize = Math.min(file.size, maxReadSize);
    console.log(`Security extraction: will read ${actualReadSize} bytes of ${file.size} total bytes`);

    // Handle older browsers that don't support file.arrayBuffer()
    let arrayBuffer: ArrayBuffer;
    try {
      if (typeof file.arrayBuffer === 'function') {
        console.log('Using file.arrayBuffer() method for security extraction');
        const fileSlice = actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
        arrayBuffer = await fileSlice.arrayBuffer();
      } else {
        console.log('Using FileReader fallback for security extraction');
        // Fallback for older browsers
        arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            console.log('FileReader onload triggered for security extraction');
            if (reader.result instanceof ArrayBuffer) {
              console.log(`Successfully read ${reader.result.byteLength} bytes for security`);
              resolve(reader.result);
            } else {
              reject(new Error('Failed to read file as ArrayBuffer'));
            }
          };
          reader.onerror = (event) => {
            console.error('FileReader error in security extraction:', event);
            reject(new Error(`FileReader error: ${reader.error?.message || 'Unknown error'}`));
          };
          
          console.log(`Starting security extraction for: ${file.name} (${actualReadSize} bytes)`);
          const fileSlice = actualReadSize < file.size ? file.slice(0, actualReadSize) : file;
          reader.readAsArrayBuffer(fileSlice);
        });
      }
      console.log(`Security extraction: obtained ArrayBuffer of ${arrayBuffer.byteLength} bytes`);
    } catch (error) {
      console.error('Error reading file for security extraction:', error);
      throw new Error(`Failed to read file for security analysis: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    // Calculate hashes
    const [md5Hash, sha1Hash, sha256Hash] = await Promise.all([
      this.calculateHash(arrayBuffer, 'MD5'),
      this.calculateHash(arrayBuffer, 'SHA-1'),
      this.calculateHash(arrayBuffer, 'SHA-256')
    ]);

    const uint8Array = new Uint8Array(arrayBuffer);
    
    // Check if executable
    const isExecutable = this.isExecutableFile(file.name || '', uint8Array);
    
    // Basic checks for macros, encryption, etc.
    const hasMacros = this.containsMacros(file.type, uint8Array);
    const isEncrypted = this.isEncrypted(uint8Array);
    const hasPasswords = this.hasPasswordProtection(uint8Array);

    return {
      md5Hash,
      sha1Hash,
      sha256Hash,
      isExecutable,
      hasMacros,
      isEncrypted,
      hasPasswords
    };
  }

  private async calculateHash(buffer: ArrayBuffer, algorithm: string): Promise<string> {
    const hashBuffer = await crypto.subtle.digest(algorithm, buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  private isExecutableFile(filename: string, data: Uint8Array): boolean {
    const executableExtensions = ['.exe', '.dll', '.bat', '.cmd', '.com', '.scr', '.msi', '.app', '.dmg'];
    const safeFilename = (filename || '').toLowerCase();
    const hasExecExtension = executableExtensions.some(ext => 
      safeFilename.endsWith(ext)
    );

    // Check for executable signatures
    const signature = Array.from(data.slice(0, 4));
    const isMZ = signature[0] === 0x4D && signature[1] === 0x5A; // PE executable
    const isELF = signature[0] === 0x7F && signature[1] === 0x45 && signature[2] === 0x4C && signature[3] === 0x46;
    const isMachO = signature[0] === 0xFE && signature[1] === 0xED && signature[2] === 0xFA && signature[3] === 0xCE;

    return hasExecExtension || isMZ || isELF || isMachO;
  }

  private containsMacros(mimeType: string | undefined, data: Uint8Array): boolean {
    const safeType = mimeType || '';
    // Basic detection for macro-enabled Office documents
    const macroTypes = [
      'application/vnd.ms-excel.sheet.macroEnabled.12',
      'application/vnd.ms-word.document.macroEnabled.12',
      'application/vnd.ms-powerpoint.presentation.macroEnabled.12'
    ];
    
    if (macroTypes.includes(safeType)) return true;

    // Look for VBA signatures in ZIP-based Office documents
    const text = new TextDecoder('utf-8', { fatal: false }).decode(data.slice(0, 1024));
    return text.includes('vbaProject') || text.includes('macros');
  }

  private isEncrypted(data: Uint8Array): boolean {
    // High entropy often indicates encryption
    const entropy = this.calculateEntropy(data);
    return entropy > 7.5; // Threshold for detecting encryption
  }

  private hasPasswordProtection(data: Uint8Array): boolean {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(data.slice(0, 1024));
    return text.includes('password') || text.includes('encrypted') || text.includes('protected');
  }

  private extractSystemTraces(): FileMetadata['systemTraces'] {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      screenResolution: `${screen.width}x${screen.height}`,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
      hardwareConcurrency: navigator.hardwareConcurrency,
      maxTouchPoints: navigator.maxTouchPoints,
      cookiesEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack || undefined
    };
  }

  private async extractNetworkTraces(): Promise<FileMetadata['networkTraces']> {
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    
    return {
      connectionType: connection?.type,
      downlink: connection?.downlink,
      effectiveType: connection?.effectiveType,
      rtt: connection?.rtt,
      saveData: connection?.saveData
    };
  }

  private extractBrowserTraces(): FileMetadata['browserTraces'] {
    const localStorage: FileMetadata['browserTraces']['localStorage'] = [];
    const sessionStorage: FileMetadata['browserTraces']['sessionStorage'] = [];
    
    // Extract localStorage data
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key) {
          const value = window.localStorage.getItem(key) || '';
          localStorage.push({
            key,
            size: value.length,
            preview: value.substring(0, 50)
          });
        }
      }
    } catch (error) {
      console.warn('Cannot access localStorage:', error);
    }

    // Extract sessionStorage data
    try {
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const key = window.sessionStorage.key(i);
        if (key) {
          const value = window.sessionStorage.getItem(key) || '';
          sessionStorage.push({
            key,
            size: value.length,
            preview: value.substring(0, 50)
          });
        }
      }
    } catch (error) {
      console.warn('Cannot access sessionStorage:', error);
    }

    // Extract cookies
    const cookies: FileMetadata['browserTraces']['cookies'] = [];
    try {
      document.cookie.split(';').forEach(cookie => {
        const [name] = cookie.trim().split('=');
        if (name) {
          cookies.push({
            name,
            domain: document.domain,
            secure: cookie.includes('Secure'),
            httpOnly: cookie.includes('HttpOnly')
          });
        }
      });
    } catch (error) {
      console.warn('Cannot access cookies:', error);
    }

    return {
      localStorage,
      sessionStorage,
      indexedDB: [], // TODO: Enumerate IndexedDB databases
      webSQL: 'openDatabase' in window,
      cookies,
      cacheStorage: [] // TODO: Enumerate cache storage
    };
  }

  private extractMemoryTraces(): FileMetadata['memoryTraces'] {
    const performance = (window.performance as Performance & { memory?: MemoryInfo });
    const memory = performance.memory;

    return {
      jsHeapSizeLimit: memory?.jsHeapSizeLimit,
      totalJSHeapSize: memory?.totalJSHeapSize,
      usedJSHeapSize: memory?.usedJSHeapSize,
      deviceMemory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
      processorCount: navigator.hardwareConcurrency
    };
  }

  private extractCanvasFingerprint(): FileMetadata['canvasFingerprint'] {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    // Text fingerprinting
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Canvas fingerprint text [SECURE]', 2, 2);
    const textFingerprint = canvas.toDataURL();

    // WebGL fingerprinting
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
    let webglFingerprint = '';
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        webglFingerprint = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) + 
                          gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
      }
    }

    return {
      textFingerprint: this.hashString(textFingerprint),
      webglFingerprint: this.hashString(webglFingerprint),
      canvasHash: this.hashString(textFingerprint + webglFingerprint),
      supportedFormats: ['webp', 'png', 'jpeg'].filter(format => 
        canvas.toDataURL(`image/${format}`).indexOf(`data:image/${format}`) === 0
      )
    };
  }

  private async extractAudioFingerprint(): Promise<FileMetadata['audioFingerprint'] | undefined> {
    try {
      const audioContext = new (window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();
      
      return {
        sampleRate: audioContext.sampleRate,
        maxChannelCount: audioContext.destination.maxChannelCount,
        numberOfInputs: audioContext.destination.numberOfInputs,
        numberOfOutputs: audioContext.destination.numberOfOutputs,
        channelCount: audioContext.destination.channelCount,
        state: audioContext.state
      };
    } catch (error) {
      console.warn('Cannot create AudioContext:', error);
      return undefined;
    }
  }

  private async extractWebRTCTraces(): Promise<FileMetadata['webrtcTraces']> {
    const localIPs: string[] = [];
    const candidates: string[] = [];
    let mediaDevices: Array<{ kind: string; label: string; deviceId: string }> = [];

    try {
      // Get media devices
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        mediaDevices = devices.map(device => ({
          kind: device.kind,
          label: device.label,
          deviceId: device.deviceId
        }));
      }

      // WebRTC IP discovery (simplified)
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      pc.createDataChannel('');
      await pc.createOffer().then(offer => pc.setLocalDescription(offer));

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          candidates.push(event.candidate.candidate);
          const ipMatch = event.candidate.candidate.match(/([0-9]{1,3}\.){3}[0-9]{1,3}/);
          if (ipMatch && !localIPs.includes(ipMatch[0])) {
            localIPs.push(ipMatch[0]);
          }
        }
      };

      // Wait briefly for candidates
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.warn('WebRTC traces failed:', error);
    }

    return {
      localIPs,
      stunServers: ['stun:stun.l.google.com:19302'],
      candidates,
      mediaDevices
    };
  }

  private extractFontTraces(): FileMetadata['fontTraces'] {
    const testFonts = [
      'Arial', 'Times New Roman', 'Courier New', 'Helvetica', 'Georgia',
      'Verdana', 'Comic Sans MS', 'Impact', 'Trebuchet MS', 'Arial Black',
      'Times', 'Palatino', 'Garamond', 'Bookman', 'Tahoma'
    ];

    const availableFonts: string[] = [];
    const defaultFonts: Record<string, string> = {};
    const fontMetrics: Record<string, number> = {};

    const testString = 'mmmmmmmmmmlli';
    const testSize = '72px';

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    // Test default font
    ctx.font = `${testSize} monospace`;
    const defaultWidth = ctx.measureText(testString).width;

    testFonts.forEach(font => {
      ctx.font = `${testSize} ${font}, monospace`;
      const width = ctx.measureText(testString).width;
      
      if (width !== defaultWidth) {
        availableFonts.push(font);
        fontMetrics[font] = width;
      }
      
      // Get computed style
      const element = document.createElement('span');
      element.style.fontFamily = font;
      document.body.appendChild(element);
      const computedFont = window.getComputedStyle(element).fontFamily;
      defaultFonts[font] = computedFont;
      document.body.removeChild(element);
    });

    return {
      availableFonts,
      defaultFonts,
      fontMetrics
    };
  }

  private extractPluginTraces(): FileMetadata['pluginTraces'] {
    const plugins: Array<{ name: string; filename: string; version: string }> = [];
    const mimeTypes: Array<{ type: string; suffixes: string; plugin: string }> = [];

    // Navigator plugins (mostly legacy)
    for (let i = 0; i < navigator.plugins.length; i++) {
      const plugin = navigator.plugins[i];
      plugins.push({
        name: plugin.name,
        filename: plugin.filename,
        version: (plugin as Plugin & { version?: string }).version || 'Unknown'
      });
    }

    for (let i = 0; i < navigator.mimeTypes.length; i++) {
      const mimeType = navigator.mimeTypes[i];
      mimeTypes.push({
        type: mimeType.type,
        suffixes: mimeType.suffixes,
        plugin: mimeType.enabledPlugin?.name || 'Unknown'
      });
    }

    return {
      plugins,
      mimeTypes,
      extensions: [] // TODO: Detect browser extensions
    };
  }

  private extractPerformanceTraces(): FileMetadata['performanceTraces'] {
    const navigationTiming: Record<string, number> = {};
    const resourceTiming: Array<{ name: string; duration: number; size: number }> = [];
    const paintTiming: Record<string, number> = {};
    const memoryUsage: Record<string, number> = {};

    // Navigation timing
    if (performance.timing) {
      const timing = performance.timing;
      navigationTiming.domainLookup = timing.domainLookupEnd - timing.domainLookupStart;
      navigationTiming.connect = timing.connectEnd - timing.connectStart;
      navigationTiming.request = timing.responseStart - timing.requestStart;
      navigationTiming.response = timing.responseEnd - timing.responseStart;
      navigationTiming.domProcessing = timing.domComplete - timing.domLoading;
    }

    // Resource timing
    if (performance.getEntriesByType) {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
      resources.forEach(resource => {
        resourceTiming.push({
          name: resource.name,
          duration: resource.duration,
          size: resource.transferSize || 0
        });
      });

      // Paint timing
      const paints = performance.getEntriesByType('paint');
      paints.forEach(paint => {
        paintTiming[paint.name] = paint.startTime;
      });
    }

    // Memory usage
    const memory = (performance as Performance & { memory?: MemoryInfo }).memory;
    if (memory) {
      memoryUsage.used = memory.usedJSHeapSize;
      memoryUsage.total = memory.totalJSHeapSize;
      memoryUsage.limit = memory.jsHeapSizeLimit;
    }

    return {
      navigationTiming,
      resourceTiming,
      paintTiming,
      memoryUsage
    };
  }

  private async extractAdditionalTraces(): Promise<FileMetadata['additionalTraces']> {
    const battery = (navigator as Navigator & { getBattery?(): Promise<BatteryManager> }).getBattery;
    let batteryInfo: Partial<FileMetadata['additionalTraces']> = {};

    if (battery) {
      try {
        const batteryManager = await battery();
        batteryInfo = {
          batteryLevel: batteryManager.level * 100,
          charging: batteryManager.charging,
          chargingTime: batteryManager.chargingTime,
          dischargingTime: batteryManager.dischargingTime
        };
      } catch (error) {
        console.warn('Battery API not available:', error);
      }
    }

    return {
      ...batteryInfo,
      vibrationSupport: 'vibrate' in navigator,
      gamepadSupport: 'getGamepads' in navigator,
      notificationPermission: Notification.permission,
      geolocationPermission: 'geolocation' in navigator ? 'available' : 'not-available'
    };
  }

  private hashString(str: string): string {
    let hash = 0;
    if (str.length === 0) return hash.toString();
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  async analyzeBrowserCache(): Promise<BrowserCacheAnalysis> {
    const cacheAnalysis: BrowserCacheAnalysis = {
      httpCache: [],
      serviceWorkerCache: [],
      applicationCache: [],
      storageQuota: { quota: 0, usage: 0, percentage: 0 }
    };

    try {
      // Storage quota
      if ('storage' in navigator && 'estimate' in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        cacheAnalysis.storageQuota = {
          quota: estimate.quota || 0,
          usage: estimate.usage || 0,
          percentage: estimate.quota ? (estimate.usage || 0) / estimate.quota * 100 : 0
        };
      }

      // Service worker caches
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        for (const cacheName of cacheNames) {
          const cache = await caches.open(cacheName);
          const requests = await cache.keys();
          cacheAnalysis.serviceWorkerCache.push({
            cacheName,
            urls: requests.map(req => req.url)
          });
        }
      }

      // Application cache (deprecated but still detectable)
      if ('applicationCache' in window) {
        cacheAnalysis.applicationCache = ['Application cache detected (deprecated)'];
      }

    } catch (error) {
      console.warn('Cache analysis failed:', error);
    }

    return cacheAnalysis;
  }

  // Fallback methods for when full extraction fails
  private getBasicContentMetadata(file: File): FileMetadata['content'] {
    const fileType = file.type || '';
    const fileName = (file.name || '').toLowerCase();
    const fileSizeMB = (file.size / 1024 / 1024).toFixed(1);
    
    return {
      mimeType: fileType || 'application/octet-stream',
      encoding: fileName.endsWith('.txt') || fileName.endsWith('.csv') ? 'UTF-8' : undefined,
      binarySignature: `Content analysis skipped - ${fileSizeMB}MB file`,
      entropy: 0,
      lineEndings: undefined,
      bom: undefined
    };
  }

  private getBasicSecurityMetadata(file: File): FileMetadata['security'] {
    const fileSizeMB = (file.size / 1024 / 1024).toFixed(1);
    
    return {
      md5Hash: `Hash calculation skipped - ${fileSizeMB}MB file`,
      sha1Hash: `Hash calculation skipped - ${fileSizeMB}MB file`, 
      sha256Hash: `Hash calculation skipped - ${fileSizeMB}MB file`,
      isExecutable: this.isExecutableFile(file.name || '', new Uint8Array(0)),
      hasMacros: file.type?.includes('macro') || false,
      isEncrypted: false,
      hasPasswords: false
    };
  }
}

// Type for NetworkInformation
interface NetworkInformation {
  type?: string;
  downlink?: number;
  effectiveType?: string;
  rtt?: number;
  saveData?: boolean;
}

// Type for BatteryManager
interface BatteryManager {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

// Type for MemoryInfo
interface MemoryInfo {
  jsHeapSizeLimit: number;
  totalJSHeapSize: number;
  usedJSHeapSize: number;
}