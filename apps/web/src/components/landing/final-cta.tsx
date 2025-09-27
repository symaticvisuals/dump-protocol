import { Lock, Shield, Zap } from "lucide-react";
import { Section } from "./section";
import { WalletConnectButton } from "./wallet-connect-button";

const trustChips = [
  { icon: <Lock className="w-4 h-4" />, text: "WASM Powered" },
  { icon: <Shield className="w-4 h-4" />, text: "Blockchain Verified" },
  { icon: <Zap className="w-4 h-4" />, text: "Instant Proof" },
];

export function FinalCTA() {
  return (
    <Section bgVariant="gradient" id="cta">
      <div className="space-y-12 text-center">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="font-bold text-foreground text-3xl sm:text-4xl lg:text-5xl">
            Experience
            <span className="text-[var(--color-delete)]">
              {" "}
              Cryptographic Deletion
            </span>
          </h2>
          <p className="mx-auto max-w-3xl text-muted-foreground text-xl">
            See mathematical proof of permanent file destruction in action
          </p>
        </div>

        {/* CTA */}
        <div className="flex justify-center">
          <WalletConnectButton
            primaryText="Try Secure Deletion Now"
            secondaryText="Connect wallet to start"
            size="hero"
          />
        </div>

        {/* Trust Chips */}
        <div className="flex flex-wrap justify-center gap-4">
          {trustChips.map((chip, index) => (
            <div
              key={index}
              className="inline-flex items-center gap-2 bg-card px-4 py-2 border border-border rounded-full font-medium text-muted-foreground text-sm"
            >
              {chip.icon}
              {chip.text}
            </div>
          ))}
        </div>

        {/* Dashboard Link */}
      </div>
    </Section>
  );
}
