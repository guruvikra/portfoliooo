import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import localFont from 'next/font/local';
import { siteDescription, siteTitle, siteUrl } from '@/lib/site';
import './globals.css';

// Big Shoulders Display (SIL Open Font License, see app/fonts/OFL.txt), hosted with the site
const display = localFont({ src: './fonts/BigShouldersDisplay-latin.woff2', weight: '800 900', variable: '--font-display', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: 'Guru Vikram',
  authors: [{ name: 'Guru Vikram', url: 'https://github.com/guruvikra' }],
  keywords: ['Guru Vikram', 'AI engineer', 'full-stack developer', 'MCP server', 'LLM agents', 'RAG', 'Next.js', 'India', 'freelance'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: 'Guru Vikram', title: siteTitle, description: siteDescription, locale: 'en_IN' },
  twitter: { card: 'summary_large_image', title: siteTitle, description: siteDescription },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#050506' };

// Pick the saved look (wallpaper and colours) before the first paint, so the page never flashes the wrong one.
const LOOK = `(function(){var L=["aurora","sunset","ocean","graphite","day"],q=new URLSearchParams(location.search).get("look"),s=null;try{s=localStorage.getItem("gv21l2")}catch(e){}document.documentElement.dataset.look=L.indexOf(q)>-1?q:L.indexOf(s)>-1?s:"day"})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-look="day" className={`${display.variable} ${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOOK }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
