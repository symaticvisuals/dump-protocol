import * as React from "react";
import { cn } from "@/lib/utils";

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  details?: React.ReactNode;
  metadata?: Record<string, string>;
  startTime?: Date;
  endTime?: Date;
  error?: string;
}

interface ProcessStepperProps {
  steps: ProcessStep[];
  currentStep?: string;
  className?: string;
}

const ProcessStepper = React.forwardRef<HTMLDivElement, ProcessStepperProps>(
  ({ steps, currentStep, className, ...props }, ref) => {
    const getStepIcon = (step: ProcessStep, index: number) => {
      switch (step.status) {
        case 'completed':
          return (
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          );
        case 'in-progress':
          return (
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center animate-pulse">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          );
        case 'failed':
          return (
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          );
        default:
          return (
            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-muted-foreground font-medium text-sm">
              {index + 1}
            </div>
          );
      }
    };

    const getConnectorColor = (step: ProcessStep, nextStep?: ProcessStep) => {
      if (step.status === 'completed') {
        return 'bg-green-500';
      }
      if (step.status === 'in-progress') {
        return 'bg-primary animate-pulse';
      }
      if (step.status === 'failed') {
        return 'bg-red-500';
      }
      return 'bg-muted';
    };

    const formatDuration = (start: Date, end?: Date) => {
      const endTime = end || new Date();
      const duration = Math.round((endTime.getTime() - start.getTime()) / 1000);
      if (duration < 60) return `${duration}s`;
      if (duration < 3600) return `${Math.floor(duration / 60)}m ${duration % 60}s`;
      return `${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m`;
    };

    return (
      <div ref={ref} className={cn(className)} {...props}>
        {steps.map((step, index) => (
          <div
            key={step.id}
            className={cn(
              "relative",
              index < steps.length - 1 && "pb-8"
            )}
          >
            <div className="flex items-start gap-4">
              {/* Step Icon */}
              <div className="flex-shrink-0">
                {getStepIcon(step, index)}
              </div>

              {/* Step Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h3 className={cn(
                    "font-semibold text-lg",
                    step.status === 'in-progress' && "text-primary",
                    step.status === 'completed' && "text-green-600 dark:text-green-400",
                    step.status === 'failed' && "text-red-600 dark:text-red-400"
                  )}>
                    {step.title}
                  </h3>
                  
                  {/* Duration */}
                  {step.startTime && (
                    <div className="text-xs text-muted-foreground bg-muted/30 px-2 py-1 rounded">
                      {step.status === 'in-progress' ? 
                        `${formatDuration(step.startTime)}` :
                        step.endTime ? 
                        `${formatDuration(step.startTime, step.endTime)}` :
                        'Starting...'
                      }
                    </div>
                  )}
                </div>

                <p className="text-muted-foreground mb-3">
                  {step.description}
                </p>

                {/* Error Message */}
                {step.status === 'failed' && step.error && (
                  <div className="mb-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-red-600 dark:text-red-400 text-sm font-medium">
                      Error: {step.error}
                    </p>
                  </div>
                )}

                {/* Metadata */}
                {step.metadata && Object.keys(step.metadata).length > 0 && (
                  <div className="mb-3 p-3 bg-muted/20 rounded-lg">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(step.metadata).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-muted-foreground">{key}:</span>
                          <span className="ml-2 font-mono text-xs">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step Details */}
                {step.details && (
                  <div className="mt-3">
                    {step.details}
                  </div>
                )}
              </div>
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="absolute left-4 top-8 bottom-0 w-px -translate-x-1/2">
                <div
                  className={cn(
                    "w-full h-full transition-all duration-300",
                    getConnectorColor(step, steps[index + 1])
                  )}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }
);

ProcessStepper.displayName = "ProcessStepper";

export { ProcessStepper };
export type { ProcessStepperProps };
