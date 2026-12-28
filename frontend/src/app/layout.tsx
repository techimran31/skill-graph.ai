import type { Metadata } from "next";
import "./globals.css";
import { Chrome } from "@/components/common/Chrome";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "skill graph.ai — #1 AI Career Intelligence Platform",
  description:
    "Assess your skills, get AI evaluation, close gaps with personalised learning and land the role you want.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <AuthProvider>
          <Chrome>{children}</Chrome>
        </AuthProvider>
      </body>
    </html>
  );
}
