'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, ShoppingBag, Users, HelpCircle, ShieldCheck, 
  Wrench, Bell, BarChart3, Settings, Calendar, LogOut, 
  Plus, Search, Edit3, Trash2, CheckCircle2, ChevronRight, 
  ArrowRight, ShieldAlert, Sparkles, Scale, Info, Check, X, ClipboardCheck, ArrowUpDown,
  Upload, AlertCircle, Menu
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Legend, Cell, PieChart, Pie
} from 'recharts';

export default function AdminDashboard() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();

  // Tab state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Database lists
  const [stats, setStats] = useState<any>({});
  const [logs, setLogs] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [technicians, setTechnicians] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [warranties, setWarranties] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);

  // User Management sub-tab & modal states
  const [selectedUserRoleTab, setSelectedUserRoleTab] = useState<'CUSTOMER' | 'TECHNICIAN' | 'ADMIN'>('CUSTOMER');
  const [showUserModal, setShowUserModal] = useState(false);
  const [userSubmitting, setUserSubmitting] = useState(false);
  const [userError, setUserError] = useState('');
  const [editUserId, setEditUserId] = useState<string | null>(null);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'TECHNICIAN'
  });

  // Chart data
  const [monthlySales, setMonthlySales] = useState<any[]>([]);
  const [categoryDistribution, setCategoryDistribution] = useState<any[]>([]);
  const [productPerformance, setProductPerformance] = useState<any[]>([]);

  // Form states - Add Product
  const [showProductModal, setShowProductModal] = useState(false);
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'RO Purifiers',
    features: '',
    warrantyMonths: '12',
    capacity: '10L',
    technology: 'RO + UV',
    stages: '8 Stages',
    dimensions: '',
    weight: '',
    flowRate: '',
    sourceWater: ''
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  // Pipeline modal / details states
  const [selectedEnquiry, setSelectedEnquiry] = useState<any>(null);
  const [showPipelineModal, setShowPipelineModal] = useState(false);
  const [pipelineStatus, setPipelineStatus] = useState('');
  const [assignTechId, setAssignTechId] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');

  // Warranty extension modal
  const [selectedWarranty, setSelectedWarranty] = useState<any>(null);
  const [showWarrantyModal, setShowWarrantyModal] = useState(false);
  const [extendMonths, setExtendMonths] = useState('12');

  const [runningCron, setRunningCron] = useState(false);

  // Route protection
  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'ADMIN')) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  // Load Admin reports and data
  const loadDashboardData = async () => {
    if (!user || user.role !== 'ADMIN') return;
    setLoading(true);
    try {
      // 1. Fetch Reports & Graphs
      const repRes = await fetch('/api/admin/reports');
      if (repRes.ok) {
        const repData = await repRes.json();
        setStats(repData.stats || {});
        setLogs(repData.recentLogs || []);
        setMonthlySales(repData.monthlyEnquiries || []);
        setCategoryDistribution(repData.categoryDistribution || []);
        setProductPerformance(repData.productPerformance || []);
      }

      // 2. Fetch Products
      const prodRes = await fetch('/api/products');
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      }

      // 3. Fetch Customers, Technicians & Admins
      const custRes = await fetch('/api/admin/users?role=CUSTOMER');
      if (custRes.ok) {
        const custData = await custRes.json();
        setCustomers(custData.users || []);
      }

      const techRes = await fetch('/api/admin/users?role=TECHNICIAN');
      if (techRes.ok) {
        const techData = await techRes.json();
        setTechnicians(techData.users || []);
      }

      const adminRes = await fetch('/api/admin/users?role=ADMIN');
      if (adminRes.ok) {
        const adminData = await adminRes.json();
        setAdmins(adminData.users || []);
      }

      // 4. Fetch Enquiries
      const enqRes = await fetch('/api/enquiries');
      if (enqRes.ok) {
        const enqData = await enqRes.json();
        setEnquiries(enqData.enquiries || []);
      }

      // 5. Fetch Warranties
      const warRes = await fetch('/api/warranties');
      if (warRes.ok) {
        const warData = await warRes.json();
        setWarranties(warData.warranties || []);
      }

      // 6. Fetch Services
      const srvRes = await fetch('/api/services');
      if (srvRes.ok) {
        const srvData = await srvRes.json();
        setServices(srvData.services || []);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      loadDashboardData();
    }
  }, [user]);

  if (authLoading || !user || user.role !== 'ADMIN') {
    return (
      <div className="flex-grow flex items-center justify-center py-32 space-y-4">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading Enterprise Dashboard...</p>
      </div>
    );
  }

  // Image Upload Handlers
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    Array.from(files).forEach((file) => {
      if (file.size > 2 * 1024 * 1024) {
        alert(`File ${file.name} exceeds 2MB limit. Please upload smaller images.`);
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = (url: string) => {
    if (!url.trim()) return;
    setUploadedImages((prev) => [...prev, url.trim()]);
  };

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    
    Array.from(items).forEach((item) => {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          if (file.size > 2 * 1024 * 1024) {
            alert(`Pasted image exceeds 2MB limit.`);
            return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              setUploadedImages((prev) => [...prev, reader.result as string]);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    });
  };

  // Handle Product CRUD
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const featuresArray = prodForm.features.split(',').map(f => f.trim()).filter(f => f);
    const specificationsObj = {
      capacity: prodForm.capacity,
      technology: prodForm.technology,
      stages: prodForm.stages,
      warranty: `${prodForm.warrantyMonths} Months`,
      dimensions: prodForm.dimensions || 'N/A',
      weight: prodForm.weight || 'N/A',
      flowRate: prodForm.flowRate || 'N/A',
      sourceWater: prodForm.sourceWater || 'N/A'
    };

    const payload = {
      name: prodForm.name,
      description: prodForm.description,
      price: prodForm.price,
      category: prodForm.category,
      features: featuresArray,
      warrantyMonths: prodForm.warrantyMonths,
      specifications: specificationsObj,
      images: uploadedImages.length > 0 ? uploadedImages : ['/placeholder-purifier.jpg']
    };

    try {
      let res;
      if (editProductId) {
        res = await fetch(`/api/products/${editProductId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        setShowProductModal(false);
        setEditProductId(null);
        setProdForm({
          name: '', description: '', price: '', category: 'RO Purifiers', features: '', warrantyMonths: '12',
          capacity: '10L', technology: 'RO + UV', stages: '8 Stages', dimensions: '', weight: '', flowRate: '', sourceWater: ''
        });
        setUploadedImages([]);
        loadDashboardData();
      } else {
        alert('Failed to save product details.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditProduct = (prod: any) => {
    setEditProductId(prod.id);
    setProdForm({
      name: prod.name,
      description: prod.description,
      price: prod.price.toString(),
      category: prod.category,
      features: prod.features.join(', '),
      warrantyMonths: prod.warrantyMonths.toString(),
      capacity: prod.specifications.capacity || '10L',
      technology: prod.specifications.technology || 'RO + UV',
      stages: prod.specifications.stages || '8 Stages',
      dimensions: prod.specifications.dimensions || '',
      weight: prod.specifications.weight || '',
      flowRate: prod.specifications.flowRate || '',
      sourceWater: prod.specifications.sourceWater || ''
    });
    setUploadedImages(prod.images || []);
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!confirm('Are you sure you want to delete this purifier?')) return;
    try {
      const res = await fetch(`/api/products/${prodId}`, { method: 'DELETE' });
      if (res.ok) {
        loadDashboardData();
      } else {
        alert('Failed to delete product.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunCronAlerts = async () => {
    setRunningCron(true);
    try {
      const res = await fetch('/api/admin/run-notifications-cron', {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        alert(`Auto-Reminder Scanner complete!\n\n- Warranty Expiry Alerts Generated: ${data.stats.warrantyAlertsSent}\n- Service Reminders Generated: ${data.stats.serviceAlertsSent}\n\nCheck the System Activity Feed below or log into customer files to see them!`);
        loadDashboardData();
      } else {
        alert('Failed to execute scanner.');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while running reminders scan.');
    } finally {
      setRunningCron(false);
    }
  };

  // Pipeline board action
  const handleOpenPipeline = (enq: any) => {
    setSelectedEnquiry(enq);
    setPipelineStatus(enq.status);
    setAssignTechId(enq.userId || ''); // default
    setShowPipelineModal(true);
  };

  const handleUpdatePipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    try {
      const res = await fetch(`/api/enquiries/${selectedEnquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: pipelineStatus,
          technicianId: assignTechId || undefined,
          scheduledDate: scheduleDate || undefined
        })
      });

      if (res.ok) {
        setShowPipelineModal(false);
        setSelectedEnquiry(null);
        setAssignTechId('');
        setScheduleDate('');
        loadDashboardData();
      } else {
        alert('Failed to update enquiry status workflow');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Warranty updates
  const handleOpenWarranty = (war: any) => {
    setSelectedWarranty(war);
    setExtendMonths('12');
    setShowWarrantyModal(true);
  };

  const handleUpdateWarranty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWarranty) return;

    try {
      const res = await fetch(`/api/warranties/${selectedWarranty.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          extendMonths: extendMonths
        })
      });

      if (res.ok) {
        setShowWarrantyModal(false);
        setSelectedWarranty(null);
        loadDashboardData();
      } else {
        alert('Failed to extend warranty duration');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleManualExpireWarranty = async (war: any) => {
    if (!confirm('Are you sure you want to expire this warranty?')) return;
    try {
      const res = await fetch(`/api/warranties/${war.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'EXPIRED' })
      });

      if (res.ok) {
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userForm.name || !userForm.email || !userForm.role) return;

    setUserSubmitting(true);
    setUserError('');

    try {
      const url = editUserId ? `/api/admin/users/${editUserId}` : '/api/admin/users';
      const method = editUserId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userForm.name.trim(),
          email: userForm.email.trim().toLowerCase(),
          phone: userForm.phone ? userForm.phone.trim() : null,
          role: userForm.role
        })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setShowUserModal(false);
        setEditUserId(null);
        setUserForm({
          name: '',
          email: '',
          phone: '',
          role: 'TECHNICIAN'
        });
        loadDashboardData();
      } else {
        setUserError(data.error || `Failed to ${editUserId ? 'update' : 'add'} user account.`);
      }
    } catch (err) {
      setUserError('Network error. Please try again.');
    } finally {
      setUserSubmitting(false);
    }
  };

  const handleEditUser = (cust: any) => {
    setEditUserId(cust.id);
    setUserForm({
      name: cust.name,
      email: cust.email,
      phone: cust.phone || '',
      role: cust.role
    });
    setUserError('');
    setShowUserModal(true);
  };

  const handleDeleteUser = async (cust: any) => {
    if (!confirm(`Are you sure you want to delete ${cust.name} (${cust.role})?`)) return;
    try {
      const res = await fetch(`/api/admin/users/${cust.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        loadDashboardData();
      } else {
        alert(data.error || 'Failed to delete user account.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error. Please try again.');
    }
  };

  // Build the Service Calendar events grid mapping
  const renderCalendarMonth = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    // Days in current month
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Map service appointments to calendar days
    const dayCells = [];
    // Spacers for first week
    for (let i = 0; i < firstDay; i++) {
      dayCells.push(<div key={`empty-${i}`} className="h-28 border border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      
      // Filter services/warranties for this day
      const dayServices = services.filter((s) => {
        const d = new Date(s.scheduledDate);
        return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
      });

      const dayExpirations = warranties.filter((w) => {
        const d = new Date(w.endDate);
        return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
      });

      dayCells.push(
        <div 
          key={`day-${day}`} 
          className="h-28 border border-slate-100 dark:border-slate-800 p-2 overflow-y-auto bg-white dark:bg-slate-950 flex flex-col justify-between"
        >
          <span className="font-bold text-xs text-slate-400 block">{day}</span>
          
          <div className="space-y-1 mt-1 flex-1 overflow-y-auto">
            {dayServices.map((s) => (
              <div 
                key={s.id} 
                className={`text-[9px] font-semibold px-1 py-0.5 rounded truncate ${
                  s.type === 'INSTALLATION' 
                    ? 'bg-sky-50 dark:bg-sky-950/20 text-sky-500 border border-sky-100 dark:border-sky-950' 
                    : 'bg-purple-50 dark:bg-purple-950/20 text-purple-500 border border-purple-100'
                }`}
                title={`${s.type}: ${s.customer?.name || 'Purifier Setup'}`}
              >
                {s.type === 'INSTALLATION' ? '🔧 Install' : '🚰 Service'}
              </div>
            ))}

            {dayExpirations.map((w) => (
              <div 
                key={w.id} 
                className="text-[9px] font-bold px-1 py-0.5 rounded truncate bg-red-50 dark:bg-red-950/20 text-red-500 border border-red-105"
                title={`Expiry: ${w.product.name}`}
              >
                🛡️ Expire
              </div>
            ))}
          </div>
        </div>
      );
    }

    return dayCells;
  };

  const getPipelineBadge = (status: string) => {
    switch (status) {
      case 'ENQUIRY_RECEIVED': return 'text-sky-500 bg-sky-50 dark:bg-sky-950/20 border-sky-100';
      case 'CONTACTED': return 'text-purple-500 bg-purple-50 dark:bg-purple-950/20 border-purple-100';
      case 'QUOTATION_SENT': return 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20 border-indigo-100';
      case 'ORDER_CONFIRMED': return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-100';
      case 'INSTALLATION_SCHEDULED': return 'text-blue-500 bg-blue-50 dark:bg-blue-950/20 border-blue-105';
      case 'INSTALLATION_COMPLETED': return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-100';
      case 'WARRANTY_ACTIVATED': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-100';
    }
  };

  const sidebarLinks = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', name: 'Products Catalog', icon: ShoppingBag },
    { id: 'enquiries', name: 'Enquiry Pipeline', icon: HelpCircle },
    { id: 'customers', name: 'Customer Explorer', icon: Users },
    { id: 'warranties', name: 'Active Warranties', icon: ShieldCheck },
    { id: 'services', name: 'Service Schedules', icon: ClipboardCheck },
    { id: 'calendar', name: 'Calendar Scheduler', icon: Calendar },
    { id: 'reports', name: 'Reports & Feed', icon: BarChart3 }
  ];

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
          <span className="font-black text-slate-800 dark:text-white text-sm">Admin Menu</span>
          <button 
            onClick={() => setMobileSidebarOpen(false)} 
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-605 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 mb-6">
          <div className="w-10 h-10 rounded-full bg-sky-100 dark:bg-sky-955 text-sky-500 flex items-center justify-center font-bold text-sm">
            {user.name.substring(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{user.name}</p>
            <p className="text-[10px] text-sky-500 font-extrabold uppercase tracking-wider">Store Administrator</p>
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
                {link.name}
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
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-955/10 text-xs font-semibold mt-auto cursor-pointer"
        >
          <LogOut className="h-4.5 w-4.5" />
          Sign Out
        </button>
      </aside>

      {/* 2. Main content */}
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
            {/* TAB: DASHBOARD OVERVIEW */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Heading */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Enterprise Overview</h2>
                    <p className="text-xs text-slate-500">Pipeline logs, growth graphs, and product catalog counts.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleRunCronAlerts}
                      disabled={runningCron}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-955/20 dark:hover:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-950 rounded-full text-[11px] font-bold cursor-pointer transition-all disabled:opacity-50"
                    >
                      {runningCron ? 'Scanning...' : 'Run Auto-Reminders Scan'}
                    </button>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 dark:bg-sky-955/20 text-sky-600 dark:text-sky-400 border border-sky-100 dark:border-sky-950 rounded-full text-xs font-semibold">
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      Live System Console
                    </div>
                  </div>
                </div>

                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Active Customers</span>
                      <p className="text-2xl font-extrabold text-slate-850 dark:text-white">{stats.totalCustomers || 0}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/20 text-sky-500">
                      <Users className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">New Quotation Requests</span>
                      <p className="text-2xl font-extrabold text-slate-850 dark:text-white">{stats.newEnquiries || 0}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-500">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Active Warranties</span>
                      <p className="text-2xl font-extrabold text-slate-850 dark:text-white">{stats.activeWarranties || 0}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="glass-card p-5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="space-y-1">
                      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Service Tickets Queue</span>
                      <p className="text-2xl font-extrabold text-slate-850 dark:text-white">{stats.activeRequests || 0}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-500">
                      <Wrench className="h-5 w-5" />
                    </div>
                  </div>
                </div>

                {/* Recharts Graphs */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Sales growth (Left 2/3) */}
                  <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Quote Enquiries Value (Last 6 Months)</h3>
                    <div className="h-72 w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={monthlySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                          <XAxis dataKey="month" tickLine={false} />
                          <YAxis tickLine={false} />
                          <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Total Value']} />
                          <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Category share (Right 1/3) */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4 flex flex-col justify-between">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Active Coverages by Type</h3>
                    
                    <div className="h-56 w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={categoryDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={70}
                            paddingAngle={3}
                            dataKey="activeWarranties"
                          >
                            {categoryDistribution.map((entry, index) => {
                              const colors = ['#0ea5e9', '#0284c7', '#38bdf8', '#22c55e'];
                              return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                            })}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-1.5 text-xs font-semibold text-slate-500">
                      {categoryDistribution.map((cat, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="truncate max-w-[150px]">{cat.name}</span>
                          <span className="text-slate-805 dark:text-white">{cat.activeWarranties} Actives</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent activity logs */}
                <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
                  <h3 className="font-bold text-sm text-slate-850 dark:text-white uppercase tracking-wider">System Activity Feed</h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-850 text-xs">
                    {logs.map((log) => (
                      <div key={log.id} className="py-3 flex justify-between gap-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800 dark:text-slate-200">{log.details}</p>
                          <p className="text-[10px] text-slate-400">Triggered by: {log.user?.name || 'Guest User'}</p>
                        </div>
                        <span className="text-slate-400 text-[10px] shrink-0 font-medium">
                          {new Date(log.createdAt).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PRODUCTS CRUD */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200 dark:border-slate-855 pb-5">
                  <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Product Management</h2>
                    <p className="text-xs text-slate-500 mt-1">Configure purifiers, specify categories, and establish warranty timelines.</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setEditProductId(null);
                      setProdForm({
                        name: '', description: '', price: '', category: 'RO Purifiers', features: '', warrantyMonths: '12',
                        capacity: '10L', technology: 'RO + UV', stages: '8 Stages', dimensions: '', weight: '', flowRate: '', sourceWater: ''
                      });
                      setUploadedImages([]);
                      setShowProductModal(true);
                    }}
                    className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.01]"
                  >
                    <Plus className="h-4.5 w-4.5" />
                    Add New Product
                  </button>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-3xl overflow-hidden shadow-sm text-xs">
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-[800px]">
                      <div className="grid grid-cols-12 bg-slate-50/50 dark:bg-slate-900/50 p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-wider">
                        <span className="col-span-4">Product Details</span>
                        <span className="col-span-2">Category</span>
                        <span className="col-span-2">Retail Price</span>
                        <span className="col-span-2">Warranty Cover</span>
                        <span className="col-span-2 text-right">Actions</span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {products.map((prod) => (
                          <div key={prod.id} className="grid grid-cols-12 p-4 items-center font-medium text-slate-700 dark:text-slate-300">
                            <div className="col-span-4 flex items-center gap-2">
                              <span className="text-slate-400 text-xl shrink-0">🚰</span>
                              <div className="min-w-0">
                                <span className="font-bold text-slate-855 dark:text-white block truncate">{prod.name}</span>
                                <span className="text-[10px] text-slate-400 truncate block max-w-xs">{prod.description}</span>
                              </div>
                            </div>
                            <span className="col-span-2">{prod.category}</span>
                            <span className="col-span-2 font-black text-slate-800 dark:text-white">₹{prod.price.toLocaleString()}</span>
                            <span className="col-span-2">{prod.warrantyMonths} Months</span>
                            <div className="col-span-2 flex justify-end gap-2">
                              <button
                                onClick={() => handleEditProduct(prod)}
                                className="p-1.5 border border-slate-200 dark:border-slate-850 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                                title="Edit specs"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="p-1.5 border border-slate-200 dark:border-slate-855 rounded-lg hover:bg-red-50 dark:hover:bg-red-955/20 text-red-500 cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: ENQUIRIES WORKFLOW PIPELINE */}
            {activeTab === 'enquiries' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Enquiries Workflow Board</h2>
                  <p className="text-xs text-slate-500 mt-1">Manage quotation pipelines and progress customers through delivery and warranty setup.</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-855 rounded-3xl overflow-hidden shadow-sm text-xs">
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-[800px]">
                      <div className="grid grid-cols-12 bg-slate-50/50 dark:bg-slate-900/50 p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-wider">
                        <span className="col-span-3">Customer</span>
                        <span className="col-span-3">Purifier selections</span>
                        <span className="col-span-2">Quote Sum</span>
                        <span className="col-span-3">Pipeline Status</span>
                        <span className="col-span-1 text-right">Details</span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {enquiries.map((enq) => {
                          const prodArray = enq.products as any[];
                          return (
                            <div key={enq.id} className="grid grid-cols-12 p-4 items-center font-medium text-slate-700 dark:text-slate-300">
                              <div className="col-span-3 min-w-0 pr-2">
                                <span className="font-bold text-slate-855 dark:text-white block truncate">{enq.name}</span>
                                <span className="text-[10px] text-slate-400 block truncate">{enq.phone} • {enq.city}</span>
                              </div>
                              
                              <div className="col-span-3 truncate pr-2">
                                {prodArray.map((p: any) => `${p.name} (x${p.quantity || 1})`).join(', ')}
                              </div>
                              
                              <span className="col-span-2 font-black text-slate-800 dark:text-white">₹{enq.totalAmount.toLocaleString()}</span>
                              
                              <div className="col-span-3">
                                <span className={`px-3 py-1 rounded-full text-[9px] font-extrabold border uppercase ${getPipelineBadge(enq.status)}`}>
                                  {enq.status.replace(/_/g, ' ')}
                                </span>
                              </div>

                              <div className="col-span-1 flex justify-end">
                                <button
                                  onClick={() => handleOpenPipeline(enq)}
                                  className="p-1.5 border border-slate-200 dark:border-slate-850 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-650 cursor-pointer"
                                  title="Update Status Pipeline"
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CUSTOMER EXPLORER / USER MANAGEMENT */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200 dark:border-slate-855 pb-5">
                  <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">User & Team Management</h2>
                    <p className="text-xs text-slate-500 mt-1">Manage platform users, pre-register administrators and technician Gmail accounts.</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setUserError('');
                      setEditUserId(null);
                      setUserForm({ name: '', email: '', phone: '', role: 'TECHNICIAN' });
                      setShowUserModal(true);
                    }}
                    className="px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 cursor-pointer transition-transform hover:scale-[1.01]"
                  >
                    <Plus className="h-4.5 w-4.5" />
                    Add Team Member / Admin
                  </button>
                </div>

                {/* Sub-tabs selector for user roles */}
                <div className="flex flex-wrap gap-2">
                  {(['CUSTOMER', 'TECHNICIAN', 'ADMIN'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setSelectedUserRoleTab(r)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        selectedUserRoleTab === r
                          ? 'bg-sky-500 border-sky-500 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-400'
                      }`}
                    >
                      {r === 'CUSTOMER' ? 'Customers' : r === 'TECHNICIAN' ? 'Field Technicians' : 'Administrators'} ({
                        r === 'CUSTOMER' ? customers.length : r === 'TECHNICIAN' ? technicians.length : admins.length
                      })
                    </button>
                  ))}
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-855 rounded-3xl overflow-hidden shadow-sm text-xs">
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-[800px]">
                      <div className="grid grid-cols-12 bg-slate-50/50 dark:bg-slate-900/50 p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-wider">
                        <span className="col-span-3">User Profile</span>
                        <span className="col-span-3">Email</span>
                        <span className="col-span-2">Contact</span>
                        <span className="col-span-2">System Role</span>
                        <span className="col-span-2 text-right font-bold text-slate-400 uppercase tracking-wider">Actions</span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {(selectedUserRoleTab === 'CUSTOMER' ? customers : selectedUserRoleTab === 'TECHNICIAN' ? technicians : admins).map((cust) => (
                          <div key={cust.id} className="grid grid-cols-12 p-4 items-center font-medium text-slate-700 dark:text-slate-300">
                            <div className="col-span-3 flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-955 text-slate-500 flex items-center justify-center font-bold">
                                {cust.name.substring(0, 1)}
                              </div>
                              <span className="font-bold text-slate-855 dark:text-white truncate">{cust.name}</span>
                            </div>
                            <span className="col-span-3 truncate pr-2">{cust.email}</span>
                            <span className="col-span-2">{cust.phone || 'N/A'}</span>
                            <span className="col-span-2 uppercase text-[10px] font-bold text-slate-450">{cust.role}</span>
                            <div className="col-span-2 flex justify-end gap-2">
                              <button
                                onClick={() => handleEditUser(cust)}
                                className="p-1.5 border border-slate-200 dark:border-slate-850 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                                title="Edit details"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(cust)}
                                className="p-1.5 border border-slate-200 dark:border-slate-855 rounded-lg hover:bg-red-50 dark:hover:bg-red-955/20 text-red-500 cursor-pointer"
                                title="Delete account"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                        {(selectedUserRoleTab === 'CUSTOMER' ? customers : selectedUserRoleTab === 'TECHNICIAN' ? technicians : admins).length === 0 && (
                          <div className="p-8 text-center text-slate-455 font-semibold">
                            No user accounts registered with role: {selectedUserRoleTab}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: WARRANTIES */}
            {activeTab === 'warranties' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Warranty Protections Desk</h2>
                  <p className="text-xs text-slate-500 mt-1">Review active warranty certificate durations and extend coverage limits.</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-255 dark:border-slate-850 rounded-3xl overflow-hidden shadow-sm text-xs font-semibold">
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-[800px]">
                      <div className="grid grid-cols-12 bg-slate-50/50 dark:bg-slate-900/50 p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-wider">
                        <span className="col-span-3">Customer</span>
                        <span className="col-span-3">Water Purifier</span>
                        <span className="col-span-2">Expiry Date</span>
                        <span className="col-span-2">Warranty Code</span>
                        <span className="col-span-2 text-right">Actions</span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {warranties.map((war) => (
                          <div key={war.id} className="grid grid-cols-12 p-4 items-center font-medium text-slate-700 dark:text-slate-300">
                            <span className="col-span-3 font-bold text-slate-855 dark:text-white truncate">{war.customer?.name || 'Alex Customer'}</span>
                            <span className="col-span-3 truncate pr-2">{war.product.name}</span>
                            <span className="col-span-2">{new Date(war.endDate).toLocaleDateString()}</span>
                            <span className="col-span-2 font-mono uppercase text-sky-600 dark:text-sky-400">{war.verificationCode}</span>
                            <div className="col-span-2 flex justify-end gap-2">
                              <button
                                onClick={() => handleOpenWarranty(war)}
                                className="px-2.5 py-1.5 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/20 text-sky-500 font-bold rounded-lg border border-sky-100 dark:border-sky-950/40 cursor-pointer"
                                title="Extend Warranty"
                              >
                                Extend
                              </button>
                              <button
                                onClick={() => handleManualExpireWarranty(war)}
                                className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-955/20 text-red-500 font-bold rounded-lg border border-red-100 dark:border-red-950/40 cursor-pointer"
                                title="Expire Warranty"
                              >
                                Expire
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SERVICE SCHEDULES */}
            {activeTab === 'services' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-805 dark:text-white tracking-tight">Active Service Schedules</h2>
                  <p className="text-xs text-slate-500 mt-1">Review active installations, maintenance checklist runs, and assigned engineers.</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-3xl overflow-hidden shadow-sm text-xs font-semibold">
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-[800px]">
                      <div className="grid grid-cols-12 bg-slate-50/50 dark:bg-slate-900/50 p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-wider">
                        <span className="col-span-2">Type</span>
                        <span className="col-span-3">Customer</span>
                        <span className="col-span-2">Scheduled Date</span>
                        <span className="col-span-3">Assigned Technician</span>
                        <span className="col-span-2 text-right">Status</span>
                      </div>

                      <div className="divide-y divide-slate-100 dark:divide-slate-850">
                        {services.map((srv) => (
                          <div key={srv.id} className="grid grid-cols-12 p-4 items-center font-medium text-slate-700 dark:text-slate-300">
                            <span className={`col-span-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase w-fit ${
                              srv.type === 'INSTALLATION' ? 'bg-sky-50 text-sky-500 border border-sky-100 dark:bg-sky-955' : 'bg-purple-50 text-purple-500 border border-purple-100'
                            }`}>
                              {srv.type}
                            </span>
                            
                            <div className="col-span-3 min-w-0 pr-2">
                              <span className="font-bold text-slate-855 dark:text-white block truncate">{srv.customer?.name || 'Sarah Smith'}</span>
                              <span className="text-[10px] text-slate-400 block truncate">{srv.customer?.phone}</span>
                            </div>
                            
                            <span className="col-span-2">{new Date(srv.scheduledDate).toLocaleDateString()}</span>
                            
                            <span className="col-span-3 font-semibold text-slate-800 dark:text-slate-200">
                              {srv.technician?.name || 'Unassigned / AMC Queue'}
                            </span>
                            
                            <div className="col-span-2 flex justify-end">
                              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border uppercase ${
                                srv.status === 'COMPLETED'
                                  ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100'
                                  : 'text-slate-500 bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                              }`}>
                                {srv.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CALENDAR SCHEDULER */}
            {activeTab === 'calendar' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-805 dark:text-white tracking-tight">Calendar Scheduler</h2>
                  <p className="text-xs text-slate-500 mt-1">Interactive overview of installations, scheduled maintenance, and expiring warranties for the current month.</p>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 p-6 rounded-3xl shadow-sm">
                  {/* Calendar Title */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-widest">
                      {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex items-center gap-3 flex-wrap text-[10px] font-bold text-slate-500">
                      <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-500 rounded shrink-0" /> Installations</div>
                      <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-purple-500 rounded shrink-0" /> Maintenance</div>
                      <div className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-500 rounded shrink-0" /> Expirations</div>
                    </div>
                  </div>

                  {/* Calendar Grid — horizontally scrollable on mobile */}
                  <div className="w-full overflow-x-auto">
                    <div className="min-w-[560px]">
                      <div className="grid grid-cols-7 gap-px bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
                        {/* Headers */}
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                          <div key={d} className="bg-slate-50/50 dark:bg-slate-900/50 text-center py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {d}
                          </div>
                        ))}
                        
                        {renderCalendarMonth()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: REPORTS & ANALYTICS */}
            {activeTab === 'reports' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Product Performance Reports</h2>
                  <p className="text-xs text-slate-500 mt-1">Growth charts, enquiries conversion stats, and purifier performance indexes.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Product Performance Bar Chart */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Product Enquiries Count</h3>
                    
                    <div className="h-64 w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={productPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                          <XAxis dataKey="name" tickLine={false} />
                          <YAxis tickLine={false} />
                          <Tooltip />
                          <Bar dataKey="enquiryCount" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Revenue by product */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl shadow-sm space-y-4">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider">Total Sales Revenue Breakdown</h3>
                    
                    <div className="h-64 w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={productPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800" />
                          <XAxis dataKey="name" tickLine={false} />
                          <YAxis tickLine={false} />
                          <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                          <Bar dataKey="totalRevenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* 3. Add Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            onPaste={handlePaste}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl overflow-y-auto max-h-[90vh] animate-in fade-in zoom-in-95 duration-200 space-y-6"
          >
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-base text-slate-805 dark:text-white">
                {editProductId ? 'Edit Product Specifications' : 'Add New Water Purifier'}
              </h3>
              <button
                onClick={() => setShowProductModal(false)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-850 text-gray-400 hover:text-gray-650"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-4 text-xs font-semibold text-slate-750 dark:text-slate-350">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prodName">Model Name</label>
                  <input
                    type="text"
                    id="prodName"
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    required
                    placeholder="e.g. AquaCare Pro X3"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prodPrice">Retail Price (₹)</label>
                  <input
                    type="number"
                    id="prodPrice"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                    required
                    placeholder="e.g. 15999"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prodCategory">Category Tab</label>
                  <select
                    id="prodCategory"
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  >
                    <option value="RO Purifiers">RO Purifiers</option>
                    <option value="UV Purifiers">UV Purifiers</option>
                    <option value="UF Purifiers">UF Purifiers</option>
                    <option value="Commercial Purifiers">Commercial Purifiers</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="prodWarranty">Warranty Cover (Months)</label>
                  <input
                    type="number"
                    id="prodWarranty"
                    value={prodForm.warrantyMonths}
                    onChange={(e) => setProdForm({ ...prodForm, warrantyMonths: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="prodDesc">Overview Description</label>
                <textarea
                  id="prodDesc"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  required
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="prodFeatures">Key Features (separated by commas)</label>
                <input
                  type="text"
                  id="prodFeatures"
                  value={prodForm.features}
                  onChange={(e) => setProdForm({ ...prodForm, features: e.target.value })}
                  placeholder="e.g. 10 Stage filter, Copper bio refresh, WiFi APP"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                />
              </div>

              {/* Image Upload Section */}
              <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-3 bg-slate-50/50 dark:bg-slate-955/20">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Product Gallery Images</label>
                
                {/* Drag and Drop Zone */}
                <div 
                  className="border-2 border-dashed border-slate-200 dark:border-slate-805 rounded-xl p-4 text-center cursor-pointer hover:border-sky-500 hover:bg-sky-50/10 transition-all flex flex-col items-center justify-center gap-1.5"
                  onClick={() => document.getElementById('file-upload-input')?.click()}
                >
                  <Upload className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                  <span className="text-xs text-slate-650 dark:text-slate-350 font-bold">
                    Click to upload images
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-505 font-medium">
                    PNG, JPG, WebP (Max 2MB) — or Paste directly (Ctrl+V)
                  </span>
                  <input
                    type="file"
                    id="file-upload-input"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>

                {/* External Image URL Add Option */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="image-url-input"
                    placeholder="Or paste external image URL..."
                    className="flex-1 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-sky-500 text-[11px] font-semibold text-slate-850 dark:text-white"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const input = e.currentTarget;
                        handleAddImageUrl(input.value);
                        input.value = '';
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('image-url-input') as HTMLInputElement;
                      if (input) {
                        handleAddImageUrl(input.value);
                        input.value = '';
                      }
                    }}
                    className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/20 text-sky-500 text-[11px] font-extrabold rounded-lg border border-sky-100 dark:border-sky-950/40 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Uploaded Images Thumbnails Grid */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {uploadedImages.map((img, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-100 dark:bg-slate-900">
                        <img src={img} alt="Product preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute inset-0 bg-red-650/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-lg cursor-pointer"
                          title="Remove image"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Specs Box */}
              <div className="border border-slate-200 dark:border-slate-800 p-4 rounded-2xl space-y-4">
                <h4 className="font-bold text-xs text-sky-500 uppercase tracking-widest">Detail Specifications</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label>Storage Capacity</label>
                    <input type="text" value={prodForm.capacity} onChange={(e) => setProdForm({...prodForm, capacity: e.target.value})} className="px-2 py-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label>Technology</label>
                    <input type="text" value={prodForm.technology} onChange={(e) => setProdForm({...prodForm, technology: e.target.value})} className="px-2 py-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label>Filter Stages</label>
                    <input type="text" value={prodForm.stages} onChange={(e) => setProdForm({...prodForm, stages: e.target.value})} className="px-2 py-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label>Water Source</label>
                    <input type="text" value={prodForm.sourceWater} onChange={(e) => setProdForm({...prodForm, sourceWater: e.target.value})} placeholder="e.g. Borewell/Municipal" className="px-2 py-1.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950" />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-105 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-md cursor-pointer"
                >
                  Save Product Specs
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Pipeline Update Modal */}
      {showPipelineModal && selectedEnquiry && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-base text-slate-805 dark:text-white">Workflow Status Transition</h3>
              <button
                onClick={() => {
                  setShowPipelineModal(false);
                  setAssignTechId('');
                  setScheduleDate('');
                }}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-805 text-gray-400 hover:text-gray-650"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-semibold text-slate-500">
              <div className="flex justify-between">
                <span>Customer</span>
                <span className="text-slate-800 dark:text-white">{selectedEnquiry.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Enquiry Total</span>
                <span className="text-slate-800 dark:text-white">₹{selectedEnquiry.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Address</span>
                <span className="text-slate-800 dark:text-white truncate max-w-[200px]">{selectedEnquiry.address}</span>
              </div>
            </div>

            <form onSubmit={handleUpdatePipeline} className="space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-355">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pipelineStatus">Select Stage</label>
                <select
                  id="pipelineStatus"
                  value={pipelineStatus}
                  onChange={(e) => setPipelineStatus(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                >
                  <option value="ENQUIRY_RECEIVED">Enquiry Received</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="QUOTATION_SENT">Quotation Sent</option>
                  <option value="ORDER_CONFIRMED">Order Confirmed (Generates Order)</option>
                  <option value="INSTALLATION_SCHEDULED">Installation Scheduled (Assign Tech)</option>
                  <option value="INSTALLATION_COMPLETED">Installation Completed</option>
                  <option value="WARRANTY_ACTIVATED">Warranty Activated (Runs schedules)</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              {/* If Installation is scheduled, require technician assignment */}
              {pipelineStatus === 'INSTALLATION_SCHEDULED' && (
                <div className="space-y-4 border border-dashed border-sky-100 dark:border-slate-800 p-4 rounded-2xl bg-sky-50/10 dark:bg-slate-900/50">
                  <h4 className="font-bold text-xs text-sky-500 uppercase tracking-widest">Assign Installation Job</h4>
                  
                  <div className="flex flex-col gap-1.5">
                    <label>Select Field Engineer</label>
                    <select
                      value={assignTechId}
                      onChange={(e) => setAssignTechId(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none text-slate-800 dark:text-white"
                    >
                      <option value="">-- Select Technician --</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>{t.name} ({t.phone})</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label>Installation Date</label>
                    <input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-105 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    setShowPipelineModal(false);
                    setAssignTechId('');
                    setScheduleDate('');
                  }}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-md cursor-pointer"
                >
                  Transition Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Warranty Extension Modal */}
      {showWarrantyModal && selectedWarranty && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-base text-slate-805 dark:text-white">Extend Warranty Duration</h3>
              <button
                onClick={() => setShowWarrantyModal(false)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-805 text-gray-400 hover:text-gray-650"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateWarranty} className="space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-355">
              <div className="flex flex-col gap-1.5">
                <label>Add Months to Coverage Expiry</label>
                <select
                  value={extendMonths}
                  onChange={(e) => setExtendMonths(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                >
                  <option value="6">6 Months Extension</option>
                  <option value="12">12 Months (1 Year) Extension</option>
                  <option value="24">24 Months (2 Years) Extension</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-105 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowWarrantyModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-md cursor-pointer"
                >
                  Extend Coverage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Add User / Team Member Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200 space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
              <h3 className="font-bold text-base text-slate-805 dark:text-white">
                {editUserId ? 'Edit Account Details' : 'Add Team Member or Admin'}
              </h3>
              <button
                onClick={() => setShowUserModal(false)}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-slate-850 text-gray-400 hover:text-gray-650"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {userError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-950 rounded-xl text-red-500 text-xs flex items-center gap-2">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-500" />
                <span>{userError}</span>
              </div>
            )}

            <form onSubmit={handleUserSubmit} className="space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-355">
              
              <div className="flex flex-col gap-1.5">
                <label htmlFor="userRole">System Access Role</label>
                <select
                  id="userRole"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white font-medium"
                >
                  <option value="TECHNICIAN">Field Technician</option>
                  <option value="ADMIN">Store Administrator</option>
                  <option value="CUSTOMER">Standard Customer</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="userName">Full Name</label>
                <input
                  type="text"
                  id="userName"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  required
                  placeholder="e.g. John Doe"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="userEmail">Google Gmail Account Email</label>
                <input
                  type="email"
                  id="userEmail"
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  required
                  placeholder="e.g. john.doe@gmail.com"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="userPhone">Mobile Number (Optional)</label>
                <input
                  type="tel"
                  id="userPhone"
                  value={userForm.phone}
                  onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                  placeholder="e.g. +919876543210"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-955 focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-800 dark:text-white"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-105 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-355 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={userSubmitting}
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {userSubmitting ? 'Saving...' : editUserId ? 'Save Changes' : 'Add Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
