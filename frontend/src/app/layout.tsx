import type { Metadata, Viewport } from 'next';
import { DM_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import '@/styles/layers.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@/astryx-themes';
import '@/styles/globals.css';
import { Providers } from './providers';

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono-face',
});

export const metadata: Metadata = {
  title: { default: 'ChequeMate', template: '%s | ChequeMate' },
  description:
    'Personal salary and income management built for exact gross-to-net visibility, tax intelligence, pay-yourself-first allocations, and annual goal pacing.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#E85D3F' },
    { media: '(prefers-color-scheme: dark)', color: '#1E252B' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={dmMono.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
