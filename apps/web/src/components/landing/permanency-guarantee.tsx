import { CheckCircle } from "lucide-react";
import { Section } from "./section";
import { permanencyGuarantee } from "@/constants/landing-content";
import { cn } from "@/lib/utils";

export function PermanencyGuarantee() {
  return (
    <Section id="guarantee">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            {permanencyGuarantee.title}
          </h2>
        </div>
        
        {/* Manifesto */}
        <blockquote className="relative">
          <div className="text-2xl sm:text-3xl font-bold text-foreground leading-relaxed">
            <span className="text-muted-foreground">&ldquo;</span>
            When we delete your data, it&apos;s gone forever…{" "}
            <span className="text-[var(--color-proof)]">
              Cryptographically, mathematically, permanently destroyed.
            </span>{" "}
            And we can prove it.
            <span className="text-muted-foreground">&rdquo;</span>
          </div>
          
          {/* Quote decoration */}
          <div className="absolute -top-4 -left-4 w-8 h-8 text-[var(--color-proof)]/20 text-6xl font-serif">
            &ldquo;
          </div>
        </blockquote>
        
        {/* Checklist */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left max-w-3xl mx-auto">
          {permanencyGuarantee.checklist.map((item, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-4 p-4 bg-card border border-border rounded-xl",
                "hover:border-[var(--color-proof)]/30 transition-all duration-300"
              )}
            >
              <CheckCircle className="w-6 h-6 text-[var(--color-proof)] flex-shrink-0 mt-0.5" />
              <span className="text-muted-foreground font-medium">
                {item}
              </span>
            </div>
          ))}
        </div>
        
        {/* Guarantee Badge */}
        <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[var(--color-proof)]/10 to-green-100/50 dark:to-green-900/20 border border-[var(--color-proof)]/30 rounded-full">
          <div className="w-3 h-3 bg-[var(--color-proof)] rounded-full mr-3 animate-pulse" />
          <span className="font-semibold text-[var(--color-proof)]">
            Mathematical Guarantee of Permanent Deletion
          </span>
        </div>
      </div>
    </Section>
  );
}