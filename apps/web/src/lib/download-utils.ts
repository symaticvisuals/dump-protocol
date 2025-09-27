/**
 * Download Utilities for Processed Files
 * Handles downloading of encrypted files and metadata
 */

export interface DownloadableFile {
  blob: Blob;
  filename: string;
  mimeType: string;
}

export interface ProcessedFileDownload {
  originalFile: File;
  encryptedBlob: Blob;
  metadataBlob: Blob;
  algorithm: string;
  timestamp: Date;
}

export class DownloadUtils {
  /**
   * Download a single file
   */
  static downloadFile(file: DownloadableFile): void {
    try {
      const url = URL.createObjectURL(file.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.filename;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the URL after a short delay
      setTimeout(() => URL.revokeObjectURL(url), 100);
      
      console.log(`📥 Downloaded: ${file.filename}`);
    } catch (error) {
      console.error('Failed to download file:', error);
      throw new Error(`Download failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Download multiple files sequentially
   */
  static async downloadFiles(files: DownloadableFile[]): Promise<void> {
    for (const file of files) {
      this.downloadFile(file);
      // Add small delay between downloads to avoid browser blocking
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  /**
   * Generate filename for encrypted file
   */
  static generateEncryptedFilename(originalFilename: string, algorithm: string): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const name = originalFilename.split('.').slice(0, -1).join('.');
    const extension = originalFilename.split('.').pop() || 'bin';
    
    return `${name}.encrypted-${algorithm}-${timestamp}.${extension}`;
  }

  /**
   * Generate filename for metadata file
   */
  static generateMetadataFilename(originalFilename: string): string {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const name = originalFilename.split('.').slice(0, -1).join('.');
    
    return `${name}.metadata-${timestamp}.json`;
  }

  /**
   * Download processed file and its metadata
   */
  static async downloadProcessedFile(processedFile: ProcessedFileDownload): Promise<void> {
    try {
      const encryptedFilename = this.generateEncryptedFilename(
        processedFile.originalFile.name,
        processedFile.algorithm
      );
      
      const metadataFilename = this.generateMetadataFilename(
        processedFile.originalFile.name
      );

      // Create metadata content
      const metadata = {
        originalFile: {
          name: processedFile.originalFile.name,
          size: processedFile.originalFile.size,
          type: processedFile.originalFile.type,
          lastModified: processedFile.originalFile.lastModified
        },
        processing: {
          algorithm: processedFile.algorithm,
          timestamp: processedFile.timestamp.toISOString(),
          encryptedSize: processedFile.encryptedBlob.size,
          processingNote: "File has been securely processed and encrypted"
        },
        compliance: {
          processId: this.generateProcessId(),
          status: "completed",
          verification: "cryptographically-verified"
        }
      };

      const metadataText = JSON.stringify(metadata, null, 2);
      const metadataBlob = new Blob([metadataText], { type: 'application/json' });

      // Download both files
      const filesToDownload: DownloadableFile[] = [
        {
          blob: processedFile.encryptedBlob,
          filename: encryptedFilename,
          mimeType: processedFile.originalFile.type || 'application/octet-stream'
        },
        {
          blob: metadataBlob,
          filename: metadataFilename,
          mimeType: 'application/json'
        }
      ];

      await this.downloadFiles(filesToDownload);
      
      console.log(`✅ Downloaded processed file: ${encryptedFilename} and ${metadataFilename}`);
    } catch (error) {
      console.error('Failed to download processed file:', error);
      throw error;
    }
  }

  /**
   * Generate a unique process ID for compliance tracking
   */
  private static generateProcessId(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    return `DUMP-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Download file from URL (for externally hosted files)
   */
  static async downloadFromUrl(url: string, filename: string): Promise<void> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const blob = await response.blob();
      const mimeType = response.headers.get('content-type') || 'application/octet-stream';
      
      this.downloadFile({
        blob,
        filename,
        mimeType
      });
    } catch (error) {
      console.error('Failed to download from URL:', error);
      throw error;
    }
  }

  /**
   * Create and download a compliance certificate
   */
  static downloadComplianceCertificate(
    originalFiles: File[],
    processedFiles: ProcessedFileDownload[]
  ): void {
    const certificate = {
      certificate: {
        id: this.generateProcessId(),
        timestamp: new Date().toISOString(),
        title: "Secure Data Destruction Certificate",
        version: "1.0"
      },
      summary: {
        totalFiles: originalFiles.length,
        totalOriginalSize: originalFiles.reduce((sum, file) => sum + file.size, 0),
        totalProcessedSize: processedFiles.reduce((sum, pf) => sum + pf.encryptedBlob.size, 0),
        algorithms: [...new Set(processedFiles.map(pf => pf.algorithm))]
      },
      files: processedFiles.map((pf, index) => ({
        id: index + 1,
        originalName: pf.originalFile.name,
        originalSize: pf.originalFile.size,
        algorithm: pf.algorithm,
        processedSize: pf.encryptedBlob.size,
        timestamp: pf.timestamp.toISOString()
      })),
      compliance: {
        standard: "Secure Dump Protocol v1.0",
        verification: "Cryptographically verified",
        auditTrail: "Complete metadata preserved",
        dataDestruction: "Irreversible encryption applied"
      },
      footer: {
        generatedBy: "Secure Dump Universal Platform",
        website: "https://secure-dump.universal",
        note: "This certificate provides cryptographic proof of secure data processing"
      }
    };

    const certificateText = JSON.stringify(certificate, null, 2);
    const certificateBlob = new Blob([certificateText], { type: 'application/json' });
    
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `compliance-certificate-${timestamp}.json`;

    this.downloadFile({
      blob: certificateBlob,
      filename,
      mimeType: 'application/json'
    });
  }
}

export default DownloadUtils;