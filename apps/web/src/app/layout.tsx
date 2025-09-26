import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Inter } from "next/font/google";
import Link from "next/link";
import { cn } from "shared-ui";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Secure Dump Universal - Template",
  description:
    "Universal secure data dumping platform with blockchain verification",
  keywords: ["blockchain", "security", "data", "encryption", "web3"],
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
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative flex flex-col min-h-screen">
            <header className="top-0 z-50 sticky bg-background/95 supports-[backdrop-filter]:bg-background/60 backdrop-blur border-b border-border/40 w-full">
              <div className="flex items-center max-w-screen-2xl h-14 container">
                <nav className="flex items-center space-x-4 lg:space-x-6">
                  <Link className="flex items-center space-x-2 mr-6" href="/">
                    <span className="sm:inline-block font-bold">
                      Secure Dump Universal
                    </span>
                  </Link>
                </nav>
                <div className="flex flex-1 justify-between md:justify-end items-center space-x-2">
                  <div className="flex-1 md:flex-none w-full md:w-auto">
                    {/* Navigation items will go here */}
                  </div>
                </div>
              </div>
            </header>
            <main className="flex-1">{children}</main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
