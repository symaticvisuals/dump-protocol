import * as React from "react";
import { useDropzone } from "react-dropzone";
import { cn } from "@/lib/utils";
import { Upload, X } from "lucide-react";

interface SimpleUploadProps {
  onFilesSelected: (files: File[]) => void;
  accept?: Record<string, string[]>;
  multiple?: boolean;
  maxSize?: number;
  className?: string;
  children?: React.ReactNode;
}

export const SimpleUpload = React.forwardRef<HTMLDivElement, SimpleUploadProps>(
  ({ onFilesSelected, accept, multiple = false, maxSize, className, children }, ref) => {
    const [files, setFiles] = React.useState<File[]>([]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      accept,
      multiple,
      maxSize,
      onDrop: (acceptedFiles) => {
        setFiles(acceptedFiles);
        onFilesSelected(acceptedFiles);
      },
    });

    const removeFile = (index: number) => {
      const newFiles = files.filter((_, i) => i !== index);
      setFiles(newFiles);
      onFilesSelected(newFiles);
    };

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
            className
          )}
        >
          <input {...getInputProps()} />
          {children || (
            <div className="space-y-2">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {isDragActive ? "Drop files here" : "Click or drag files to upload"}
              </p>
            </div>
          )}
        </div>

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 border rounded">
                <span className="text-sm truncate">{file.name}</span>
                <button
                  onClick={() => removeFile(index)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

SimpleUpload.displayName = "SimpleUpload";