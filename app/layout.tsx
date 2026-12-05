import type { Metadata } from "next";
import { DM_Sans, Public_Sans, Urbanist } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Market My Art - Admin Dashboard",
    default: "Market My Art - Admin Dashboard",
  },
  description:
    "Market My Art is a modern e-commerce platform built with security in mind.",
};

const cspContent =
  "default-src 'self'; connect-src 'self' https://api.marketmyartonline.com https: wss:; img-src 'self' data: blob: https:; font-src 'self' data: https://fonts.gstatic.com https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https:; style-src-elem 'self' 'unsafe-inline' https://fonts.googleapis.com https:;";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${publicSans.variable} ${urbanist.variable}`}
    >
      <head>
        <meta httpEquiv="Content-Security-Policy" content={cspContent} />
      </head>
      <body className="antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}