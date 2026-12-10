
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Muhammad Mubashir Irshad | Data Science & AI Portfolio",
  description:
    "Portfolio of Muhammad Mubashir Irshad, a Computer Science student interested in Data Science, Artificial Intelligence, Machine Learning and Web Development.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
