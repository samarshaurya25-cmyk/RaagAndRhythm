import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Course, Enrollment, AppSettings, User, Product, Order, Coupon } from '../types';
import { Users, BookOpen, Settings, CheckCircle, Clock, CreditCard, TrendingDown, TrendingUp, ShieldCheck, UserPlus, Search, Eye, X, Lock, LayoutDashboard, IndianRupee, Calendar, Mail, Phone, Trash2, RefreshCw, History as HistoryIcon, User as UserIcon, ShoppingBag, Tag, Package, MapPin, Edit } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminDashboard: React.FC = () => {
  const { token, user, login } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'courses' | 'pending' | 'enrolled' | 'approvals' | 'teachers' | 'expenses' | 'admins' | 'settings' | 'profile' | 'students' | 'calls' | 'signups' | 'password-requests' | 'store'>('dashboard');
  const [courses, setCourses] = useState<Course[]>([]);
  const [pending, setPending] = useState<Enrollment[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [unapprovedUsers, setUnapprovedUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [paymentRecords, setPaymentRecords] = useState<any[]>([]);
  const [paymentReminders, setPaymentReminders] = useState<any[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [callRequests, setCallRequests] = useState<any[]>([]);
  const [passwordRequests, setPasswordRequests] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [storeView, setStoreView] = useState<'products' | 'orders' | 'coupons'>('products');
  const [settings, setSettings] = useState<AppSettings>({ 
    admin_upi_id: '', 
    referral_discount: '', 
    whatsapp_number: '', 
    certificate_template: '',
    logo: '',
    theme: 'dark',
    pending_payment_message: 'Hello, a payment of ₹* is pending for your course. Please complete it soon.'
  });
  const [stats, setStats] = useState({ weeklyRevenue: 0, weeklyClasses: 0, totalStudents: 0, totalTeachers: 0, totalSignups: 0 });
  
  // Forms
  const [newCourse, setNewCourse] = useState({ 
    name: '', 
    description: '', 
    price: '', 
    teacher_id: '', 
    difficulty_level: 'Beginner',
    course_type: 'Guitar',
    hours_per_month: 8,
    classes_per_month: 8,
    is_one_to_one: false
  });
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
  const [newAdmin, setNewAdmin] = useState({ name: '', username: '', email: '', password: '' });
  const [newProduct, setNewProduct] = useState({ name: '', description: '', contents: '', mrp: '', discount_percent: '', images: [] as string[] });
  const [newCoupon, setNewCoupon] = useState({ code: '', discount_amount: '' });
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [studentDetails, setStudentDetails] = useState<any>(null);

  // Password Change
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    profile_photo: user?.profile_photo || ''
  });
  const [profileMessage, setProfileMessage] = useState('');
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    if (!token) return;
    const headers = { 'Authorization': `Bearer ${token}` };
    try {
      const fetchWithCatch = async (url: string) => {
        try {
          const res = await fetch(url, { headers });
          if (res.ok) return await res.json();
          return null;
        } catch (e) {
          console.error(`Error fetching ${url}:`, e);
          return null;
        }
      };

      const [cData, pData, tData, uuData, auData, eData, prData, sData, stData, stuData, callData, remData, passData, prodData, ordData, coupData] = await Promise.all([
        fetchWithCatch('/api/admin/courses'),
        fetchWithCatch('/api/admin/pending-enrollments'),
        fetchWithCatch('/api/admin/teachers'),
        fetchWithCatch('/api/admin/unapproved-users'),
        fetchWithCatch('/api/admin/all-users'),
        fetchWithCatch('/api/admin/expenses'),
        fetchWithCatch('/api/admin/payment-records'),
        fetchWithCatch('/api/admin/settings'),
        fetchWithCatch('/api/admin/stats'),
        fetchWithCatch('/api/admin/students'),
        fetchWithCatch('/api/admin/call-requests'),
        fetchWithCatch('/api/admin/payment-reminders'),
        fetchWithCatch('/api/admin/password-requests'),
        fetchWithCatch('/api/products'),
        fetchWithCatch('/api/admin/store/orders'),
        fetchWithCatch('/api/admin/coupons')
      ]);
      
      if (cData) setCourses(cData);
      if (pData) setPending(pData);
      if (tData) setTeachers(tData);
      if (uuData) setUnapprovedUsers(uuData);
      if (auData) setAllUsers(auData);
      if (eData) setExpenses(eData);
      if (prData) setPaymentRecords(prData);
      if (sData) setSettings(sData);
      if (stData) setStats(stData);
      if (stuData) setStudents(stuData);
      if (callData) setCallRequests(callData);
      if (remData) setPaymentReminders(remData);
      if (passData) setPasswordRequests(passData);
      if (prodData) setProducts(prodData);
      if (ordData) setOrders(ordData);
      if (coupData) setCoupons(coupData);
    } catch (err) {
      console.error('Error in fetchData Promise.all:', err);
    }
  };

  useEffect(() => { fetchData(); }, [activeTab]);

  useEffect(() => {
    if (settings.theme) {
      document.body.className = `theme-${settings.theme}`;
    }
  }, [settings.theme]);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newCourse)
    });
    setNewCourse({ 
      name: '', 
      description: '', 
      price: '', 
      teacher_id: '', 
      difficulty_level: 'Beginner',
      course_type: 'Guitar',
      hours_per_month: 8,
      classes_per_month: 8,
      is_one_to_one: false
    });
    fetchData();
  };

  const handleApproveEnrollment = async (id: number) => {
    await fetch('/api/admin/approve-enrollment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id })
    });
    fetchData();
  };

  const handleRejectEnrollment = async (id: number) => {
    if (!confirm('Are you sure you want to reject this enrollment?')) return;
    await fetch('/api/admin/reject-enrollment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id })
    });
    fetchData();
  };

  const handlePayTeacher = async (teacherId: number, amount: number) => {
    if (!amount || amount <= 0) {
      alert('No payable amount for this teacher.');
      return;
    }
    if (!confirm(`Are you sure you want to pay ₹${amount} to this teacher?`)) return;
    
    await fetch('/api/admin/pay-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ teacher_id: teacherId, amount })
    });
    alert('Payment recorded successfully.');
    fetchData();
  };

  const handleApproveTeacher = async (id: number) => {
    await fetch('/api/admin/approve-teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id })
    });
    fetchData();
  };

  const handleApproveUser = async (id: number) => {
    await fetch('/api/admin/approve-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id })
    });
    fetchData();
  };

  const handleRejectUser = async (id: number) => {
    if (!confirm('Are you sure you want to reject and delete this user?')) return;
    await fetch('/api/admin/reject-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id })
    });
    fetchData();
  };

  const handleCloseCallRequest = async (id: number) => {
    const res = await fetch('/api/admin/close-call-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id })
    });
    if (res.ok) fetchData();
  };

  const handleDeleteCallRequest = async (id: number) => {
    if (!confirm('Are you sure you want to delete this call request?')) return;
    await fetch(`/api/admin/call-requests/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleDeleteCourse = async (id: number) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    await fetch(`/api/admin/courses/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/admin/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newExpense)
    });
    setNewExpense({ description: '', amount: '', date: new Date().toISOString().split('T')[0] });
    fetchData();
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/add-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newAdmin)
    });
    if (res.ok) {
      alert('Admin added successfully');
      setNewAdmin({ name: '', username: '', email: '', password: '' });
    } else {
      const data = await res.json();
      alert(data.error);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ newPassword }),
      });
      if (res.ok) {
        setPasswordMessage('Password updated successfully!');
        setNewPassword('');
      }
    } catch (err) {}
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData),
      });
      const data = await res.json();
      if (res.ok) {
        login(token, data.user);
        setProfileMessage('Profile updated successfully!');
      }
    } catch (err) {}
  };

  // Store Handlers
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      await fetch(`/api/admin/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newProduct)
      });
      setEditingProduct(null);
    } else {
      await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(newProduct)
      });
    }
    setNewProduct({ name: '', description: '', contents: '', mrp: '', discount_percent: '', images: [] });
    fetchData();
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newCoupon)
    });
    if (res.ok) {
      setNewCoupon({ code: '', discount_amount: '' });
      fetchData();
    } else {
      alert('Failed to add coupon. Code might already exist.');
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    await fetch(`/api/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleUpdateOrderStatus = async (id: number, status: string) => {
    await fetch(`/api/admin/store/orders/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    fetchData();
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(settings)
    });
    if (res.ok) {
      setMessage('Settings updated successfully! There are some changes made.');
      // Force apply theme immediately
      if (settings.theme) {
        document.body.className = `theme-${settings.theme}`;
      }
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const viewStudentDetails = async (id: number) => {
    const res = await fetch(`/api/admin/student-details/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setStudentDetails(await res.json());
    setSelectedStudentId(id);
  };

  const totalRevenue = paymentRecords.reduce((sum, r) => sum + r.price, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[#3D3A35] tracking-tighter mb-2">
            राग & Rhythm <span className="music-gradient-text">Admin</span>
          </h1>
          <p className="text-[#7C756D] font-medium tracking-wide">राग & Rhythm Academy Management</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-6 py-3 rounded-2xl border-[#D4A373]/20">
            <p className="text-[10px] text-[#D4A373] font-black uppercase tracking-widest mb-1">Total Revenue</p>
            <p className="text-2xl font-black text-[#3D3A35]">₹{totalRevenue}</p>
          </div>
          <div className="glass-card px-6 py-3 rounded-2xl border-red-500/20">
            <p className="text-[10px] text-red-400 font-black uppercase tracking-widest mb-1">Total Expenses</p>
            <p className="text-2xl font-black text-[#3D3A35]">₹{totalExpenses}</p>
          </div>
        </div>
      </header>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#D4A373]/10 border border-[#D4A373]/20 text-[#D4A373] p-4 rounded-2xl text-xs font-black uppercase tracking-widest mb-8 text-center"
        >
          {message}
        </motion.div>
      )}

      <div className="flex gap-3 mb-12 overflow-x-auto pb-4 no-scrollbar">
        <TabButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard className="w-4 h-4" />} label="Dashboard" />
        <TabButton active={activeTab === 'signups'} onClick={() => setActiveTab('signups')} icon={<UserPlus className="w-4 h-4" />} label="Signups" count={allUsers.length} />
        <TabButton active={activeTab === 'students'} onClick={() => setActiveTab('students')} icon={<Users className="w-4 h-4" />} label="Students" count={students.length} />
        <TabButton active={activeTab === 'teachers'} onClick={() => setActiveTab('teachers')} icon={<ShieldCheck className="w-4 h-4" />} label="Teachers" count={teachers.length} />
        <TabButton active={activeTab === 'approvals'} onClick={() => setActiveTab('approvals')} icon={<CheckCircle className="w-4 h-4" />} label="Approvals" count={unapprovedUsers.length} />
        <TabButton active={activeTab === 'courses'} onClick={() => setActiveTab('courses')} icon={<BookOpen className="w-4 h-4" />} label="Courses" count={courses.length} />
        <TabButton active={activeTab === 'pending'} onClick={() => setActiveTab('pending')} icon={<Clock className="w-4 h-4" />} label="Pending" count={pending.length} />
        <TabButton active={activeTab === 'enrolled'} onClick={() => setActiveTab('enrolled')} icon={<Users className="w-4 h-4" />} label="Current Enrollments" count={paymentRecords.length} />
        <TabButton active={activeTab === 'expenses'} onClick={() => setActiveTab('expenses')} icon={<TrendingDown className="w-4 h-4" />} label="Expenses" />
        <TabButton active={activeTab === 'admins'} onClick={() => setActiveTab('admins')} icon={<UserPlus className="w-4 h-4" />} label="Manage Admins" />
        <TabButton active={activeTab === 'calls'} onClick={() => setActiveTab('calls')} icon={<Phone className="w-4 h-4" />} label="Call Us" count={callRequests.length} />
        <TabButton active={activeTab === 'password-requests'} onClick={() => setActiveTab('password-requests')} icon={<Lock className="w-4 h-4" />} label="Password Resets" count={passwordRequests.length} />
        <TabButton active={activeTab === 'store'} onClick={() => setActiveTab('store')} icon={<ShoppingBag className="w-4 h-4" />} label="Store" />
        <TabButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings className="w-4 h-4" />} label="Settings" />
        <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<Lock className="w-4 h-4" />} label="Profile" />
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${activeTab === 'dashboard' ? '' : 'glass-card rounded-[40px] p-10'}`}
      >
        {activeTab === 'password-requests' && (
          <div className="space-y-6">
            <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Password Reset Requests</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E0D8] text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                    <th className="pb-4">Username</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4">Requested At</th>
                    <th className="pb-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {passwordRequests.map(req => (
                    <tr key={req.id} className="group">
                      <td className="py-4 font-bold text-[#3D3A35]">{req.username}</td>
                      <td className="py-4">
                        <span className="bg-[#D4A373]/20 text-[#D4A373] px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">
                          {req.status}
                        </span>
                      </td>
                      <td className="py-4 text-xs text-[#7C756D]">{new Date(req.created_at).toLocaleString()}</td>
                      <td className="py-4">
                        <button 
                          onClick={async () => {
                            if (!confirm('Approve password reset? This will generate a new password.')) return;
                            const res = await fetch('/api/admin/approve-password-reset', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                              body: JSON.stringify({ id: req.id })
                            });
                            const data = await res.json();
                            if (res.ok) {
                              window.open(data.whatsapp_url, '_blank');
                              fetchData();
                            } else {
                              alert(data.error);
                            }
                          }}
                          className="bg-[#D4A373] text-[#3D3A35] px-4 py-2 rounded-xl text-xs font-black hover:bg-[#D4A373] transition-colors shadow-lg shadow-[#D4A373]/20 uppercase tracking-widest"
                        >
                          Approve & Send
                        </button>
                      </td>
                    </tr>
                  ))}
                  {passwordRequests.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-20 text-center text-[#7C756D] font-medium italic">No pending password reset requests</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'store' && (
          <div className="space-y-8">
            <div className="flex gap-4 mb-6">
              <button 
                onClick={() => setStoreView('products')} 
                className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${storeView === 'products' ? 'bg-[#D4A373] text-[#3D3A35] shadow-lg shadow-[#D4A373]/20' : 'bg-[#E5E0D8] text-[#7C756D] hover:text-[#3D3A35]'}`}
              >
                Products
              </button>
              <button 
                onClick={() => setStoreView('orders')} 
                className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${storeView === 'orders' ? 'bg-[#D4A373] text-[#3D3A35] shadow-lg shadow-[#D4A373]/20' : 'bg-[#E5E0D8] text-[#7C756D] hover:text-[#3D3A35]'}`}
              >
                Orders
              </button>
              <button 
                onClick={() => setStoreView('coupons')} 
                className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${storeView === 'coupons' ? 'bg-[#D4A373] text-[#3D3A35] shadow-lg shadow-[#D4A373]/20' : 'bg-[#E5E0D8] text-[#7C756D] hover:text-[#3D3A35]'}`}
              >
                Coupons
              </button>
            </div>

            {storeView === 'products' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#EAE5DE]/50 p-8 rounded-[32px] border border-[#E5E0D8]">
                  <h2 className="text-xl font-black text-[#3D3A35] mb-6 flex items-center gap-3 uppercase tracking-tight">
                    <Package className="w-5 h-5 text-[#D4A373]" />
                    Add Product
                  </h2>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <input type="text" placeholder="Product Name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] font-bold text-sm" required />
                    <textarea placeholder="Description" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] h-24 font-medium text-sm" required />
                    <textarea placeholder="Contents (comma separated)" value={newProduct.contents} onChange={e => setNewProduct({...newProduct, contents: e.target.value})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] h-24 font-medium text-sm" />
                    <div className="grid grid-cols-2 gap-4">
                      <input type="number" placeholder="MRP" value={newProduct.mrp} onChange={e => setNewProduct({...newProduct, mrp: e.target.value})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] font-bold text-sm" required />
                      <input type="number" placeholder="Discount %" value={newProduct.discount_percent} onChange={e => setNewProduct({...newProduct, discount_percent: e.target.value})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] font-bold text-sm" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Product Images</label>
                      <input 
                        type="file" 
                        multiple
                        accept="image/*"
                        onChange={async (e) => {
                          if (e.target.files) {
                            const files = Array.from(e.target.files);
                            const base64s = await Promise.all(files.map(file => new Promise<string>((resolve) => {
                              const reader = new FileReader();
                              reader.onloadend = () => resolve(reader.result as string);
                              reader.readAsDataURL(file);
                            })));
                            setNewProduct({...newProduct, images: base64s});
                          }
                        }}
                        className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:tracking-widest file:bg-[#D4A373] file:text-[#3D3A35] hover:file:bg-[#D4A373] transition-colors cursor-pointer"
                      />
                    </div>
                    <button type="submit" className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#D4A373] transition-all shadow-lg shadow-[#D4A373]/20 uppercase text-xs tracking-widest">
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </button>
                    {editingProduct && (
                      <button type="button" onClick={() => { setEditingProduct(null); setNewProduct({ name: '', description: '', contents: '', mrp: '', discount_percent: '', images: [] }); }} className="w-full bg-[#E5E0D8] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#E5E0D8] transition-all uppercase text-xs tracking-widest mt-2">
                        Cancel Edit
                      </button>
                    )}
                  </form>
                </div>

                <div className="space-y-4">
                  {products.map(product => (
                    <div key={product.id} className="bg-[#EAE5DE]/50 p-6 rounded-[24px] border border-[#E5E0D8] flex justify-between items-start group hover:border-[#D4A373]/20 transition-colors">
                      <div className="flex gap-4">
                        {product.images && product.images[0] && (
                          <img src={product.images[0]} alt={product.name} className="w-20 h-20 object-cover rounded-2xl shadow-lg" />
                        )}
                        <div>
                          <h3 className="text-lg font-black text-[#3D3A35] tracking-tight">{product.name}</h3>
                          <p className="text-[#7C756D] text-xs font-medium mt-1">MRP: ₹{product.mrp} | Discount: {product.discount_percent}%</p>
                          <p className="text-[#D4A373] font-black mt-1">Final: ₹{Math.round(product.mrp * (1 - product.discount_percent / 100))}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => {
                          setEditingProduct(product);
                          setNewProduct({
                            name: product.name,
                            description: product.description,
                            contents: product.contents,
                            mrp: product.mrp.toString(),
                            discount_percent: product.discount_percent.toString(),
                            images: product.images || []
                          });
                        }} className="p-3 bg-[#5A5A40]/10 text-[#5A5A40] rounded-xl hover:bg-[#5A5A40]/20 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteProduct(product.id)} className="p-3 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {products.length === 0 && (
                    <div className="text-center py-12 text-[#7C756D] font-medium italic">No products added yet</div>
                  )}
                </div>
              </div>
            )}

            {storeView === 'orders' && (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="bg-[#EAE5DE]/50 p-8 rounded-[32px] border border-[#E5E0D8]">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                      <div>
                        <h3 className="text-lg font-black text-[#3D3A35] tracking-tight">Order #{order.id} - {order.product_name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <UserIcon className="w-3 h-3 text-[#7C756D]" />
                          <p className="text-[#7C756D] text-xs font-bold">{order.user_name} ({order.user_mobile})</p>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="w-3 h-3 text-[#7C756D]" />
                          <p className="text-[#7C756D] text-xs font-bold">{new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                          order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
                          order.status === 'dispatched' ? 'bg-[#5A5A40]/10 text-[#5A5A40]' :
                          order.status === 'delivered' ? 'bg-[#D4A373]/10 text-[#D4A373]' :
                          'bg-red-500/10 text-red-400'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div className="bg-[#E5E0D8]/20 p-6 rounded-2xl border border-[#E5E0D8]">
                        <h4 className="text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-4 flex items-center gap-2">
                          <MapPin className="w-3 h-3" /> Shipping Address
                        </h4>
                        <p className="text-[#3D3A35] text-sm font-medium leading-relaxed">{order.address_line1}</p>
                        {order.address_line2 && <p className="text-[#3D3A35] text-sm font-medium leading-relaxed">{order.address_line2}</p>}
                        <p className="text-[#3D3A35] text-sm font-medium leading-relaxed">{order.landmark}, {order.city}</p>
                        <p className="text-[#3D3A35] text-sm font-medium leading-relaxed">{order.state} - {order.pincode}</p>
                      </div>
                      <div className="bg-[#E5E0D8]/20 p-6 rounded-2xl border border-[#E5E0D8]">
                        <h4 className="text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-4 flex items-center gap-2">
                          <CreditCard className="w-3 h-3" /> Payment Details
                        </h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-[#7C756D] text-xs">Amount Paid</span>
                            <span className="text-[#3D3A35] font-bold text-sm">₹{order.final_amount}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#7C756D] text-xs">Transaction ID</span>
                            <span className="text-[#3D3A35] font-mono text-xs">{order.transaction_id}</span>
                          </div>
                          {order.coupon_code && (
                            <div className="flex justify-between">
                              <span className="text-[#7C756D] text-xs">Coupon Applied</span>
                              <span className="text-[#D4A373] font-bold text-xs">{order.coupon_code} (-₹{order.discount_amount})</span>
                            </div>
                          )}
                        </div>
                        {order.payment_screenshot && (
                          <a href={order.payment_screenshot} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-[#D4A373] text-xs font-bold uppercase tracking-widest hover:text-[#C9965C] transition-colors">
                            <Eye className="w-3 h-3" /> View Screenshot
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-6 border-t border-[#E5E0D8]">
                      {order.status === 'pending' && (
                        <>
                          <button onClick={() => handleUpdateOrderStatus(order.id, 'dispatched')} className="px-6 py-3 bg-[#5A5A40] text-[#3D3A35] rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#4B4B35] transition-colors shadow-lg shadow-[#5A5A40]/20">
                            Mark Dispatched
                          </button>
                          <button onClick={() => handleUpdateOrderStatus(order.id, 'rejected')} className="px-6 py-3 bg-red-500 text-[#3D3A35] rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20">
                            Reject Order
                          </button>
                        </>
                      )}
                      {order.status === 'dispatched' && (
                        <button onClick={() => handleUpdateOrderStatus(order.id, 'delivered')} className="px-6 py-3 bg-[#D4A373] text-[#3D3A35] rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-colors shadow-lg shadow-[#D4A373]/20">
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {orders.length === 0 && (
                  <div className="text-center py-20 text-[#7C756D] font-medium italic">No orders found</div>
                )}
              </div>
            )}

            {storeView === 'coupons' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-[#EAE5DE]/50 p-8 rounded-[32px] border border-[#E5E0D8]">
                  <h2 className="text-xl font-black text-[#3D3A35] mb-6 flex items-center gap-3 uppercase tracking-tight">
                    <Tag className="w-5 h-5 text-[#D4A373]" />
                    Add Coupon
                  </h2>
                  <form onSubmit={handleAddCoupon} className="space-y-4">
                    <input type="text" placeholder="Coupon Code" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] font-black uppercase tracking-widest" required />
                    <input type="number" placeholder="Discount Amount (₹)" value={newCoupon.discount_amount} onChange={e => setNewCoupon({...newCoupon, discount_amount: e.target.value})} className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] font-bold" required />
                    <button type="submit" className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#D4A373] transition-all shadow-lg shadow-[#D4A373]/20 uppercase text-xs tracking-widest">
                      Add Coupon
                    </button>
                  </form>
                </div>

                <div className="space-y-4">
                  {coupons.map(coupon => (
                    <div key={coupon.id} className="bg-[#EAE5DE]/50 p-6 rounded-[24px] border border-[#E5E0D8] flex justify-between items-center group hover:border-[#D4A373]/20 transition-colors">
                      <div>
                        <h3 className="text-lg font-black text-[#3D3A35] tracking-tight">{coupon.code}</h3>
                        <p className="text-[#D4A373] font-bold text-sm mt-1">Discount: ₹{coupon.discount_amount}</p>
                      </div>
                      <button onClick={() => handleDeleteCoupon(coupon.id)} className="p-3 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {coupons.length === 0 && (
                    <div className="text-center py-12 text-[#7C756D] font-medium italic">No coupons added yet</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              <StatCard icon={<IndianRupee className="w-6 h-6 text-[#D4A373]" />} label="Weekly Revenue" value={`₹${stats.weeklyRevenue}`} color="bg-[#D4A373]" />
              <StatCard icon={<Calendar className="w-6 h-6 text-[#5A5A40]" />} label="Classes This Week" value={stats.weeklyClasses} color="bg-[#5A5A40]" />
              <StatCard icon={<Users className="w-6 h-6 text-[#5A5A40]" />} label="Total Students" value={stats.totalStudents} color="bg-[#5A5A40]" />
              <StatCard icon={<ShieldCheck className="w-6 h-6 text-[#D4A373]" />} label="Active Teachers" value={stats.totalTeachers} color="bg-[#D4A373]" />
              <StatCard icon={<UserPlus className="w-6 h-6 text-[#D4A373]" />} label="Total Signups" value={stats.totalSignups} color="bg-[#D4A373]" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="glass-card p-8 rounded-[40px] border border-[#E5E0D8]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Recent Payments</h3>
                  <CreditCard className="w-5 h-5 text-[#7C756D]" />
                </div>
                <div className="space-y-4">
                  {paymentRecords.slice(0, 5).map(record => (
                    <div key={record.id} className="flex justify-between items-center p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8]">
                      <div>
                        <p className="font-bold text-[#3D3A35]">{record.student_name}</p>
                        <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest">{record.course_name}</p>
                      </div>
                      <span className="font-black text-[#D4A373]">₹{record.total_paid}</span>
                    </div>
                  ))}
                  {paymentRecords.length === 0 && <p className="text-center text-[#7C756D] py-10 italic">No payments recorded yet</p>}
                </div>
              </div>

              <div className="glass-card p-8 rounded-[40px] border border-[#E5E0D8]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Pending Enrollments</h3>
                  <Clock className="w-5 h-5 text-[#7C756D]" />
                </div>
                <div className="space-y-4">
                  {pending.slice(0, 5).map(p => (
                    <div key={p.id} className="flex justify-between items-center p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8]">
                      <div>
                        <p className="font-bold text-[#3D3A35]">{p.student_name}</p>
                        <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest">{p.course_name}</p>
                      </div>
                      <button 
                        onClick={() => handleApproveEnrollment(p.id)}
                        className="px-4 py-2 bg-[#D4A373] text-[#3D3A35] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#D4A373] transition-colors"
                      >
                        Approve
                      </button>
                    </div>
                  ))}
                  {pending.length === 0 && <p className="text-center text-[#7C756D] py-10 italic">All enrollments approved!</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'students' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">All Students</h3>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#7C756D]" />
                <input placeholder="Search students..." className="pl-10 pr-4 py-2 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-sm text-[#3D3A35] focus:outline-none focus:neon-border" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {students.map(student => (
                <div key={student.id} className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] hover:neon-border transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-[#D4A373]/20 rounded-2xl flex items-center justify-center font-black text-[#D4A373]">
                      {student.name[0]}
                    </div>
                    <div>
                      <h4 className="font-black text-[#3D3A35]">{student.name}</h4>
                      <p className="text-xs text-[#7C756D] font-bold uppercase tracking-widest">@{student.username}</p>
                    </div>
                    <div className="ml-auto">
                      <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${
                        student.is_approved ? 'bg-[#D4A373]/20 text-[#D4A373]' : 'bg-[#D4A373]/20 text-[#D4A373]'
                      }`}>
                        {student.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-xs text-[#7C756D]">
                      <Mail className="w-3 h-3" /> {student.email}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#7C756D]">
                      <Phone className="w-3 h-3" /> {student.mobile}
                    </div>
                  </div>
                  <button 
                    onClick={() => viewStudentDetails(student.id)}
                    className="w-full py-3 bg-[#FDFBF7]/5 text-[#3D3A35] text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#D4A373] hover:text-[#3D3A35] transition-all border border-[#E5E0D8]"
                  >
                    View Full Profile
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'courses' && (
          <div className="space-y-8">
            <form onSubmit={handleCreateCourse} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8]">
              <input placeholder="Course Name" className="p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.name} onChange={e => setNewCourse({...newCourse, name: e.target.value})} required />
              <input placeholder="Price" type="number" className="p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.price} onChange={e => setNewCourse({...newCourse, price: e.target.value})} required />
              <select className="p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.teacher_id} onChange={e => setNewCourse({...newCourse, teacher_id: e.target.value})} required>
                <option value="">Select Teacher</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select className="p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.course_type} onChange={e => setNewCourse({...newCourse, course_type: e.target.value})} required>
                <option value="Guitar">Guitar</option>
                <option value="Vocal">Vocal</option>
                <option value="Tabla">Tabla</option>
              </select>
              <select className="p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.difficulty_level} onChange={e => setNewCourse({...newCourse, difficulty_level: e.target.value as any})} required>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <div className="flex gap-2">
                <input placeholder="Hrs/Mo" type="number" className="w-1/2 p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.hours_per_month} onChange={e => setNewCourse({...newCourse, hours_per_month: parseInt(e.target.value)})} required />
                <input placeholder="Cls/Mo" type="number" className="w-1/2 p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.classes_per_month} onChange={e => setNewCourse({...newCourse, classes_per_month: parseInt(e.target.value)})} required />
              </div>
              <div className="flex items-center gap-2 px-3">
                <input 
                  type="checkbox" 
                  id="is_one_to_one"
                  className="w-4 h-4 rounded border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#D4A373]"
                  checked={newCourse.is_one_to_one}
                  onChange={e => setNewCourse({...newCourse, is_one_to_one: e.target.checked})}
                />
                <label htmlFor="is_one_to_one" className="text-xs text-[#7C756D] font-bold uppercase tracking-widest cursor-pointer">1-to-1 Course</label>
              </div>
              <button className="lg:col-span-5 bg-[#D4A373] text-[#3D3A35] font-black rounded-xl py-3 hover:bg-[#D4A373] transition-colors uppercase text-xs tracking-widest">Add Course</button>
              <textarea placeholder="Description" className="lg:col-span-5 p-3 rounded-xl border border-[#E5E0D8] bg-[#FDFBF7]/5 text-[#3D3A35]" value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} />
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(course => (
                <div key={course.id} className="glass-card rounded-[32px] p-6 hover:neon-border transition-all group relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleDeleteCourse(course.id)}
                      className="p-2 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500 hover:text-[#3D3A35] transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-black text-xl text-[#3D3A35] tracking-tight">{course.name}</h3>
                      {course.is_one_to_one === 1 && (
                        <span className="text-[8px] font-black uppercase bg-[#5A5A40]/20 text-[#5A5A40] px-2 py-0.5 rounded w-fit tracking-widest">1-to-1 Course</span>
                      )}
                    </div>
                    <span className={`text-[10px] font-black uppercase px-3 py-1 rounded-full ${
                      course.difficulty_level === 'Beginner' ? 'bg-[#D4A373]/10 text-[#D4A373]' :
                      course.difficulty_level === 'Intermediate' ? 'bg-[#D4A373]/10 text-[#D4A373]' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {course.difficulty_level}
                    </span>
                  </div>
                  <p className="text-[#7C756D] text-sm mb-6 line-clamp-2 font-medium">{course.description}</p>
                  <div className="flex justify-between items-center text-sm pt-4 border-t border-[#E5E0D8]">
                    <span className="text-[#D4A373] font-black text-lg">₹{course.price}</span>
                    <span className="text-[#7C756D] font-bold">Tutor: {course.teacher_name || 'TBA'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'enrolled' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Current Enrollments</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => fetchData()}
                  className="p-2 bg-[#FDFBF7]/5 rounded-xl text-[#7C756D] hover:text-[#3D3A35] transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E0D8] text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                    <th className="pb-4 font-black">Student Info</th>
                    <th className="pb-4 font-black">Course Details</th>
                    <th className="pb-4 font-black">Start Date</th>
                    <th className="pb-4 font-black">Last Payment</th>
                    <th className="pb-4 font-black">Next Due</th>
                    <th className="pb-4 font-black">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {paymentRecords.map(r => (
                    <tr key={r.id} className="group hover:bg-[#FDFBF7]/[0.02] transition-all">
                      <td className="py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#D4A373]/20 rounded-xl flex items-center justify-center font-black text-[#D4A373]">
                            {r.student_name[0]}
                          </div>
                          <div>
                            <p className="font-bold text-[#3D3A35]">{r.student_name}</p>
                            <p className="text-[10px] text-[#7C756D]">{r.mobile}</p>
                            <p className="text-[10px] text-[#7C756D] italic">{r.address}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-6">
                        <p className="text-sm font-bold text-[#3D3A35]">{r.course_name}</p>
                        <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest">₹{r.price}/mo</p>
                      </td>
                      <td className="py-6">
                        <p className="text-xs text-[#7C756D] font-medium">{new Date(r.created_at).toLocaleDateString()}</p>
                      </td>
                      <td className="py-6">
                        <div className="flex flex-col">
                          <p className="text-xs text-[#D4A373] font-black">₹{r.total_paid}</p>
                          <p className="text-[10px] text-[#7C756D]">{new Date(r.last_payment_date).toLocaleDateString()}</p>
                          <p className="text-[8px] font-mono text-[#7C756D]">{r.transaction_id}</p>
                        </div>
                      </td>
                      <td className="py-6">
                        <p className={`text-xs font-black ${new Date(r.next_payment_date) < new Date() ? 'text-red-400' : 'text-[#D4A373]'}`}>
                          {new Date(r.next_payment_date).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-6">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => viewStudentDetails(r.student_id)}
                            className="p-2 bg-[#FDFBF7]/5 text-[#7C756D] rounded-xl hover:bg-[#FDFBF7]/10 hover:text-[#3D3A35] transition-all"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              const amount = r.price;
                              const msg = settings.pending_payment_message?.replace('*', amount.toString());
                              window.open(`https://wa.me/${r.mobile}?text=${encodeURIComponent(msg || '')}`);
                            }}
                            className="p-2 bg-[#D4A373]/10 text-[#D4A373] rounded-xl hover:bg-[#D4A373] hover:text-[#3D3A35] transition-all"
                            title="Send Reminder"
                          >
                            <Mail className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paymentRecords.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-20 text-center text-[#7C756D] font-medium italic">
                        No active enrollments found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'pending' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Pending Enrollments</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead>
                  <tr className="border-b border-stone-100/20 text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                    <th className="pb-4 pr-4 font-black">Student Info</th>
                    <th className="pb-4 px-4 font-black">Course</th>
                    <th className="pb-4 px-4 font-black">Referral</th>
                    <th className="pb-4 px-4 font-black">Transaction ID</th>
                    <th className="pb-4 px-4 font-black">Proof</th>
                    <th className="pb-4 pl-4 font-black">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50/10">
                  {pending.map(p => (
                    <tr key={p.id} className="group">
                      <td className="py-6 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#FDFBF7]/10 rounded-full flex items-center justify-center font-black text-[#7C756D] shrink-0">
                            {p.student_name?.[0]}
                          </div>
                          <div>
                            <p className="font-bold text-[#3D3A35] whitespace-nowrap">{p.student_name}</p>
                            <p className="text-[10px] text-[#7C756D]">{p.mobile}</p>
                            <p className="text-[10px] text-[#7C756D] italic whitespace-nowrap">{p.address}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-6 px-4">
                        <p className="text-[#3D3A35] font-medium whitespace-nowrap">{p.course_name}</p>
                        <div className="flex flex-col gap-0.5 mt-1">
                          <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest whitespace-nowrap">Reg Fee: ₹{p.registration_fee}</p>
                          <p className="text-[10px] text-[#D4A373] font-black uppercase tracking-widest whitespace-nowrap">Paid: ₹{p.total_paid}</p>
                        </div>
                      </td>
                      <td className="py-6 px-4">
                        {p.referral_code ? (
                          <div className="flex flex-col">
                            <span className="text-xs font-black text-[#3D3A35] whitespace-nowrap">{p.referral_code}</span>
                            <span className="text-[10px] font-bold text-[#D4A373] whitespace-nowrap">-₹{p.discount_amount}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#7C756D]">None</span>
                        )}
                      </td>
                      <td className="py-6 px-4 font-mono text-xs text-[#7C756D] whitespace-nowrap">{p.transaction_id}</td>
                      <td className="py-6 px-4">
                        <button 
                          onClick={() => window.open(p.payment_screenshot)}
                          className="text-[#D4A373] hover:text-[#D4A373] font-black text-xs uppercase tracking-wider whitespace-nowrap"
                        >
                          View Screenshot
                        </button>
                      </td>
                      <td className="py-6 pl-4">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleApproveEnrollment(p.id)}
                            className="bg-[#D4A373] text-[#3D3A35] px-4 py-2 rounded-xl text-xs font-black hover:bg-emerald-600 transition-colors shadow-lg shadow-[#D4A373]/20 whitespace-nowrap"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => handleRejectEnrollment(p.id)}
                            className="bg-red-500 text-[#3D3A35] px-4 py-2 rounded-xl text-xs font-black hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 whitespace-nowrap"
                          >
                            Reject
                          </button>
                          <button 
                            onClick={() => viewStudentDetails(p.student_id)}
                            className="bg-[#FDFBF7]/10 text-[#3D3A35] px-4 py-2 rounded-xl text-xs font-black hover:bg-[#FDFBF7]/20 transition-colors whitespace-nowrap"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pending.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-20 text-center text-[#7C756D] font-medium italic">No pending enrollments</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'signups' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Total Signups ({allUsers.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#E5E0D8] text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                    <th className="pb-4">User</th>
                    <th className="pb-4">Role</th>
                    <th className="pb-4">Contact</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4">Joined</th>
                    <th className="pb-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {allUsers.map(u => (
                    <tr key={u.id} className="group">
                      <td className="py-4">
                        <p className="font-bold text-[#3D3A35]">{u.name}</p>
                        <p className="text-xs text-[#7C756D]">@{u.username}</p>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                          u.role === 'admin' ? 'bg-red-500/20 text-red-400' :
                          u.role === 'teacher' ? 'bg-[#5A5A40]/20 text-[#5A5A40]' :
                          'bg-[#5A5A40]/20 text-[#5A5A40]'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4">
                        <p className="text-xs text-[#7C756D]">{u.email}</p>
                        <p className="text-xs text-[#7C756D]">{u.mobile}</p>
                      </td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                          u.is_approved ? 'bg-[#D4A373]/20 text-[#D4A373]' : 'bg-[#D4A373]/20 text-[#D4A373]'
                        }`}>
                          {u.is_approved ? 'Approved' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-4 text-xs text-[#7C756D]">
                        {new Date(u.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4">
                        {u.role === 'student' && (
                          <button 
                            onClick={() => viewStudentDetails(u.id)}
                            className="p-2 bg-[#FDFBF7]/5 text-[#7C756D] hover:text-[#D4A373] rounded-lg transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'teachers' && (
          <div className="space-y-6">
            <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Active Teachers</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teachers.map(t => (
                <div key={t.id} className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] hover:neon-border transition-all">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-[#5A5A40]/20 rounded-2xl flex items-center justify-center font-black text-[#5A5A40] text-xl">
                      {t.name[0]}
                    </div>
                    <div>
                      <h4 className="font-black text-[#3D3A35]">{t.name}</h4>
                      <p className="text-xs text-[#7C756D] font-bold uppercase tracking-widest">Active Tutor</p>
                    </div>
                  </div>
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-xs text-[#7C756D]">
                      <Mail className="w-3 h-3" /> {t.email || 'No email provided'}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#7C756D]">
                      <Phone className="w-3 h-3" /> {t.mobile || 'No mobile provided'}
                    </div>
                  </div>
                  <div className="pt-4 border-t border-[#E5E0D8]">
                    <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest mb-2">Qualifications</p>
                    <p className="text-xs text-[#3D3A35] italic">{t.qualifications || 'No qualifications listed'}</p>
                  </div>
                  <div className="pt-4 mt-4 border-t border-[#E5E0D8] flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest mb-1">Active Students</p>
                      <p className="text-sm font-bold text-[#3D3A35]">{t.active_students || 0}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest mb-1">Payable (75%)</p>
                      <p className="text-sm font-bold text-[#D4A373]">₹{t.payable_amount || 0}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handlePayTeacher(t.id, t.payable_amount || 0)}
                    className="w-full mt-4 bg-[#D4A373] text-[#3D3A35] font-black py-2 rounded-xl text-xs uppercase tracking-widest hover:bg-[#D4A373] transition-colors"
                  >
                    Pay Tutor
                  </button>
                </div>
              ))}
              {teachers.length === 0 && (
                <div className="col-span-full py-20 text-center text-[#7C756D] font-medium italic">
                  No active teachers found
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className="space-y-8">
            <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Pending User Approvals</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {unapprovedUsers.map(u => (
                <div key={u.id} className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] flex justify-between items-center hover:neon-border transition-all">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-black text-[#3D3A35]">{u.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${u.role === 'teacher' ? 'bg-[#5A5A40]/20 text-[#5A5A40]' : 'bg-[#5A5A40]/20 text-[#5A5A40]'}`}>
                        {u.role}
                      </span>
                    </div>
                    <p className="text-xs text-[#7C756D] font-bold">@{u.username} • {u.email}</p>
                    <p className="text-xs text-[#7C756D] mt-1 font-medium">{u.mobile}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleApproveUser(u.id)}
                      className="bg-[#D4A373] text-[#3D3A35] px-6 py-2 rounded-xl text-xs font-black hover:bg-[#D4A373] transition-all shadow-lg shadow-[#D4A373]/20"
                    >
                      Approve
                    </button>
                    <button 
                      onClick={() => handleRejectUser(u.id)}
                      className="bg-red-500 text-[#3D3A35] px-6 py-2 rounded-xl text-xs font-black hover:bg-red-400 transition-all shadow-lg shadow-red-500/20"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {unapprovedUsers.length === 0 && (
                <div className="col-span-full py-20 text-center text-[#7C756D] font-medium italic">
                  No pending user approvals
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Record Expense</h3>
                <form onSubmit={handleAddExpense} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Description</label>
                    <input 
                      className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                      value={newExpense.description}
                      onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Amount (₹)</label>
                      <input 
                        type="number"
                        className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                        value={newExpense.amount}
                        onChange={e => setNewExpense({...newExpense, amount: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Date</label>
                      <input 
                        type="date"
                        className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                        value={newExpense.date}
                        onChange={e => setNewExpense({...newExpense, date: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <button className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20">
                    Add Expense
                  </button>
                </form>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Recent Expenses</h3>
                <div className="space-y-4">
                  {expenses.map(e => (
                    <div key={e.id} className="flex justify-between items-center p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8]">
                      <div>
                        <p className="font-bold text-[#3D3A35]">{e.description}</p>
                        <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest">{e.date}</p>
                      </div>
                      <span className="font-black text-red-400">₹{e.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Payment Reminders (Due Every 30 Days)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paymentReminders.map(rem => (
                    <div key={rem.id} className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] hover:neon-border transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="font-black text-[#3D3A35]">{rem.student_name}</p>
                          <p className="text-[10px] text-[#7C756D] font-bold uppercase tracking-widest">{rem.course_name}</p>
                        </div>
                        <span className="bg-[#D4A373]/10 text-[#D4A373] px-3 py-1 rounded-lg text-[10px] font-black uppercase">Due Soon</span>
                      </div>
                      <div className="space-y-2 mb-6">
                        <div className="flex justify-between text-xs">
                          <span className="text-[#7C756D]">Last Payment:</span>
                          <span className="text-[#3D3A35]">{rem.last_payment_date ? new Date(rem.last_payment_date).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-[#7C756D]">Next Due:</span>
                          <span className="text-[#D4A373] font-bold">{rem.next_payment_date ? new Date(rem.next_payment_date).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <input 
                          type="number" 
                          placeholder="Amount" 
                          className="w-20 px-3 py-2 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-xs text-[#3D3A35] focus:outline-none focus:neon-border"
                          id={`rem-amount-${rem.id}`}
                          defaultValue={rem.total_paid}
                        />
                        <button 
                          onClick={async () => {
                            const amount = (document.getElementById(`rem-amount-${rem.id}`) as HTMLInputElement).value;
                            const res = await fetch('/api/admin/send-payment-reminder', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                              body: JSON.stringify({ enrollment_id: rem.id, amount })
                            });
                            const data = await res.json();
                            if (data.whatsapp_url) window.open(data.whatsapp_url, '_blank');
                            fetchData();
                          }}
                          className="flex-1 bg-[#D4A373] text-[#3D3A35] py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#D4A373] transition-all flex items-center justify-center gap-2"
                        >
                          <Mail className="w-3 h-3" /> Send Reminder
                        </button>
                      </div>
                    </div>
                  ))}
                  {paymentReminders.length === 0 && (
                    <div className="col-span-full py-10 text-center text-[#7C756D] font-medium italic bg-[#FDFBF7]/5 rounded-3xl border border-dashed border-[#E5E0D8]">
                      No pending payments due at the moment
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Payment Collection Panel</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left border-b border-[#E5E0D8]">
                        <th className="pb-4 text-[10px] font-black text-[#7C756D] uppercase tracking-widest">Student</th>
                        <th className="pb-4 text-[10px] font-black text-[#7C756D] uppercase tracking-widest">Course</th>
                        <th className="pb-4 text-[10px] font-black text-[#7C756D] uppercase tracking-widest">Paid</th>
                        <th className="pb-4 text-[10px] font-black text-[#7C756D] uppercase tracking-widest">Pending Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {paymentRecords.map(r => (
                        <tr key={r.id}>
                          <td className="py-4">
                            <p className="font-bold text-[#3D3A35]">{r.student_name}</p>
                            <p className="text-[10px] text-[#7C756D]">{r.mobile}</p>
                          </td>
                          <td className="py-4 text-[#7C756D] font-medium">{r.course_name}</td>
                          <td className="py-4 font-black text-[#D4A373]">₹{r.total_paid}</td>
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <input 
                                type="number" 
                                placeholder="Pending Amount" 
                                className="w-24 px-3 py-1.5 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-lg text-xs text-[#3D3A35] focus:outline-none focus:neon-border"
                                id={`pending-${r.id}`}
                              />
                              <button 
                                onClick={() => {
                                  const amount = (document.getElementById(`pending-${r.id}`) as HTMLInputElement).value;
                                  if (!amount) return alert('Enter pending amount');
                                  const msg = settings.pending_payment_message?.replace('*', amount);
                                  window.open(`https://wa.me/${r.mobile}?text=${encodeURIComponent(msg || '')}`);
                                }}
                                className="p-2 bg-[#D4A373]/10 text-[#D4A373] rounded-lg hover:bg-[#D4A373] hover:text-[#3D3A35] transition-all"
                              >
                                <Mail className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'admins' && (
          <form onSubmit={handleAddAdmin} className="max-w-md space-y-6">
            <h3 className="text-xl font-black text-stone-900 tracking-tight">Add New Administrator</h3>
            <div className="space-y-4">
              <input placeholder="Full Name" className="w-full p-3 rounded-xl border border-stone-200 bg-stone-50" value={newAdmin.name} onChange={e => setNewAdmin({...newAdmin, name: e.target.value})} required />
              <input placeholder="Username" className="w-full p-3 rounded-xl border border-stone-200 bg-stone-50" value={newAdmin.username} onChange={e => setNewAdmin({...newAdmin, username: e.target.value})} required />
              <input placeholder="Email" type="email" className="w-full p-3 rounded-xl border border-stone-200 bg-stone-50" value={newAdmin.email} onChange={e => setNewAdmin({...newAdmin, email: e.target.value})} required />
              <input placeholder="Password" type="password" className="w-full p-3 rounded-xl border border-stone-200 bg-stone-50" value={newAdmin.password} onChange={e => setNewAdmin({...newAdmin, password: e.target.value})} required />
            </div>
            <button className="w-full bg-[#EAE5DE] text-[#3D3A35] font-bold py-3 rounded-xl hover:bg-[#E5E0D8] transition-colors">Create Admin Account</button>
          </form>
        )}

        {activeTab === 'calls' && (
          <div className="space-y-8">
            <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Call Requests (Within 24 Hours)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {callRequests.filter(r => r.status !== 'closed').map(req => (
                <div key={req.id} className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] hover:neon-border transition-all relative group">
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleCloseCallRequest(req.id)}
                      className="text-[#D4A373] hover:text-[#C9965C]"
                      title="Mark as Closed"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteCallRequest(req.id)}
                      className="text-[#7C756D] hover:text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-[#D4A373]/20 rounded-xl flex items-center justify-center">
                      <Phone className="w-5 h-5 text-[#D4A373]" />
                    </div>
                    <div>
                      <p className="font-black text-[#3D3A35]">@{req.username}</p>
                      <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest">{new Date(req.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-[#3D3A35]">
                      <Phone className="w-3 h-3" />
                      <span className="text-sm font-bold">{req.mobile}</span>
                    </div>
                    <div className="bg-[#E5E0D8]/20 p-4 rounded-xl border border-[#E5E0D8]">
                      <p className="text-xs text-[#7C756D] leading-relaxed italic">"{req.reason}"</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-6">
                    <a 
                      href={`tel:${req.mobile}`}
                      className="flex-1 flex items-center justify-center gap-2 bg-[#D4A373] text-[#3D3A35] py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#D4A373] transition-all"
                    >
                      Call Now
                    </a>
                    <button 
                      onClick={() => handleCloseCallRequest(req.id)}
                      className="flex-1 bg-[#FDFBF7]/5 text-[#3D3A35] py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#FDFBF7]/10 transition-all border border-[#E5E0D8]"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ))}
              {callRequests.filter(r => r.status !== 'closed').length === 0 && (
                <div className="col-span-full py-20 text-center text-[#7C756D] font-medium italic">
                  No active call requests at the moment
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form onSubmit={handleUpdateSettings} className="max-w-2xl space-y-8">
            <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Studio Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">Admin UPI ID</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-3 w-5 h-5 text-[#7C756D]" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                    value={settings.admin_upi_id}
                    onChange={e => setSettings({...settings, admin_upi_id: e.target.value})}
                    placeholder="e.g. strumx@upi"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-[#D4A373] uppercase tracking-widest mb-2">Referral Discount (₹)</label>
                <input 
                  type="number"
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                  value={settings.referral_discount}
                  onChange={e => setSettings({...settings, referral_discount: e.target.value})}
                  placeholder="e.g. 500"
                />
              </div>
              <div>
                <label className="block text-xs font-black text-[#D4A373] uppercase tracking-widest mb-2">WhatsApp Number (For Studio Contact)</label>
                <input 
                  type="text"
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                  value={settings.whatsapp_number}
                  onChange={e => setSettings({...settings, whatsapp_number: e.target.value})}
                  placeholder="e.g. 918873500600"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-[#D4A373] uppercase tracking-widest mb-2">Pending Payment Message Template (Use ₹* for amount)</label>
                <textarea 
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border h-24"
                  value={settings.pending_payment_message}
                  onChange={e => setSettings({...settings, pending_payment_message: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">Certificate Template (Image)</label>
                <input 
                  type="file"
                  accept="image/*"
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setSettings({...settings, certificate_template: reader.result as string});
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                {settings.certificate_template && (
                  <img src={settings.certificate_template} className="mt-2 w-32 h-20 object-cover rounded-lg border border-[#E5E0D8]" />
                )}
              </div>
              <div>
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">Studio Logo (Image)</label>
                <input 
                  type="file"
                  accept="image/*"
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setSettings({...settings, logo: reader.result as string});
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                {settings.logo && (
                  <img src={settings.logo} className="mt-2 w-16 h-16 object-cover rounded-lg border border-[#E5E0D8]" />
                )}
              </div>
              <div>
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">Background Theme</label>
                <select 
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                  value={settings.theme}
                  onChange={e => setSettings({...settings, theme: e.target.value as any})}
                >
                  <option value="dark" className="bg-[#EAE5DE]">Classic Dark</option>
                  <option value="midnight" className="bg-[#EAE5DE]">Midnight Blue</option>
                  <option value="studio" className="bg-[#EAE5DE]">Studio Purple</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">About Studio Description</label>
                <textarea 
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border h-24"
                  value={settings.about_studio}
                  onChange={e => setSettings({...settings, about_studio: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">Our Mission</label>
                <textarea 
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border h-24"
                  value={settings.about_mission}
                  onChange={e => setSettings({...settings, about_mission: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-black text-[#3D3A35] uppercase tracking-widest mb-2">The Team</label>
                <textarea 
                  className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border h-24"
                  value={settings.about_team}
                  onChange={e => setSettings({...settings, about_team: e.target.value})}
                />
              </div>
            </div>
            <button className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20">
              Update Studio Settings
            </button>

            <div className="pt-12 border-t border-[#E5E0D8]">
              <h4 className="text-xs font-black text-red-400 uppercase tracking-widest mb-4">Danger Zone</h4>
              <button 
                type="button"
                onClick={async () => {
                  const code = prompt('DANGER: This will clear all data except admins. Enter security code:');
                  if (!code) return;
                  
                  try {
                    const res = await fetch('/api/admin/clear-database', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                      },
                      body: JSON.stringify({ securityCode: code })
                    });
                    
                    if (res.ok) {
                      alert('Database cleared successfully. Reloading...');
                      window.location.reload();
                    } else {
                      const data = await res.json();
                      alert(data.error || 'Failed to clear database');
                    }
                  } catch (err) {
                    alert('Error clearing database');
                  }
                }}
                className="flex items-center gap-2 px-6 py-3 bg-red-500/10 text-red-400 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-500 hover:text-[#3D3A35] transition-all"
              >
                <Trash2 className="w-4 h-4" /> Clear Whole Database
              </button>
            </div>
          </form>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-md space-y-12">
            <div className="space-y-8">
              <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Admin Profile Settings</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="flex justify-center mb-8">
                  <div className="relative group">
                    <div className="w-32 h-32 bg-[#FDFBF7]/5 rounded-[40px] border border-[#E5E0D8] overflow-hidden flex items-center justify-center">
                      {profileData.profile_photo ? (
                        <img src={profileData.profile_photo} className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-12 h-12 text-stone-700" />
                      )}
                    </div>
                    <label className="absolute inset-0 flex items-center justify-center bg-[#E5E0D8]/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-[40px]">
                      <span className="text-[10px] font-black text-[#3D3A35] uppercase tracking-widest">Change</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setProfileData({...profileData, profile_photo: reader.result as string});
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Full Name</label>
                    <input 
                      className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                      value={profileData.name}
                      onChange={e => setProfileData({...profileData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Mobile Number</label>
                    <input 
                      className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                      value={profileData.mobile}
                      onChange={e => setProfileData({...profileData, mobile: e.target.value})}
                    />
                  </div>
                </div>
                {profileMessage && <p className="text-[#D4A373] text-xs font-black uppercase tracking-wider">{profileMessage}</p>}
                <button className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20">
                  Update Profile
                </button>
              </form>
            </div>

            <div className="space-y-8">
              <h3 className="text-xl font-black text-[#3D3A35] tracking-tight">Security</h3>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Change Password</label>
                  <input 
                    type="password"
                    className="w-full px-4 py-3 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-xl text-[#3D3A35] font-bold focus:outline-none focus:neon-border"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                  />
                </div>
                {passwordMessage && <p className="text-[#D4A373] text-xs font-black uppercase tracking-wider">{passwordMessage}</p>}
                <button className="w-full bg-[#FDFBF7]/5 border border-[#E5E0D8] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-[#FDFBF7]/10 transition-all">
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}
      </motion.div>

      {/* Student Details Modal */}
      {selectedStudentId && studentDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[#FDFBF7]/80 backdrop-blur-sm"
            onClick={() => setSelectedStudentId(null)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-[48px] p-10 relative z-10 border border-[#E5E0D8]"
          >
            <div className="flex justify-between items-start mb-10">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-[#D4A373]/20 rounded-[32px] flex items-center justify-center text-3xl font-black text-[#D4A373]">
                  {studentDetails.student.name[0]}
                </div>
                <div>
                  <h2 className="text-3xl font-black text-[#3D3A35] tracking-tighter">{studentDetails.student.name}</h2>
                  <p className="text-[#7C756D] font-bold uppercase tracking-widest">@{studentDetails.student.username} • {studentDetails.student.email}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedStudentId(null)}
                className="p-3 bg-[#FDFBF7]/5 rounded-2xl text-[#7C756D] hover:text-[#3D3A35] transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="space-y-6">
                <h3 className="text-xs font-black text-[#D4A373] uppercase tracking-widest flex items-center gap-2">
                  <BookOpen className="w-3 h-3" /> Enrollments
                </h3>
                <div className="space-y-3">
                  {studentDetails.enrollments.map((e: any) => (
                    <div key={e.id} className="p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8]">
                      <p className="font-bold text-[#3D3A35] text-sm">{e.course_name}</p>
                      <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest mt-1">Status: {e.status}</p>
                      <p className="text-[10px] text-[#7C756D] mt-1">Started: {new Date(e.created_at).toLocaleDateString()}</p>
                    </div>
                  ))}
                  {studentDetails.enrollments.length === 0 && <p className="text-xs text-[#7C756D] italic">No enrollments found</p>}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xs font-black text-[#D4A373] uppercase tracking-widest flex items-center gap-2">
                  <HistoryIcon className="w-3 h-3" /> Payment History
                </h3>
                <div className="bg-[#FDFBF7]/5 rounded-3xl p-6 border border-[#E5E0D8] mb-4">
                  <p className="text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-1">Total Paid</p>
                  <p className="text-2xl font-black text-[#D4A373] tracking-tighter">₹{studentDetails.totalPaid}</p>
                </div>
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                  {studentDetails.payments.map((p: any) => (
                    <div key={p.id} className="p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8]">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-bold text-[#3D3A35] text-xs">₹{p.amount}</p>
                        <p className="text-[8px] text-[#7C756D]">{new Date(p.payment_date).toLocaleDateString()}</p>
                      </div>
                      <p className="text-[10px] text-[#7C756D] truncate font-mono">{p.transaction_id}</p>
                      <p className="text-[8px] text-[#7C756D] mt-1 uppercase tracking-widest font-black">{p.course_name}</p>
                    </div>
                  ))}
                  {studentDetails.payments.length === 0 && <p className="text-xs text-[#7C756D] italic">No payments recorded</p>}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xs font-black text-[#5A5A40] uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-3 h-3" /> Attendance
                </h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                  {studentDetails.attendance.map((a: any) => (
                    <div key={a.id} className="p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8] flex justify-between items-center">
                      <div>
                        <p className="font-bold text-[#3D3A35] text-xs">{a.course_name}</p>
                        <p className="text-[10px] text-[#7C756D]">{a.class_date}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${a.status === 'present' ? 'bg-[#D4A373]/20 text-[#D4A373]' : 'bg-red-500/20 text-red-400'}`}>
                        {a.status}
                      </span>
                    </div>
                  ))}
                  {studentDetails.attendance.length === 0 && <p className="text-xs text-[#7C756D] italic">No attendance records</p>}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xs font-black text-[#5A5A40] uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" /> Progress
                </h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                  {studentDetails.progress.map((p: any) => (
                    <div key={p.id} className="p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8]">
                      <p className="text-xs text-[#3D3A35] leading-relaxed mb-2">{p.update_text}</p>
                      <div className="flex justify-between items-center">
                        <p className="text-[8px] text-[#7C756D] font-black uppercase tracking-widest">By {p.updated_by_name}</p>
                        <p className="text-[8px] text-[#7C756D]">{new Date(p.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                  {studentDetails.progress.length === 0 && <p className="text-xs text-[#7C756D] italic">No progress updates</p>}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label, count }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap ${
      active ? 'bg-[#D4A373] text-[#3D3A35] shadow-xl shadow-[#D4A373]/20' : 'bg-[#FDFBF7]/5 text-[#7C756D] hover:text-[#3D3A35] border border-[#E5E0D8]'
    }`}
  >
    {icon}
    {label}
    {count !== undefined && <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] ${active ? 'bg-[#FDFBF7]/20 text-[#3D3A35]' : 'bg-[#FDFBF7]/10 text-[#7C756D]'}`}>{count}</span>}
  </button>
);

const StatCard = ({ icon, label, value, color }: any) => (
  <div className={`p-8 rounded-[40px] glass-card border border-[#E5E0D8] transition-transform hover:scale-[1.02]`}>
    <div className={`w-12 h-12 ${color.replace('bg-', 'bg-opacity-10 bg-')} rounded-2xl flex items-center justify-center mb-6 shadow-sm`}>
      {icon}
    </div>
    <p className="text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-1">{label}</p>
    <p className="text-3xl font-black text-[#3D3A35] tracking-tighter">{value}</p>
  </div>
);
