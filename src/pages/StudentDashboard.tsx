import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Course, Enrollment, Attendance, AppSettings, Product, Order, Coupon } from '../types';
import { Book, Award, Share2, Guitar, CheckCircle, Clock, Share, Video, Lock, User as UserIcon, X, Mail, Phone as PhoneIcon, IndianRupee, Download, Camera, ShoppingBag, Truck, MapPin, Tag, FileText, BookOpen, Package } from 'lucide-react';
import { motion } from 'motion/react';

export const StudentDashboard: React.FC = () => {
  const { user, token, login } = useAuth();
  const [view, setView] = useState<'browse' | 'my-courses' | 'group' | 'referral' | 'profile' | 'contact' | 'store' | 'notes' | 'my-orders'>('browse');
  const [courses, setCourses] = useState<Course[]>([]);
  const [myEnrollments, setMyEnrollments] = useState<Enrollment[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [oneToOneClasses, setOneToOneClasses] = useState<any[]>([]);
  const [groupClasses, setGroupClasses] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  
  // Store Checkout
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2>(1);
  const [checkoutForm, setCheckoutForm] = useState({
    address_line1: '',
    address_line2: '',
    landmark: '',
    city: '',
    state: '',
    pincode: '',
    coupon_code: '',
    transaction_id: '',
    payment_screenshot: ''
  });
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [isCouponValid, setIsCouponValid] = useState<boolean | null>(null);
  
  // Enrollment Modal
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [enrollmentStep, setEnrollmentStep] = useState<1 | 2 | 3>(1);
  const [enrollmentForm, setEnrollmentForm] = useState({ mobile: '', address: '', referral_code: '', transaction_id: '', payment_screenshot: '' });
  const [discountApplied, setDiscountApplied] = useState(0);
  const [isReferralValid, setIsReferralValid] = useState<boolean | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [lastEnrollment, setLastEnrollment] = useState<any>(null);

  // Password Change
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    profile_photo: user?.profile_photo || ''
  });
  const [profileMessage, setProfileMessage] = useState('');
  const [callForm, setCallForm] = useState({ mobile: user?.mobile || '', reason: '' });
  const [callMessage, setCallMessage] = useState('');

  const fetchData = async () => {
    if (!token) return;
    const headers = { 'Authorization': `Bearer ${token}` };
    try {
      const [cRes, eRes, aRes, oRes, gRes, sRes, certRes, pRes, ordRes, nRes] = await Promise.all([
        fetch('/api/courses', { headers }),
        fetch('/api/student/enrollments', { headers }),
        fetch('/api/student/attendance', { headers }),
        fetch('/api/classes/one-to-one', { headers }),
        fetch('/api/student/group-classes', { headers }),
        fetch('/api/admin/settings', { headers }),
        fetch('/api/student/my-certificates', { headers }),
        fetch('/api/products', { headers }),
        fetch('/api/store/orders', { headers }),
        fetch('/api/student/notes', { headers })
      ]);
      if (cRes.ok) setCourses(await cRes.json());
      if (eRes.ok) setMyEnrollments(await eRes.json());
      if (aRes.ok) setAttendance(await aRes.json());
      if (oRes.ok) setOneToOneClasses(await oRes.json());
      if (gRes.ok) setGroupClasses(await gRes.json());
      if (sRes.ok) setSettings(await sRes.json());
      if (certRes.ok) setCertificates(await certRes.json());
      if (pRes.ok) setProducts(await pRes.json());
      if (ordRes.ok) setMyOrders(await ordRes.json());
      if (nRes.ok) setNotes(await nRes.json());
    } catch (err) {
      console.error('Error fetching student data:', err);
    }
  };

  useEffect(() => { fetchData(); }, [view]);

  const validateCoupon = async (code: string) => {
    if (!code) {
      setCouponDiscount(0);
      setIsCouponValid(null);
      return;
    }
    try {
      const res = await fetch('/api/store/validate-coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ code })
      });
      const data = await res.json();
      if (res.ok) {
        setCouponDiscount(data.discount_amount);
        setIsCouponValid(true);
      } else {
        setCouponDiscount(0);
        setIsCouponValid(false);
      }
    } catch (err) {
      console.error(err);
      setCouponDiscount(0);
      setIsCouponValid(false);
    }
  };

  const handleBuyProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    
    const productPrice = Math.round(selectedProduct.mrp * (1 - selectedProduct.discount_percent / 100));
    const finalAmount = productPrice - couponDiscount;

    const res = await fetch('/api/store/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        product_id: selectedProduct.id,
        address_line1: checkoutForm.address_line1,
        address_line2: checkoutForm.address_line2,
        landmark: checkoutForm.landmark,
        city: checkoutForm.city,
        state: checkoutForm.state,
        pincode: checkoutForm.pincode,
        coupon_code: checkoutForm.coupon_code || null,
        discount_amount: couponDiscount,
        final_amount: finalAmount,
        transaction_id: checkoutForm.transaction_id,
        payment_screenshot: checkoutForm.payment_screenshot
      })
    });
    
    if (res.ok) {
      alert('Order placed successfully! We will dispatch it soon.');
      setSelectedProduct(null);
      setCheckoutStep(1);
      setCheckoutForm({ address_line1: '', address_line2: '', landmark: '', city: '', state: '', pincode: '', coupon_code: '', transaction_id: '', payment_screenshot: '' });
      setCouponDiscount(0);
      setIsCouponValid(null);
      fetchData();
    } else {
      alert('Failed to place order');
    }
  };

  const validateReferral = async (code: string) => {
    if (!code) {
      setDiscountApplied(0);
      setIsReferralValid(null);
      return;
    }
    // Simple validation for demo, in real app call API
    if (code.length >= 5) {
      setDiscountApplied(parseInt(settings?.referral_discount || '0'));
      setIsReferralValid(true);
    } else {
      setDiscountApplied(0);
      setIsReferralValid(false);
    }
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    
    const registrationFee = myEnrollments.length > 0 ? 0 : 200;
    const totalPaid = selectedCourse.price + registrationFee - discountApplied;

    const res = await fetch('/api/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        course_id: selectedCourse.id,
        registration_fee: registrationFee,
        discount_amount: discountApplied,
        total_paid: totalPaid,
        ...enrollmentForm
      })
    });
    
    if (res.ok) {
      setLastEnrollment({
        courseName: selectedCourse.name,
        totalPaid,
        transactionId: enrollmentForm.transaction_id,
        mobile: enrollmentForm.mobile
      });
      setShowConfirmation(true);
      
      // WhatsApp Receipt
      const message = `Hello ${user?.name}, your enrollment for ${selectedCourse.name} is confirmed! Total Paid: ₹${totalPaid} (Course: ₹${selectedCourse.price} + Reg Fee: ₹${registrationFee} - Discount: ₹${discountApplied}). Transaction ID: ${enrollmentForm.transaction_id}`;
      const whatsappUrl = `https://wa.me/${enrollmentForm.mobile}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');

      setSelectedCourse(null);
      setEnrollmentStep(1);
      setEnrollmentForm({ mobile: '', address: '', referral_code: '', transaction_id: '', payment_screenshot: '' });
      setDiscountApplied(0);
      setIsReferralValid(null);
      fetchData();
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ newPassword })
      });
      if (res.ok) {
        setPasswordMessage('Password changed successfully');
        setNewPassword('');
      }
    } catch (err) {
      console.error(err);
    }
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
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestCall = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/contact/request-call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        username: user?.username, 
        mobile: callForm.mobile, 
        reason: callForm.reason 
      })
    });
    if (res.ok) {
      setCallMessage('Request sent! We will call you within 24 hours.');
      setCallForm({ mobile: user?.mobile || '', reason: '' });
      setTimeout(() => setCallMessage(''), 5000);
    }
  };

  const filteredCourses = difficultyFilter === 'All' 
    ? courses 
    : courses.filter(c => c.difficulty_level === difficultyFilter);

  const handleDownloadReceipt = (enrollment: Enrollment) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 600;
    canvas.height = 800;
    
    if (ctx) {
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 40px Inter';
      ctx.fillText('राग & Rhythm Academy Receipt', 50, 80);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '20px Inter';
      ctx.fillText(`Date: ${new Date(enrollment.created_at).toLocaleDateString()}`, 50, 140);
      ctx.fillText(`Student: ${user?.name}`, 50, 180);
      ctx.fillText(`Course: ${enrollment.course_name}`, 50, 220);
      
      ctx.strokeStyle = '#292524';
      ctx.beginPath();
      ctx.moveTo(50, 260);
      ctx.lineTo(550, 260);
      ctx.stroke();
      
      ctx.fillText('Course Fee:', 50, 320);
      ctx.textAlign = 'right';
      ctx.fillText(`₹${enrollment.total_paid ? enrollment.total_paid - (enrollment.registration_fee || 200) + (enrollment.discount_amount || 0) : 0}`, 550, 320);
      
      ctx.textAlign = 'left';
      ctx.fillText('Registration Fee:', 50, 360);
      ctx.textAlign = 'right';
      ctx.fillText(`₹${enrollment.registration_fee || 200}`, 550, 360);
      
      if (enrollment.discount_amount) {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ef4444';
        ctx.fillText('Discount:', 50, 400);
        ctx.textAlign = 'right';
        ctx.fillText(`-₹${enrollment.discount_amount}`, 550, 400);
      }
      
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 30px Inter';
      ctx.textAlign = 'left';
      ctx.fillText('Total Paid:', 50, 480);
      ctx.textAlign = 'right';
      ctx.fillText(`₹${enrollment.total_paid}`, 550, 480);
      
      ctx.fillStyle = '#78716c';
      ctx.font = 'italic 16px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('Thank you for choosing राग & Rhythm Academy!', 300, 750);
    }
    
    const link = document.createElement('a');
    link.download = `receipt-${enrollment.id}.png`;
    link.href = canvas.toDataURL();
    link.click();

    // WhatsApp share simulation
    const message = `Hello, here is my payment receipt for the course ${enrollment.course_name}. Total Paid: ₹${enrollment.total_paid}.`;
    const whatsappUrl = `https://wa.me/${settings?.whatsapp_number || '918873500600'}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="p-6 max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
      <div className="w-full lg:w-64 shrink-0">
        <header className="mb-8">
          <h1 className="text-4xl font-black text-[#3D3A35] tracking-tighter mb-2">
            Hello, <span className="music-gradient-text">{user?.name}</span>!
          </h1>
          <p className="text-[#7C756D] font-medium tracking-wide">Ready to master the strings today?</p>
        </header>

        <div className="flex flex-col gap-2">
          <NavBtn active={view === 'browse'} onClick={() => setView('browse')} icon={<Book className="w-4 h-4" />} label="Browse Courses" />
          <NavBtn active={view === 'my-courses'} onClick={() => setView('my-courses')} icon={<Award className="w-4 h-4" />} label="My Learning" />
          <NavBtn active={view === 'group'} onClick={() => setView('group')} icon={<Video className="w-4 h-4" />} label="Group Classes" />
          <NavBtn active={view === 'notes'} onClick={() => setView('notes')} icon={<BookOpen className="w-4 h-4" />} label="Notes" />
          <NavBtn active={view === 'store'} onClick={() => setView('store')} icon={<ShoppingBag className="w-4 h-4" />} label="Store" />
          <NavBtn active={view === 'my-orders'} onClick={() => setView('my-orders')} icon={<Package className="w-4 h-4" />} label="My Orders" />
          <NavBtn active={view === 'referral'} onClick={() => setView('referral')} icon={<Share2 className="w-4 h-4" />} label="Refer & Earn" />
          <NavBtn active={view === 'contact'} onClick={() => setView('contact')} icon={<Mail className="w-4 h-4" />} label="Contact Us" />
          <NavBtn active={view === 'profile'} onClick={() => setView('profile')} icon={<UserIcon className="w-4 h-4" />} label="My Profile" />
        </div>
      </div>

      <div className="flex-grow min-w-0">
        <motion.div key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {view === 'browse' && (
          <div className="space-y-12">
            <div className="flex items-center gap-4 glass-card p-4 rounded-[32px] overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-black text-[#7C756D] uppercase tracking-widest whitespace-nowrap ml-4">Level Filter:</span>
              {['All', 'Beginner', 'Intermediate', 'Advanced'].map(level => (
                <button
                  key={level}
                  onClick={() => setDifficultyFilter(level)}
                  className={`px-6 py-2 rounded-2xl text-xs font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                    difficultyFilter === level 
                    ? 'bg-[#FDFBF7] text-stone-900 shadow-xl shadow-white/10' 
                    : 'text-[#7C756D] hover:text-[#3D3A35]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredCourses.map(course => (
                <div key={course.id} className="glass-card rounded-[48px] p-10 flex flex-col hover:neon-border transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="text-2xl font-black text-[#3D3A35] tracking-tight leading-none group-hover:music-gradient-text transition-all">{course.name}</h3>
                    <span className="bg-[#D4A373] text-[#3D3A35] px-5 py-2 rounded-2xl text-xs font-black shadow-xl shadow-[#D4A373]/20">₹{course.price}</span>
                  </div>
                  <div className="mb-8 flex flex-wrap gap-2">
                    <span className="text-[10px] font-black uppercase px-4 py-1.5 rounded-full bg-[#5A5A40]/10 text-[#5A5A40]">{course.course_type || 'Guitar'}</span>
                    <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full ${
                      course.difficulty_level === 'Beginner' ? 'bg-[#D4A373]/10 text-[#D4A373]' :
                      course.difficulty_level === 'Intermediate' ? 'bg-[#D4A373]/10 text-[#D4A373]' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {course.difficulty_level}
                    </span>
                  </div>
                  <p className="text-[#7C756D] text-sm mb-10 flex-grow font-medium leading-relaxed">{course.description}</p>
                  <div className="flex items-center gap-4 text-xs text-[#7C756D] mb-4 font-black uppercase tracking-[0.2em]">
                    <div className="w-10 h-10 bg-[#FDFBF7]/5 rounded-2xl flex items-center justify-center border border-[#E5E0D8]">
                      <Clock className="w-5 h-5 text-[#D4A373]" />
                    </div>
                    <span>{course.hours_per_month} Hrs/Mo • {course.classes_per_month} Classes</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#7C756D] mb-10 font-black uppercase tracking-[0.2em]">
                    <div className="w-10 h-10 bg-[#FDFBF7]/5 rounded-2xl flex items-center justify-center border border-[#E5E0D8]">
                      <IndianRupee className="w-5 h-5 text-[#D4A373]" />
                    </div>
                    <div className="flex flex-col">
                      <span>Tutor: {course.teacher_name} {course.teacher_qualifications && <span className="text-[9px] text-[#7C756D] normal-case font-medium italic">({course.teacher_qualifications})</span>}</span>
                      <span className="text-[#D4A373] mt-1">₹{Math.round(course.price / (course.hours_per_month || 1))}/hour</span>
                    </div>
                  </div>
                  
                  {course.enrollment_status === 'enrolled' ? (
                    <div className="flex items-center justify-center gap-3 text-[#D4A373] font-black py-5 bg-[#D4A373]/10 rounded-[24px] uppercase text-xs tracking-widest border border-[#D4A373]/20">
                      <CheckCircle className="w-5 h-5" /> Enrolled
                    </div>
                  ) : course.enrollment_status === 'pending' ? (
                    <div className="flex items-center justify-center gap-3 text-[#D4A373] font-black py-5 bg-[#D4A373]/10 rounded-[24px] uppercase text-xs tracking-widest border border-[#D4A373]/20">
                      <Clock className="w-5 h-5" /> Pending Approval
                    </div>
                  ) : (
                    <button 
                      onClick={() => setSelectedCourse(course)}
                      className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#E5E0D8] transition-all shadow-xl shadow-stone-900/20 uppercase text-xs tracking-widest"
                    >
                      Enroll Now
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'my-courses' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {myEnrollments.filter(e => e.status === 'enrolled').map(e => (
                <div key={e.id} className="glass-card rounded-[40px] p-8 group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4A373]/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                  <h3 className="text-2xl font-black mb-4 text-stone-900 tracking-tight">{e.course_name}</h3>
                  <p className="text-[#7C756D] text-sm mb-8 font-medium leading-relaxed">{e.course_description}</p>
                  <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-black text-emerald-700 uppercase tracking-widest mb-2">Class Materials Unlocked</h4>
                      <p className="text-xs text-emerald-600 font-medium">Access all resources and attend sessions.</p>
                      {e.next_payment_date && (
                        <p className="text-[10px] text-emerald-800 font-black uppercase mt-2 tracking-wider">
                          Next Payment Due: {new Date(e.next_payment_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <button 
                      onClick={() => handleDownloadReceipt(e)}
                      className="p-3 bg-[#D4A373] text-[#3D3A35] rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-[#D4A373]/20"
                      title="Download Receipt"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
              {myEnrollments.filter(e => e.status === 'enrolled').length === 0 && (
                <div className="col-span-full py-20 text-center bg-[#FDFBF7]/5 rounded-[40px] border-2 border-dashed border-[#E5E0D8]">
                  <p className="text-[#7C756D] font-bold">You haven't enrolled in any courses yet.</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-8">
                <div className="glass-card rounded-[40px] shadow-xl border border-[#E5E0D8] overflow-hidden">
                  <div className="p-8 border-b border-[#E5E0D8] bg-[#FDFBF7]/5">
                    <h3 className="font-black text-xl tracking-tight text-[#3D3A35]">Attendance History</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-[#FDFBF7]/5 text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                          <th className="p-8 font-black">Date</th>
                          <th className="p-8 font-black">Course</th>
                          <th className="p-8 font-black">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {attendance.map(a => (
                          <tr key={a.id} className="hover:bg-[#FDFBF7]/5 transition-colors">
                            <td className="p-8 text-sm font-bold text-[#3D3A35]">{a.class_date}</td>
                            <td className="p-8 text-sm font-medium text-[#7C756D]">{a.course_name}</td>
                            <td className="p-8">
                              <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider ${
                                a.status === 'present' ? 'bg-[#D4A373]/20 text-[#D4A373]' : 'bg-red-500/20 text-red-400'
                              }`}>
                                {a.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {attendance.length === 0 && (
                          <tr>
                            <td colSpan={3} className="p-20 text-center text-[#7C756D] font-medium italic">No attendance records found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="glass-card rounded-[40px] shadow-xl border border-[#E5E0D8] overflow-hidden">
                  <div className="p-8 border-b border-[#E5E0D8] bg-[#FDFBF7]/5">
                    <h3 className="font-black text-xl tracking-tight text-[#3D3A35]">My Certificates</h3>
                  </div>
                  <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {certificates.map(c => (
                      <div key={c.id} className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] flex justify-between items-center group">
                        <div>
                          <p className="font-black text-[#3D3A35]">{c.course_name}</p>
                          <p className="text-[10px] text-[#7C756D] font-bold uppercase">Issued on {new Date(c.issued_at).toLocaleDateString()}</p>
                        </div>
                        <button 
                          onClick={() => window.open(c.certificate_url)}
                          className="p-3 bg-[#D4A373] text-[#3D3A35] rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-[#D4A373]/20"
                        >
                          <Award className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                    {certificates.length === 0 && (
                      <p className="col-span-full text-center py-10 text-[#7C756D] font-medium italic">No certificates issued yet</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1 space-y-8">
                <h3 className="font-black text-xl tracking-tight text-[#3D3A35]">1-to-1 Sessions</h3>
                <div className="space-y-4">
                  {oneToOneClasses.map(c => (
                    <div key={c.id} className="bg-[#FDFBF7]/5 text-[#3D3A35] p-6 rounded-3xl border border-[#E5E0D8] shadow-xl">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-[#D4A373]/20 rounded-xl flex items-center justify-center">
                          <Video className="w-5 h-5 text-[#D4A373]" />
                        </div>
                        <div>
                          <p className="font-black text-sm">{c.timing}</p>
                          <p className="text-[10px] text-[#7C756D] font-bold uppercase tracking-widest">With {c.teacher_name}</p>
                        </div>
                      </div>
                      <p className="text-xs text-[#7C756D] font-medium bg-[#E5E0D8]/20 p-3 rounded-xl mb-4">{c.details}</p>
                      {c.meeting_link && (
                        c.meeting_link.toLowerCase().startsWith('http') ? (
                          <a 
                            href={c.meeting_link} 
                            target="_blank" 
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 w-full bg-[#D4A373] text-[#3D3A35] py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg shadow-[#D4A373]/20"
                          >
                            <Video className="w-4 h-4" /> Join Session
                          </a>
                        ) : (
                          <div className="bg-[#FDFBF7]/10 p-4 rounded-2xl text-xs font-medium text-[#3D3A35] mt-4 border border-[#E5E0D8]">
                            <p className="font-black text-[10px] uppercase text-[#7C756D] mb-2 tracking-widest">Meeting Details</p>
                            {c.meeting_link}
                          </div>
                        )
                      )}
                    </div>
                  ))}
                  {oneToOneClasses.length === 0 && (
                    <div className="bg-[#FDFBF7]/5 p-8 rounded-3xl border border-dashed border-[#E5E0D8] text-center">
                      <p className="text-[#7C756D] text-xs font-bold">No private sessions scheduled</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'notes' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-black text-[#3D3A35] mb-6 flex items-center gap-3">
              <FileText className="w-6 h-6 text-[#D4A373]" />
              Teacher Notes & Resources
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {notes.map(note => (
                <div key={note.id} className="bg-[#EAE5DE] p-6 rounded-[32px] border border-[#E5E0D8] relative group hover:border-[#D4A373]/30 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="inline-block px-3 py-1 bg-[#FDFBF7]/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-[#7C756D]">
                      {note.course_name}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-[#7C756D]">
                      <UserIcon className="w-3 h-3" />
                      {note.teacher_name}
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-[#3D3A35] mb-2">{note.title}</h3>
                  <p className="text-[#7C756D] text-sm mb-4 whitespace-pre-wrap">{note.content}</p>
                  {note.file_url && (
                    <a href={note.file_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[#D4A373] text-xs font-bold hover:underline bg-[#D4A373]/10 px-4 py-2 rounded-xl">
                      <Download className="w-3 h-3" />
                      Download Resource
                    </a>
                  )}
                  <p className="text-[10px] text-[#7C756D] mt-4 font-bold">
                    Shared on {new Date(note.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {notes.length === 0 && (
                <div className="col-span-full text-center py-12 text-[#7C756D] font-medium italic">
                  No notes shared by your teachers yet
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'group' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-black text-[#3D3A35] tracking-tight">My Group Classes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {groupClasses.map(c => (
                <div key={c.id} className="glass-card p-6 rounded-[32px] border-[#D4A373]/20 hover:border-[#D4A373]/40 transition-all">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-[#D4A373]/20 rounded-2xl flex items-center justify-center text-[#D4A373]">
                      <Video className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-black text-[#3D3A35] text-lg">Group Session</p>
                      <p className="text-[#7C756D] text-xs font-bold">{c.timing}</p>
                    </div>
                  </div>
                  <div className="bg-[#FDFBF7]/5 p-4 rounded-2xl mb-6">
                    <p className="text-sm text-[#3D3A35] font-medium">{c.details || 'No additional details provided.'}</p>
                    <p className="text-xs text-[#7C756D] mt-2 font-bold">Teacher: {c.teacher_name}</p>
                  </div>
                  {c.meeting_link && (
                    c.meeting_link.toLowerCase().startsWith('http') ? (
                      <a 
                        href={c.meeting_link} 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 w-full bg-[#D4A373] text-[#3D3A35] py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-600 transition-all"
                      >
                        <Video className="w-4 h-4" /> Join Meeting
                      </a>
                    ) : (
                      <div className="bg-[#FDFBF7]/10 p-4 rounded-2xl text-xs font-medium text-[#3D3A35] mt-4 border border-[#E5E0D8]">
                        <p className="font-black text-[10px] uppercase text-[#7C756D] mb-2 tracking-widest">Meeting Details</p>
                        {c.meeting_link}
                      </div>
                    )
                  )}
                </div>
              ))}
              {groupClasses.length === 0 && (
                <div className="col-span-full py-12 text-center text-[#7C756D] font-medium italic glass-card rounded-[32px]">
                  No group classes scheduled yet.
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'referral' && (
          <div className="max-w-xl mx-auto glass-card rounded-[40px] p-12 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#D4A373]" />
            <div className="w-24 h-24 bg-emerald-100 rounded-[32px] flex items-center justify-center mx-auto mb-8 rotate-3">
              <Share2 className="w-12 h-12 text-emerald-600" />
            </div>
            <h2 className="text-3xl font-black mb-4 tracking-tighter">Invite Your Friends</h2>
            <p className="text-[#7C756D] mb-10 font-medium">Share your unique code and get <span className="text-emerald-600 font-black">₹{settings?.referral_discount} off</span> on your next course enrollment!</p>
            
            <div className="bg-[#FDFBF7]/5 p-8 rounded-[32px] border-2 border-dashed border-[#E5E0D8] mb-8 group cursor-pointer" onClick={() => {
                navigator.clipboard.writeText(user?.referral_code || '');
                alert('Code copied to clipboard!');
              }}>
              <span className="text-[10px] text-[#7C756D] font-black uppercase tracking-[0.2em] block mb-4">Your Unique Code</span>
              <span className="text-5xl font-black text-[#3D3A35] tracking-tighter group-hover:scale-110 transition-transform block">{user?.referral_code}</span>
            </div>
            
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(user?.referral_code || '');
                  alert('Code copied to clipboard!');
                }}
                className="flex-1 bg-[#D4A373] text-[#3D3A35] font-black py-5 rounded-2xl hover:bg-emerald-600 transition-all shadow-xl shadow-[#D4A373]/30 uppercase text-xs tracking-widest"
              >
                Copy Referral Code
              </button>
              <button 
                onClick={() => {
                  const message = `Hey! Join राग & Rhythm Academy using my referral code: ${user?.referral_code} and get a discount of ₹${settings?.referral_discount} on your first course!`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
                }}
                className="flex-1 bg-green-600 text-[#3D3A35] font-black py-5 rounded-2xl hover:bg-green-700 transition-all shadow-xl shadow-green-600/30 uppercase text-xs tracking-widest flex items-center justify-center gap-2"
              >
                Share on WhatsApp
              </button>
            </div>
          </div>
        )}

        {view === 'profile' && (
          <div className="max-w-2xl mx-auto space-y-10">
            <div className="glass-card rounded-[40px] p-10">
              <h3 className="text-2xl font-black mb-8 tracking-tight">Account Settings</h3>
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
                    <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Full Name</label>
                    <input 
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={profileData.name}
                      onChange={e => setProfileData({...profileData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Mobile Number</label>
                    <input 
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-2xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={profileData.mobile}
                      onChange={e => setProfileData({...profileData, mobile: e.target.value})}
                    />
                  </div>
                </div>
                {profileMessage && <p className="text-emerald-600 text-xs font-black uppercase tracking-wider">{profileMessage}</p>}
                <button className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-emerald-600 transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest">
                  Update Profile
                </button>
              </form>
            </div>

            <div className="glass-card rounded-[40px] p-10">
              <h3 className="text-xl font-black mb-8 tracking-tight">Security</h3>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-3">Change Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-4 w-5 h-5 text-[#7C756D]" />
                    <input 
                      type="password"
                      className="w-full pl-12 pr-4 py-4 bg-stone-50 border border-stone-200 rounded-2xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                {passwordMessage && <p className="text-emerald-600 text-xs font-black uppercase tracking-wider">{passwordMessage}</p>}
                <button className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#E5E0D8] transition-all shadow-xl shadow-stone-900/20 uppercase text-xs tracking-widest">
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}

        {view === 'contact' && (
          <div className="max-w-2xl mx-auto glass-card rounded-[40px] p-12 text-center">
            <div className="w-24 h-24 bg-emerald-100 rounded-[32px] flex items-center justify-center mx-auto mb-8">
              <PhoneIcon className="w-12 h-12 text-emerald-600" />
            </div>
            <h2 className="text-3xl font-black mb-4 tracking-tighter">Get in Touch</h2>
            <p className="text-[#7C756D] mb-10 font-medium">Have questions or need support? We're here to help you on your music journey.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <a href="mailto:plugincreator.web@gmail.com" className="bg-stone-50 p-8 rounded-[32px] border border-stone-100 hover:bg-stone-100 transition-colors group">
                <Mail className="w-8 h-8 text-[#7C756D] mb-4 group-hover:text-[#D4A373] transition-colors mx-auto" />
                <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest mb-1">Email Us</p>
                <p className="font-bold text-stone-900">plugincreator.web@gmail.com</p>
              </a>
              <a href="tel:+918873500600" className="bg-stone-50 p-8 rounded-[32px] border border-stone-100 hover:bg-stone-100 transition-colors group">
                <PhoneIcon className="w-8 h-8 text-[#7C756D] mb-4 group-hover:text-[#D4A373] transition-colors mx-auto" />
                <p className="text-[10px] text-[#7C756D] font-black uppercase tracking-widest mb-1">Call Us</p>
                <p className="font-bold text-stone-900">+91 8873500600</p>
              </a>
            </div>

            {settings?.whatsapp_number && (
              <div className="mt-8">
                <a 
                  href={`https://wa.me/${settings.whatsapp_number}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-[#D4A373] text-[#3D3A35] px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-[#D4A373]/20"
                >
                  Chat on WhatsApp
                </a>
              </div>
            )}

            <div className="mt-16 pt-16 border-t border-stone-100 text-left">
              <h3 className="text-xl font-black mb-6 tracking-tight">Request a Call Back</h3>
              <p className="text-[#7C756D] mb-8 text-sm font-medium">Enter your details and our team will reach out within 24 hours.</p>
              
              <form onSubmit={handleRequestCall} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Username</label>
                    <input 
                      disabled
                      className="w-full px-4 py-3 bg-stone-100 border border-stone-200 rounded-xl text-[#7C756D] font-bold"
                      value={`@${user?.username}`}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Mobile Number</label>
                    <input 
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={callForm.mobile}
                      onChange={e => setCallForm({...callForm, mobile: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Reason for Contact</label>
                  <textarea 
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                    rows={3}
                    placeholder="Briefly describe your query..."
                    value={callForm.reason}
                    onChange={e => setCallForm({...callForm, reason: e.target.value})}
                    required
                  />
                </div>
                {callMessage && <p className="text-emerald-600 text-xs font-black uppercase tracking-wider">{callMessage}</p>}
                <button className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-[#E5E0D8] transition-all shadow-xl shadow-stone-900/20 uppercase text-xs tracking-widest">
                  Request Call Within 24 Hours
                </button>
              </form>
            </div>
          </div>
        )}

        {view === 'store' && (
          <div className="space-y-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h2 className="text-3xl font-black text-[#3D3A35] tracking-tight">Academy Store</h2>
                <p className="text-[#7C756D] font-medium">Premium gear for your musical journey.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map(product => (
                <div key={product.id} className="glass-card rounded-[40px] p-8 hover:neon-border transition-all group flex flex-col">
                  <div className="relative mb-6 rounded-3xl overflow-hidden aspect-[4/3]">
                    <img src={product.images[0] || 'https://picsum.photos/seed/music-academy/400/300'} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                    {product.discount_percent > 0 && (
                      <div className="absolute top-4 right-4 bg-red-500 text-[#3D3A35] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                        {product.discount_percent}% OFF
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-black text-[#3D3A35] mb-2 tracking-tight">{product.name}</h3>
                  <p className="text-[#7C756D] text-sm mb-4 line-clamp-2 flex-grow">{product.description}</p>
                  {product.contents && (
                    <div className="mb-6">
                      <p className="text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Contents</p>
                      <div className="flex flex-wrap gap-2">
                        {product.contents.split(',').map((item, i) => (
                          <span key={i} className="px-3 py-1 bg-[#FDFBF7]/5 rounded-lg text-xs font-bold text-[#3D3A35]">
                            {item.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-xs text-[#7C756D] font-bold uppercase tracking-widest">
                      <Truck className="w-4 h-4 text-[#D4A373]" />
                      <span>Delivery in 7-10 Days</span>
                    </div>
                    <div className="flex justify-between items-end border-t border-[#E5E0D8] pt-6">
                      <div>
                        <p className="text-[#7C756D] line-through text-xs font-bold">₹{product.mrp}</p>
                        <p className="text-2xl font-black text-[#D4A373] tracking-tighter">₹{Math.round(product.mrp * (1 - product.discount_percent / 100))}</p>
                      </div>
                      <button 
                        onClick={() => setSelectedProduct(product)}
                        className="bg-[#FDFBF7] text-[#3D3A35] px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-[#D4A373] transition-colors shadow-lg shadow-white/10"
                      >
                        Buy Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'my-orders' && (
          <div className="space-y-12">
            <div className="glass-card rounded-[40px] p-10 border border-[#E5E0D8]">
              <h3 className="text-xl font-black text-[#3D3A35] mb-8 tracking-tight">My Orders</h3>
              {myOrders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#E5E0D8] text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                        <th className="pb-4">Order ID</th>
                        <th className="pb-4">Product</th>
                        <th className="pb-4">Amount</th>
                        <th className="pb-4">Status</th>
                        <th className="pb-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {myOrders.map(order => (
                        <tr key={order.id} className="group">
                          <td className="py-4 font-mono text-xs text-[#7C756D]">#{order.id}</td>
                          <td className="py-4 font-bold text-[#3D3A35]">{order.product_name}</td>
                          <td className="py-4 font-black text-[#D4A373]">₹{order.final_amount}</td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                              order.status === 'delivered' ? 'bg-[#D4A373]/20 text-[#D4A373]' :
                              order.status === 'dispatched' ? 'bg-[#5A5A40]/20 text-[#5A5A40]' :
                              order.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                              'bg-[#D4A373]/20 text-[#D4A373]'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-4 text-xs text-[#7C756D]">{new Date(order.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 text-stone-800 mx-auto mb-4" />
                  <p className="text-[#7C756D] font-medium">You haven't placed any orders yet.</p>
                  <button onClick={() => setView('store')} className="mt-6 text-[#D4A373] font-bold hover:text-[#C9965C] transition-colors">
                    Browse Store
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
      </div>

      {/* Checkout Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-[#FDFBF7]/90 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-[48px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-12 border border-[#E5E0D8]"
          >
            <div className="flex justify-between items-start mb-10">
              <div>
                <h2 className="text-3xl font-black text-[#3D3A35] tracking-tighter">Checkout</h2>
                <p className="text-[#7C756D] font-bold mt-1">{selectedProduct.name}</p>
              </div>
              <button onClick={() => { setSelectedProduct(null); setCheckoutStep(1); }} className="text-[#7C756D] hover:text-[#3D3A35] transition-colors">
                <X className="w-8 h-8" />
              </button>
            </div>

            {checkoutStep === 1 && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-[#D4A373] uppercase tracking-widest flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Shipping Address
                  </h3>
                  <input placeholder="Address Line 1" className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]" value={checkoutForm.address_line1} onChange={e => setCheckoutForm({...checkoutForm, address_line1: e.target.value})} required />
                  <input placeholder="Address Line 2" className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]" value={checkoutForm.address_line2} onChange={e => setCheckoutForm({...checkoutForm, address_line2: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="Landmark" className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]" value={checkoutForm.landmark} onChange={e => setCheckoutForm({...checkoutForm, landmark: e.target.value})} required />
                    <input placeholder="City" className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]" value={checkoutForm.city} onChange={e => setCheckoutForm({...checkoutForm, city: e.target.value})} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input placeholder="State" className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]" value={checkoutForm.state} onChange={e => setCheckoutForm({...checkoutForm, state: e.target.value})} required />
                    <input placeholder="Pincode" className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]" value={checkoutForm.pincode} onChange={e => setCheckoutForm({...checkoutForm, pincode: e.target.value})} required />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-black text-[#D4A373] uppercase tracking-widest flex items-center gap-2">
                    <Tag className="w-4 h-4" /> Coupon Code
                  </h3>
                  <div className="relative">
                    <input 
                      placeholder="Enter Coupon Code" 
                      className={`w-full p-4 bg-[#FDFBF7]/5 border rounded-2xl font-bold text-[#3D3A35] uppercase tracking-widest focus:outline-none ${isCouponValid === true ? 'border-[#D4A373]' : isCouponValid === false ? 'border-red-500' : 'border-[#E5E0D8]'}`}
                      value={checkoutForm.coupon_code}
                      onChange={e => {
                        setCheckoutForm({...checkoutForm, coupon_code: e.target.value.toUpperCase()});
                        validateCoupon(e.target.value);
                      }}
                    />
                    {isCouponValid === true && <CheckCircle className="absolute right-4 top-4 w-5 h-5 text-[#D4A373]" />}
                  </div>
                  {couponDiscount > 0 && <p className="text-[#D4A373] text-xs font-black uppercase tracking-widest">Coupon Applied: ₹{couponDiscount} OFF</p>}
                </div>

                <button 
                  onClick={() => {
                    if (checkoutForm.address_line1 && checkoutForm.city && checkoutForm.state && checkoutForm.pincode) setCheckoutStep(2);
                    else alert('Please fill all address fields');
                  }}
                  className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest"
                >
                  Proceed to Payment
                </button>
              </div>
            )}

            {checkoutStep === 2 && (
              <div className="space-y-8">
                <div className="bg-[#FDFBF7]/5 p-6 rounded-3xl border border-[#E5E0D8] space-y-4">
                  <div className="flex justify-between text-sm text-[#7C756D] font-bold">
                    <span>Product Price</span>
                    <span>₹{Math.round(selectedProduct.mrp * (1 - selectedProduct.discount_percent / 100))}</span>
                  </div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-sm text-[#D4A373] font-bold">
                      <span>Coupon Discount</span>
                      <span>-₹{couponDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xl text-[#3D3A35] font-black pt-4 border-t border-[#E5E0D8]">
                    <span>Total Payable</span>
                    <span>₹{Math.round(selectedProduct.mrp * (1 - selectedProduct.discount_percent / 100)) - couponDiscount}</span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-[#D4A373]/10 p-6 rounded-3xl border border-[#D4A373]/20 text-center">
                    <p className="text-[10px] text-[#D4A373] font-black uppercase tracking-widest mb-2">Pay via UPI</p>
                    <p className="text-2xl font-black text-[#3D3A35] tracking-wider select-all">{settings?.admin_upi_id || 'strumx@upi'}</p>
                  </div>

                  <div className="space-y-4">
                    <input 
                      placeholder="Transaction ID / UTR" 
                      className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] focus:outline-none focus:border-[#D4A373]"
                      value={checkoutForm.transaction_id}
                      onChange={e => setCheckoutForm({...checkoutForm, transaction_id: e.target.value})}
                      required 
                    />
                    <div className="relative group">
                      <div className="w-full h-32 bg-[#FDFBF7]/5 rounded-2xl border-2 border-dashed border-[#E5E0D8] flex flex-col items-center justify-center cursor-pointer hover:border-[#D4A373]/50 transition-colors">
                        <Camera className="w-8 h-8 text-[#7C756D] mb-2 group-hover:text-[#D4A373] transition-colors" />
                        <p className="text-xs text-[#7C756D] font-bold uppercase tracking-widest group-hover:text-[#D4A373]">Upload Payment Screenshot</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setCheckoutForm({...checkoutForm, payment_screenshot: reader.result as string});
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </div>
                    {checkoutForm.payment_screenshot && (
                      <div className="relative w-full h-32 rounded-2xl overflow-hidden">
                        <img src={checkoutForm.payment_screenshot} className="w-full h-full object-cover" />
                        <button onClick={() => setCheckoutForm({...checkoutForm, payment_screenshot: ''})} className="absolute top-2 right-2 bg-[#E5E0D8]/50 p-1 rounded-full text-[#3D3A35]"><X className="w-4 h-4" /></button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setCheckoutStep(1)} className="flex-1 bg-[#FDFBF7]/5 text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#FDFBF7]/10 transition-all uppercase text-xs tracking-widest">Back</button>
                  <button 
                    onClick={handleBuyProduct}
                    className="flex-[2] bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest"
                  >
                    Confirm Order
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Enrollment Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-[#FDFBF7]/90 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-[48px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-12 border border-[#E5E0D8]"
          >
            <div className="flex justify-between items-start mb-10">
              <div>
                <h2 className="text-3xl font-black text-[#3D3A35] tracking-tighter">Enroll in {selectedCourse.name}</h2>
                <div className="flex gap-2 mt-2">
                  {[1, 2, 3].map(s => (
                    <div key={s} className={`h-1 w-8 rounded-full ${enrollmentStep >= s ? 'bg-[#D4A373]' : 'bg-[#FDFBF7]/10'}`} />
                  ))}
                </div>
              </div>
              <button onClick={() => { setSelectedCourse(null); setEnrollmentStep(1); }} className="text-[#7C756D] hover:text-[#3D3A35] transition-colors">
                <X className="w-8 h-8" />
              </button>
            </div>

            {enrollmentStep === 1 && (
              <div className="space-y-8">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                      <input 
                        placeholder="Referral Code" 
                        className={`w-full p-4 bg-[#FDFBF7]/5 border rounded-2xl font-bold text-[#3D3A35] placeholder-[#7C756D] focus:outline-none ${isReferralValid === true ? 'border-[#D4A373]' : isReferralValid === false ? 'border-red-500' : 'border-[#E5E0D8]'}`}
                        value={enrollmentForm.referral_code}
                        onChange={e => {
                          setEnrollmentForm({...enrollmentForm, referral_code: e.target.value});
                          validateReferral(e.target.value);
                        }}
                      />
                      {isReferralValid === true && <CheckCircle className="absolute right-4 top-4 w-5 h-5 text-[#D4A373]" />}
                    </div>
                    <input 
                      placeholder="Mobile Number" 
                      className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={enrollmentForm.mobile}
                      onChange={e => setEnrollmentForm({...enrollmentForm, mobile: e.target.value})}
                      required 
                    />
                  </div>
                  <textarea 
                    placeholder="Full Address" 
                    className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                    rows={3}
                    value={enrollmentForm.address}
                    onChange={e => setEnrollmentForm({...enrollmentForm, address: e.target.value})}
                    required 
                  />
                </div>
                <button 
                  onClick={() => {
                    if (enrollmentForm.mobile && enrollmentForm.address) setEnrollmentStep(2);
                    else alert('Please fill mobile and address');
                  }}
                  className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-5 rounded-2xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest"
                >
                  Continue to Payment
                </button>
              </div>
            )}

            {enrollmentStep === 2 && (
              <div className="space-y-8">
                <div className="bg-[#D4A373]/10 p-8 rounded-[32px] border border-[#D4A373]/20">
                  <h3 className="text-xs font-black text-[#D4A373] uppercase tracking-widest mb-6 text-center">Payment Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-[#7C756D]">Course Fee:</span>
                      <span className="text-[#3D3A35] font-bold">₹{selectedCourse.price}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-[#7C756D]">Registration Fee:</span>
                      <span className="text-[#3D3A35] font-bold">₹{myEnrollments.length > 0 ? 0 : 200}</span>
                    </div>
                    {discountApplied > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#7C756D]">Discount:</span>
                        <span className="text-[#D4A373] font-bold">-₹{discountApplied}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-4 border-t border-[#E5E0D8]">
                      <span className="text-xs font-black text-[#3D3A35] uppercase">Total to Pay:</span>
                      <span className="text-3xl font-black text-[#D4A373]">₹{selectedCourse.price + (myEnrollments.length > 0 ? 0 : 200) - discountApplied}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <p className="text-center text-[10px] font-black text-[#7C756D] uppercase tracking-widest">Select Payment App</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { name: 'GPay', color: 'bg-[#5A5A40]', url: `upi://pay?pa=${settings?.admin_upi_id}&pn=%E0%A4%B0%E0%A4%BE%E0%A4%97%20%26%20Rhythm%20Academy&am=${selectedCourse.price + (myEnrollments.length > 0 ? 0 : 200) - discountApplied}&cu=INR` },
                      { name: 'PhonePe', color: 'bg-purple-600', url: `upi://pay?pa=${settings?.admin_upi_id}&pn=%E0%A4%B0%E0%A4%BE%E0%A4%97%20%26%20Rhythm%20Academy&am=${selectedCourse.price + (myEnrollments.length > 0 ? 0 : 200) - discountApplied}&cu=INR` },
                      { name: 'Paytm', color: 'bg-sky-500', url: `upi://pay?pa=${settings?.admin_upi_id}&pn=%E0%A4%B0%E0%A4%BE%E0%A4%97%20%26%20Rhythm%20Academy&am=${selectedCourse.price + (myEnrollments.length > 0 ? 0 : 200) - discountApplied}&cu=INR` },
                      { name: 'Other UPI', color: 'bg-[#E5E0D8]', url: `upi://pay?pa=${settings?.admin_upi_id}&pn=%E0%A4%B0%E0%A4%BE%E0%A4%97%20%26%20Rhythm%20Academy&am=${selectedCourse.price + (myEnrollments.length > 0 ? 0 : 200) - discountApplied}&cu=INR` }
                    ].map(app => (
                      <a 
                        key={app.name}
                        href={app.url}
                        className={`${app.color} p-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:scale-105 transition-transform shadow-lg`}
                      >
                        <span className="text-[#3D3A35] font-black text-xs uppercase tracking-tighter">{app.name}</span>
                      </a>
                    ))}
                  </div>
                  <div className="p-4 bg-[#FDFBF7]/5 rounded-2xl border border-[#E5E0D8] text-center">
                    <p className="text-[10px] text-[#7C756D] font-bold uppercase mb-1">Manual UPI ID</p>
                    <p className="text-[#3D3A35] font-black font-mono">{settings?.admin_upi_id}</p>
                  </div>
                </div>

                <button 
                  onClick={() => setEnrollmentStep(3)}
                  className="w-full bg-[#FDFBF7] text-[#3D3A35] font-black py-5 rounded-2xl hover:bg-[#D4A373] transition-all shadow-xl shadow-white/5 uppercase text-xs tracking-widest"
                >
                  I've Made the Payment
                </button>
              </div>
            )}

            {enrollmentStep === 3 && (
              <form onSubmit={handleEnroll} className="space-y-8">
                <div className="space-y-6">
                  <div className="p-6 bg-[#D4A373]/10 rounded-3xl border border-[#D4A373]/20">
                    <p className="text-xs text-[#D4A373] font-medium text-center">Please enter the transaction ID from your payment app and upload the screenshot.</p>
                  </div>
                  <input 
                    placeholder="Transaction ID / Reference Number" 
                    className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                    value={enrollmentForm.transaction_id}
                    onChange={e => setEnrollmentForm({...enrollmentForm, transaction_id: e.target.value})}
                    required 
                  />
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest ml-2">Payment Screenshot</label>
                    <div className="relative group">
                      <input 
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="payment-screenshot-upload"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setEnrollmentForm({...enrollmentForm, payment_screenshot: reader.result as string});
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <label 
                        htmlFor="payment-screenshot-upload"
                        className="w-full p-4 bg-[#FDFBF7]/5 border border-[#E5E0D8] rounded-2xl font-bold text-[#7C756D] cursor-pointer flex items-center justify-between hover:bg-[#FDFBF7]/10 transition-all group-hover:neon-border"
                      >
                        <span className="truncate max-w-[200px]">
                          {enrollmentForm.payment_screenshot ? 'Screenshot Selected' : 'Choose from Gallery'}
                        </span>
                        <div className="w-8 h-8 bg-[#D4A373]/20 rounded-xl flex items-center justify-center">
                          <Camera className="w-4 h-4 text-[#D4A373]" />
                        </div>
                      </label>
                    </div>
                    {enrollmentForm.payment_screenshot && (
                      <div className="mt-2 relative w-20 h-20 rounded-xl overflow-hidden border border-[#E5E0D8]">
                        <img src={enrollmentForm.payment_screenshot} className="w-full h-full object-cover" />
                        <button 
                          type="button"
                          onClick={() => setEnrollmentForm({...enrollmentForm, payment_screenshot: ''})}
                          className="absolute top-1 right-1 bg-red-500 text-[#3D3A35] p-1 rounded-full"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setEnrollmentStep(2)}
                    className="flex-1 bg-[#FDFBF7]/5 text-[#3D3A35] font-black py-5 rounded-2xl hover:bg-[#FDFBF7]/10 transition-all uppercase text-xs tracking-widest"
                  >
                    Back
                  </button>
                  <button className="flex-[2] bg-[#D4A373] text-[#3D3A35] font-black py-5 rounded-2xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest">
                    Submit Enrollment Request
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
      {/* Payment Confirmation Modal */}
      {showConfirmation && lastEnrollment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[#FDFBF7]/90 backdrop-blur-md"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="glass-card w-full max-w-lg rounded-[48px] p-12 relative z-10 border border-[#D4A373]/20 text-center"
          >
            <div className="w-24 h-24 bg-[#D4A373]/20 rounded-[32px] flex items-center justify-center mx-auto mb-8">
              <CheckCircle className="w-12 h-12 text-[#D4A373]" />
            </div>
            <h2 className="text-3xl font-black text-[#3D3A35] tracking-tighter mb-4">Enrollment Successful!</h2>
            <p className="text-[#7C756D] font-medium mb-8 leading-relaxed">
              Your enrollment for <span className="text-[#3D3A35] font-bold">{lastEnrollment.courseName}</span> has been received. 
              Our team will verify your payment and approve your access shortly.
            </p>
            
            <div className="bg-[#FDFBF7]/5 rounded-3xl p-6 mb-10 border border-[#E5E0D8] text-left space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#7C756D] font-black uppercase tracking-widest">Amount Paid</span>
                <span className="text-[#D4A373] font-black">₹{lastEnrollment.totalPaid}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#7C756D] font-black uppercase tracking-widest">Transaction ID</span>
                <span className="text-[#3D3A35] font-mono">{lastEnrollment.transactionId}</span>
              </div>
            </div>

            <button 
              onClick={() => setShowConfirmation(false)}
              className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#D4A373] transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest"
            >
              Got it, Thanks!
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const NavBtn = ({ active, onClick, icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all whitespace-nowrap ${
      active ? 'bg-[#D4A373] text-[#3D3A35] shadow-xl shadow-[#D4A373]/20' : 'bg-[#FDFBF7]/5 text-[#7C756D] hover:text-[#3D3A35] border border-[#E5E0D8]'
    }`}
  >
    {icon}
    {label}
  </button>
);
