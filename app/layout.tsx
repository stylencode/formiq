// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Geist_Mono, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TabBar from "@/components/TabBar";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["500"],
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
