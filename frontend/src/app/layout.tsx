import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "Blueprint AI — Advanced Prompt Generator",
  description:
    "Transform simple ideas into production-ready AI system prompts. Blueprint AI crafts deeply structured, optimized prompts for any task.",
  keywords: [
    "AI",
    "prompt engineering",
    "system prompt",
    "generator",
    "artificial intelligence",
    "prompt design",
  ],
  authors: [{ name: "Blueprint AI" }],
  creator: "Blueprint AI",
  openGraph: {
    title: "Blueprint AI — Advanced Prompt Generator",
    description:
      "Transform simple ideas into production-ready AI system prompts.",
    type: "website",
    siteName: "Blueprint AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blueprint AI — Advanced Prompt Generator",
    description:
      "Transform simple ideas into production-ready AI system prompts.",
  },
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} w-full h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="w-full min-h-dvh flex flex-col"
        style={{
          background: '#0a0a0a',
          color: '#e5e5e5',
        }}
      >
        <style dangerouslySetInnerHTML={{ __html: `
          html, body {
            background-color: #0a0a0a !important;
            color: #ededed !important;
          }
        ` }} />
        {children}
      </body>
    </html>
  );
}