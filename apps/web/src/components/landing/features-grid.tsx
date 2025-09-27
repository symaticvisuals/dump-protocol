import { Section } from "./section";
import { FeatureCard } from "./feature-card";
import { features } from "@/constants/landing-content";

export function FeaturesGrid() {
  return (
    <Section bgVariant="dashboard" id="features">
      <div className="text-center space-y-20">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            Cutting-Edge 
            <span className="text-[var(--color-proof)]"> Crypto + Blockchain Stack</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Real cryptographic deletion powered by WASM, Pyth Network, and Polygon
          </p>
        </div>
        
        {/* Features Grid - Enhanced Center Alignment */}
        <div className="flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl w-full">
            {features.map((feature, index) => (
              <div key={index} className="flex justify-center">
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  permanencyFactor={feature.permanencyFactor}
                  className="w-full max-w-sm"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}