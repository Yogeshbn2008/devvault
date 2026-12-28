import type { Metadata } from "next";
import "./globals.css";
import { Manrope } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

// METADATA — sets the <title> and <meta name="description"> tags
// This is a Next.js feature — no need for react-helmet or manual <Head> components.
// In CodeTrack, you'd put these in index.html. Here, it's just a JS object.
export const metadata: Metadata = {
  title: "DevVault",
  description:
    "Your personal engineering experience vault. Capture tickets, debugging processes, and learnings from your internship.",
};

// ROOT LAYOUT — wraps EVERY page in your app.
// Think of it as the index.html shell — the <html> and <body> tags live here.
// {children} is whatever page component matches the current URL.
//
// When you navigate from / to /dashboard, this layout stays mounted.
// Only {children} changes. That's why layouts are powerful —
// put a navbar here, and it never re-renders on navigation.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
      </body>
    </html>
  );
}
