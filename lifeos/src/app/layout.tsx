import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { ToastProvider } from "@/components/ui/toast";
import { LifeOSProvider } from "@/store/lifeos-store";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "LifeOS", template: "%s · LifeOS" },
  description: "Dein persönliches Betriebssystem für Finanzen, Planung, Ziele und Gewohnheiten.",
  applicationName: "LifeOS",
  appleWebApp: {
    capable: true,
    title: "LifeOS",
    // Content runs under the status bar; safe-area padding keeps it readable.
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1220",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="font-sans">
        <ToastProvider>
          <LifeOSProvider>
            <AppShell>{children}</AppShell>
          </LifeOSProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
