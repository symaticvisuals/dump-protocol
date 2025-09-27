import { heroContent } from "@/constants/landing-content";
import { cn } from "@/lib/utils";
import { Link, Lock, Shield, Target } from "lucide-react";
import dynamic from "next/dynamic";
import { WalletConnectButton } from "./wallet-connect-button";

const ThreeBackground = dynamic(() => import("@/components/three-background"), {
  ssr: false,
});

export function Hero() {
  return (
    <section className="relative flex justify-center items-center bg-background min-h-screen overflow-hidden">
      {/* Three.js Background - Contained to hero section only */}
      <div className="z-0 absolute inset-0">
        <ThreeBackground />
      </div>

      {/* Background Gradient - even lighter to reveal 3D */}
      <div className="z-10 absolute inset-0 bg-gradient-to-br from-background/40 via-background/20 to-transparent" />

      {/* Floating particles effect - Fixed positions to avoid hydration errors */}
      <div className="absolute inset-0 overflow-hidden">
        {[
          { left: 15, top: 25, delay: 0.5, duration: 4 },
          { left: 85, top: 15, delay: 1.2, duration: 5 },
          { left: 45, top: 65, delay: 2.1, duration: 3.5 },
          { left: 70, top: 80, delay: 0.8, duration: 4.5 },
          { left: 25, top: 45, delay: 1.8, duration: 3.8 },
          { left: 90, top: 35, delay: 0.3, duration: 5.2 },
          { left: 10, top: 75, delay: 2.5, duration: 4.2 },
          { left: 55, top: 20, delay: 1.5, duration: 3.2 },
          { left: 35, top: 90, delay: 0.9, duration: 4.8 },
          { left: 80, top: 55, delay: 2.2, duration: 3.9 },
          { left: 5, top: 10, delay: 1.1, duration: 5.5 },
          { left: 65, top: 40, delay: 0.6, duration: 4.1 },
          { left: 40, top: 85, delay: 1.9, duration: 3.6 },
          { left: 95, top: 70, delay: 0.4, duration: 4.7 },
          { left: 20, top: 60, delay: 2.3, duration: 3.3 },
          { left: 75, top: 25, delay: 1.4, duration: 5.1 },
          { left: 50, top: 95, delay: 0.7, duration: 4.3 },
          { left: 30, top: 30, delay: 2.0, duration: 3.7 },
          { left: 85, top: 85, delay: 1.3, duration: 4.9 },
          { left: 15, top: 50, delay: 0.2, duration: 5.3 },
        ].map((particle, i) => (
          <div
            key={i}
            className={cn(
              "absolute bg-[var(--color-delete)]/20 rounded-full w-1 h-1",
              "animate-pulse"
            )}
            style={{
              left: `${particle.left}%`,
              top: `${particle.top}%`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Hero Content - Center Aligned */}
      <div className="z-30 relative mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl container">
        <div className="space-y-8 text-center">
          {/* Tagline */}
          <div className="inline-flex items-center bg-[var(--color-delete)]/10 px-4 py-2 border border-[var(--color-delete)]/20 rounded-full font-medium text-[var(--color-delete)] text-sm">
            <span className="bg-[var(--color-delete)] mr-2 rounded-full w-2 h-2 animate-pulse" />
            {heroContent.tagline}
          </div>

          {/* Headline */}
          <h1 className="mx-auto max-w-4xl font-bold text-foreground text-4xl sm:text-5xl lg:text-7xl leading-[1.1] tracking-tight">
            {heroContent.headline}
          </h1>

          {/* Subheadline */}
          <p className="mx-auto max-w-3xl text-foreground text-xl sm:text-2xl leading-relaxed">
            {heroContent.subheadline}
          </p>

          {/* CTA Button - Primary Focus */}
          <div className="pt-4">
            <WalletConnectButton
              primaryText="Start Secure Deletion"
              secondaryText="Connect wallet to begin"
              size="hero"
            />
          </div>

          {/* Value Props - Horizontal Layout */}
          <div className="gap-6 grid grid-cols-2 lg:grid-cols-4 mx-auto pt-8 max-w-4xl">
            {heroContent.valueProps.map((prop, index) => {
              const icons = [
                <Lock className="w-5 h-5" key={`icon-${index}`} />,
                <Link className="w-5 h-5" key={`icon-${index}`} />,
                <Target className="w-5 h-5" key={`icon-${index}`} />,
                <Shield className="w-5 h-5" key={`icon-${index}`} />,
              ];

              return (
                <div
                  key={index}
                  className="flex flex-col items-center gap-3 text-center"
                >
                  <div className="flex justify-center items-center bg-[var(--color-proof)]/10 rounded-lg w-10 h-10 text-[var(--color-proof)]">
                    {icons[index]}
                  </div>
                  <span className="text-muted-foreground text-sm leading-tight">
                    {prop}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Trust Indicators */}
          <div className="pt-12">
            <p className="font-medium text-muted-foreground text-sm">
              {heroContent.trustIndicators}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
