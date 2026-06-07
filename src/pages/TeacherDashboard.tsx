import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Course, Enrollment, Attendance } from '../types';
import { Users, Calendar, History, CheckCircle, XCircle, MessageSquare, Video, Clock, Lock, Phone, FileText, Trash2, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

export const TeacherDashboard: React.FC = () => {
  const { token, user, login } = useAuth();
  const [activeTab, setActiveTab] = useState<'classes' | 'attendance' | 'one-to-one' | 'group' | 'profile' | 'contact' | 'notes'>('classes');
  const [myCourses, setMyCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [attendanceHistory, setAttendanceHistory] = useState<Attendance[]>([]);
  const [oneToOneClasses, setOneToOneClasses] = useState<any[]>([]);
  const [groupClasses, setGroupClasses] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState({ course_id: '', title: '', content: '', file_url: '' });
  
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [markingAttendance, setMarkingAttendance] = useState<Record<number, 'present' | 'absent'>>({});
  
  const [progressUpdate, setProgressUpdate] = useState({ enrollment_id: '', text: '' });
  const [oneToOneForm, setOneToOneForm] = useState({ student_id: '', timing: '', details: '', meeting_link: '' });
  const [groupClassForm, setGroupClassForm] = useState({ student_ids: [] as string[], timing: '', details: '', meeting_link: '' });
  const [settings, setSettings] = useState<any>(null);

  // Password Change
  const [newPassword, setNewPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    profile_photo: user?.profile_photo || '',
    qualifications: (user as any)?.qualifications || '',
    certificates: (user as any)?.certificates || ''
  });
  const [profileMessage, setProfileMessage] = useState('');
  const [callForm, setCallForm] = useState({ mobile: user?.mobile || '', reason: '' });
  const [callMessage, setCallMessage] = useState('');

  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent'>('present');

  const fetchData = async () => {
    if (!token) return;
    const headers = { 'Authorization': `Bearer ${token}` };
    try {
      const [cRes, eRes, hRes, oRes, gRes, sRes, nRes] = await Promise.all([
        fetch('/api/teacher/my-courses', { headers }),
        fetch('/api/teacher/enrollments', { headers }),
        fetch('/api/teacher/attendance-history', { headers }),
        fetch('/api/classes/one-to-one', { headers }),
        fetch('/api/teacher/group-classes', { headers }),
        fetch('/api/admin/settings', { headers }),
        fetch('/api/teacher/notes', { headers })
      ]);
      if (cRes.ok) setMyCourses(await cRes.json());
      if (eRes.ok) setEnrollments(await eRes.json());
      if (hRes.ok) setAttendanceHistory(await hRes.json());
      if (oRes.ok) setOneToOneClasses(await oRes.json());
      if (gRes.ok) setGroupClasses(await gRes.json());
      if (sRes.ok) setSettings(await sRes.json());
      if (nRes.ok) setNotes(await nRes.json());
    } catch (err) {
      console.error('Error fetching teacher data:', err);
    }
  };

  useEffect(() => { fetchData(); }, [activeTab]);

  const handleMarkAttendance = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    let records = [];
    if (selectedEnrollment) {
      records = [{
        enrollment_id: selectedEnrollment.id,
        status: attendanceStatus,
        class_date: attendanceDate
      }];
    } else if (selectedCourse) {
      records = Object.entries(markingAttendance).map(([enrollmentId, status]) => ({
        enrollment_id: parseInt(enrollmentId),
        status,
        class_date: attendanceDate
      }));
    }

    if (records.length === 0) return;

    await fetch('/api/teacher/mark-attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ records })
    });
    alert('Attendance marked successfully');
    setMarkingAttendance({});
    setShowAttendanceModal(false);
    setSelectedEnrollment(null);
    fetchData();
  };

  const handleUpdateProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/teacher/update-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ enrollment_id: progressUpdate.enrollment_id, update_text: progressUpdate.text })
    });
    alert('Progress updated');
    setProgressUpdate({ enrollment_id: '', text: '' });
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/teacher/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newNote)
    });
    if (res.ok) {
      setNewNote({ course_id: '', title: '', content: '', file_url: '' });
      fetchData();
    }
  };

  const handleDeleteNote = async (id: number) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    await fetch(`/api/teacher/notes/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchData();
  };

  const handleScheduleOneToOne = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/classes/one-to-one', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(oneToOneForm)
    });
    alert('Class scheduled');
    setOneToOneForm({ student_id: '', timing: '', details: '', meeting_link: '' });
    fetchData();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ newPassword })
    });
    if (res.ok) {
      setPasswordMessage('Password changed successfully');
      setNewPassword('');
    }
  };

  const handleScheduleGroupClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (groupClassForm.student_ids.length === 0) {
      alert('Please select at least one student');
      return;
    }
    await fetch('/api/teacher/group-classes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(groupClassForm)
    });
    alert('Group class scheduled');
    setGroupClassForm({ student_ids: [], timing: '', details: '', meeting_link: '' });
    fetchData();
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

  const handleIssueCertificate = async (enrollment: Enrollment) => {
    if (!settings?.certificate_template) {
      alert('Admin has not uploaded a certificate template yet.');
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = settings.certificate_template;
    
    img.onload = async () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      
      if (ctx) {
        ctx.font = 'bold 60px Inter';
        ctx.fillStyle = '#000';
        ctx.textAlign = 'center';
        // Adjust these coordinates based on your template
        ctx.fillText(enrollment.student_name || '', canvas.width / 2, canvas.height / 2);
        ctx.font = '40px Inter';
        ctx.fillText(enrollment.course_name || '', canvas.width / 2, canvas.height / 2 + 100);
      }

      const certificateUrl = canvas.toDataURL('image/png');
      
      await fetch('/api/teacher/issue-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ enrollment_id: enrollment.id, certificate_url: certificateUrl })
      });

      const message = `Hello ${enrollment.student_name}, your certificate for ${enrollment.course_name} has been issued! You can view it in your dashboard.`;
      const whatsappUrl = `https://wa.me/${enrollment.mobile}?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
      
      alert('Certificate issued and WhatsApp notification sent!');
    };
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[#3D3A35] tracking-tighter mb-2">
            राग & Rhythm <span className="music-gradient-text">Teacher</span>
          </h1>
          <p className="text-[#7C756D] font-medium tracking-wide">Manage your students and sessions</p>
        </div>
      </header>

      <div className="flex gap-3 mb-12 overflow-x-auto pb-4 no-scrollbar">
        <TabButton active={activeTab === 'classes'} onClick={() => setActiveTab('classes')} icon={<Users className="w-4 h-4" />} label="My Students" />
        <TabButton active={activeTab === 'attendance'} onClick={() => setActiveTab('attendance')} icon={<Calendar className="w-4 h-4" />} label="Attendance" />
        <TabButton active={activeTab === 'one-to-one'} onClick={() => setActiveTab('one-to-one')} icon={<Video className="w-4 h-4" />} label="1-to-1 Classes" />
        <TabButton active={activeTab === 'group'} onClick={() => setActiveTab('group')} icon={<Users className="w-4 h-4" />} label="Group Classes" />
        <TabButton active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} icon={<BookOpen className="w-4 h-4" />} label="Notes" />
        <TabButton active={activeTab === 'contact'} onClick={() => setActiveTab('contact')} icon={<MessageSquare className="w-4 h-4" />} label="Contact" />
        <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<Lock className="w-4 h-4" />} label="Profile" />
      </div>

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-[40px] p-10"
      >
        {activeTab === 'classes' && (
          <div className="space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <h3 className="text-xl font-black text-stone-900 tracking-tight">Enrolled Students</h3>
                <div className="space-y-4">
                  {enrollments.map(e => (
                    <div key={e.id} className="bg-stone-50 p-6 rounded-3xl border border-stone-100 flex justify-between items-center">
                      <div>
                        <p className="font-black text-stone-900">{e.student_name}</p>
                        <p className="text-xs text-[#7C756D] font-bold uppercase tracking-widest">{e.course_name}</p>
                        <div className="mt-2 space-y-1">
                          <p className="text-[10px] text-[#7C756D] font-medium flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {e.student_mobile}
                          </p>
                          <p className="text-[10px] text-[#7C756D] italic">{e.student_address}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setSelectedEnrollment(e);
                            setShowAttendanceModal(true);
                          }}
                          className="text-[#7C756D] hover:text-[#7C756D] p-2 bg-stone-100 rounded-xl transition-colors"
                          title="Mark Attendance"
                        >
                          <Calendar className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleIssueCertificate(e)}
                          className="text-amber-500 hover:text-amber-600 p-2 bg-amber-50 rounded-xl transition-colors"
                          title="Issue Certificate"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => setProgressUpdate({ enrollment_id: e.id.toString(), text: '' })}
                          className="text-[#D4A373] hover:text-emerald-600 p-2 bg-emerald-50 rounded-xl transition-colors"
                          title="Update Progress"
                        >
                          <MessageSquare className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {progressUpdate.enrollment_id && (
                <div className="bg-[#EAE5DE] text-[#3D3A35] p-8 rounded-[40px] h-fit sticky top-6">
                  <h3 className="text-xl font-black mb-6">Update Student Progress</h3>
                  <form onSubmit={handleUpdateProgress} className="space-y-4">
                    <textarea 
                      className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] placeholder-[#7C756D] focus:ring-2 focus:ring-[#D4A373]"
                      placeholder="What did the student learn today? Any feedback?"
                      rows={4}
                      value={progressUpdate.text}
                      onChange={e => setProgressUpdate({...progressUpdate, text: e.target.value})}
                      required
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 bg-[#D4A373] text-[#3D3A35] font-black py-3 rounded-xl hover:bg-emerald-600 transition-colors">
                        Save Update
                      </button>
                      <button type="button" onClick={() => setProgressUpdate({ enrollment_id: '', text: '' })} className="px-6 bg-[#E5E0D8] text-[#7C756D] font-black rounded-xl hover:bg-[#E5E0D8] transition-colors">
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="space-y-10">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Select Course</label>
                <select 
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl font-bold"
                  value={selectedCourse || ''}
                  onChange={e => setSelectedCourse(parseInt(e.target.value))}
                >
                  <option value="">Choose a course...</option>
                  {myCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="w-full md:w-48">
                <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Class Date</label>
                <input 
                  type="date"
                  className="w-full p-4 bg-stone-50 border border-stone-200 rounded-2xl font-bold"
                  value={attendanceDate}
                  onChange={e => setAttendanceDate(e.target.value)}
                />
              </div>
            </div>

            {selectedCourse && (
              <div className="space-y-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-stone-100 text-[#7C756D] text-[10px] font-black uppercase tracking-widest">
                        <th className="pb-4 font-black">Student Name</th>
                        <th className="pb-4 font-black text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {enrollments.filter(e => e.course_id === selectedCourse).map(e => (
                        <tr key={e.id}>
                          <td className="py-6 font-bold text-stone-900">{e.student_name}</td>
                          <td className="py-6">
                            <div className="flex justify-center gap-4">
                              <button 
                                onClick={() => setMarkingAttendance({...markingAttendance, [e.id]: 'present'})}
                                className={`p-3 rounded-xl transition-all ${markingAttendance[e.id] === 'present' ? 'bg-[#D4A373] text-[#3D3A35] shadow-lg shadow-[#D4A373]/30' : 'bg-stone-50 text-[#3D3A35] hover:bg-stone-100'}`}
                              >
                                <CheckCircle className="w-6 h-6" />
                              </button>
                              <button 
                                onClick={() => setMarkingAttendance({...markingAttendance, [e.id]: 'absent'})}
                                className={`p-3 rounded-xl transition-all ${markingAttendance[e.id] === 'absent' ? 'bg-red-500 text-[#3D3A35] shadow-lg shadow-red-500/30' : 'bg-stone-50 text-[#3D3A35] hover:bg-stone-100'}`}
                              >
                                <XCircle className="w-6 h-6" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button 
                  onClick={handleMarkAttendance}
                  className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#E5E0D8] transition-all shadow-xl shadow-stone-900/20"
                >
                  Submit Attendance Records
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notes' && (
          <div className="space-y-8">
            <div className="bg-[#EAE5DE] p-8 rounded-[40px]">
              <h2 className="text-2xl font-black text-[#3D3A35] mb-6 flex items-center gap-3">
                <FileText className="w-6 h-6 text-[#D4A373]" />
                Add New Note
              </h2>
              <form onSubmit={handleAddNote} className="space-y-4">
                <select 
                  className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] focus:ring-2 focus:ring-[#D4A373]"
                  value={newNote.course_id}
                  onChange={e => setNewNote({...newNote, course_id: e.target.value})}
                  required
                >
                  <option value="">Select Course</option>
                  {myCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input 
                  type="text" 
                  placeholder="Note Title" 
                  className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] focus:ring-2 focus:ring-[#D4A373]"
                  value={newNote.title}
                  onChange={e => setNewNote({...newNote, title: e.target.value})}
                  required
                />
                <textarea 
                  placeholder="Note Content" 
                  className="w-full bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#3D3A35] focus:ring-2 focus:ring-[#D4A373] h-32"
                  value={newNote.content}
                  onChange={e => setNewNote({...newNote, content: e.target.value})}
                />
                <div className="relative">
                  <input 
                    type="file" 
                    id="file-upload"
                    className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => setNewNote({...newNote, file_url: reader.result as string});
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <label 
                    htmlFor="file-upload"
                    className="w-full flex items-center justify-center gap-2 bg-[#E5E0D8] border-none rounded-2xl p-4 text-[#7C756D] hover:text-[#3D3A35] hover:bg-[#E5E0D8] cursor-pointer transition-colors font-medium"
                  >
                    {newNote.file_url ? 'File Selected' : 'Upload File (Optional)'}
                  </label>
                </div>
                <button type="submit" className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-2xl hover:bg-[#D4A373] transition-all uppercase tracking-widest text-sm">
                  Share Note
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {notes.map(note => (
                <div key={note.id} className="bg-[#EAE5DE] p-6 rounded-[32px] border border-[#E5E0D8] relative group">
                  <button 
                    onClick={() => handleDeleteNote(note.id)}
                    className="absolute top-6 right-6 p-2 bg-red-500/10 text-red-400 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-[#3D3A35]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="inline-block px-3 py-1 bg-[#FDFBF7]/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-[#7C756D] mb-4">
                    {note.course_name}
                  </div>
                  <h3 className="text-xl font-black text-[#3D3A35] mb-2">{note.title}</h3>
                  <p className="text-[#7C756D] text-sm mb-4 whitespace-pre-wrap">{note.content}</p>
                  {note.file_url && (
                    <a href={note.file_url} target="_blank" rel="noreferrer" className="text-[#D4A373] text-xs font-bold hover:underline">
                      View Attached Resource
                    </a>
                  )}
                  <p className="text-[10px] text-[#7C756D] mt-4 font-bold">
                    {new Date(note.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
              {notes.length === 0 && (
                <div className="col-span-full text-center py-12 text-[#7C756D] font-medium italic">
                  No notes shared yet
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'one-to-one' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-1 space-y-8">
              <h3 className="text-xl font-black text-stone-900 tracking-tight">Schedule 1-to-1 Session</h3>
              <form onSubmit={handleScheduleOneToOne} className="space-y-4 bg-stone-50 p-6 rounded-3xl border border-stone-100">
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Select Student</label>
                  <select 
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    value={oneToOneForm.student_id}
                    onChange={e => setOneToOneForm({...oneToOneForm, student_id: e.target.value})}
                    required
                  >
                    <option value="">Choose student...</option>
                    {enrollments.map(e => <option key={e.student_id} value={e.student_id}>{e.student_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Timing & Date</label>
                  <input 
                    type="text"
                    placeholder="e.g. Monday 5:00 PM"
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    value={oneToOneForm.timing}
                    onChange={e => setOneToOneForm({...oneToOneForm, timing: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Session Details</label>
                  <textarea 
                    placeholder="Topic or notes..."
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    rows={2}
                    value={oneToOneForm.details}
                    onChange={e => setOneToOneForm({...oneToOneForm, details: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Meeting Details</label>
                  <input 
                    type="text"
                    placeholder="Zoom link, Location, or Instructions"
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    value={oneToOneForm.meeting_link}
                    onChange={e => setOneToOneForm({...oneToOneForm, meeting_link: e.target.value})}
                  />
                </div>
                <button className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-3 rounded-xl hover:bg-[#E5E0D8] transition-colors">
                  Schedule Class
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-8">
              <h3 className="text-xl font-black text-stone-900 tracking-tight">Upcoming 1-to-1 Sessions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {oneToOneClasses.map(c => (
                  <div key={c.id} className="bg-[#FDFBF7] border border-stone-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-stone-900">{c.student_name}</p>
                          <p className="text-xs text-[#7C756D] font-bold">{c.timing}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-[#7C756D] font-medium bg-stone-50 p-3 rounded-xl mb-3">{c.details || 'No additional details provided'}</p>
                    {c.meeting_link && (
                      c.meeting_link.toLowerCase().startsWith('http') ? (
                        <a 
                          href={c.meeting_link} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center justify-center gap-2 w-full bg-[#D4A373] text-[#3D3A35] py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all"
                        >
                          <Video className="w-3 h-3" /> Join Meeting
                        </a>
                      ) : (
                        <div className="bg-stone-100 p-3 rounded-xl text-xs font-medium text-[#7C756D] mt-2">
                          <p className="font-bold text-[10px] uppercase text-[#7C756D] mb-1">Meeting Details</p>
                          {c.meeting_link}
                        </div>
                      )
                    )}
                  </div>
                ))}
                {oneToOneClasses.length === 0 && (
                  <div className="col-span-full py-12 text-center text-[#7C756D] font-medium italic">No 1-to-1 classes scheduled</div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-24 h-24 bg-emerald-100 rounded-[32px] flex items-center justify-center mx-auto mb-8">
              <MessageSquare className="w-12 h-12 text-emerald-600" />
            </div>
            <h2 className="text-3xl font-black mb-4 tracking-tighter text-stone-900">Get in Touch</h2>
            <p className="text-[#7C756D] mb-10 font-medium">Have questions or need support? We're here to help you.</p>
            
            <div className="mt-16 pt-16 border-t border-stone-100 text-left">
              <h3 className="text-xl font-black mb-6 tracking-tight text-stone-900">Request a Call Back</h3>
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

        {activeTab === 'group' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-1 space-y-8">
              <h3 className="text-xl font-black text-stone-900 tracking-tight">Schedule Group Class</h3>
              <form onSubmit={handleScheduleGroupClass} className="space-y-4 bg-stone-50 p-6 rounded-3xl border border-stone-100">
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Select Students</label>
                  <select 
                    multiple
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold h-32"
                    value={groupClassForm.student_ids}
                    onChange={e => {
                      const options = Array.from(e.target.selectedOptions, option => option.value);
                      setGroupClassForm({...groupClassForm, student_ids: options});
                    }}
                    required
                  >
                    {enrollments.map(e => <option key={e.student_id} value={e.student_id}>{e.student_name}</option>)}
                  </select>
                  <p className="text-[10px] text-[#7C756D] mt-1 italic">Hold Ctrl/Cmd to select multiple</p>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Timing & Date</label>
                  <input 
                    type="text"
                    placeholder="e.g. Saturday 10:00 AM"
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    value={groupClassForm.timing}
                    onChange={e => setGroupClassForm({...groupClassForm, timing: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Session Details</label>
                  <textarea 
                    placeholder="Topic or notes..."
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    rows={2}
                    value={groupClassForm.details}
                    onChange={e => setGroupClassForm({...groupClassForm, details: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-[#7C756D] uppercase tracking-widest mb-2">Meeting Details</label>
                  <input 
                    type="text"
                    placeholder="Zoom link, Location, or Instructions"
                    className="w-full p-3 bg-[#FDFBF7] border border-stone-200 rounded-xl font-bold"
                    value={groupClassForm.meeting_link}
                    onChange={e => setGroupClassForm({...groupClassForm, meeting_link: e.target.value})}
                  />
                </div>
                <button className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-3 rounded-xl hover:bg-[#E5E0D8] transition-colors">
                  Schedule Group Class
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-8">
              <h3 className="text-xl font-black text-stone-900 tracking-tight">Upcoming Group Sessions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groupClasses.map(c => (
                  <div key={c.id} className="bg-[#FDFBF7] border border-stone-100 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-stone-900">Group Class</p>
                          <p className="text-xs text-[#7C756D] font-bold">{c.timing}</p>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-[#7C756D] font-medium bg-stone-50 p-3 rounded-xl mb-3">{c.details || 'No additional details provided'}</p>
                    {c.meeting_link && (
                      c.meeting_link.toLowerCase().startsWith('http') ? (
                        <a 
                          href={c.meeting_link} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center justify-center gap-2 w-full bg-[#5A5A40] text-[#3D3A35] py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-purple-600 transition-all"
                        >
                          <Video className="w-4 h-4" /> Join Meeting
                        </a>
                      ) : (
                        <div className="bg-stone-100 p-3 rounded-xl text-xs font-medium text-[#7C756D] mt-2">
                          <p className="font-bold text-[10px] uppercase text-[#7C756D] mb-1">Meeting Details</p>
                          {c.meeting_link}
                        </div>
                      )
                    )}
                  </div>
                ))}
                {groupClasses.length === 0 && (
                  <div className="col-span-full py-12 text-center text-[#7C756D] font-medium italic bg-stone-50 rounded-3xl border border-stone-100">
                    No group classes scheduled yet
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-md space-y-12">
            <div className="space-y-8">
              <h3 className="text-xl font-black text-stone-900 tracking-tight">Teacher Profile Settings</h3>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="flex justify-center mb-8">
                  <div className="relative group">
                    <div className="w-32 h-32 bg-stone-50 rounded-[40px] border border-stone-100 overflow-hidden flex items-center justify-center">
                      {profileData.profile_photo ? (
                        <img src={profileData.profile_photo} className="w-full h-full object-cover" />
                      ) : (
                        <Users className="w-12 h-12 text-[#3D3A35]" />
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
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={profileData.name}
                      onChange={e => setProfileData({...profileData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Mobile Number</label>
                    <input 
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={profileData.mobile}
                      onChange={e => setProfileData({...profileData, mobile: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Qualifications</label>
                    <input 
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={profileData.qualifications}
                      onChange={e => setProfileData({...profileData, qualifications: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Certificates</label>
                    <input 
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-bold focus:ring-2 focus:ring-[#D4A373] focus:outline-none"
                      value={profileData.certificates}
                      onChange={e => setProfileData({...profileData, certificates: e.target.value})}
                    />
                  </div>
                </div>
                {profileMessage && <p className="text-emerald-600 text-xs font-black uppercase tracking-wider">{profileMessage}</p>}
                <button className="w-full bg-[#D4A373] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-emerald-600 transition-all shadow-xl shadow-[#D4A373]/20 uppercase text-xs tracking-widest">
                  Update Profile
                </button>
              </form>
            </div>

            <div className="space-y-8">
              <h3 className="text-xl font-black text-stone-900 tracking-tight">Security</h3>
              <form onSubmit={handleChangePassword} className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Change Password</label>
                  <input 
                    type="password"
                    className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-bold"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                  />
                </div>
                {passwordMessage && <p className="text-emerald-600 text-xs font-black uppercase tracking-wider">{passwordMessage}</p>}
                <button className="w-full bg-[#EAE5DE] text-[#3D3A35] font-black py-4 rounded-xl hover:bg-[#E5E0D8] transition-all shadow-xl shadow-stone-900/20 uppercase text-xs tracking-widest">
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}
      </motion.div>

      {/* Attendance Modal */}
      {showAttendanceModal && (
        <div className="fixed inset-0 bg-[#FDFBF7]/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#FDFBF7] rounded-[48px] p-10 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-3xl font-black mb-6 tracking-tighter">Mark Attendance</h3>
            <p className="text-[#7C756D] mb-6 font-bold">Student: {selectedEnrollment?.student_name}</p>
            <form onSubmit={handleMarkAttendance} className="space-y-6">
              <div>
                <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Date</label>
                <input 
                  type="date"
                  className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl font-bold"
                  value={attendanceDate}
                  onChange={e => setAttendanceDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-black text-[#7C756D] uppercase tracking-widest mb-2">Status</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setAttendanceStatus('present')}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      attendanceStatus === 'present' ? 'bg-[#D4A373] text-[#3D3A35]' : 'bg-stone-100 text-[#7C756D]'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttendanceStatus('absent')}
                    className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      attendanceStatus === 'absent' ? 'bg-red-500 text-[#3D3A35]' : 'bg-stone-100 text-[#7C756D]'
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => {
                    setShowAttendanceModal(false);
                    setSelectedEnrollment(null);
                  }}
                  className="flex-1 py-4 text-[#7C756D] font-black uppercase tracking-widest text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-[#EAE5DE] text-[#3D3A35] py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#E5E0D8] transition-all"
                >
                  Save
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label, count }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap ${
      active ? 'bg-[#FDFBF7] text-stone-900 shadow-xl shadow-white/10' : 'text-[#7C756D] hover:text-[#3D3A35]'
    }`}
  >
    {icon}
    {label}
    {count !== undefined && <span className={`ml-2 px-2 py-0.5 rounded-full text-[10px] ${active ? 'bg-[#EAE5DE]/10 text-stone-900' : 'bg-[#FDFBF7]/10 text-[#7C756D]'}`}>{count}</span>}
  </button>
);
