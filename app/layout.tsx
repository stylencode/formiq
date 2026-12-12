// app/layout.tsx
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TabBar from "@/components/TabBar";

// Fonts are self-hosted (latin subset, variable weight) instead of fetched from
// Google Fonts at build time, which made builds fail intermittently.
const inter = localFont({
  src: "./fonts/Inter-latin-var.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-latin-var.woff2",
  weight: "500 700",
  variable: "--font-space-grotesk",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-latin-var.woff2",
  weight: "500",
  variable: "--font-geist-mono",
  display: "swap",
});

// Runs before paint: applies the saved theme so there is no flash. Default is light.
const themeScript = `(function(){try{if(localStorage.getItem('formiq-theme')==='bold'){document.documentElement.setAttribute('data-theme','bold');var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#07080A');}}catch(e){}})();`;

export const metadata: Metadata = {
  title: "FormIQ",
  description: "AI movement coach",
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-bg text-text font-sans">
        <Header />
        <main className="flex-1 mx-auto w-full">{children}</main>
        <Footer />
        <TabBar />
      </body>
    </html>
  );
}
