import type { Metadata } from "next";
import { cacheTag } from "next/cache";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { getSystemSettings } from "@/services/settings.service";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

async function getCachedMetadataSettings() {
  "use cache";
  cacheTag("system-settings");
  return getSystemSettings();
}

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getCachedMetadataSettings();
    const iconUrl = settings.faviconUrl || settings.logoUrl || "/favicon.svg";
    return {
      title: `${settings.pharmacyName} | Pharmacy & Storefront`,
      description:
        settings.tagline ??
        "Pharmacy management, FEFO inventory, POS, and online storefront.",
      icons: {
        icon: iconUrl,
        shortcut: iconUrl,
      },
    };
  } catch {
    return {
      title: "Pharmacy Management & Storefront",
      description: "Pharmacy management, FEFO inventory, POS, and online storefront.",
      icons: {
        icon: "/favicon.svg",
        shortcut: "/favicon.svg",
      },
    };
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
