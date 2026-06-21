'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Wrench, Calendar, MapPin, Phone, User, LogOut, CheckCircle, 
  AlertTriangle, Clock, ListTodo, Clipboard, Sparkles, MessageCircle, X, Menu
} from 'lucide-react';

export default function TechnicianDashboard() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();

  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modal forms states
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [status, setStatus] = useState('COMPLETED');
  const [technicianNotes, setTechnicianNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Route Guard
  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'TECHNICIAN')) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  const loadAssignedJobs = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/services');
      if (res.ok) {
        const data = await res.json();
        setServices(data.services || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadAssignedJobs();
    }
  }, [user]);

  if (authLoading || !user || user.role !== 'TECHNICIAN') {
    return (
      <div className="flex-grow flex items-center justify-center py-32 space-y-4">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-405">Loading Technician Portal...</p>
      </div>
    );
  }

  const handleUpdateJob = (job: any) => {
    setSelectedJob(job);
    setStatus(job.status || 'COMPLETED');
    setTechnicianNotes(job.technicianNotes || '');
    setShowUpdateModal(true);
  };

  const handleSubmitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/services/${selectedJob.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, technicianNotes })
      });

      if (res.ok) {
        setShowUpdateModal(false);
        setSelectedJob(null);
        loadAssignedJobs(); // refresh list
      } else {
        alert('Failed to update service status');
      }
    } catch (err) {
      console.error(err);
      alert('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 relative min-h-[calc(100vh-64px)]">
      
      {/* Mobile Top Header Bar */}
      <div className="md:hidden flex items-center justify-between bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 sticky top-16 z-30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle Dashboard Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-extrabold text-slate-800 dark:text-white text-sm">
            Assigned Tasks
          </span>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm z-40"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      
      {/* 1. Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col p-4 z-50 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-[calc(100vh-64px)] md:z-20 md:flex
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Mobile Sidebar Header */}
        <div className="flex md:hidden items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-850">
          <span className="font-black text-slate-800 dark:text-white text-sm">Technician Menu</span>
          <button 
            onClick={() => setMobileSidebarOpen(false)} 
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile Card */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 mb-6">
          <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center font-bold text-sm">
            {user.name.substring(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-850 dark:text-white truncate">{user.name}</p>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Field Engineer</p>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-1.5 text-xs font-semibold">
          <button 
            onClick={() => setMobileSidebarOpen(false)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-sky-500 text-white shadow-md shadow-sky-500/10 cursor-pointer"
          >
            <ListTodo className="h-4.5 w-4.5 shrink-0" />
            Assigned Tasks
          </button>
        </nav>

        {/* Logout */}
        <button
          onClick={() => {
            setMobileSidebarOpen(false);
            logout();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-semibold mt-auto cursor-pointer"
        >
          <LogOut className="h-4.5 w-4.5" />
          Sign Out
        </button>
      </aside>

      {/* 2. Content */}
      <main className="flex-grow p-6 md:p-8 space-y-8 overflow-x-hidden">
        
        {/* Title */}
        <div className="border-b border-slate-200 dark:border-slate-850 pb-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-850 dark:text-white tracking-tight">Technician Portal</h2>
            <p className="text-xs text-slate-500 mt-1">Manage assigned water purifier installation and maintenance schedules.</p>
          </div>
          
          <div className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100 dark:border-emerald-900 rounded-full text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Online & Active
          </div>
        </div>

        {/* Job statistics */}
        <div className="grid grid-cols-3 gap-6 max-w-2xl">
          <div className="glass-card p-4 rounded-xl text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Assigned Jobs</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white">{services.length}</p>
          </div>
          <div className="glass-card p-4 rounded-xl text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white">
              {services.filter(s => s.status === 'PENDING' || s.status === 'SCHEDULED').length}
            </p>
          </div>
          <div className="glass-card p-4 rounded-xl text-center space-y-1">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Completed</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white">
              {services.filter(s => s.status === 'COMPLETED').length}
            </p>
          </div>
        </div>

        {/* Task lists Grid */}
        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-8 max-w-lg">
            <Clipboard className="h-10 w-10 text-slate-300 mx-auto mb-4" />
            <h3 className="font-bold text-sm text-slate-800 dark:text-white">No assigned jobs</h3>
            <p className="text-xs text-slate-500 mt-1">There are no installation or checkup tickets assigned to your engineer code at this time.</p>
          </div>
        ) : (
          <div className="space-y-4 max-w-5xl">
            {services.map((job) => (
              <div 
                key={job.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* Details */}
                <div className="space-y-4 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                      job.type === 'INSTALLATION'
                        ? 'text-sky-500 bg-sky-50 dark:bg-sky-950/20 border-sky-100'
                        : 'text-purple-500 bg-purple-50 dark:bg-purple-950/20 border-purple-105'
                    }`}>
                      {job.type}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border uppercase ${
                      job.status === 'COMPLETED'
                        ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100'
                        : 'text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                    }`}>
                      {job.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-base text-slate-800 dark:text-white">
                    {job.type === 'INSTALLATION' ? 'Water Purifier Wall Installation' : `${job.serviceNo} Scheduled Checkup`}
                  </h3>

                  {/* Customer Card */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="flex items-start gap-2">
                      <User className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-slate-400">Customer</p>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{job.customer?.name || 'Walk-in / Direct'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-slate-400">Site Location</p>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{job.customer?.address || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Phone className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] text-slate-400">WhatsApp contact</p>
                        <p className="font-semibold text-slate-750 dark:text-slate-300 flex items-center gap-1">
                          {job.customer?.phone || 'N/A'}
                          {job.customer?.phone && (
                            <a 
                              href={`https://wa.me/${job.customer.phone}`}
                              target="_blank"
                              className="text-emerald-500 hover:text-emerald-600"
                              title="Chat with Customer"
                            >
                              <MessageCircle className="h-3.5 w-3.5 fill-emerald-500/20" />
                            </a>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 shrink-0 justify-center">
                  <div className="text-xs text-slate-400 font-semibold mb-1 flex items-center gap-1.5 md:justify-end">
                    <Calendar className="h-4 w-4 text-sky-500" />
                    <span>Appt: {new Date(job.scheduledDate).toLocaleDateString()}</span>
                  </div>
                  <button
                    onClick={() => handleUpdateJob(job)}
                    className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer text-center"
                  >
                    Log Service Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Update Job Modal */}
      {showUpdateModal && selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-base text-slate-805 dark:text-white">Report Work Status</h3>
              <button
                onClick={() => setShowUpdateModal(false)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-805 text-gray-400 hover:text-gray-650"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitUpdate} className="space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-350">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="status">Work Status</label>
                <select
                  id="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                >
                  <option value="COMPLETED">Completed</option>
                  <option value="MISSED">Missed / Postponed</option>
                  <option value="SCHEDULED">Scheduled / Assigned</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="notes">Technician Calibration Notes</label>
                <textarea
                  id="notes"
                  value={technicianNotes}
                  onChange={(e) => setTechnicianNotes(e.target.value)}
                  required
                  rows={4}
                  placeholder="Record TDS reading before/after calibration, filters changed, check pressure valve setup..."
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-105 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowUpdateModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-md cursor-pointer disabled:bg-slate-350"
                >
                  {submitting ? 'Updating...' : 'Submit Log Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
