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
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF8F5' },
    { media: '(prefers-color-scheme: dark)', color: '#14191E' },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var k='chequemate-theme-mode',l='payday-theme-mode',m=localStorage.getItem(k)||localStorage.getItem(l);var r=document.documentElement;var dark=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(m==='dark'||m==='light'){r.setAttribute('data-theme',m);r.setAttribute('data-astryx-scheme',m);}else if(m==='system'){r.removeAttribute('data-theme');r.removeAttribute('data-astryx-scheme');}else{r.setAttribute('data-theme','light');r.setAttribute('data-astryx-scheme','light');}var cs=document.querySelector('meta[name="color-scheme"]');if(cs)cs.setAttribute('content',m==='system'?'light dark':(m==='dark'?'dark':'light'));var tcs=document.querySelectorAll('meta[name="theme-color"]');var c=dark?'#14191E':'#FAF8F5';for(var i=0;i<tcs.length;i++)tcs[i].setAttribute('content',c);}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={dmMono.variable} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
