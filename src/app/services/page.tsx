import React from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, Wrench, Calendar, Sparkles, AlertCircle, CheckCircle, 
  ArrowRight, PhoneCall, Package, Award
} from 'lucide-react';

export default function ServicesPage() {
  const amcPlans = [
    {
      name: 'Basic Care',
      price: 1999,
      period: 'Yearly',
      description: 'Ideal for standard residential purifiers with low usage.',
      features: [
        '2 Scheduled Maintenance Visits',
        'Free Sediment Filter Replacement (1x)',
        'TDS & Hardness Testing',
        '10% Discount on Spare Parts',
        '48-Hour Service Response'
      ],
      cta: 'Request Quote',
      popular: false
    },
    {
      name: 'AquaShield Premium',
      price: 3499,
      period: 'Yearly',
      description: 'Our most popular plan. Complete coverage for peace of mind.',
      features: [
        '4 Scheduled Maintenance Visits',
        'Free Carbon & Sediment Filters (Full change)',
        'Membrane Integrity Checks',
        'Zero Labor Fees on Repair Visits',
        'Patented Copper-infusion Refit',
        'Priority 24-Hour WhatsApp Service Response'
      ],
      cta: 'Request Quote',
      popular: true
    },
    {
      name: 'Enterprise Care',
      price: 9999,
      period: 'Yearly',
      description: 'For commercial RO plants and corporate office systems.',
      features: [
        'Monthly Scheduled Maintenance Audits',
        'Dual pre-filter cartridge changes',
        'High-Pressure pump service checks',
        '24/7 Priority Emergency Support',
        'Free replacement of indicators/valves',
        'Digital maintenance reports log'
      ],
      cta: 'Request Quote',
      popular: false
    }
  ];

  const serviceOffers = [
    {
      title: 'Professional Installation',
      desc: 'Wall-mount placement, input pressure valve configuration, and water quality testing by a certified technician.',
      icon: Award
    },
    {
      title: 'Filter Replacement Checkups',
      desc: 'Regular replacement of pre-filters, carbon blocks, and RO membranes to keep water tasting clean and safe.',
      icon: Calendar
    },
    {
      title: 'TDS & Quality Analytics',
      desc: 'Physical/chemical inspection of TDS, pH balances, and bacterial risk assessments with digital reports.',
      icon: ShieldCheck
    },
    {
      title: 'Emergency Repairs',
      desc: 'Quick diagnostics of power adapters, solenoid valves, booster pumps, and leakage seals within 24 hours.',
      icon: Wrench
    }
  ];

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
      
      {/* 1. Hero Block */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <span className="text-xs font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/30 px-3 py-1 rounded-full uppercase tracking-wider">
          Expert Care
        </span>
        <h1 className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          Purifier Installation & Service Packages
        </h1>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
          From professional wall-mount installation to Annual Maintenance Contracts (AMC), we keep your purification system performing at its best with genuine parts.
        </p>
      </section>

      {/* 2. Core Service List */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {serviceOffers.map((serv, idx) => {
          const Icon = serv.icon;
          return (
            <div key={idx} className="glass-card p-6 rounded-2xl flex flex-col items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-500 flex items-center justify-center">
                <Icon className="h-5.5 w-5.5" />
              </div>
              <h3 className="font-bold text-base text-slate-800 dark:text-white">{serv.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-405 leading-relaxed">
                {serv.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* 3. AMC Packages Pricing */}
      <section className="space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Annual Maintenance Contracts (AMC)
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            Save up to 40% on spare parts and filter changes by subscribing to our annual care programs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {amcPlans.map((plan, idx) => (
            <div 
              key={idx} 
              className={`bg-white dark:bg-slate-950 border rounded-3xl p-8 flex flex-col justify-between relative shadow-sm hover:shadow-lg transition-all duration-300 ${
                plan.popular 
                  ? 'border-sky-500 ring-4 ring-sky-100 dark:ring-sky-950/40 scale-105 z-10' 
                  : 'border-slate-200 dark:border-slate-850'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-sky-500 text-white text-[10px] font-bold tracking-wider rounded-full uppercase">
                  Most Popular
                </span>
              )}

              <div>
                <h3 className="font-bold text-lg text-slate-800 dark:text-white">{plan.name}</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{plan.description}</p>
                
                <div className="my-6">
                  <span className="text-3xl font-black text-slate-800 dark:text-white">₹{plan.price.toLocaleString()}</span>
                  <span className="text-slate-400 dark:text-slate-500 text-sm font-medium"> / {plan.period}</span>
                </div>

                <ul className="space-y-3.5 border-t border-slate-100 dark:border-slate-900 pt-6">
                  {plan.features.map((feat, fidx) => (
                    <li key={fidx} className="flex items-start gap-2.5 text-xs text-slate-650 dark:text-slate-350">
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link 
                href="/contact" 
                className={`w-full text-center py-3 rounded-xl text-xs font-bold mt-8 shadow-sm transition-all block cursor-pointer ${
                  plan.popular
                    ? 'bg-sky-500 hover:bg-sky-600 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-250 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Book service request info */}
      <section className="glass-card rounded-3xl p-8 md:p-12 border border-slate-200 dark:border-slate-850 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sky-500 font-bold text-sm">
            <AlertCircle className="h-5 w-5" />
            <span>Facing issues with your purifier?</span>
          </div>
          <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Book a Service Request Instantly</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
            Registered customers can log in, choose their problem type (leakage, filter replace, low flow, taste problem), select a preferred date, and a certified technician will be assigned automatically.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 shrink-0 w-full md:w-auto">
          <Link
            href="/login?redirect=service-ticket"
            className="text-center px-6 py-3.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all hover:scale-105"
          >
            Create Service Ticket
          </Link>
          <a
            href="tel:+919876543210"
            className="text-center px-6 py-3.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <PhoneCall className="h-4 w-4 text-sky-500" />
            Call Helpdesk
          </a>
        </div>
      </section>

    </div>
  );
}
