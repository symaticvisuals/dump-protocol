import { Building2, HeartHandshake, Scale, Shield } from "lucide-react";
import { Section } from "./section";
import { industries } from "@/constants/landing-content";
import { cn } from "@/lib/utils";

const industryIcons = {
  "Healthcare": <HeartHandshake className="w-8 h-8" />,
  "Financial Services": <Building2 className="w-8 h-8" />,
  "Legal Firms": <Scale className="w-8 h-8" />,
  "Government": <Shield className="w-8 h-8" />
};

export function UseCases() {
  return (
    <Section bgVariant="dashboard" id="use-cases">
      <div className="text-center space-y-16">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            Trusted Across 
            <span className="text-[var(--color-proof)]"> Critical Industries</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From healthcare to government, organizations rely on cryptographic proof of deletion
          </p>
        </div>
        
        {/* Industry Cards - Enhanced Center Alignment */}
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl w-full">
            {industries.map((industry, index) => (
              <div
                key={index}
                className={cn(
                  "bg-gradient-to-br from-card via-card/95 to-card/90",
                  "border border-border/50 rounded-2xl p-8 text-left backdrop-blur-sm",
                  "hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1",
                  "hover:bg-gradient-to-br hover:from-card hover:via-card/98 hover:to-primary/5",
                  "transition-all duration-500 ease-out group"
                )}
              >
              {/* Header */}
              <div className="flex items-start gap-4 mb-6">
                <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 text-primary rounded-xl flex items-center justify-center group-hover:from-primary/30 group-hover:to-primary/20 transition-all duration-500 border border-primary/20">
                  {industryIcons[industry.name as keyof typeof industryIcons]}
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-foreground">
                    {industry.name}
                  </h3>
                  <div className="inline-flex items-center px-3 py-1 bg-muted rounded-full text-xs font-medium text-muted-foreground">
                    {industry.regulation}
                  </div>
                </div>
              </div>
              
              {/* Challenge */}
              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Challenge</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {industry.challenge}
                  </p>
                </div>
                
                {/* Solution */}
                <div>
                  <h4 className="font-semibold text-foreground mb-2">Our Solution</h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {industry.solution}
                  </p>
                </div>
              </div>
              
              {/* Compliance Badge */}
              <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-[var(--color-proof)]/15 to-[var(--color-proof)]/5 border border-[var(--color-proof)]/20 rounded-lg backdrop-blur-sm">
                <div className="w-2 h-2 bg-[var(--color-proof)] rounded-full mr-2 animate-pulse" />
                <span className="text-xs font-medium text-[var(--color-proof)]">
                  Compliance Ready
                </span>
              </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}