import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

interface ProcessStep {
  step: number;
  title: string;
  description: string;
}

interface ProcessStepperProps {
  steps: ProcessStep[];
  activeStep?: number;
  className?: string;
  animated?: boolean;
}

export function ProcessStepper({ 
  steps, 
  activeStep = 0,
  className,
  animated = false
}: ProcessStepperProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Auto-cycling animation effect
  useEffect(() => {
    if (!animated) return;

    setIsAnimating(true);
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length) {
          // Reset to beginning after completing all steps
          return 0;
        }
        return prev + 1;
      });
    }, 2000); // 2 seconds per step

    return () => clearInterval(interval);
  }, [animated, steps.length]);

  const effectiveActiveStep = animated ? currentStep : activeStep;

  return (
    <div className={cn("space-y-6", className)}>
      {steps.map((stepData, index) => {
        const isActive = index === effectiveActiveStep;
        const isCompleted = index < effectiveActiveStep;
        
        return (
          <div key={stepData.step} className="relative flex items-start">
            {/* Progress Line */}
            {index < steps.length - 1 && (
              <div className="absolute left-6 top-12 w-0.5 h-12">
                <div className="absolute inset-0 bg-border" />
                <div 
                  className={cn(
                    "absolute inset-0 bg-[var(--color-proof)] transition-all duration-1000 transform origin-top",
                    isCompleted ? "scale-y-100" : "scale-y-0"
                  )}
                />
                {isActive && animated && (
                  <div className="absolute inset-0 bg-gradient-to-b from-primary to-[var(--color-proof)] animate-pulse" />
                )}
              </div>
            )}
            
            {/* Step Circle */}
            <div className="relative flex-shrink-0">
              {/* Animated ring for active step */}
              {isActive && animated && (
                <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-75" />
              )}
              
              <div className={cn(
                "relative flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-500 transform",
                isCompleted && "bg-[var(--color-proof)] border-[var(--color-proof)] text-white scale-100",
                isActive && "border-primary bg-primary/10 text-primary scale-110",
                !isActive && !isCompleted && "border-border bg-background text-muted-foreground scale-95",
                animated && isActive && "shadow-lg shadow-primary/25"
              )}>
                {isCompleted ? (
                  <svg className="w-6 h-6 animate-in zoom-in-50 duration-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <span className={cn(
                    "font-semibold text-sm transition-all duration-300",
                    isActive && animated && "animate-pulse"
                  )}>
                    {stepData.step}
                  </span>
                )}
              </div>
              
              {/* Completion glow effect */}
              {isCompleted && animated && (
                <div className="absolute inset-0 rounded-full bg-[var(--color-proof)] opacity-20 animate-pulse" />
              )}
            </div>
            
            {/* Step Content */}
            <div className={cn(
              "ml-6 min-w-0 flex-1 pb-6 transition-all duration-500",
              isActive && animated && "transform scale-105"
            )}>
              <h3 className={cn(
                "font-semibold text-lg transition-all duration-500",
                isActive && "text-primary",
                isCompleted && "text-[var(--color-proof)]",
                animated && isActive && "animate-pulse"
              )}>
                {stepData.title}
              </h3>
              <p className={cn(
                "mt-1 text-sm leading-relaxed transition-all duration-500",
                isActive ? "text-foreground" : "text-muted-foreground",
                animated && isActive && "font-medium"
              )}>
                {stepData.description}
              </p>
              
              {/* Active step indicator */}
              {isActive && animated && (
                <div className="mt-3 flex items-center gap-2 text-xs text-primary">
                  <div className="w-1 h-1 bg-primary rounded-full animate-bounce" />
                  <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <span className="ml-2 font-medium">Processing...</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}