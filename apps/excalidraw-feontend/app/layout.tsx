import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SketchFlow — Collaborative Whiteboard",
  description:
    "Create, collaborate, and sketch diagrams in real-time with multiplayer rooms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
