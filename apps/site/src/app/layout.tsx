import type { Metadata } from 'next';
import { Lato } from 'next/font/google';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { DatabaseDialectProvider } from '../contexts/DatabaseDialectContext';
import './globals.css';

// Family type (F-4, Lato only since December 29, 2026, corp-plan CP-12 A): Lato 400/700/900 for headings, the
// wordmark, body text, UI, forms and tables; system monospace for code. Self-hosted by next/font.
const lato = Lato({ variable: '--font-lato', subsets: ['latin'], weight: ['400', '700', '900'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://sql2.ai'),
  title: {
    default: 'SQL2.ai - AI-Driven Database Development',
    template: '%s | SQL2.ai',
  },
  description:
    'Transform your database development with AI. The complete lifecycle platform for SQL Server and PostgreSQL—from schema analysis to deployment.',
  keywords: [
    'SQL',
    'AI',
    'database',
    'PostgreSQL',
    'SQL Server',
    'schema analysis',
    'query optimization',
    'database migrations',
    'MCP',
    'Claude',
  ],
  authors: [{ name: 'SQL2.ai' }],
  creator: 'SQL2.ai',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://sql2.ai',
    siteName: 'SQL2.ai',
    title: 'SQL2.ai - AI-Driven Database Development',
    description: 'The complete lifecycle platform for SQL Server and PostgreSQL',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SQL2.ai',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SQL2.ai - AI-Driven Database Development',
    description: 'The complete lifecycle platform for SQL Server and PostgreSQL',
    images: ['/og-image.png'],
    creator: '@sql2ai',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en" className={`dark ${lato.variable}`}>
      <body className="min-h-screen bg-bg-base text-text-primary antialiased">
        <DatabaseDialectProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </DatabaseDialectProvider>
      </body>
    </html>
  );
}
