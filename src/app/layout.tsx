
import type { Metadata } from "next";
import { Manrope, DM_Sans } from "next/font/google";
import "./globals.css";

// Headings ke liye Manrope font
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

// Normal text ke liye DM Sans
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Static SEO metadata
// Build ke waqt Supabase se runtime data fetch nahi hoga.
export const metadata: Metadata = {
  title: "Muhammad Mubashir Irshad | Developer Portfolio",
  description:
    "Explore the portfolio of Muhammad Mubashir Irshad — Computer Science student, Web Developer and AI enthusiast.",
  keywords: [
    "Muhammad Mubashir Irshad",
    "Web Developer",
    "Frontend Developer",
    "Artificial Intelligence",
    "Data Science",
    "React Developer",
  ],
};

// Main Root Layout
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${dmSans.variable}`}>
        {children}
      </body>
    </html>
  );
}
