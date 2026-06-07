import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Music, Mail, Lock, User as UserIcon, Phone, MapPin, AtSign, ShieldCheck, ArrowLeft, Chrome, BookOpen, Award, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Login: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot-password'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [mobile, setMobile] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [certificates, setCertificates] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [logo, setLogo] = useState<string>('/logo.png');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessage('Password reset request sent to admin. Please wait for approval.');
      setMode('login');
    } catch (err: any) {
      setError(err.message);
    }
  };


  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const regRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username, email, password, role, mobile, qualifications, certificates }),
      });
      const regData = await regRes.json();
      if (!regRes.ok) throw new Error(regData.error);
      
      setMessage(role === 'teacher' ? 'Registration successful! Wait for admin approval.' : 'Registration successful! Please login.');
      setMode('login');
    } catch (err: any) {
      setError(err.message);
    }
  };

  React.useEffect(() => {
    const fetchLogo = async () => {
      try {
        const res = await fetch('/api/admin/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.logo) setLogo(data.logo);
        }
      } catch (err) {}
    };
    fetchLogo();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Top Right Register Button */}
      {mode === 'login' && (
        <div className="absolute top-6 right-6 z-20">
          <button 
            onClick={() => setMode('register')}
            className="bg-[#D4A373]/20 text-[#D4A373] border border-[#D4A373]/30 px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest hover:bg-[#D4A373] hover:text-[#3D3A35] transition-all shadow-lg shadow-[#D4A373]/10"
          >
            Register With Us
          </button>
        </div>
      )}

      {/* Animated Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#D4A373]/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#D4A373]/10 blur-[120px] rounded-full animate-pulse delay-700" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md rounded-[48px] p-10 relative z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-[#FDFBF7]/5 rounded-[32px] mb-6 border border-[#E5E0D8] shadow-2xl group relative overflow-hidden">
            {logo ? (
              <img 
                src={logo} 
                className="w-full h-full object-cover transition-all duration-500" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 bg-gradient-to-tr from-[#D4A373] via-[#D4A373] to-purple-500 blur-xl opacity-40 animate-pulse" />
                <Music className="w-12 h-12 text-[#D4A373] relative z-10 group-hover:scale-110 transition-transform duration-500" />
                {/* Colorful Dots */}
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-[#D4A373] rounded-full blur-[1px] animate-bounce shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-amber-400 rounded-full blur-[1px] animate-bounce delay-150 shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                <div className="absolute top-1/2 -right-4 w-3 h-3 bg-purple-400 rounded-full blur-[1px] animate-pulse delay-300 shadow-[0_0_10px_rgba(167,139,250,0.5)]" />
                <div className="absolute top-1/2 -left-4 w-3 h-3 bg-blue-400 rounded-full blur-[1px] animate-pulse delay-500 shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
              </div>
            )}
          </div>
          <h1 className="text-4xl font-black text-[#3D3A35] tracking-tighter mb-2">
            राग & <span className="music-gradient-text">Rhythm</span> Academy
          </h1>
          <p className="text-[#7C756D] font-medium tracking-wide">
            {mode === 'login' ? 'Your musical journey starts here' : 
             mode === 'register' ? 'Join our community of music learners' :
             mode === 'forgot-password' ? 'Reset your access' : 'Verify your identity'}
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-xs font-black uppercase tracking-widest mb-8 text-center"
          >
            {error}
          </motion.div>
        )}

        {message && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-[#D4A373]/10 border border-[#D4A373]/20 text-[#D4A373] p-4 rounded-2xl text-xs font-black uppercase tracking-widest mb-8 text-center"
          >
            {message}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {mode === 'login' && (
            <motion.form 
              key="login"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSubmit} 
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="relative">
                  <AtSign className="absolute left-4 top-4 w-5 h-5 text-[#7C756D]" />
                  <input
                    type="text"
                    placeholder="Email or Username"
                    className="w-full bg-[#EAE5DE]/50 border border-white/20 rounded-2xl py-4 pl-12 pr-4 text-[#3D3A35] placeholder-[#7C756D] focus:outline-none focus:neon-border transition-all font-bold shadow-inner"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-4 w-5 h-5 text-[#7C756D]" />
                  <input
                    type="password"
                    placeholder="Password"
                    className="w-full bg-[#EAE5DE]/50 border border-white/20 rounded-2xl py-4 pl-12 pr-4 text-[#3D3A35] placeholder-[#7C756D] focus:outline-none focus:neon-border transition-all font-bold shadow-inner"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full bg-[#FDFBF7] text-[#3D3A35] py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-[#D4A373] transition-all shadow-xl shadow-white/5"
              >
                Sign In
              </button>
              <div className="flex flex-col gap-4 text-center">
                <button 
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[#7C756D] hover:text-[#3D3A35] text-xs font-black uppercase tracking-widest transition-colors"
                >
                  Create New Account
                </button>
                <button 
                  type="button"
                  onClick={() => setMode('forgot-password')}
                  className="text-[#7C756D] hover:text-[#7C756D] text-[10px] font-black uppercase tracking-widest transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
            </motion.form>
          )}

          {mode === 'forgot-password' && (
            <motion.form 
              key="forgot-password"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleForgotPassword} 
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="relative">
                  <AtSign className="absolute left-4 top-4 w-5 h-5 text-[#7C756D]" />
                  <input
                    type="text"
                    placeholder="Enter Username or Email"
                    className="w-full bg-[#EAE5DE]/50 border border-white/20 rounded-2xl py-4 pl-12 pr-4 text-[#3D3A35] placeholder-[#7C756D] focus:outline-none focus:neon-border transition-all font-bold shadow-inner"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full bg-[#FDFBF7] text-[#3D3A35] py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-[#D4A373] transition-all shadow-xl shadow-white/5"
              >
                Request Reset
              </button>
              <button 
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-[#7C756D] hover:text-[#3D3A35] text-xs font-black uppercase tracking-widest transition-colors py-2"
              >
                Back to Login
              </button>
            </motion.form>
          )}

          {mode === 'register' && (
            <motion.form 
              key="register"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleRegister}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    role === 'student' ? 'bg-[#D4A373] text-[#3D3A35] shadow-lg shadow-[#D4A373]/20' : 'bg-[#FDFBF7]/5 text-[#7C756D] border border-[#E5E0D8]'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('teacher')}
                  className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    role === 'teacher' ? 'bg-[#D4A373] text-[#3D3A35] shadow-lg shadow-[#D4A373]/20' : 'bg-[#FDFBF7]/5 text-[#7C756D] border border-[#E5E0D8]'
                  }`}
                >
                  Teacher
                </button>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                <Input icon={<UserIcon />} placeholder="Full Name" value={name} onChange={setName} />
                <Input icon={<AtSign />} placeholder="Username" value={username} onChange={setUsername} />
                <Input icon={<Mail />} placeholder="Email Address" value={email} onChange={setEmail} type="email" />
                <Input icon={<Phone />} placeholder="Mobile Number" value={mobile} onChange={setMobile} />
                {role === 'teacher' && (
                  <div className="space-y-3">
                    <Input icon={<BookOpen className="w-5 h-5" />} placeholder="Qualifications" value={qualifications} onChange={setQualifications} />
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest ml-2">Certificates (Gallery)</label>
                      <div className="relative group">
                        <input 
                          type="file"
                          accept="image/*"
                          className="hidden"
                          id="certificate-upload"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => setCertificates(reader.result as string);
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                        <label 
                          htmlFor="certificate-upload"
                          className="w-full p-4 bg-[#EAE5DE]/50 border border-white/20 rounded-2xl font-bold text-[#7C756D] cursor-pointer flex items-center justify-between hover:neon-border transition-all"
                        >
                          <span className="truncate max-w-[200px]">
                            {certificates ? 'Certificate Selected' : 'Choose from Gallery'}
                          </span>
                          <div className="w-8 h-8 bg-[#D4A373]/20 rounded-xl flex items-center justify-center">
                            <Award className="w-4 h-4 text-[#D4A373]" />
                          </div>
                        </label>
                      </div>
                      {certificates && (
                        <div className="mt-2 relative w-20 h-20 rounded-xl overflow-hidden border border-[#E5E0D8]">
                          <img src={certificates} className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => setCertificates('')}
                            className="absolute top-1 right-1 bg-red-500 text-[#3D3A35] p-1 rounded-full"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                <Input icon={<Lock />} placeholder="Password" value={password} onChange={setPassword} type="password" />
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#FDFBF7] text-[#3D3A35] py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-[#D4A373] transition-all shadow-xl shadow-white/5 mt-4"
              >
                Create Account
              </button>
              <button 
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-[#7C756D] hover:text-[#3D3A35] text-xs font-black uppercase tracking-widest transition-colors py-2"
              >
                Back to Login
              </button>
            </motion.form>
          )}

        </AnimatePresence>
      </motion.div>

      {/* Footer Links */}
      <div className="relative z-10 mt-12 flex items-center gap-8 text-xs font-black uppercase tracking-widest text-[#7C756D]">
        <a href="#" className="hover:text-[#D4A373] transition-colors">About Us</a>
        <span className="w-1 h-1 bg-[#E5E0D8] rounded-full" />
        <a href="#" className="hover:text-[#D4A373] transition-colors">Contact Us</a>
        <span className="w-1 h-1 bg-[#E5E0D8] rounded-full" />
        <a href="https://raagrhythmacademy.com" target="_blank" rel="noreferrer" className="hover:text-[#5A5A40] transition-colors">RaagRhythmAcademy.com</a>
      </div>
    </div>
  );
};

const Input = ({ icon, placeholder, value, onChange, type = 'text' }: any) => (
  <div className="relative">
    <div className="absolute left-4 top-4 w-5 h-5 text-[#7C756D]">
      {icon}
    </div>
    <input
      type={type}
      placeholder={placeholder}
      className="w-full bg-[#EAE5DE]/50 border border-white/20 rounded-2xl py-4 pl-12 pr-4 text-[#3D3A35] placeholder-[#7C756D] focus:outline-none focus:neon-border transition-all font-bold text-sm shadow-inner"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
    />
  </div>
);
