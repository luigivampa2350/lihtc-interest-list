import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Affordable Housing Interest List — Los Angeles',
  description: 'Join the verified interest list for an affordable LIHTC community in Los Angeles.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FBFBFD] text-[#1d1d1f] antialiased">{children}</body>
    </html>
  );
}
