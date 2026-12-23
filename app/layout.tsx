import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Promptreel",
  description: "Turns a prompt into a short narrated video."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
