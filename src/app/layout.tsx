
import type { Metadata } from "next";
import { Manrope, DM_Sans } from "next/font/google";
import "./globals.css";
import "bootstrap-icons/font/bootstrap-icons.css";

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

  alternates: {
    canonical: "/",
  },
  title: {
    default: "Muhammad Mubashir Irshad | Web Developer",
    template: "%s | Muhammad Mubashir Irshad",
  },

  description:
    "Muhammad Mubashir Irshad is a Computer Science student and Web Developer specializing in React, Next.js, Frontend Development, Artificial Intelligence and Data Science.",

  applicationName: "Muhammad Mubashir Portfolio",

  authors: [
    {
      name: "Muhammad Mubashir Irshad",
    },
  ],

  creator: "Muhammad Mubashir Irshad",

  publisher: "Muhammad Mubashir Irshad",

  keywords: [
    "Muhammad Mubashir Irshad",
    "Muhammad Mubashir",
    "Web Developer",
    "Frontend Developer",
    "React Developer",
    "Next.js Developer",
    "JavaScript Developer",
    "Artificial Intelligence",
    "Data Science",
    "BSCS Student",
    "Portfolio",
  ],

  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Muhammad Mubashir Irshad | Web Developer",
    description:
      "Explore my portfolio, web development projects, technical skills and experience.",
    siteName: "Muhammad Mubashir Portfolio",
  },

  twitter: {
    card: "summary_large_image",
    title: "Muhammad Mubashir Irshad | Web Developer",
    description:
      "Explore my portfolio, web development projects, technical skills and experience.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

// Main Root Layout
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${manrope.variable} ${dmSans.variable}`}>
        {children}
      </body>
    </html>
  );
}

