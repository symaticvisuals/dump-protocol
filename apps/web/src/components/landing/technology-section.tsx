import { Zap, Link, Dice6, Shield, BarChart3 } from "lucide-react";
import { Section } from "./section";
import { technologyStack } from "@/constants/landing-content";
import { cn } from "@/lib/utils";

const techIcons = {
  "zap": <Zap className="w-6 h-6" />,
  "link": <Link className="w-6 h-6" />,
  "dice-6": <Dice6 className="w-6 h-6" />,
  "shield": <Shield className="w-6 h-6" />,
  "bar-chart-3": <BarChart3 className="w-6 h-6" />
};

export function TechnologySection() {
  return (
    <Section bgVariant="dashboard" id="technology">
      <div className="text-center space-y-12">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            Built on 
            <span className="text-[var(--color-proof)]"> Cutting-Edge Technology</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Enterprise-grade stack ensuring maximum security and verifiability
          </p>
        </div>
        
        {/* Technology Stack - Enhanced Center Alignment */}
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl w-full">
            {technologyStack.map((tech, index) => (
              <div
                key={index}
                className={cn(
                  "bg-gradient-to-br from-card via-card/95 to-card/90",
                  "border border-border/50 rounded-xl p-6 text-left backdrop-blur-sm",
                  "hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1",
                  "transition-all duration-500 ease-out"
                )}
              >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 text-primary rounded-lg flex items-center justify-center border border-primary/20">
                  {techIcons[tech.icon as keyof typeof techIcons] || tech.icon}
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground">
                    {tech.name}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {tech.description}
                  </p>
                </div>
              </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Architecture Highlight */}
        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-[var(--color-proof)]/10 border border-primary/20 rounded-2xl p-8 max-w-4xl mx-auto backdrop-blur-sm shadow-lg">
          <div className="text-center space-y-4">
            <h3 className="text-xl font-bold text-foreground">
              Production-Ready Architecture
            </h3>
            <p className="text-muted-foreground">
              Scalable, secure, and compliance-ready infrastructure designed for enterprise deployment
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[var(--color-proof)] rounded-full" />
                99.9% Uptime SLA
              </span>
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[var(--color-proof)] rounded-full" />
                SOC 2 Type II Ready
              </span>
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[var(--color-proof)] rounded-full" />
                Enterprise Scale
              </span>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}