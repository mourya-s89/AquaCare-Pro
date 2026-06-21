'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, ShoppingBag, ShieldCheck, Calendar, Wrench, 
  Bell, User, LogOut, Plus, AlertTriangle, CheckCircle, 
  Clock, ArrowRight, Download, QrCode, ClipboardList, Info, X, Check, Menu
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function CustomerDashboard() {
  const { user, logout, loading: authLoading, checkSession } = useAuth();
  const router = useRouter();
  const certificateRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [warranties, setWarranties] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [unconfirmedEnquiries, setUnconfirmedEnquiries] = useState<any[]>([]);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileUpdating, setProfileUpdating] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [notifFilter, setNotifFilter] = useState<'ALL' | 'UNREAD' | 'ORDER' | 'INSTALLATION' | 'WARRANTY' | 'AMC'>('ALL');
  const [loading, setLoading] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Form states for service request
  const [problemType, setProblemType] = useState('Filter Replacement Alert');
  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(false);

  // Selected warranty for certificate modal
  const [selectedWarranty, setSelectedWarranty] = useState<any>(null);
  const [showCertModal, setShowCertModal] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const sidebarLinks = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'My Products', icon: ShoppingBag },
    { id: 'orders', name: 'My Orders', icon: ClipboardList },
    { id: 'warranty', name: 'Warranty Tracker', icon: ShieldCheck },
    { id: 'schedule', name: 'Service Schedule', icon: Calendar },
    { id: 'requests', name: 'Service Requests', icon: Wrench },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'profile', name: 'Profile Settings', icon: User }
  ];

  // Protect route
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  // Load customer data
  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Load Warranties
      const warRes = await fetch('/api/warranties');
      if (warRes.ok) {
        const warData = await warRes.json();
        setWarranties(warData.warranties || []);
      }

      // 2. Load Services
      const srvRes = await fetch('/api/services');
      if (srvRes.ok) {
        const srvData = await srvRes.json();
        setServices(srvData.services || []);
      }

      // 3. Load Service Requests
      const reqRes = await fetch('/api/service-requests');
      if (reqRes.ok) {
        const reqData = await reqRes.json();
        setRequests(reqData.requests || []);
      }

      // 5. Load Orders & Enquiries
      const ordRes = await fetch('/api/orders');
      if (ordRes.ok) {
        const ordData = await ordRes.json();
        setOrders(ordData.orders || []);
        setUnconfirmedEnquiries(ordData.enquiries || []);
      }

      // 4. Load Notifications from Database
      const notifRes = await fetch('/api/notifications?limit=50');
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData.notifications || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadData();
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
    }
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="flex-grow flex items-center justify-center py-32 space-y-4">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading Customer Dashboard...</p>
      </div>
    );
  }

  const getDaysRemaining = (endDateStr: string) => {
    const end = new Date(endDateStr);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const getWarrantyProgress = (startDateStr: string, endDateStr: string) => {
    const start = new Date(startDateStr).getTime();
    const end = new Date(endDateStr).getTime();
    const now = new Date().getTime();
    if (now >= end) return 100;
    if (now <= start) return 0;
    const total = end - start;
    const current = now - start;
    return Math.min(Math.round((current / total) * 100), 100);
  };

  const getWarrantyStatus = (days: number) => {
    if (days <= 0) return { label: 'Expired', color: 'text-red-500 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900', colorCode: 'red' };
    if (days <= 30) return { label: 'Expiring Soon', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-205', colorCode: 'yellow' };
    return { label: 'Active', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-205', colorCode: 'green' };
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !preferredDate) return;

    setTicketSubmitting(true);
    setTicketSuccess(false);

    try {
      const res = await fetch('/api/service-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemType, description, preferredDate })
      });

      if (res.ok) {
        setTicketSuccess(true);
        setDescription('');
        setPreferredDate('');
        loadData(); // reload list
      } else {
        const errData = await res.json();
        alert(errData.error || 'Failed to submit service ticket.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error. Please try again.');
    } finally {
      setTicketSubmitting(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;

    setProfileUpdating(true);
    setProfileSuccess(false);
    setProfileError('');

    try {
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profileName, phone: profilePhone })
      });

      if (res.ok) {
        setProfileSuccess(true);
        await checkSession();
      } else {
        const errData = await res.json();
        setProfileError(errData.error || 'Failed to update profile.');
      }
    } catch (err) {
      console.error(err);
      setProfileError('Network error. Please try again.');
    } finally {
      setProfileUpdating(false);
    }
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const res = await fetch('/api/notifications/read', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId })
      });
      if (res.ok) {
        setNotifications(prev => 
          prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
      }
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'PATCH'
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      }
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  // PDF Download of Warranty Certificate
  const downloadCertificatePDF = async () => {
    if (!selectedWarranty) return;
    setGeneratingPdf(true);
    
    // Tiny delay to ensure modal markup is ready
    setTimeout(async () => {
      try {
        const input = certificateRef.current;
        if (!input) return;

        const canvas = await html2canvas(input, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff'
        });
        
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });

        const imgWidth = 210; // A4 width
        const pageHeight = 295; // A4 height
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        pdf.save(`Warranty_Certificate_${selectedWarranty.verificationCode}.pdf`);
      } catch (err) {
        console.error('Failed to generate PDF:', err);
      } finally {
        setGeneratingPdf(false);
      }
    }, 200);
  };

  const openCertModal = (war: any) => {
    setSelectedWarranty(war);
    setShowCertModal(true);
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
            {sidebarLinks.find(l => l.id === activeTab)?.name || 'Dashboard'}
          </span>
        </div>
        {notifications.filter(n => !n.isRead).length > 0 && (
          <button
            onClick={() => {
              setActiveTab('notifications');
              setMobileSidebarOpen(false);
            }}
            className="p-2 relative rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[8px] font-extrabold px-1 rounded-full animate-pulse">
              {notifications.filter(n => !n.isRead).length}
            </span>
          </button>
        )}
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm z-40"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      
      {/* 1. Sidebar Panel */}
      <aside className={`
        fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col p-4 z-50 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-[calc(100vh-64px)] md:z-20 md:flex
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Mobile Sidebar Header */}
        <div className="flex md:hidden items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-850">
          <span className="font-black text-slate-800 dark:text-white text-sm">AquaCare Pro Menu</span>
          <button 
            onClick={() => setMobileSidebarOpen(false)} 
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 mb-6">
          <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-955 text-sky-500 flex items-center justify-center font-bold text-sm">
            {user.name.substring(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
            <p className="text-[10px] text-slate-400 font-semibold truncate capitalize">{user.role.toLowerCase()}</p>
          </div>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-1.5 text-xs font-semibold">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            return (
              <button
                key={link.id}
                onClick={() => {
                  setActiveTab(link.id);
                  setMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer ${
                  activeTab === link.id
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/10'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className="flex-grow text-left">{link.name}</span>
                {link.id === 'notifications' && notifications.filter(n => !n.isRead).length > 0 && (
                  <span className="bg-rose-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full shrink-0 animate-pulse">
                    {notifications.filter(n => !n.isRead).length}
                  </span>
                )}
              </button>
            );
          })}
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

      {/* 2. Main Tabbed Content Panel */}
      <main className="flex-grow p-6 md:p-8 space-y-8 overflow-x-hidden">
        
        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
              ))}
            </div>
            <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          </div>
        ) : (
          <>
            {/* TAB: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Header title */}
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Customer Dashboard</h2>
                  <p className="text-xs text-slate-500 mt-1">Check warranty coverages, download certificates, or request maintenance.</p>
                </div>

                {/* Grid Overview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {/* Products card */}
                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Purchased Products</span>
                      <p className="text-2xl font-extrabold text-slate-800 dark:text-white">{warranties.length}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-500">
                      <ShoppingBag className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Orders in Progress card */}
                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Orders In Progress</span>
                      <p className="text-2xl font-extrabold text-slate-800 dark:text-white font-sans">
                        {orders.filter(o => o.status !== 'WARRANTY_ACTIVATED' && o.status !== 'REJECTED').length + 
                         unconfirmedEnquiries.filter(e => e.status !== 'REJECTED').length}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500">
                      <ClipboardList className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Active warranties card */}
                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Active Warranties</span>
                      <p className="text-2xl font-extrabold text-slate-800 dark:text-white">
                        {warranties.filter(w => getDaysRemaining(w.endDate) > 0).length}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Upcoming services card */}
                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Upcoming Services</span>
                      <p className="text-2xl font-extrabold text-slate-800 dark:text-white">
                        {services.filter(s => s.status === 'PENDING' || s.status === 'SCHEDULED').length}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-500">
                      <Calendar className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Open requests card */}
                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Open Requests</span>
                      <p className="text-2xl font-extrabold text-slate-800 dark:text-white">
                        {requests.filter(r => r.status === 'OPEN' || r.status === 'IN_PROGRESS' || r.status === 'ASSIGNED').length}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-500">
                      <Wrench className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                {/* Dashboard Active list */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Active warranties lists (Left 2/3) */}
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-6">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Active Coverages</h3>
                    
                    {warranties.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        No purifiers linked to this user profile. Create a purchase quote.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {warranties.map((war) => {
                          const days = getDaysRemaining(war.endDate);
                          const status = getWarrantyStatus(days);
                          const pct = getWarrantyProgress(war.startDate, war.endDate);

                          return (
                            <div key={war.id} className="border border-slate-100 dark:border-slate-850 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                              <div className="flex items-center gap-3">
                                <span className="text-slate-400 text-2xl select-none">🚰</span>
                                <div>
                                  <h4 className="font-bold text-sm text-slate-800 dark:text-white">{war.product.name}</h4>
                                  <p className="text-[10px] text-slate-400 mt-0.5">Purchased: {new Date(war.startDate).toLocaleDateString()}</p>
                                </div>
                              </div>

                              {/* Progress bar info */}
                              <div className="w-full sm:w-44 flex flex-col gap-1.5">
                                <div className="flex justify-between text-[9px] font-bold text-slate-400">
                                  <span>{days} Days Left</span>
                                  <span>{pct}% Used</span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${
                                      status.colorCode === 'red' ? 'bg-red-500' : status.colorCode === 'yellow' ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  onClick={() => openCertModal(war)}
                                  className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-300 text-xs font-bold rounded-lg cursor-pointer flex items-center gap-1"
                                >
                                  <QrCode className="h-3.5 w-3.5" />
                                  Verify
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Upcoming Maintenance List (Right 1/3) */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-6">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Maintenance Reminders</h3>
                    
                    {services.filter(s => s.status !== 'COMPLETED').length === 0 ? (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        No upcoming services. Everything is up-to-date!
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {services.filter(s => s.status !== 'COMPLETED').slice(0, 3).map((srv) => (
                          <div key={srv.id} className="p-3 border-l-4 border-sky-500 bg-sky-50/20 dark:bg-slate-900 rounded-r-xl text-xs space-y-1">
                            <p className="font-bold text-slate-700 dark:text-slate-350">
                              {srv.type === 'INSTALLATION' ? 'Settle Installation' : `${srv.serviceNo} Scheduled Checkup`}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              Due: {new Date(srv.scheduledDate).toLocaleDateString()}
                            </p>
                            <span className="inline-block text-[9px] font-bold text-sky-500 mt-1 uppercase">
                              Status: {srv.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: MY PRODUCTS */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">My Purchased Systems</h2>
                  <p className="text-xs text-slate-500 mt-1">Review specifications and user guides of water purifiers registered to your profile.</p>
                </div>

                {warranties.length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl">
                    <span className="text-4xl text-slate-300">🚰</span>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white mt-4">No purifiers found</h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">Request quotation details on WhatsApp from products page.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {warranties.map((war) => (
                      <div key={war.id} className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-3xl p-6 flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <span className="text-slate-405 text-3xl">🚰</span>
                            <div>
                              <h3 className="font-bold text-base text-slate-800 dark:text-white">{war.product.name}</h3>
                              <span className="text-[9px] font-bold text-sky-500 bg-sky-50 dark:bg-sky-950/20 px-2.5 py-0.5 rounded-full w-fit mt-1 block">
                                {war.product.category}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-650 dark:text-slate-350 border-t border-slate-100 dark:border-slate-850 pt-4">
                            <div>
                              <span className="text-slate-400 block text-[10px]">Filter Life Status</span>
                              <span className="text-emerald-500">Perfect (TDS OK)</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">Warranty Code</span>
                              <span className="text-slate-800 dark:text-white font-mono uppercase">{war.verificationCode}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-6 border-t border-slate-100 dark:border-slate-850 pt-4 flex gap-2">
                          <Link 
                            href={`/products/${war.productId}`} 
                            className="flex-1 text-center py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-all"
                          >
                            View Manual
                          </Link>
                          <button
                            onClick={() => openCertModal(war)}
                            className="flex-1 text-center py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                          >
                            Get Certificate
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB: WARRANTY TRACKER */}
            {activeTab === 'warranty' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Warranty Protection Tracker</h2>
                  <p className="text-xs text-slate-500 mt-1">Verify expiration durations, countdown indicators, and print warranty certificates.</p>
                </div>

                {warranties.length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl">
                    <span className="text-4xl text-slate-300">🛡️</span>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white mt-4">No active warranties</h3>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {warranties.map((war) => {
                      const days = getDaysRemaining(war.endDate);
                      const status = getWarrantyStatus(days);
                      const pct = getWarrantyProgress(war.startDate, war.endDate);

                      return (
                        <div key={war.id} className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-6">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
                            <div>
                              <h3 className="font-bold text-lg text-slate-850 dark:text-white">{war.product.name}</h3>
                              <p className="text-[10px] text-slate-400 mt-0.5">Certificate Code: <span className="font-mono uppercase">{war.verificationCode}</span></p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${status.color}`}>
                              {status.label}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                            {/* Stats */}
                            <div className="md:col-span-8 space-y-4">
                              <div className="w-full flex justify-between text-xs font-semibold text-slate-500">
                                <span>Start: {new Date(war.startDate).toLocaleDateString()}</span>
                                <span>End: {new Date(war.endDate).toLocaleDateString()}</span>
                              </div>

                              {/* Progress bar */}
                              <div className="space-y-1">
                                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full rounded-full ${
                                      status.colorCode === 'red' ? 'bg-red-500' : status.colorCode === 'yellow' ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                                  <span>{pct}% coverage duration elapsed</span>
                                  <span>{days} Days Remaining</span>
                                </div>
                              </div>
                            </div>

                            {/* QR Lookup shortcut */}
                            <div className="md:col-span-4 flex flex-col items-center md:items-end justify-center gap-2">
                              <div className="border border-slate-200 dark:border-slate-800 p-2.5 bg-white dark:bg-slate-950 rounded-xl shadow-inner w-28 h-28 flex items-center justify-center">
                                <QRCodeSVG 
                                  value={`${typeof window !== 'undefined' ? window.location.origin : ''}/verify-warranty/${war.verificationCode}`}
                                  size={100}
                                />
                              </div>
                              
                              <button
                                onClick={() => openCertModal(war)}
                                className="text-[10px] font-bold text-sky-500 hover:text-sky-600 flex items-center gap-1 border-b border-transparent hover:border-sky-500 cursor-pointer transition-all"
                              >
                                View PDF Certificate
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: SERVICE SCHEDULE */}
            {activeTab === 'schedule' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Service & Maintenance Timeline</h2>
                  <p className="text-xs text-slate-500 mt-1">Detailed history logs of technician updates and future scheduled service cycles.</p>
                </div>

                {services.length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl">
                    <span className="text-4xl text-slate-350">🔧</span>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white mt-4">No services scheduled</h3>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 md:p-8 rounded-3xl shadow-sm">
                    <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 ml-4 space-y-8">
                      {services.map((srv, idx) => (
                        <div key={srv.id} className="relative">
                          {/* status dot */}
                          <span className={`absolute -left-[31px] top-0.5 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-950 ${
                            srv.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                          }`} />
                          
                          <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-800 dark:text-white">
                                {srv.type === 'INSTALLATION' ? 'Purifier Wall Installation' : `${srv.serviceNo} Scheduled AMC checkup`}
                              </p>
                              <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Scheduled: {new Date(srv.scheduledDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                              </p>
                              
                              {srv.technicianNotes && (
                                <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850 italic mt-2">
                                  <strong>Technician report:</strong> "{srv.technicianNotes}"
                                </div>
                              )}
                            </div>

                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border uppercase ${
                              srv.status === 'COMPLETED'
                                ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100'
                                : 'text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-250 dark:border-slate-800'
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

            {/* TAB: SERVICE REQUESTS */}
            {activeTab === 'requests' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Support Tickets & Service Requests</h2>
                  <p className="text-xs text-slate-500 mt-1">Book maintenance checkups, report leaks, or request urgent technician repair visits.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Create Ticket Form (Left 5 Cols) */}
                  <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider mb-4">Book Service Ticket</h3>
                    
                    {ticketSuccess ? (
                      <div className="text-center py-6 space-y-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/20 text-emerald-500 flex items-center justify-center mx-auto">
                          <CheckCircle className="h-5 w-5" />
                        </div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-white">Ticket Submitted!</h4>
                        <p className="text-xs text-slate-500 max-w-xs mx-auto">An engineer will contact you shortly. View the update logs on the right feed.</p>
                        <button
                          onClick={() => setTicketSuccess(false)}
                          className="text-xs text-sky-500 font-bold hover:underline cursor-pointer"
                        >
                          Book another ticket
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleCreateRequest} className="space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-350">
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="problemType">Issue Classification</label>
                          <select
                            id="problemType"
                            value={problemType}
                            onChange={(e) => setProblemType(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                          >
                            <option value="Filter Replacement Alert">Filter Replacement Alert</option>
                            <option value="Water Leakage Issue">Water Leakage Issue</option>
                            <option value="Water Taste/Odor Issue">Water Taste/Odor Issue</option>
                            <option value="Booster Pump Not Running">Booster Pump Not Running</option>
                            <option value="Low Output Water Flow">Low Output Water Flow</option>
                            <option value="AMC Scheduled Calibration">AMC Scheduled Calibration</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="preferredDate">Preferred Appointment Date</label>
                          <input
                            type="date"
                            id="preferredDate"
                            value={preferredDate}
                            onChange={(e) => setPreferredDate(e.target.value)}
                            required
                            min={new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]} // Min tomorrow
                            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="description">Detailed Description</label>
                          <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            rows={4}
                            placeholder="Please provide details of lights showing on the panel, leakage location, or TDS value if known..."
                            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={ticketSubmitting}
                          className="w-full py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl transition-all shadow-md cursor-pointer disabled:bg-slate-350"
                        >
                          {ticketSubmitting ? 'Submitting...' : 'Submit Support Ticket'}
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Active tickets feed (Right 7 Cols) */}
                  <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-6">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Ticket History Feed</h3>
                    
                    {requests.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 text-xs">
                        No support tickets opened yet.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {requests.map((ticket) => (
                          <div 
                            key={ticket.id} 
                            className="border border-slate-100 dark:border-slate-850 p-4 rounded-2xl flex flex-col justify-between gap-4"
                          >
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-50 dark:border-slate-850 pb-2">
                              <div>
                                <h4 className="font-bold text-sm text-slate-855 dark:text-slate-200">{ticket.problemType}</h4>
                                <p className="text-[10px] text-slate-400 mt-0.5">Submitted: {new Date(ticket.createdAt).toLocaleDateString()}</p>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold border uppercase ${
                                ticket.status === 'COMPLETED' 
                                  ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100'
                                  : ticket.status === 'IN_PROGRESS' || ticket.status === 'ASSIGNED'
                                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-100'
                                  : 'text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                              }`}>
                                {ticket.status}
                              </span>
                            </div>
                            
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                              {ticket.description}
                            </p>

                            <div className="text-[10px] font-bold text-slate-400 flex justify-between items-center">
                              <span>Preferred date: {new Date(ticket.preferredDate).toLocaleDateString()}</span>
                              {ticket.technicianNotes && (
                                <span className="text-sky-500">Tech notes added</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Notification Center</h2>
                    <p className="text-xs text-slate-500 mt-1">Real-time alerts regarding your purification systems, installations, and warranty status updates.</p>
                  </div>
                  
                  {notifications.filter(n => !n.isRead).length > 0 && (
                    <button
                      onClick={handleMarkAllAsRead}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-655 dark:text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm shrink-0"
                    >
                      Mark All as Read
                    </button>
                  )}
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap gap-2 pb-2">
                  {(['ALL', 'UNREAD', 'ORDER', 'INSTALLATION', 'WARRANTY', 'AMC'] as const).map((filter) => {
                    const count = filter === 'ALL' 
                      ? notifications.length 
                      : filter === 'UNREAD' 
                      ? notifications.filter(n => !n.isRead).length 
                      : notifications.filter(n => n.type === filter).length;

                    return (
                      <button
                        key={filter}
                        onClick={() => setNotifFilter(filter)}
                        className={`px-3.5 py-1.5 rounded-xl border text-[10px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                          notifFilter === filter
                            ? 'bg-sky-500 text-white border-sky-500 shadow-md shadow-sky-500/10'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                        }`}
                      >
                        {filter === 'ALL' ? 'All' : filter === 'UNREAD' ? 'Unread' : filter} ({count})
                      </button>
                    );
                  })}
                </div>

                {/* Notifications List */}
                {notifications.filter(notif => {
                  if (notifFilter === 'ALL') return true;
                  if (notifFilter === 'UNREAD') return !notif.isRead;
                  return notif.type === notifFilter;
                }).length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl p-8 max-w-lg mx-auto">
                    <span className="text-4xl text-slate-300">🔔</span>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white mt-4">No notifications yet</h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-2 leading-relaxed">
                      Updates about enquiries, orders, installation schedules, and warranty activities will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {notifications
                      .filter(notif => {
                        if (notifFilter === 'ALL') return true;
                        if (notifFilter === 'UNREAD') return !notif.isRead;
                        return notif.type === notifFilter;
                      })
                      .map((notif) => {
                        const getBadgeStyle = (type: string) => {
                          switch (type) {
                            case 'ORDER': return 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900';
                            case 'INSTALLATION': return 'text-purple-500 bg-purple-50 dark:bg-purple-955/20 border-purple-100 dark:border-purple-950/40';
                            case 'WARRANTY': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 border-emerald-100 dark:border-emerald-950/40';
                            case 'AMC': return 'text-amber-500 bg-amber-50 dark:bg-amber-955/20 border-amber-100 dark:border-amber-950/40';
                            case 'ENQUIRY':
                            case 'QUOTATION': return 'text-sky-500 bg-sky-50 dark:bg-sky-955/20 border-sky-100 dark:border-sky-950/40';
                            default: return 'text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800';
                          }
                        };

                        return (
                          <div 
                            key={notif.id} 
                            onClick={() => !notif.isRead && handleMarkAsRead(notif.id)}
                            className={`p-5 border rounded-2xl flex items-start gap-4 transition-all text-left ${
                              !notif.isRead 
                                ? 'bg-sky-50/20 dark:bg-sky-950/5 border-sky-150 dark:border-sky-900 cursor-pointer hover:bg-sky-50/30' 
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-850'
                            }`}
                          >
                            <div className={`p-2.5 rounded-xl mt-0.5 shrink-0 border ${getBadgeStyle(notif.type)}`}>
                              <Bell className="h-4.5 w-4.5" />
                            </div>
                            
                            <div className="flex-1 space-y-1.5 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                <div className="flex items-center gap-2">
                                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{notif.title}</h4>
                                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase border ${getBadgeStyle(notif.type)}`}>
                                    {notif.type}
                                  </span>
                                </div>
                                <span className="text-slate-400 dark:text-slate-500 text-[10px] font-medium">
                                  {notif.sentAt ? new Date(notif.sentAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Just now'}
                                </span>
                              </div>
                              
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                                {notif.message}
                              </p>
                              
                              <div className="flex items-center gap-2 pt-1">
                                {!notif.isRead ? (
                                  <span className="flex items-center gap-1 text-[9px] text-sky-500 font-extrabold tracking-wider uppercase bg-sky-50 dark:bg-sky-950/20 px-2 py-0.5 rounded-md border border-sky-100 dark:border-sky-900 animate-pulse">
                                    ● New Alert
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-[9px] text-slate-400 dark:text-slate-500 font-extrabold tracking-wider uppercase bg-slate-55 dark:bg-slate-950 px-2 py-0.5 rounded-md border border-slate-100 dark:border-slate-850">
                                    ✓ Read
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: MY ORDERS & ENQUIRIES */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">My Orders & Quotations</h2>
                  <p className="text-xs text-slate-500 mt-1">Track your purification system quotation pipeline and installation statuses.</p>
                </div>

                {[...orders.map(o => ({ ...o, isOrder: true })), ...unconfirmedEnquiries.map(e => ({ ...e, isOrder: false }))]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).length === 0 ? (
                  <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-3xl">
                    <span className="text-4xl text-slate-300">📋</span>
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white mt-4">No active orders or enquiries</h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">Explore our product catalog to request quotes or register purchases.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {[...orders.map(o => ({ ...o, isOrder: true })), ...unconfirmedEnquiries.map(e => ({ ...e, isOrder: false }))]
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .map((item) => {
                        const stages = [
                          { id: 'ENQUIRY_RECEIVED', label: 'Enquiry Received' },
                          { id: 'CONTACTED', label: 'Contacted' },
                          { id: 'QUOTATION_SENT', label: 'Quotation Sent' },
                          { id: 'ORDER_CONFIRMED', label: 'Order Confirmed' },
                          { id: 'INSTALLATION_SCHEDULED', label: 'Installation Scheduled' },
                          { id: 'INSTALLATION_COMPLETED', label: 'Installation Completed' },
                          { id: 'WARRANTY_ACTIVATED', label: 'Warranty Activated' }
                        ];
                        const currentIndex = stages.findIndex(s => s.id === item.status);
                        
                        const getStatusFriendlyName = (status: string) => {
                          switch (status) {
                            case 'ENQUIRY_RECEIVED': return 'Enquiry Received';
                            case 'CONTACTED': return 'Contacted';
                            case 'QUOTATION_SENT': return 'Quotation Sent';
                            case 'ORDER_CONFIRMED': return 'Order Confirmed';
                            case 'INSTALLATION_SCHEDULED': return 'Installation Scheduled';
                            case 'INSTALLATION_COMPLETED': return 'Installation Completed';
                            case 'WARRANTY_ACTIVATED': return 'Warranty Activated';
                            case 'REJECTED': return 'Cancelled / Rejected';
                            default: return status.replace(/_/g, ' ');
                          }
                        };

                        const getStatusBadgeStyle = (status: string) => {
                          switch (status) {
                            case 'ENQUIRY_RECEIVED': return 'text-sky-500 bg-sky-50 dark:bg-sky-955/20 border-sky-100 dark:border-sky-950/40';
                            case 'CONTACTED': return 'text-purple-500 bg-purple-50 dark:bg-purple-955/20 border-purple-100 dark:border-purple-950/40';
                            case 'QUOTATION_SENT': return 'text-indigo-505 bg-indigo-50 dark:bg-indigo-955/20 border-indigo-100 dark:border-indigo-950/40';
                            case 'ORDER_CONFIRMED': return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-955/20 border-yellow-105 dark:border-yellow-950/40';
                            case 'INSTALLATION_SCHEDULED': return 'text-blue-500 bg-blue-50 dark:bg-blue-955/20 border-blue-105 dark:border-blue-950/40';
                            case 'INSTALLATION_COMPLETED': return 'text-amber-500 bg-amber-50 dark:bg-amber-955/20 border-amber-105 dark:border-amber-950/40';
                            case 'WARRANTY_ACTIVATED': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-955/20 border-emerald-100 dark:border-emerald-950/40';
                            case 'REJECTED': return 'text-rose-500 bg-rose-50 dark:bg-rose-955/20 border-rose-100 dark:border-rose-950/40';
                            default: return 'text-slate-500 bg-slate-50 border-slate-100';
                          }
                        };

                        return (
                          <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-6">
                            {/* Card Header */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-855 pb-4">
                              <div>
                                <h3 className="font-bold text-sm text-slate-850 dark:text-white">
                                  {item.isOrder ? 'Confirmed Order' : 'Quotation Proposal'}
                                </h3>
                                <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                                  Reference ID: <span className="font-mono uppercase">{item.id}</span> • Date: {new Date(item.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold border uppercase ${getStatusBadgeStyle(item.status)}`}>
                                  {getStatusFriendlyName(item.status)}
                                </span>
                              </div>
                            </div>

                            {/* Visual Progress Stepper */}
                            <div className="w-full py-2">
                              {item.status === 'REJECTED' ? (
                                <div className="flex items-center gap-3 p-4 bg-rose-50 dark:bg-rose-955/10 border border-rose-100 dark:border-rose-950/50 rounded-2xl text-rose-600 dark:text-rose-400">
                                  <AlertTriangle className="h-5 w-5 shrink-0 animate-bounce" />
                                  <div>
                                    <p className="font-bold text-xs">Quotation Request Cancelled</p>
                                    <p className="text-[10px] text-slate-400 mt-0.5 font-medium">This transaction was rejected or cancelled. Please contact service support if this is an error.</p>
                                  </div>
                                </div>
                              ) : (
                                <div>
                                  {/* Desktop timeline */}
                                  <div className="hidden md:flex items-center justify-between relative w-full px-6 py-4">
                                    <div className="absolute top-1/2 left-10 right-10 h-0.5 bg-slate-200 dark:bg-slate-800 -translate-y-1/2 z-0" />
                                    <div 
                                      className="absolute top-1/2 left-10 h-0.5 bg-sky-500 -translate-y-1/2 z-0 transition-all duration-500" 
                                      style={{ width: `${currentIndex >= 0 ? (currentIndex / (stages.length - 1)) * 94 : 0}%` }}
                                    />
                                    
                                    {stages.map((stage, idx) => {
                                      const isCompleted = idx <= currentIndex;
                                      const isActive = idx === currentIndex;
                                      return (
                                        <div key={stage.id} className="flex flex-col items-center z-10 w-24 text-center">
                                          <div 
                                            className={`w-7.5 h-7.5 rounded-full flex items-center justify-center font-bold text-[10px] border-2 transition-all ${
                                              isCompleted 
                                                ? 'bg-sky-500 border-sky-500 text-white shadow-md shadow-sky-500/20' 
                                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-805 text-slate-400 dark:text-slate-650'
                                            } ${isActive ? 'ring-4 ring-sky-500/20 scale-110' : ''}`}
                                          >
                                            {isCompleted ? (
                                              <Check className="h-3.5 w-3.5" />
                                            ) : (
                                              idx + 1
                                            )}
                                          </div>
                                          <span className={`text-[9px] font-bold mt-2 leading-tight block ${
                                            isActive ? 'text-sky-500 font-extrabold' : isCompleted ? 'text-slate-700 dark:text-slate-350' : 'text-slate-400'
                                          }`}>
                                            {stage.label}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  {/* Mobile progress tracker */}
                                  <div className="md:hidden space-y-2">
                                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                                      <span>Current Status Progress</span>
                                      <span className="text-sky-500 uppercase">{currentIndex + 1} of 7: {stages[currentIndex]?.label}</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                      <div className="h-full bg-sky-500 rounded-full" style={{ width: `${((currentIndex + 1) / stages.length) * 100}%` }} />
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Itemized purifiers list */}
                            <div className="border-t border-slate-100 dark:border-slate-850 pt-4 mt-2">
                              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Itemized Purifiers Selection</h4>
                              <div className="space-y-3">
                                {item.isOrder ? (
                                  (item.orderItems || []).map((orderItem: any) => (
                                    <div key={orderItem.id} className="flex items-center justify-between text-xs font-semibold">
                                      <div className="flex items-center gap-2">
                                        <span className="text-lg">🚰</span>
                                        <div>
                                          <span className="text-slate-800 dark:text-white block">{orderItem.product?.name || 'Purification System'}</span>
                                          <span className="text-[10px] text-slate-400 block font-normal">{orderItem.product?.category || 'Water Purifier'}</span>
                                        </div>
                                      </div>
                                      <div className="text-right text-slate-500 dark:text-slate-400">
                                        <span>Qty: {orderItem.quantity}</span>
                                        <span className="ml-4 font-bold text-slate-800 dark:text-white">₹{orderItem.price.toLocaleString()}</span>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  (item.products as any[] || []).map((prod: any, idx: number) => (
                                    <div key={idx} className="flex items-center justify-between text-xs font-semibold">
                                      <div className="flex items-center gap-2">
                                        <span className="text-lg">🚰</span>
                                        <div>
                                          <span className="text-slate-800 dark:text-white block">{prod.name}</span>
                                          <span className="text-[10px] text-slate-400 block font-normal">{prod.category || 'Water Purifier'}</span>
                                        </div>
                                      </div>
                                      <div className="text-right text-slate-500 dark:text-slate-400">
                                        <span>Qty: {prod.quantity || 1}</span>
                                        <span className="ml-4 font-bold text-slate-800 dark:text-white">₹{(parseFloat(prod.price) || 0).toLocaleString()}</span>
                                      </div>
                                    </div>
                                  ))
                                )}
                              </div>

                              <div className="flex justify-between items-center mt-3 pt-3 border-t border-dashed border-slate-100 dark:border-slate-850 text-xs">
                                <span className="text-slate-400 font-bold uppercase tracking-wider text-[9px]">Total Amount</span>
                                <span className="text-base font-black text-slate-850 dark:text-white">₹{item.totalAmount.toLocaleString()}</span>
                              </div>
                            </div>

                            {/* Shipping/Installation destination and Tech updates */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-850 pt-4 text-[11px] font-semibold text-slate-650 dark:text-slate-355">
                              <div>
                                <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Installation Destination</span>
                                <span className="text-slate-800 dark:text-white block mt-0.5">{item.address}, {item.city}, {item.state}</span>
                              </div>

                              {/* Tech Assigned details if status is INSTALLATION_SCHEDULED */}
                              {item.isOrder && item.status === 'INSTALLATION_SCHEDULED' && item.warranty?.services?.[0] && (
                                <div className="p-3 bg-sky-50/20 dark:bg-slate-900/30 border border-sky-100/50 dark:border-slate-800 rounded-2xl">
                                  <span className="text-sky-500 dark:text-sky-400 block text-[9px] uppercase tracking-wider font-extrabold">Assigned Installation Job</span>
                                  <div className="flex flex-col mt-1 space-y-0.5">
                                    <span className="text-slate-855 dark:text-white font-bold font-sans">
                                      👤 {item.warranty?.services?.[0]?.technician?.name || 'Assigned Technician'}
                                    </span>
                                    {item.warranty?.services?.[0]?.technician?.phone && (
                                      <span className="text-sky-500 text-[10px]">
                                        📞 {item.warranty?.services?.[0]?.technician?.phone}
                                      </span>
                                    )}
                                    {item.warranty?.services?.[0]?.scheduledDate && (
                                      <span className="text-[10px] text-slate-450 dark:text-slate-500 font-medium">
                                        Appointment: {new Date(item.warranty?.services?.[0]?.scheduledDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Installation Completed detail */}
                              {item.isOrder && item.status === 'INSTALLATION_COMPLETED' && (
                                <div className="p-3 bg-emerald-50/20 dark:bg-slate-900/30 border border-emerald-100/50 dark:border-slate-800 rounded-2xl">
                                  <span className="text-emerald-500 block text-[9px] uppercase tracking-wider font-extrabold">Installation Status</span>
                                  <span className="text-emerald-500 font-bold block mt-1">✓ Installation job completed successfully</span>
                                  {item.warranty?.services?.[0]?.technicianNotes && (
                                    <span className="text-[10px] text-slate-400 dark:text-slate-555 font-medium mt-1 block italic font-sans">
                                      Note: "{item.warranty?.services?.[0]?.technicianNotes}"
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* Warranty Activated details */}
                              {item.isOrder && item.status === 'WARRANTY_ACTIVATED' && item.warranty && (
                                <div className="p-3 bg-emerald-50/20 dark:bg-slate-900/30 border border-emerald-100/50 dark:border-slate-805 rounded-2xl flex flex-col justify-between">
                                  <div>
                                    <span className="text-emerald-500 block text-[9px] uppercase tracking-wider font-extrabold">Warranty Activation Details</span>
                                    <span className="text-emerald-500 font-bold block mt-1">✓ Active Hardware Protection</span>
                                    <span className="text-[10px] text-slate-450 dark:text-slate-555 font-medium mt-0.5 block">
                                      Code: <span className="font-mono uppercase font-bold text-slate-800 dark:text-white">{item.warranty.verificationCode}</span>
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => openCertModal(item.warranty)}
                                    className="w-full mt-2 text-center py-1.5 border border-sky-205 dark:border-sky-900 hover:bg-sky-50 dark:hover:bg-sky-955/20 text-sky-505 dark:text-sky-400 text-[10px] font-bold rounded-lg cursor-pointer"
                                  >
                                    View Warranty Certificate
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}

            {/* TAB: PROFILE */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Profile Settings</h2>
                  <p className="text-xs text-slate-500 mt-1">Manage credentials and contact phone numbers for service updates.</p>
                </div>

                <form onSubmit={handleUpdateProfile} className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-855 p-6 rounded-3xl shadow-sm max-w-xl text-xs font-semibold text-slate-650 dark:text-slate-355 space-y-4">
                  {profileSuccess && (
                    <div className="p-3 bg-emerald-55/20 dark:bg-emerald-955/20 border border-emerald-100 dark:border-emerald-950/40 rounded-xl text-emerald-500 text-xs">
                      ✓ Profile details updated successfully!
                    </div>
                  )}
                  {profileError && (
                    <div className="p-3 bg-red-50 dark:bg-red-955/20 border border-red-100 dark:border-red-950/40 rounded-xl text-red-550 text-xs">
                      ✗ {profileError}
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="profileName" className="text-slate-400 text-[10px] uppercase font-bold">Client Name</label>
                    <input 
                      type="text" 
                      id="profileName"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      required
                      placeholder="Enter your name"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white rounded-xl"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-slate-400 text-[10px] uppercase font-bold">Email Address</span>
                      <span className="text-slate-800 dark:text-slate-300 font-medium px-3 py-2 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-850/50 block leading-relaxed">{user.email}</span>
                      <span className="text-[9px] text-slate-400 font-normal">Managed via Google account.</span>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="profilePhone" className="text-slate-400 text-[10px] uppercase font-bold">WhatsApp Number</label>
                      <input 
                        type="tel" 
                        id="profilePhone"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="e.g. +919876543210"
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white rounded-xl"
                      />
                      <span className="text-[9px] text-slate-400 font-normal">Required for delivery and warranty updates.</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                    <button 
                      type="submit"
                      disabled={profileUpdating}
                      className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-sm cursor-pointer disabled:opacity-50 transition-all font-bold"
                    >
                      {profileUpdating ? 'Updating Details...' : 'Update Profile'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </main>

      {/* 3. Certificate Modal */}
      {showCertModal && selectedWarranty && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full flex flex-col shadow-2xl overflow-hidden max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <span className="font-bold text-slate-800 dark:text-white">Warranty Certificate Viewer</span>
              <button
                onClick={() => setShowCertModal(false)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable wrapper */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-100/50 dark:bg-slate-950/20">
              
              {/* Certificate Container (Rendered to PDF/Canvas) */}
              <div 
                ref={certificateRef}
                className="bg-white text-slate-900 p-8 sm:p-12 border-8 border-double border-sky-600/30 rounded-2xl shadow-inner max-w-xl mx-auto space-y-8 relative overflow-hidden"
                style={{ fontFamily: 'var(--font-sans)', minHeight: '620px' }}
              >
                {/* Background watermarks */}
                <div className="absolute inset-0 bg-[radial-gradient(#0ea5e9_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03] pointer-events-none" />

                {/* Cert Header */}
                <div className="text-center space-y-2.5 relative">
                  <span className="text-sky-500 font-extrabold text-2xl tracking-wide flex items-center justify-center gap-1.5 uppercase">
                    AquaCare Pro
                  </span>
                  <div className="w-16 h-0.5 bg-sky-500 mx-auto rounded-full" />
                  <h2 className="text-slate-800 font-bold text-lg uppercase tracking-widest pt-2">Warranty Certificate</h2>
                  <p className="text-[10px] text-slate-400 italic">This document certifies the hardware coverage of the purification system listed below.</p>
                </div>

                {/* Details Section */}
                <div className="space-y-6 pt-4 text-xs font-semibold relative">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Certificate Number</span>
                      <span className="font-mono text-slate-800 uppercase text-sm font-extrabold tracking-wide">{selectedWarranty.verificationCode}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Product Model</span>
                      <span className="text-slate-800 text-sm">{selectedWarranty.product.name}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Purchased By</span>
                      <span className="text-slate-800">{user.name}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Client Contact</span>
                      <span className="text-slate-800">{user.phone || user.email}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Coverage Activated</span>
                      <span className="text-slate-800">{new Date(selectedWarranty.startDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Coverage Expiry</span>
                      <span className="text-slate-800">{new Date(selectedWarranty.endDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                    </div>
                  </div>
                </div>

                {/* Bottom QR and Signature */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-6 pt-6 border-t border-slate-100 relative">
                  
                  {/* QR block */}
                  <div className="flex items-center gap-3">
                    <div className="border border-slate-150 p-2 bg-slate-50 rounded-lg shrink-0">
                      <QRCodeSVG 
                        value={`${typeof window !== 'undefined' ? window.location.origin : ''}/verify-warranty/${selectedWarranty.verificationCode}`}
                        size={60}
                      />
                    </div>
                    <div className="text-[9px] text-slate-400 leading-normal max-w-[150px]">
                      Scan QR code with a mobile camera to check real-time schedule statuses.
                    </div>
                  </div>

                  {/* Signature block */}
                  <div className="text-center sm:text-right space-y-1">
                    <div className="italic font-bold text-sky-600 text-sm pr-2 select-none">AquaCare Desk</div>
                    <div className="w-28 h-0.5 bg-slate-300 mx-auto sm:ml-auto" />
                    <p className="text-[8px] text-slate-400 uppercase tracking-widest">Authorized Signatory</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-55/50 dark:bg-slate-900/50 flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowCertModal(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-350 font-bold rounded-xl transition-all cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={downloadCertificatePDF}
                disabled={generatingPdf}
                className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:bg-slate-300"
              >
                <Download className="h-4 w-4" />
                {generatingPdf ? 'Generating PDF...' : 'Download Certificate PDF'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
