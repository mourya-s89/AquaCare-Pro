import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { CompareProvider } from '@/context/CompareContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import CompareDrawer from '@/components/products/CompareDrawer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'AquaCare Pro | Premium Water Purifiers & Service Management',
  description: 'Enterprise-grade Water Purifier Sales, Warranty Tracker, and Maintenance Services. Clean, healthy living powered by AquaCare Pro smart systems.',
  keywords: 'water purifier, RO purifier, UV purifier, UF purifier, water warranty tracker, service management Hyderabad, AquaCare Pro',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        <AuthProvider>
          <CartProvider>
            <CompareProvider>
              <Header />
              <main className="flex-grow flex flex-col">{children}</main>
              <Footer />
              <WhatsAppButton />
              <CompareDrawer />
            </CompareProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
