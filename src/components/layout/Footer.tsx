'use client';

import React from 'react';
import Link from 'next/link';
import { Droplet, Phone, Mail, MapPin } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Footer() {
  const { user } = useAuth();

  return (
    <footer className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-400 py-12 md:py-16 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand Info */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-white">
              <Droplet className="h-6 w-6 text-sky-500 fill-sky-200" />
              <span>AquaCare <span className="text-sky-500 font-light">Pro</span></span>
            </Link>
            <p className="text-sm mt-2 leading-relaxed">
              Premium water purification systems and enterprise maintenance services. Ensuring pure water and healthy living for thousands of homes and corporate offices.
            </p>
            <div className="mt-2 text-xs font-semibold px-2.5 py-1 bg-sky-50 dark:bg-sky-955/20 text-sky-600 dark:text-sky-400 rounded-full border border-sky-100 dark:border-sky-950 w-fit">
              ISO 9001:2015 Certified
            </div>
          </div>

          {user ? (
            <>
              {/* Product Links */}
              <div>
                <h3 className="text-slate-800 dark:text-white font-semibold text-sm mb-4">Our Products</h3>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link href="/products?category=RO+Purifiers" className="hover:text-sky-500 transition-colors">
                      RO Purifiers
                    </Link>
                  </li>
                  <li>
                    <Link href="/products?category=UV+Purifiers" className="hover:text-sky-500 transition-colors">
                      UV Purifiers
                    </Link>
                  </li>
                  <li>
                    <Link href="/products?category=UF+Purifiers" className="hover:text-sky-500 transition-colors">
                      UF Purifiers
                    </Link>
                  </li>
                  <li>
                    <Link href="/products?category=Commercial+Purifiers" className="hover:text-sky-500 transition-colors">
                      Commercial Purifiers
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Support links */}
              <div>
                <h3 className="text-slate-800 dark:text-white font-semibold text-sm mb-4">Services & Help</h3>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <Link href="/services" className="hover:text-sky-500 transition-colors">
                      Service Packages
                    </Link>
                  </li>
                  <li>
                    <Link href="/verify-warranty" className="hover:text-sky-500 transition-colors">
                      Verify Warranty
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-sky-500 transition-colors">
                      Customer Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href="/login?redirect=service-ticket" className="hover:text-sky-500 transition-colors">
                      Book Service Request
                    </Link>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <div className="md:col-span-2 hidden md:block" />
          )}

          {/* Contact Details */}
          <div>
            <h3 className="text-slate-800 dark:text-white font-semibold text-sm mb-4">Contact Sales</h3>
            <ul className="space-y-3.5 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-5 w-5 text-sky-500 shrink-0 mt-0.5" />
                <span>102 Aqua Towers, Sector 4, Hitec City, Hyderabad, TG, India</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4.5 w-4.5 text-sky-500 shrink-0" />
                <a href="tel:+919876543210" className="hover:text-sky-500 transition-colors">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4.5 w-4.5 text-sky-500 shrink-0" />
                <a href="mailto:support@aquacare.com" className="hover:text-sky-500 transition-colors">
                  support@aquacare.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800 my-8 md:my-10" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <p>© {new Date().getFullYear()} AquaCare Pro. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-sky-500 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-sky-500 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
