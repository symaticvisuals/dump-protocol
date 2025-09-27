import { cn } from "@/lib/utils";

interface SectionProps {
  children: React.ReactNode;
  className?: string;
  bgVariant?: "default" | "muted" | "gradient" | "dashboard";
  id?: string;
}

export function Section({ 
  children, 
  className, 
  bgVariant = "default",
  id 
}: SectionProps) {
  const bgClasses = {
    default: "",
    muted: "bg-muted/30",
    gradient: "bg-gradient-to-br from-background via-background/95 to-muted/20",
    dashboard: "bg-gradient-to-br from-background via-background/95 to-background/90 relative overflow-hidden"
  };

  return (
    <section 
      id={id}
      className={cn(
        "w-full py-16 sm:py-20 lg:py-24",
        bgClasses[bgVariant],
        className
      )}
    >
      {/* Dashboard-style ambient glow effect */}
      {bgVariant === "dashboard" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-50" />
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full filter blur-3xl opacity-20" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[var(--color-proof)]/10 rounded-full filter blur-3xl opacity-20" />
        </>
      )}
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
        {children}
      </div>
    </section>
  );
}