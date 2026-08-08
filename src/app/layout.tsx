import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SmartExpense AI — Your AI Financial Copilot',
  description:
    'AI-powered personal finance assistant that automatically extracts information from receipts, tracks spending, analyzes financial habits, predicts future expenses, and provides intelligent financial coaching.',
  keywords: ['finance', 'AI', 'expense tracker', 'receipt scanner', 'budgeting'],
  authors: [{ name: 'SmartExpense AI' }],
  openGraph: {
    title: 'SmartExpense AI — Your AI Financial Copilot',
    description: 'Take control of your finances with AI-powered insights.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var savedTheme = localStorage.getItem('theme');
                if (savedTheme === 'light') {
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                } else {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                }
              } catch (e) {
                document.documentElement.classList.add('dark');
              }
            `,
          }}
        />
        {children}
      </body>
    </html>
  );
}

