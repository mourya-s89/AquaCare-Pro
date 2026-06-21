'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, MessageSquare, ShieldAlert } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Enquiry',
    message: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.message) return;

    // Save status and redirect to WhatsApp
    setSubmitted(true);
    
    const adminPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+919876543210';
    const textMessage = `Hello AquaCare Pro,\n\nNew Consultation/Contact Enquiry\n\nName: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nSubject: ${formData.subject}\nMessage: ${formData.message}\n\nPlease get in touch with me.`;
    
    window.open(`https://wa.me/${adminPhone}?text=${encodeURIComponent(textMessage)}`, '_blank');
  };

  const offices = [
    { name: 'Hyderabad Head Office', address: '102 Aqua Towers, Sector 4, Hitec City, Hyderabad, TG, India', phone: '+91 98765 43210' },
    { name: 'Mumbai Experience Center', address: 'Floor 3, Ocean Boulevard, Marine Drive, Mumbai, MH, India', phone: '+91 98765 43211' }
  ];

  return (
    <div className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      
      {/* Introduction */}
      <section className="text-center max-w-3xl mx-auto space-y-6">
        <span className="text-xs font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/30 px-3 py-1 rounded-full uppercase tracking-wider">
          Reach Out
        </span>
        <h1 className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight">
          Contact Us & Book Free Consultations
        </h1>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
          Have a question about our water purifiers or want to schedule a TDS water quality test at your home? Fill in the form or chat with us.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Contact Information Panels (Left 5 Cols) */}
        <div className="lg:col-span-5 space-y-8">
          <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">Customer Support</h3>
            
            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-sky-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-350">Physical Locations</p>
                  {offices.map((off, idx) => (
                    <div key={idx} className="mt-2 text-xs">
                      <p className="font-bold text-slate-600 dark:text-slate-400">{off.name}</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{off.address}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4.5 w-4.5 text-sky-500 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-355">Call Hotlines</p>
                  <p className="text-slate-550 dark:text-slate-400 mt-0.5">+91 98765 43210 (Sales) / +91 98765 43211 (Service)</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-4.5 w-4.5 text-sky-500 shrink-0" />
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-355">Email Support</p>
                  <p className="text-slate-550 dark:text-slate-400 mt-0.5">support@aquacare.com / sales@aquacare.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-950 p-6 rounded-2xl flex gap-3 text-xs text-sky-700 dark:text-sky-300">
            <ShieldAlert className="h-5 w-5 shrink-0 text-sky-500" />
            <p className="leading-relaxed">
              <strong>Free TDS Quality Test:</strong> Our engineer will perform a water quality test at your site during the initial consultation visit to recommend the correct purifier membrane strength.
            </p>
          </div>
        </div>

        {/* Enquiry Form Panel (Right 7 Cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-8 rounded-3xl shadow-sm">
          <h3 className="font-bold text-xl text-slate-800 dark:text-white mb-6">Send an Enquiry</h3>

          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/30 text-emerald-500 flex items-center justify-center mx-auto">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h4 className="font-bold text-lg text-slate-800 dark:text-white">Redirecting to WhatsApp...</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                We have generated a formatted enquiry message. Click send in WhatsApp to dispatch it to our admin desk instantly.
              </p>
              <button 
                onClick={() => setSubmitted(false)}
                className="text-xs text-sky-500 font-bold hover:underline cursor-pointer"
              >
                Submit another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="font-semibold text-slate-650 dark:text-slate-350">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="phone" className="font-semibold text-slate-655 dark:text-slate-350">Phone Number</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="font-semibold text-slate-655 dark:text-slate-355">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="subject" className="font-semibold text-slate-655 dark:text-slate-350">Subject</label>
                  <select
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  >
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Free TDS Water Test">Free TDS Water Test</option>
                    <option value="Product Purchase Quote">Product Purchase Quote</option>
                    <option value="Annual MaintenanceAMC">Annual Maintenance (AMC)</option>
                    <option value="Technician Booking">Technician Booking</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className="font-semibold text-slate-650 dark:text-slate-355">Your Message / Requirements</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={4}
                  placeholder="Tell us about your water source, TDS levels if known, or model requirements..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-700 text-white font-bold rounded-xl transition-all shadow-md shadow-sky-500/10 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01]"
              >
                <Send className="h-4 w-4" />
                Submit and Open WhatsApp
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
}
