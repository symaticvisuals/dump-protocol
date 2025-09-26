import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../utils";

interface FileWithPreview extends File {
  preview?: string;
}

const dragUploadVariants = cva(
  "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-300 ease-out cursor-pointer group overflow-hidden backdrop-blur-sm",
  {
    variants: {
      state: {
        idle: "border-border/60 bg-gradient-to-br from-background/80 to-background/40 hover:border-primary/60 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/2 hover:shadow-lg hover:shadow-primary/10 transform hover:scale-[1.01]",
        dragover: "border-primary bg-gradient-to-br from-primary/10 to-primary/5 scale-[1.02] shadow-2xl shadow-primary/20 ring-2 ring-primary/20 ring-offset-2 ring-offset-background",
        error: "border-destructive/60 bg-gradient-to-br from-destructive/10 to-destructive/5 animate-pulse",
        disabled: "border-muted/40 bg-muted/10 cursor-not-allowed opacity-50",
      },
      size: {
        sm: "min-h-32 p-4",
        default: "min-h-48 p-6",
        lg: "min-h-64 p-8",
      },
    },
    defaultVariants: {
      state: "idle",
      size: "default",
    },
  }
);

export interface DragUploadProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onDrop'>,
    VariantProps<typeof dragUploadVariants> {
  onFilesSelected: (files: FileWithPreview[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSize?: number; // in bytes
  maxFiles?: number;
  disabled?: boolean;
  showPreview?: boolean;
  previewFiles?: FileWithPreview[];
  onRemoveFile?: (index: number) => void;
  error?: string;
  loading?: boolean;
  uploadProgress?: number;
}

const DragUpload = React.forwardRef<HTMLDivElement, DragUploadProps>(
  ({
    className,
    state: controlledState,
    size,
    onFilesSelected,
    accept = "*/*",
    multiple = false,
    maxSize = 10 * 1024 * 1024, // 10MB default
    maxFiles = multiple ? 10 : 1,
    disabled = false,
    showPreview = true,
    previewFiles = [],
    onRemoveFile,
    error,
    loading = false,
    uploadProgress,
    children,
    ...props
  }, ref) => {
    const [internalState, setInternalState] = React.useState<'idle' | 'dragover' | 'error'>('idle');
    const [dragCounter, setDragCounter] = React.useState(0);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const state = controlledState || (disabled ? 'disabled' : error ? 'error' : internalState);

    const validateFiles = (files: FileList): { valid: FileWithPreview[], errors: string[] } => {
      const validFiles: FileWithPreview[] = [];
      const errors: string[] = [];

      if (files.length > maxFiles) {
        errors.push(`Maximum ${maxFiles} file${maxFiles > 1 ? 's' : ''} allowed`);
        return { valid: validFiles, errors };
      }

      Array.from(files).forEach((file, index) => {
        if (file.size > maxSize) {
          errors.push(`${file.name} is too large (max ${formatFileSize(maxSize)})`);
          return;
        }

        if (accept !== "*/*" && !accept.split(',').some(type => 
          file.type.match(type.trim()) || file.name.match(new RegExp(type.trim().replace('*', '.*')))
        )) {
          errors.push(`${file.name} is not an accepted file type`);
          return;
        }

        const fileWithPreview = file as FileWithPreview;
        
        // Create preview for images
        if (file.type.startsWith('image/') && showPreview) {
          fileWithPreview.preview = URL.createObjectURL(file);
        }

        validFiles.push(fileWithPreview);
      });

      return { valid: validFiles, errors };
    };

    const handleFiles = (files: FileList) => {
      if (disabled || loading) return;

      const { valid, errors } = validateFiles(files);
      
      if (errors.length > 0) {
        setInternalState('error');
        setTimeout(() => setInternalState('idle'), 3000);
        console.error('File validation errors:', errors);
        return;
      }

      if (valid.length > 0) {
        onFilesSelected(valid);
        setInternalState('idle');
      }
    };

    const handleDragEnter = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragCounter(prev => prev + 1);
      if (dragCounter === 0) {
        setInternalState('dragover');
      }
    };

    const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragCounter(prev => prev - 1);
      if (dragCounter <= 1) {
        setInternalState('idle');
      }
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragCounter(0);
      setInternalState('idle');

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFiles(files);
      }
    };

    const handleClick = () => {
      if (!disabled && !loading) {
        fileInputRef.current?.click();
      }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        handleFiles(e.target.files);
      }
    };

    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const removeFile = (index: number) => {
      if (previewFiles[index]?.preview) {
        URL.revokeObjectURL(previewFiles[index].preview!);
      }
      onRemoveFile?.(index);
    };

    // Cleanup preview URLs on unmount
    React.useEffect(() => {
      return () => {
        previewFiles.forEach(file => {
          if (file.preview) {
            URL.revokeObjectURL(file.preview);
          }
        });
      };
    }, []);

    return (
      <div className="space-y-4">
        <div
          ref={ref}
          className={cn(dragUploadVariants({ state, size, className }))}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleClick}
          {...props}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={accept}
            multiple={multiple}
            onChange={handleInputChange}
            disabled={disabled || loading}
          />

          {loading && uploadProgress !== undefined ? (
            <div className="w-full max-w-sm animate-in fade-in-0 slide-in-from-top-2 duration-500">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                  Uploading...
                </span>
                <span className="font-mono tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-secondary/60 rounded-full h-3 overflow-hidden shadow-inner">
                <div 
                  className="bg-gradient-to-r from-primary to-primary/80 h-full rounded-full transition-all duration-500 ease-out shadow-lg shadow-primary/20"
                  style={{ 
                    width: `${uploadProgress}%`,
                    transform: uploadProgress > 0 ? 'translateX(0)' : 'translateX(-100%)'
                  }}
                />
              </div>
            </div>
          ) : children ? (
            children
          ) : (
            <div className="text-center relative">
              {/* Animated background particles */}
              <div className="absolute inset-0 pointer-events-none opacity-30">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className={`absolute w-1 h-1 bg-primary/20 rounded-full animate-pulse`}
                    style={{
                      left: `${20 + i * 30}%`,
                      top: `${30 + i * 20}%`,
                      animationDelay: `${i * 0.5}s`,
                      animationDuration: `${2 + i * 0.5}s`
                    }}
                  />
                ))}
              </div>
              
              <div className={`mx-auto h-12 w-12 mb-4 transition-all duration-300 ${
                state === 'dragover' 
                  ? 'text-primary scale-110 animate-bounce' 
                  : state === 'error'
                  ? 'text-destructive animate-pulse'
                  : 'text-muted-foreground group-hover:text-primary group-hover:scale-105'
              }`}>
                <svg
                  className="h-full w-full transition-transform duration-300"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="drop-shadow-sm"
                  />
                </svg>
              </div>
              
              <div className={`text-sm font-medium mb-2 transition-colors duration-200 ${
                state === 'dragover' ? 'text-primary' : 'text-foreground'
              }`}>
                {state === 'dragover' 
                  ? '✨ Drop files here' 
                  : state === 'error'
                  ? '❌ Upload failed'
                  : '📁 Upload files'
                }
              </div>
              
              <p className="text-xs text-muted-foreground leading-relaxed">
                {state === 'error' && error
                  ? error
                  : `Drag and drop ${multiple ? 'files' : 'a file'} here, or click to select`
                }
              </p>
              
              {accept !== "*/*" && (
                <p className="text-xs text-muted-foreground/80 mt-2 bg-muted/30 px-2 py-1 rounded-md inline-block">
                  📎 {accept}
                </p>
              )}
              
              <p className="text-xs text-muted-foreground/60 mt-2">
                💾 Max: {formatFileSize(maxSize)}
              </p>
            </div>
          )}

          {state === 'dragover' && (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl pointer-events-none animate-in fade-in-0 duration-200" />
              <div className="absolute inset-2 border-2 border-primary/30 border-dashed rounded-lg pointer-events-none animate-pulse" />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center animate-bounce">
                  <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                </div>
              </div>
            </>
          )}
        </div>

        {/* File Preview */}
        {showPreview && previewFiles.length > 0 && (
          <div className="space-y-3 animate-in fade-in-0 slide-in-from-top-4 duration-500">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                📋 Selected Files
                <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full font-medium">
                  {previewFiles.length}
                </span>
              </h4>
              <div className="text-xs text-muted-foreground">
                {(previewFiles.reduce((acc, file) => acc + file.size, 0) / 1024).toFixed(1)} KB total
              </div>
            </div>
            <div className="grid gap-3">
              {previewFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="group flex items-center justify-between p-4 rounded-xl border bg-gradient-to-r from-card to-card/50 hover:from-card/80 hover:to-card/30 transition-all duration-300 hover:shadow-md hover:shadow-primary/5 hover:border-primary/20 animate-in slide-in-from-left-2 fade-in-0"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-center space-x-4">
                    {file.preview ? (
                      <div className="relative">
                        <img
                          src={file.preview}
                          alt={file.name}
                          className="h-12 w-12 rounded-lg object-cover shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </div>
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-105">
                        <svg
                          className="h-6 w-6 text-muted-foreground/60"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate max-w-48 group-hover:text-primary transition-colors duration-200">
                        {file.name}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-xs text-muted-foreground font-mono">
                          {formatFileSize(file.size)}
                        </p>
                        <span className="text-xs text-muted-foreground/60">•</span>
                        <p className="text-xs text-muted-foreground">
                          {file.type || 'Unknown type'}
                        </p>
                      </div>
                    </div>
                  </div>
                  {onRemoveFile && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(index);
                      }}
                      className="h-9 w-9 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground/60 hover:text-destructive transition-all duration-200 hover:scale-105 hover:shadow-sm opacity-0 group-hover:opacity-100"
                      aria-label={`Remove ${file.name}`}
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }
);

DragUpload.displayName = "DragUpload";

export { DragUpload, dragUploadVariants };
export type { FileWithPreview };