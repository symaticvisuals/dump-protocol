import { withAccountKitUi, createColorSet } from "@account-kit/react/tailwind";

export default withAccountKitUi(
  {
    content: [
      "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
      "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
  },
  {
    colors: {
      // Primary button colors
      "btn-primary": createColorSet("#000000", "#ffffff"),
      "btn-secondary": createColorSet("#f8fafc", "#1e293b"),
      "btn-auth": createColorSet("#000000", "#ffffff"),
      
      // Text colors
      "fg-primary": createColorSet("#0f172a", "#f8fafc"),
      "fg-secondary": createColorSet("#64748b", "#94a3b8"),
      "fg-accent-brand": createColorSet("#000000", "#ffffff"),
      "fg-invert-primary": createColorSet("#ffffff", "#0f172a"),
      
      // Background colors
      "bg-surface-default": createColorSet("#ffffff", "#0f172a"),
      "bg-surface-subtle": createColorSet("#f8fafc", "#1e293b"),
      "bg-surface-inset": createColorSet("#f1f5f9", "#334155"),
      "bg-surface-error": createColorSet("#fef2f2", "#7f1d1d"),
      "bg-surface-warning": createColorSet("#fffbeb", "#92400e"),
      "bg-surface-success": createColorSet("#f0fdf4", "#14532d"),
      
      // Border colors
      "border-light": createColorSet("#e2e8f0", "#334155"),
      "border-medium": createColorSet("#cbd5e1", "#475569"),
      "border-heavy": createColorSet("#94a3b8", "#64748b"),
      
      // Interactive states
      "bg-btn-primary-hover": createColorSet("#1e293b", "#e2e8f0"),
      "bg-btn-secondary-hover": createColorSet("#e2e8f0", "#334155"),
    },
    borderRadius: "0.75rem",
  }
);
