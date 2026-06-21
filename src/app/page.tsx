'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Award, Shield, Wrench, Settings, HeartHandshake, CheckCircle2, 
  ArrowRight, Sparkles, Star, Users, Briefcase, Zap, Calendar, ExternalLink
} from 'lucide-react';

export default function HomePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // Redirect to appropriate dashboard if user is already logged in
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'ADMIN') {
        router.replace('/admin/dashboard');
      } else if (user.role === 'TECHNICIAN') {
        router.replace('/technician');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [user, authLoading, router]);

  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load featured products from local API on mount
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          // Filter to top 3 products for homepage
          setFeaturedProducts(data.products.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const trustStats = [
    { value: '5000+', label: 'Happy Customers', icon: Users },
    { value: '10+ Years', label: 'Industry Expertise', icon: Briefcase },
    { value: '24/7', label: 'Direct WhatsApp Support', icon: HeartHandshake },
    { value: 'ISO 9001', label: 'Certified Technology', icon: Award }
  ];

  const whyChooseUs = [
    {
      title: 'Certified Technology',
      description: 'Multi-stage RO + UV + UF filtration systems tested and certified to remove 99.9% of impurities.',
      icon: Award
    },
    {
      title: 'Fast Installation',
      description: 'Within 24 hours of enquiry confirmation, handled by our certified service engineers.',
      icon: Zap
    },
    {
      title: 'Long Warranty',
      description: 'Get up to 24 months of unconditional warranty and parts coverage on selected purifiers.',
      icon: Shield
    },
    {
      title: 'Expert Support',
      description: 'Our customer support team is always available on WhatsApp and email to resolve queries.',
      icon: HeartHandshake
    },
    {
      title: 'Genuine Spare Parts',
      description: 'We only use certified original carbon blocks, sediment filters, and high-recovery membranes.',
      icon: Settings
    },
    {
      title: 'Affordable Maintenance',
      description: 'Low-cost AMC plans and free initial scheduled checkups every 3 months for complete peace of mind.',
      icon: Wrench
    }
  ];

  const processSteps = [
    { step: '01', title: 'Sediment Pre-Filter', desc: 'Removes sand, dirt, rust, and visible physical suspended particles.' },
    { step: '02', title: 'Activated Carbon Block', desc: 'Absorbs organic compounds, chlorine, bad odors, and volatile chemicals.' },
    { step: '03', title: 'RO Membrane (0.0001µ)', desc: 'Eliminates heavy metals, pesticides, arsenic, and dissolved solids (TDS).' },
    { step: '04', title: 'UV Disinfection Chamber', desc: 'Instantly destroys waterborne disease-causing bacteria, viruses, and pathogens.' },
    { step: '05', title: 'Alkaline & Mineral Post-Filter', desc: 'Adds essential active copper, calcium, and minerals, balancing water pH.' }
  ];

  const reviews = [
    {
      name: 'Rajesh Kumar',
      role: 'Homeowner, Hyderabad',
      text: 'AquaCare Pro X2 has completely transformed our drinking water quality. The smart LED indicator shows filter life, and the technician was incredibly professional during the wall mount setup.',
      rating: 5
    },
    {
      name: 'Dr. Anita Roy',
      role: 'Clinic Director, Mumbai',
      text: 'We installed the Enterprise 100 system in our outpatient clinic. Excellent water flow capacity, robust filtration, and the automated maintenance schedules are extremely convenient.',
      rating: 5
    },
    {
      name: 'Vikas Sharma',
      role: 'Tech Manager, Bangalore',
      text: 'Superb SaaS-like dashboard interface! I can scan the warranty QR code and check exact schedule times and technician logs. Highly recommend their service contracts.',
      rating: 5
    }
  ];

  return (
    <div className="relative overflow-hidden">
      {/* 1. Hero Section with Fluid Wave Background */}
      <section className="relative bg-gradient-to-b from-sky-50 via-white to-transparent dark:from-slate-900 dark:via-slate-950 dark:to-transparent py-20 lg:py-28 overflow-hidden">
        {/* Animated Wave Background SVG */}
        <div className="absolute inset-0 z-0 opacity-10 dark:opacity-20 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 1440 800" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M0,192 C240,256 480,256 720,192 C960,128 1200,128 1440,192 L1440,800 L0,800 Z" 
              fill="#0ea5e9"
              className="animate-pulse"
              style={{ animationDuration: '6s' }}
            />
            <path 
              d="M0,128 C280,64 560,192 840,128 C1120,64 1280,128 1440,96 L1440,800 L0,800 Z" 
              fill="#38bdf8"
              className="animate-pulse"
              style={{ animationDuration: '9s' }}
            />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-sky-200 dark:border-sky-850 bg-sky-50/50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 text-xs font-semibold mb-6 animate-bounce">
            <Sparkles className="h-3.5 w-3.5" />
            Next-Gen Water Filtration is Here
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-800 dark:text-white max-w-4xl leading-tight">
            Pure Water. <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-sky-400 dark:from-sky-400 dark:to-accent">Healthy Living.</span>
          </h1>
          
          <p className="mt-6 text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
            Advanced water purification solutions tailored for homes and businesses. Protect your family with intelligent sensors, long-lasting warranties, and automated service tracking.
          </p>

          <div className="mt-10 flex justify-center">
            <button
              onClick={() => { window.location.href = '/api/auth/google'; }}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700 text-white font-bold rounded-2xl shadow-lg shadow-sky-500/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.281 1.69 15.542 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.985 0-.74-.08-1.302-.178-1.78H12.24z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Trusted By Section */}
      <section className="py-12 border-y border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {trustStats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="flex flex-col items-center gap-1.5 p-4 rounded-2xl hover:bg-white dark:hover:bg-slate-900/50 hover:shadow-md transition-all duration-300">
                  <div className="p-2.5 rounded-xl bg-sky-100/50 dark:bg-sky-950/20 text-sky-500 shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1">{stat.value}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{stat.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Why Choose Us Section */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Why Hundreds Choose AquaCare Pro
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
            We don’t just sell water purifiers; we manage the lifetime of your product with smart technology and certified engineers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {whyChooseUs.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div 
                key={idx} 
                className="glass-card p-6 md:p-8 rounded-3xl hover:shadow-lg dark:hover:border-slate-700 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-sky-500 group-hover:text-white transition-all shadow-sm">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mt-6">{card.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Featured Products Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-16">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight text-center sm:text-left">
                Featured Purifiers
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-2 text-center sm:text-left">
                Engineered for maximum contaminant removal and mineral retention.
              </p>
            </div>
            <button
              onClick={() => { window.location.href = '/api/auth/google'; }}
              className="flex items-center gap-1.5 text-sm font-bold text-sky-500 hover:text-sky-600 hover:underline transition-colors cursor-pointer group"
            >
              Browse Full Catalog
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white dark:bg-slate-950 rounded-3xl h-[450px] animate-pulse border border-slate-100 dark:border-slate-900" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredProducts.map((prod) => (
                <div 
                  key={prod.id} 
                  className="bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl dark:hover:border-slate-800 transition-all duration-300 flex flex-col group"
                >
                  {/* Image Holder */}
                  <div className="h-60 relative overflow-hidden bg-slate-50 dark:bg-slate-900 flex items-center justify-center border-b border-slate-100 dark:border-slate-900">
                    {prod.images && prod.images.length > 0 && prod.images[0] !== '/placeholder-purifier.jpg' ? (
                      <img 
                        src={prod.images[0]} 
                        alt={prod.name} 
                        className="w-full h-full object-contain p-4 transition-transform duration-300 group-hover:scale-105" 
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-slate-350 dark:text-slate-650 text-4xl">🚰</span>
                        <span className="text-slate-400 dark:text-slate-600 text-[10px] font-semibold uppercase tracking-widest">
                          {prod.category}
                        </span>
                      </div>
                    )}
                    {/* Badge */}
                    <div className="absolute top-4 right-4 px-3 py-1 bg-sky-500 text-white text-[10px] font-bold rounded-full">
                      {prod.specifications.warranty || `${prod.warrantyMonths}m Warranty`}
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="font-bold text-lg text-slate-800 dark:text-white hover:text-sky-500 transition-colors">
                      <button
                        onClick={() => { window.location.href = '/api/auth/google'; }}
                        className="hover:text-sky-500 transition-colors text-left"
                      >
                        {prod.name}
                      </button>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-450 mt-2 line-clamp-2 leading-relaxed">
                      {prod.description}
                    </p>

                    {/* Features summary */}
                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 dark:border-slate-900 pt-4 flex-1">
                      {prod.features.slice(0, 3).map((feat: string, idx: number) => (
                        <li key={idx} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Price and CTAs */}
                    <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-400 dark:text-slate-500">Retail Price</span>
                        <span className="text-xl font-black text-slate-800 dark:text-white">
                          ₹{prod.price.toLocaleString()}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => { window.location.href = '/api/auth/google'; }}
                        className="flex items-center gap-2 px-4 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer hover:scale-105 active:scale-95"
                        title="Sign in to order"
                      >
                        <svg className="h-3.5 w-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                          <path d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.281 1.69 15.542 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.985 0-.74-.08-1.302-.178-1.78H12.24z" />
                        </svg>
                        Sign in to Order
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Water Purification Process Section */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-sky-500 uppercase tracking-widest bg-sky-50 dark:bg-sky-950/30 px-3 py-1 rounded-full">Filtration Engine</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-3">
            5 Stages of Absolute Purity
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-4">
            How our advanced multi-stage tech transforms standard tap/borewell water into mineral-rich drinking water.
          </p>
        </div>

        <div className="relative border-l-2 border-sky-100 dark:border-slate-800 ml-4 md:ml-32 md:pl-8 space-y-12">
          {processSteps.map((step, idx) => (
            <div key={idx} className="relative pl-6 md:pl-0">
              {/* Step indicator dot */}
              <div className="absolute -left-[31px] md:-left-[43px] top-1.5 w-5 h-5 rounded-full bg-sky-500 border-4 border-white dark:border-slate-950 shadow-md ring-4 ring-sky-100 dark:ring-sky-950/40" />
              
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-2 hidden md:block text-slate-300 dark:text-slate-700 text-4xl font-black select-none mt-1">
                  {step.step}
                </div>
                <div className="md:col-span-10">
                  <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">{step.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-450 mt-1.5 leading-relaxed max-w-xl">
                    {step.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Customer Reviews Section */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-100 dark:border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
              Trusted by 5,000+ Happy Families
            </h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4">
              Here is what our residential and corporate clients say about their experience with AquaCare Pro.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.map((rev, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-950 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-900 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-4">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-650 dark:text-slate-350 italic leading-relaxed">
                    "{rev.text}"
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-900 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="font-bold text-sm text-slate-800 dark:text-white">{rev.name}</span>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-555">{rev.role}</span>
                  </div>
                  <div className="h-8 w-8 rounded-full bg-sky-50 dark:bg-sky-950/20 text-sky-500 flex items-center justify-center font-bold text-xs">
                    {rev.name.substring(0, 1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Warranty & Service Benefits Section */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-card rounded-3xl p-8 md:p-12 overflow-hidden relative">
          {/* Subtle decoration circles */}
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-sky-500/10 dark:bg-sky-400/5 blur-2xl" />
          <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-sky-500/10 dark:bg-sky-400/5 blur-2xl" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
            <div>
              <span className="text-xs font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/30 px-3 py-1 rounded-full uppercase tracking-wider">
                Platform Protection
              </span>
              
              <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight mt-4">
                Smart Warranty & Maintenance
              </h2>
              
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-4 leading-relaxed">
                Every purifier order comes with a secure QR code certificate. Scan it instantly with your mobile camera to check days remaining, see scheduled technician visits, or request repairs.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-500/10 dark:bg-emerald-450/5 text-emerald-500 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Automatic service schedules set up every 3 months</span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-500/10 dark:bg-emerald-450/5 text-emerald-500 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Auto-generated reminders 7 days before filter expiry</span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-emerald-500/10 dark:bg-emerald-450/5 text-emerald-500 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <span className="text-sm text-slate-700 dark:text-slate-300 font-medium">Downloadable PDF certificates with QR validation codes</span>
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <Link 
                  href="/verify-warranty" 
                  className="px-6 py-3 border border-sky-200 dark:border-sky-850 rounded-xl bg-sky-50/20 dark:bg-sky-950/10 hover:bg-sky-50 dark:hover:bg-sky-950/25 text-sky-600 dark:text-sky-400 text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                >
                  Verify Your Warranty
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* QR Mockup Panel */}
            <div className="flex items-center justify-center">
              <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 rounded-2xl shadow-xl max-w-sm w-full relative">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Certificate</span>
                  </div>
                  <span className="text-xs text-sky-500 font-bold">WAR-ACX1-2026</span>
                </div>

                {/* Simulated QR Code box */}
                <div className="h-44 w-full border-2 border-dashed border-slate-250 dark:border-slate-800 rounded-xl flex items-center justify-center bg-slate-50 dark:bg-slate-900 mb-4 select-none">
                  <div className="text-center flex flex-col items-center">
                    {/* Visual QR Pattern representation */}
                    <div className="w-24 h-24 bg-slate-800 dark:bg-slate-200 rounded-lg flex items-center justify-center p-2">
                      <div className="w-full h-full border border-slate-400 flex flex-wrap gap-0.5">
                        {[...Array(64)].map((_, i) => (
                          <div 
                            key={i} 
                            className={`w-2.5 h-2.5 ${
                              (i % 3 === 0 || i % 7 === 0 || i === 0 || i === 7 || i === 56 || i === 63) 
                                ? 'bg-slate-950 dark:bg-slate-50' 
                                : 'bg-transparent'
                            }`} 
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-400 font-medium mt-2">Scan code to inspect details</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Purifier model</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-350">AquaCare Pro X1</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Coverage period</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-350">12 Months</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Next Service due</span>
                    <span className="font-semibold text-emerald-500">In 45 Days</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Call To Action Board */}
      <section className="bg-sky-500 dark:bg-sky-600 text-white text-center py-16 px-4">
        <div className="max-w-4xl mx-auto flex flex-col items-center">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Ready to Experience Absolute Purity?
          </h2>
          <p className="mt-4 text-sky-100 max-w-xl text-sm leading-relaxed md:text-base">
            Log in with your Google account to get access to custom quotes, active warranties tracking, and service schedules.
          </p>
          <div className="mt-8">
            <button
              onClick={() => { window.location.href = '/api/auth/google'; }}
              className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-3 bg-white hover:bg-sky-50 text-sky-600 font-bold rounded-xl shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <svg className="h-4.5 w-4.5 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.281 1.69 15.542 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.985 0-.74-.08-1.302-.178-1.78H12.24z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
