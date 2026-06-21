'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Droplet, ShoppingCart, User, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useCompare } from '@/context/CompareContext';
import ThemeToggle from '../ui/ThemeToggle';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const { cartCount } = useCart();
  const { compareItems, setIsDrawerOpen } = useCompare();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global Guest Route Protection
  useEffect(() => {
    if (!loading && !user && pathname !== '/' && pathname !== '/login') {
      router.replace('/');
    }
  }, [user, loading, pathname, router]);

  const links = user ? [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: 'Services', href: '/services' },
    { name: 'About Us', href: '/about' },
    { name: 'Verification', href: '/verify-warranty' },
    { name: 'Contact', href: '/contact' }
  ] : [];

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN') return '/admin/dashboard';
    if (user.role === 'TECHNICIAN') return '/technician';
    return '/dashboard';
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-white group">
            <Droplet className="h-6 w-6 text-sky-500 fill-sky-200 group-hover:scale-110 group-hover:text-sky-400 transition-all" />
            <span>AquaCare <span className="text-sky-500 font-light">Pro</span></span>
          </Link>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  isActive(link.href)
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400'
                }`}
              >
                {link.name}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500 rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Action buttons */}
          <div className="hidden md:flex items-center gap-4">
            <ThemeToggle />

            {/* Compare Badge */}
            {compareItems.length > 0 && (
              <button
                onClick={() => setIsDrawerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border border-sky-200 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 hover:bg-sky-100 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Compare ({compareItems.length})
              </button>
            )}

            {/* Cart Icon - only for logged in users */}
            {user && (
              <Link
                href="/cart"
                className="p-2 relative text-slate-600 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 bg-sky-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border border-white dark:border-slate-900 animate-pulse">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth Button */}
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  href={getDashboardLink()}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700 rounded-xl transition-all shadow-md shadow-sky-500/10"
                >
                  <User className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700 rounded-xl transition-all shadow-md shadow-sky-500/10"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <div className="flex items-center gap-3 md:hidden">
            {user && (
              <Link href="/cart" className="p-2 relative text-slate-600 dark:text-slate-300">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 bg-sky-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg px-4 pt-2 pb-4 space-y-2">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-xl text-base font-medium transition-colors ${
                isActive(link.href)
                  ? 'bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <hr className="border-slate-200 dark:border-slate-800 my-2" />
          
          {compareItems.length > 0 && (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsDrawerOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-sky-200 dark:border-sky-850 rounded-xl text-sky-500 bg-sky-50/30 font-medium text-sm"
            >
              Compare Products ({compareItems.length})
            </button>
          )}

          {user ? (
            <div className="space-y-2 pt-2">
              <Link
                href={getDashboardLink()}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white bg-sky-500 font-semibold text-sm shadow-md"
              >
                <User className="h-4 w-4" />
                Go to Dashboard
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-red-500 bg-red-50 dark:bg-red-950/20 font-semibold text-sm cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center px-4 py-2.5 rounded-xl text-white bg-sky-500 text-sm font-semibold shadow-md"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
