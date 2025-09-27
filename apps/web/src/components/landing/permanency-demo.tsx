import dynamic from "next/dynamic";
import { Upload, FileText } from "lucide-react";
import { Section } from "./section";

// Dynamic import for client-only component
const PermanencyDemoClient = dynamic(
  () => import("./permanency-demo-client").then((mod) => ({ default: mod.PermanencyDemoClient })),
  {
    ssr: false,
    loading: () => (
      <div className="relative bg-card border border-border rounded-2xl p-8 space-y-8">
        <div className="space-y-6">
          <div className="text-center space-y-4">
            <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
            <h3 className="text-xl font-semibold">Loading Interactive Demo...</h3>
            <p className="text-muted-foreground">Preparing cryptographic deletion demonstration</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "financial_report.pdf", type: "PDF Document" },
              { name: "patient_records.docx", type: "Word Document" },
              { name: "security_audit.xlsx", type: "Spreadsheet" },
              { name: "confidential_video.mp4", type: "Video File" }
            ].map((file) => (
              <div
                key={file.name}
                className="p-4 border border-border rounded-xl bg-muted/30 text-left space-y-2"
              >
                <FileText className="w-8 h-8 text-muted-foreground" />
                <div className="space-y-1">
                  <div className="font-medium text-sm text-foreground">
                    {file.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{file.type}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  }
);

export function PermanencyDemo() {
  return (
    <Section bgVariant="gradient" id="demo">
      <div className="text-center space-y-12">
        {/* Header */}
        <div className="space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
            See Permanent Deletion 
            <span className="text-[var(--color-delete)]"> In Action</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience cryptographically verifiable deletion with our interactive demo
          </p>
        </div>
        
        {/* Demo Container - Client Only */}
        <div className="max-w-4xl mx-auto">
          <PermanencyDemoClient />
        </div>
      </div>
    </Section>
  );
}