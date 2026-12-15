import localFont from 'next/font/local';
import Providers from './providers';
import { metadata as appMetadata } from './metadata';
import './globals.css';
import 'react-phone-input-2/lib/style.css';

export const metadata = appMetadata;

// Inter variable font (latin), self-hosted so builds don't depend on Google Fonts
const inter = localFont({
  src: './fonts/Inter-Variable-latin.woff2',
  variable: '--font-inter',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} antialiased`}
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
