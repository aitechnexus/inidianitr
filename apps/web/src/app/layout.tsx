import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'IndiaIT Filing - File Your Income Tax Returns',
  description: 'Complete ITR filing platform for Indian small businesses and individuals. Support for ITR-1, ITR-2, ITR-3, and ITR-4.',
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
