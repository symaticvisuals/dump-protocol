// Shared types for the application

export interface FileWithPreview extends File {
  preview?: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "completed" | "failed";
  startTime?: Date;
  endTime?: Date;
  metadata?: Record<string, string>;
  details?: React.ReactNode;
  error?: string;
}