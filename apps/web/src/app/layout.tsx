import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Technoflare IndiaIT Filing",
  description: "File ITR-1/2/3/4 without an auditor",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

