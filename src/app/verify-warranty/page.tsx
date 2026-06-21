'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, ShieldCheck, Calendar, User, Wrench, ShieldX, CheckCircle, Clock } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

function WarrantyVerificationSearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const codeQuery = searchParams.get('code');

  const [code, setCode] = useState(codeQuery || '');
  const [warranty, setWarranty] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWarranty = async (lookupCode: string) => {
    if (!lookupCode.trim()) return;
    setLoading(true);
    setError('');
    setWarranty(null);
    try {
      const res = await fetch(`/api/warranties?code=${encodeURIComponent(lookupCode.trim())}`);
      const data = await res.json();

      if (res.ok && data.success) {
        setWarranty(data.warranty);
      } else {
        setError(data.error || 'Warranty certificate not found. Please check the code.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (codeQuery) {
      fetchWarranty(codeQuery);
    }
  }, [codeQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    // Update URL query parameter
    router.push(`/verify-warranty?code=${encodeURIComponent(code.trim())}`);
  };

  const getDaysRemaining = (endDateStr: string) => {
    const end = new Date(endDateStr);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getWarrantyStatusColor = (status: string, endDateStr: string) => {
    const days = getDaysRemaining(endDateStr);
    if (days <= 0) return 'text-red-500 bg-red-50 dark:bg-red-955/20 border-red-205';
    if (days <= 30) return 'text-amber-500 bg-amber-50 dark:bg-amber-955/20 border-amber-205';
    return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 border-emerald-250';
  };

  return (
    <div className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      
      {/* Title */}
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-950/30 text-sky-500 flex items-center justify-center mx-auto mb-2">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-805 dark:text-white">
          Warranty Verification Portal
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
          Verify the authenticity of your AquaCare Pro water purifier. Input your certificate code below to view status and maintenance timelines.
        </p>
      </div>

      {/* Search form */}
      <div className="max-w-md mx-auto">
        <form onSubmit={handleSearchSubmit} className="flex gap-2 text-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              placeholder="e.g. WAR-ACX1-2026"
              className="w-full pl-10 pr-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl transition-all shadow-md shadow-sky-500/10 cursor-pointer disabled:bg-slate-300"
          >
            {loading ? 'Verifying...' : 'Search'}
          </button>
        </form>
        {error && (
          <p className="text-red-500 text-xs font-semibold text-center mt-3 flex items-center justify-center gap-1.5 bg-red-50 dark:bg-red-955/20 py-2 rounded-xl border border-red-100 dark:border-red-950">
            <ShieldX className="h-4 w-4" />
            {error}
          </p>
        )}
      </div>

      {/* Search results */}
      {warranty && (
        <div className="bg-white dark:bg-slate-955 border border-slate-200 dark:border-slate-850 rounded-3xl p-6 md:p-8 shadow-sm space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-300">
          
          {/* Top Status */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-900 pb-6">
            <div>
              <h3 className="text-xl font-bold text-slate-808 dark:text-white">{warranty.product.name}</h3>
              <p className="text-xs text-slate-405 mt-1 font-mono uppercase tracking-wider">Code: {warranty.verificationCode}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold border ${getWarrantyStatusColor(warranty.status, warranty.endDate)}`}>
                {getDaysRemaining(warranty.endDate) <= 0 ? 'EXPIRED' : 'VERIFIED ACTIVE'}
              </span>
            </div>
          </div>

          {/* Grid info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* 1. Customer details */}
            <div className="space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <User className="h-4 w-4 text-sky-500" />
                Customer File
              </h4>
              <div className="space-y-2 text-xs font-medium">
                <div className="flex flex-col">
                  <span className="text-slate-400">Name</span>
                  <span className="text-slate-800 dark:text-slate-205">{warranty.customer?.name || 'N/A'}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-400">Contact</span>
                  <span className="text-slate-805 dark:text-slate-205">{warranty.customer?.phone || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* 2. Warranty details */}
            <div className="space-y-4">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-sky-500" />
                Coverage details
              </h4>
              <div className="space-y-2 text-xs font-medium">
                <div className="flex flex-col">
                  <span className="text-slate-400">Start Date</span>
                  <span className="text-slate-800 dark:text-slate-205">
                    {new Date(warranty.startDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-400">End Date</span>
                  <span className="text-slate-800 dark:text-slate-205">
                    {new Date(warranty.endDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-400">Days Remaining</span>
                  <span className="font-black text-slate-850 dark:text-white">
                    {getDaysRemaining(warranty.endDate)} Days
                  </span>
                </div>
              </div>
            </div>

            {/* 3. QR verification box */}
            <div className="space-y-4 flex flex-col items-center md:items-end justify-center">
              <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 rounded-xl shadow-inner w-36 h-36 flex items-center justify-center">
                <QRCodeSVG 
                  value={`${typeof window !== 'undefined' ? window.location.origin : ''}/verify-warranty/${warranty.verificationCode}`}
                  size={120}
                  className="w-full h-full"
                />
              </div>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wider mr-2 text-center md:text-right">Scan code to re-verify</span>
            </div>
          </div>

          {/* Service Schedules Timeline */}
          {warranty.services && warranty.services.length > 0 && (
            <div className="space-y-6 pt-6 border-t border-slate-100 dark:border-slate-900">
              <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Wrench className="h-4 w-4 text-sky-500" />
                Product Service History & Schedules
              </h4>

              <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 ml-3 space-y-6 text-xs">
                {warranty.services.map((srv: any, idx: number) => (
                  <div key={srv.id} className="relative">
                    {/* Circle icon */}
                    <span className={`absolute -left-[31px] top-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-950 ${
                      srv.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-705'
                    }`} />
                    
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-1">
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200">
                          {srv.type === 'INSTALLATION' ? 'Purifier Wall Installation' : `${srv.serviceNo || idx} Scheduled Maintenance`}
                        </p>
                        <p className="text-slate-400 text-[10px] font-semibold mt-0.5 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(srv.scheduledDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          {srv.technician && ` • Assigned: ${srv.technician.name}`}
                        </p>
                        {srv.technicianNotes && (
                          <p className="mt-1.5 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-850 italic">
                            Notes: "{srv.technicianNotes}"
                          </p>
                        )}
                      </div>
                      
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border uppercase mt-1 sm:mt-0 ${
                        srv.status === 'COMPLETED' 
                          ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 border-emerald-100'
                          : 'text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-202 dark:border-slate-800'
                      }`}>
                        {srv.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default function WarrantyVerificationSearchPage() {
  return (
    <Suspense fallback={
      <div className="flex-grow flex items-center justify-center py-32 space-y-4">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Preparing Verification Portal...</p>
      </div>
    }>
      <WarrantyVerificationSearchContent />
    </Suspense>
  );
}
