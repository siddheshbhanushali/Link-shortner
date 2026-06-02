import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sniplink - Modern Link Shortener",
  description: "Shorten, track, and analyze your links with powerful analytics",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#18181b",
                color: "#fafafa",
                border: "1px solid #27272a",
              },
              success: {
                iconTheme: { primary: "#22c55e", secondary: "#fafafa" },
              },
              error: {
                iconTheme: { primary: "#ef4444", secondary: "#fafafa" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
