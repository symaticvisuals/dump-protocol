import { Shield, FileCheck, BookOpen, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

const footerLinks = [
  { icon: <Shield className="w-4 h-4" />, label: "Security", href: "#" },
  { icon: <FileCheck className="w-4 h-4" />, label: "Compliance", href: "#" },
  { icon: <BookOpen className="w-4 h-4" />, label: "Docs", href: "#" },
  { icon: <Mail className="w-4 h-4" />, label: "Contact", href: "#" }
];

const complianceBadges = [
  "SOC 2 Type II",
  "GDPR Ready", 
  "HIPAA Compliant",
  "ISO 27001"
];

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[var(--color-delete)] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">SD</span>
              </div>
              <span className="font-bold text-foreground">Secure Dump</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The first cryptographically verifiable data deletion platform. 
              When deleted actually means deleted.
            </p>
          </div>
          
          {/* Navigation */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Resources</h3>
            <div className="grid grid-cols-2 gap-3">
              {footerLinks.map((link, index) => (
                <a
                  key={index}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 text-sm text-muted-foreground",
                    "hover:text-primary transition-colors duration-300"
                  )}
                >
                  {link.icon}
                  {link.label}
                </a>
              ))}
            </div>
          </div>
          
          {/* Compliance */}
          <div className="space-y-4">
            <h3 className="font-semibold text-foreground">Compliance</h3>
            <div className="grid grid-cols-2 gap-2">
              {complianceBadges.map((badge, index) => (
                <div
                  key={index}
                  className="inline-flex items-center justify-center px-3 py-1 bg-muted rounded-full text-xs font-medium text-muted-foreground"
                >
                  {badge}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Bottom */}
        <div className="border-t border-border mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            © 2024 Secure Dump Universal. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-primary transition-colors">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}