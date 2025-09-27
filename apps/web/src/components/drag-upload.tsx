import * as React from "react";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";
import { Upload, File, X, Folder } from "lucide-react";

interface FileWithPreview extends File {
  preview?: string;
}

export interface DragUploadProps {
  onFilesSelected: (files: FileWithPreview[]) => void;
  accept?: Record<string, string[]>;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  showPreview?: boolean;
  previewFiles?: FileWithPreview[];
  onRemoveFile?: (index: number) => void;
  className?: string;
}

const DragUpload = React.forwardRef<HTMLDivElement, DragUploadProps>(
  ({ onFilesSelected, accept, multiple = false, maxSize, disabled = false, showPreview = true, previewFiles = [], onRemoveFile, className }, ref) => {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      accept,
      multiple,
      maxSize,
      disabled,
      onDrop: (acceptedFiles) => {
        const filesWithPreview = acceptedFiles.map((file) => {
          const fileWithPreview = file as FileWithPreview;
          if (file.type.startsWith("image/") && showPreview) {
            fileWithPreview.preview = URL.createObjectURL(file);
          }
          return fileWithPreview;
        });
        onFilesSelected(filesWithPreview);
      },
    });

    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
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
        previewFiles.forEach((file) => {
          if (file.preview) {
            URL.revokeObjectURL(file.preview);
          }
        });
      };
    }, []);

    return (
      <div className="space-y-4">
        <div
          {...getRootProps()}
          ref={ref}
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
            isDragActive 
              ? "border-primary bg-primary/5" 
              : "border-border hover:border-primary/50",
            disabled && "opacity-50 cursor-not-allowed",
            className
          )}
        >
          <input {...getInputProps()} />
          <div className="space-y-2">
            <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {isDragActive ? "Drop files here" : "Click or drag files to upload"}
            </p>
          </div>
        </div>

        {showPreview && previewFiles.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Folder className="w-4 h-4" />
              {previewFiles.length} file{previewFiles.length > 1 ? "s" : ""}
            </div>
            <div className="space-y-2">
              {previewFiles.map((file, index) => (
                <div key={`${file.name}-${index}`} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    {file.preview ? (
                      <img src={file.preview} alt={file.name} className="rounded w-8 h-8 object-cover" />
                    ) : (
                      <div className="flex justify-center items-center bg-muted rounded w-8 h-8">
                        <File className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{file.name}</p>
                      <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  {onRemoveFile && (
                    <button
                      onClick={() => removeFile(index)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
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

export { DragUpload };
export type { FileWithPreview };