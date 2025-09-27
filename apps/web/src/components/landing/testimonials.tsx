import { Quote } from "lucide-react";
import { Section } from "./section";
import { testimonials } from "@/constants/landing-content";
import { cn } from "@/lib/utils";

export function Testimonials() {
  return (
    <Section bgVariant="muted" id="testimonials">
      <div className="text-center space-y-12">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            Trusted by 
            <span className="text-[var(--color-proof)]"> Security Leaders</span>
          </h2>
        </div>
        
        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className={cn(
                "bg-card border border-border rounded-2xl p-8 text-left",
                "hover:border-primary/20 hover:shadow-lg transition-all duration-300"
              )}
            >
              {/* Quote Icon */}
              <Quote className="w-8 h-8 text-primary/30 mb-4" />
              
              {/* Quote */}
              <blockquote className="text-foreground font-medium leading-relaxed mb-6">
                &ldquo;{testimonial.quote}&rdquo;
              </blockquote>
              
              {/* Author */}
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center font-semibold text-primary">
                  {testimonial.initials}
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.title}, {testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}