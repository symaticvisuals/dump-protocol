"use client";

import { Hero } from "@/components/landing/hero";
import { ProblemSection } from "@/components/landing/problem-section";
import { SolutionSection } from "@/components/landing/solution-section";
import { FeaturesGrid } from "@/components/landing/features-grid";
import { PermanencyGuarantee } from "@/components/landing/permanency-guarantee";
import { PermanencyDemo } from "@/components/landing/permanency-demo";
import { UseCases } from "@/components/landing/use-cases";
import { TechnologySection } from "@/components/landing/technology-section";
import { Testimonials } from "@/components/landing/testimonials";
import { FinalCTA } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <Hero />
      
      {/* Rest of the page with normal background */}
      <div className="bg-background">
        {/* Problem Section */}
        <ProblemSection />
        
        {/* Solution Section */}
        <SolutionSection />
        
        {/* Features Grid */}
        <FeaturesGrid />
        
        {/* Permanency Guarantee */}
        <PermanencyGuarantee />
        
        {/* Interactive Demo */}
        <PermanencyDemo />
        
        {/* Use Cases */}
        <UseCases />
        
        {/* Technology Stack */}
        <TechnologySection />
        
        {/* Testimonials */}
        <Testimonials />
        
        {/* Final CTA */}
        <FinalCTA />
        
        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
}