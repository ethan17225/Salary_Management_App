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
  title: 'Payday · paycheque tracker',
  description: 'Add every paycheque from every job and see where your income comes from.',
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%230d7480'/%3E%3Ctext x='16' y='22.5' font-family='system-ui' font-size='18' font-weight='600' fill='white' text-anchor='middle'%3EP%3C/text%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#eff1f2',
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
