
import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import VisitTracker from "./components/VisitTracker";
import Footer from "./components/Footer";
import CartProvider from "./components/CartProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  icons: {
    icon: "/images/logo.webp",
    shortcut: "/images/logo.webp",
    apple: "/images/logo.webp",
  },
  title: {
    default: "The Modern Perfumes | Premium Fragrances",
    template: "%s | The Modern Perfumes",
  },
  description:
    "Explore designer fragrances and oriental perfume oils at The Modern Perfumes, Rawalpindi, Pakistan.",
  keywords: [
    "The Modern Perfumes",
    "The Modern Perfumes Pakistan",
    "Fragrances",
    "Perfume Store Pakistan",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>
        <Suspense fallback={null}>
          <Navbar />
        </Suspense>
        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>
        {children}
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <FloatingWhatsApp />
        </CartProvider>
      </body>
    </html>
  );
}
  



