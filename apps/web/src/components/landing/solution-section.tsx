import { Section } from "./section";
import { ProcessStepper } from "./process-stepper";
import { processSteps } from "@/constants/landing-content";

export function SolutionSection() {
  return (
    <Section id="solution">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        {/* Left: Content */}
        <div className="space-y-8">
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
              True Permanency Through 
              <span className="text-[var(--color-proof)]"> Cryptographic Proof</span>
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Military-grade deletion with mathematical proof it worked
            </p>
          </div>
          
          {/* Process Description */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              How Verifiable Deletion Works
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Our system combines multiple cryptographic techniques to ensure your data is not just hidden, 
              but mathematically proven to be permanently destroyed with immutable blockchain verification.
            </p>
          </div>
          
          {/* Final State Lock */}
          <div className="inline-flex items-center px-4 py-2 bg-[var(--color-proof)]/10 border border-[var(--color-proof)]/20 rounded-full">
            <div className="w-2 h-2 bg-[var(--color-proof)] rounded-full mr-3" />
            <span className="text-sm font-medium text-[var(--color-proof)]">
              PERMANENT • Verified Forever
            </span>
          </div>
        </div>
        
        {/* Right: Process Flow */}
        <div className="relative">
          <div className="relative bg-card border border-border rounded-2xl p-8 overflow-hidden">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-[var(--color-proof)]/5 animate-pulse" />
            
            {/* Content */}
            <div className="relative z-10">
              <ProcessStepper steps={processSteps} animated={true} />
            </div>
          </div>
          
          {/* Enhanced animated flow effects */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
            {/* Horizontal flow line */}
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-[var(--color-proof)]/20 to-transparent transform -translate-y-1/2" />
            
            {/* Moving light effect */}
            <div className="absolute top-1/2 left-0 w-8 h-8 bg-gradient-radial from-primary/30 to-transparent rounded-full transform -translate-y-1/2 animate-bounce" 
                 style={{ 
                   animation: 'moveRight 10s linear infinite',
                   animationDelay: '2s'
                 }} />
          </div>
          
          {/* Floating particles effect */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
            <div className="absolute top-4 right-4 w-1 h-1 bg-primary rounded-full animate-ping opacity-60" />
            <div className="absolute bottom-6 left-8 w-1.5 h-1.5 bg-[var(--color-proof)] rounded-full animate-pulse opacity-40" />
            <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-primary rounded-full animate-bounce opacity-50" />
          </div>
        </div>
        
        {/* Add custom keyframes */}
        <style jsx>{`
          @keyframes moveRight {
            0% { transform: translateX(-100px) translateY(-50%); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateX(calc(100vw + 100px)) translateY(-50%); opacity: 0; }
          }
        `}</style>
      </div>
    </Section>
  );
}