import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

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

export const metadata: Metadata = {
  title: { default: "Dompetku", template: "%s | Dompetku" },
  description: "Aplikasi manajemen keuangan pribadi yang modern dan mudah digunakan.",
  keywords: ["keuangan", "dompet", "tabungan", "pengeluaran", "pemasukan"],
  authors: [{ name: "Dompetku" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#142B4A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full bg-[#F6F8FC] antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#17243A",
              color: "#fff",
              borderRadius: "12px",
              fontSize: "14px",
              fontFamily: "var(--font-geist-sans)",
              boxShadow: "0 8px 24px rgba(20,43,74,0.2)",
            },
            success: {
              iconTheme: { primary: "#35C99A", secondary: "#fff" },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#fff" },
            },
          }}
        />
      </body>
    </html>
  );
}
