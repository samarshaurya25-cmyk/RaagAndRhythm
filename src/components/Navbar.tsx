import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Music, LogOut, User as UserIcon } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const [logo, setLogo] = React.useState<string>('/logo.png');

  React.useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/admin/settings');
        if (res.ok) {
          const data = await res.json();
          if (data.logo) setLogo(data.logo);
        }
      } catch (err) {
        console.error('Error fetching logo:', err);
      }
    };
    fetchSettings();
  }, []);

  if (!user) return null;

  return (
    <nav className="bg-[#FDFBF7]/50 backdrop-blur-xl border-b border-[#E5E0D8] px-6 py-4 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-4 group">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl overflow-hidden border border-[#E5E0D8] shadow-2xl group-hover:neon-border transition-all duration-500">
              <img 
                src={logo || "/logo.png"} 
                alt="राग & Rhythm Logo" 
                className="w-full h-full object-cover transition-all"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#D4A373] rounded-full border-2 border-[#FDFBF7] shadow-sm" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-tighter text-[#3D3A35] leading-none group-hover:music-gradient-text transition-all">राग & Rhythm</h1>
            <span className="text-[9px] font-black text-[#7C756D] uppercase tracking-[0.3em] mt-1">Music Academy</span>
          </div>
        </Link>

        <div className="flex items-center gap-8">
          <Link to="/about" className="text-xs font-black text-[#7C756D] hover:text-[#3D3A35] uppercase tracking-widest transition-colors">About</Link>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#FDFBF7]/5 rounded-xl flex items-center justify-center border border-[#E5E0D8]">
              <UserIcon className="w-4 h-4 text-[#D4A373]" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-black text-[#3D3A35] leading-none">{user.name}</p>
              <p className="text-[10px] text-[#7C756D] uppercase tracking-widest font-black mt-1">{user.role}</p>
            </div>
          </div>
          
          <button 
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="p-2 text-[#7C756D] hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};
