import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import "./globals.css";
import Provider from "@/components/provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Secure Dump Universal - Permanent Deletion, Proven Forever",
  description:
    "The first cryptographically verifiable data deletion platform. Enterprise-grade secure deletion with blockchain proof of compliance. When regulators ask 'prove it's gone,' you can.",
  keywords: ["blockchain", "security", "data deletion", "compliance", "GDPR", "cryptographic proof", "web3"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          "bg-background min-h-screen font-sans antialiased",
          inter.variable
        )}
      >
        <Provider>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative flex flex-col min-h-screen">
            <main className="flex-1">{children}</main>
          </div>
        </ThemeProvider>
        </Provider>
      </body>
    </html>
  );
}
