import React, { useEffect, useState } from 'react';
import { AppSettings } from '../types';
import { motion } from 'motion/react';
import { Music, Target, Users, ShieldCheck } from 'lucide-react';

export const About: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/admin/settings');
        if (res.ok) {
          setSettings(await res.json());
        }
      } catch (err) {}
    };
    fetchSettings();
  }, []);

  return (
    <div className="min-h-screen p-6 max-w-7xl mx-auto">
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-20"
      >
        <h1 className="text-6xl font-black text-[#3D3A35] tracking-tighter mb-4">
          About <span className="music-gradient-text">राग & Rhythm Academy</span>
        </h1>
        <p className="text-[#7C756D] font-medium tracking-wide max-w-2xl mx-auto">
          {settings?.about_studio || 'राग & Rhythm Academy is a premier destination for music learners of all levels.'}
        </p>
      </motion.header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-10 rounded-[48px] border border-[#E5E0D8]"
        >
          <div className="w-16 h-16 bg-[#D4A373]/20 rounded-3xl flex items-center justify-center mb-8">
            <Target className="w-8 h-8 text-[#D4A373]" />
          </div>
          <h2 className="text-3xl font-black text-[#3D3A35] tracking-tight mb-6">Our Mission</h2>
          <p className="text-[#7C756D] leading-relaxed font-medium">
            {settings?.about_mission || 'Our mission is to empower every aspiring Guitar, Vocal, and Tabla learner with the skills and passion to create beautiful music.'}
          </p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-10 rounded-[48px] border border-[#E5E0D8]"
        >
          <div className="w-16 h-16 bg-[#5A5A40]/20 rounded-3xl flex items-center justify-center mb-8">
            <Users className="w-8 h-8 text-[#5A5A40]" />
          </div>
          <h2 className="text-3xl font-black text-[#3D3A35] tracking-tight mb-6">The Team</h2>
          <p className="text-[#7C756D] leading-relaxed font-medium">
            {settings?.about_team || 'Led by industry veterans and passionate educators, our team is dedicated to your musical growth.'}
          </p>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6 }}
        className="glass-card p-12 rounded-[64px] text-center border border-[#E5E0D8] bg-gradient-to-b from-white/5 to-transparent"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 bg-[#FDFBF7]/5 rounded-[32px] mb-8 border border-[#E5E0D8] shadow-2xl">
          <Music className="w-10 h-10 text-[#D4A373]" />
        </div>
        <h2 className="text-4xl font-black text-[#3D3A35] tracking-tighter mb-6">Why Choose राग & Rhythm Academy?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-left max-w-4xl mx-auto">
          <Feature icon={<ShieldCheck className="w-4 h-4" />} title="Expert Tutors" desc="Learn from certified professionals." />
          <Feature icon={<ShieldCheck className="w-4 h-4" />} title="Flexible Learning" desc="Classes that fit your schedule." />
          <Feature icon={<ShieldCheck className="w-4 h-4" />} title="Community" desc="Join a network of fellow musicians." />
        </div>
      </motion.div>
    </div>
  );
};

const Feature = ({ icon, title, desc }: any) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2 text-[#D4A373] font-black uppercase tracking-widest text-[10px]">
      {icon} {title}
    </div>
    <p className="text-[#7C756D] text-xs font-medium">{desc}</p>
  </div>
);
