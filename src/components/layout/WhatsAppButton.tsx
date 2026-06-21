'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, X } from 'lucide-react';

export default function WhatsAppButton() {
  const [showTooltip, setShowTooltip] = useState(false);
  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+919876543210';
  
  useEffect(() => {
    // Show tool tip after a small delay on load
    const timer = setTimeout(() => {
      setShowTooltip(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  const handleChat = () => {
    const encodedText = encodeURIComponent("Hello AquaCare Pro team, I would like to consult/enquire about your water purifier systems and services.");
    window.open(`https://wa.me/${phoneNumber}?text=${encodedText}`, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      {showTooltip && (
        <div className="glass-card mb-3 p-3 rounded-2xl max-w-xs shadow-xl animate-float pointer-events-auto flex items-start gap-3 relative text-slate-800 dark:text-slate-100">
          <button 
            onClick={() => setShowTooltip(false)}
            className="absolute top-2 right-2 p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
          <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 animate-pulse shrink-0" />
          <div className="text-sm pr-4">
            <p className="font-semibold text-sky-600 dark:text-sky-400">Need expert help?</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Chat with us for installation & product consultations.</p>
            <button 
              onClick={handleChat}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline mt-1.5 block"
            >
              Start Chat Now
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleChat}
        className="pointer-events-auto w-14 h-14 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-emerald-500/25 hover:scale-110 active:scale-95 transition-all cursor-pointer btn-wave-glow"
        aria-label="Chat on WhatsApp"
      >
        <MessageSquare className="h-6 w-6 fill-white text-emerald-500 dark:text-emerald-600" />
      </button>
    </div>
  );
}
