// src/pages/engineer/EngineerProfile.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { 
  User, Mail, Phone, MapPin, Briefcase, Calendar, 
  Clock, Edit2, Save, X, ShieldCheck, Activity, Loader2 
} from 'lucide-react';

const EngineerProfile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  const [profileData, setProfileData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    department: '',
    skills: '',
    active_tickets: 0,
    date_joined: '',
    last_login: '',
  });

  // Fetch Profile Data on Mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/users/profile/');
        setProfileData(response.data);
      } catch (err) {
        setError('Failed to load profile data.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      // Only send the fields that are allowed to be updated
      const { phone, city, address, skills } = profileData;
      await api.patch('/users/profile/update/', { phone, city, address, skills });
      setIsEditing(false);
    } catch (err) {
      setError('Failed to save changes. Please try again.');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
      
      {/* Header Section */}
      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-3xl font-bold text-blue-600 dark:text-blue-400 border-4 border-white dark:border-slate-900 shadow-md">
              {profileData.first_name?.charAt(0) || user?.username?.charAt(0) || 'E'}
            </div>
            <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500"></span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {profileData.first_name} {profileData.last_name}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mt-1">
              @{user?.username}
            </p>
            <div className="flex items-center gap-1.5 mt-3 text-xs font-bold px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg w-max tracking-wide uppercase">
              <ShieldCheck size={14} />
              {user?.role?.replace('_', ' ') || 'ENGINEER'}
            </div>
          </div>
        </div>
        
        <div className="mt-6 md:mt-0 w-full md:w-auto flex gap-3">
          {isEditing ? (
            <>
              <button onClick={() => setIsEditing(false)} disabled={isSaving} className="flex-1 md:flex-none justify-center flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-colors">
                <X size={18} /> Cancel
              </button>
              <button onClick={handleSave} disabled={isSaving} className="flex-1 md:flex-none justify-center flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-all shadow-lg shadow-blue-500/30 disabled:opacity-70">
                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} 
                {isSaving ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)} className="flex-1 md:flex-none justify-center flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition-colors shadow-sm">
              <Edit2 size={18} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mx-8 mt-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {/* Content Grid */}
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Personal Information */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <User size={20} className="text-blue-500" /> Personal Information
          </h2>
          <div className="space-y-5">
            <div>
              <label className="text-sm font-semibold text-slate-500 dark:text-slate-400">Email Address</label>
              <div className="flex items-center gap-2 text-slate-900 dark:text-slate-200 font-medium mt-1.5 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-transparent">
                <Mail size={16} className="text-slate-400" /> {profileData.email}
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-500 dark:text-slate-400">Phone Number</label>
              {isEditing ? (
                <input type="text" name="phone" value={profileData.phone} onChange={handleInputChange} className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg p-3 mt-1.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all" />
              ) : (
                <div className="flex items-center gap-2 text-slate-900 dark:text-slate-200 font-medium mt-1.5 p-3">
                  <Phone size={16} className="text-slate-400" /> {profileData.phone || 'Not provided'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Work Information */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Briefcase size={20} className="text-blue-500" /> Work Information
          </h2>
          <div className="space-y-5 grid grid-cols-2 gap-x-4 gap-y-5">
            <div className="col-span-2 sm:col-span-1">
              <label className="text-sm font-semibold text-slate-500 dark:text-slate-400">Department</label>
              <p className="text-slate-900 dark:text-slate-200 font-medium mt-1.5 p-3">{profileData.department || 'Field Service'}</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="text-sm font-semibold text-slate-500 dark:text-slate-400">City / Zone</label>
              {isEditing ? (
                <input type="text" name="city" value={profileData.city} onChange={handleInputChange} className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg p-3 mt-1.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
              ) : (
                <p className="text-slate-900 dark:text-slate-200 font-medium mt-1.5 p-3">{profileData.city || 'Unassigned'}</p>
              )}
            </div>
            <div className="col-span-2">
              <label className="text-sm font-semibold text-slate-500 dark:text-slate-400">Full Address</label>
              {isEditing ? (
                <textarea name="address" value={profileData.address} onChange={handleInputChange} rows={3} className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg p-3 mt-1.5 focus:ring-2 focus:ring-blue-500 outline-none resize-none transition-all" />
              ) : (
                <div className="flex items-start gap-2 text-slate-900 dark:text-slate-200 font-medium mt-1.5 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                  <MapPin size={16} className="text-slate-400 mt-0.5 flex-shrink-0" /> 
                  <span className="leading-relaxed">{profileData.address || 'Address not updated.'}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Engineer Specific Info */}
        <div className="col-span-1 lg:col-span-2 bg-slate-50 dark:bg-slate-800/30 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-8 justify-between items-center mt-2">
          <div className="flex-1 w-full">
            <label className="text-sm font-semibold text-slate-500 dark:text-slate-400 block mb-2">Skills & Certifications</label>
            {isEditing ? (
              <input type="text" name="skills" value={profileData.skills} onChange={handleInputChange} placeholder="e.g., RO Systems, Electrical Diagnostics" className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none transition-all" />
            ) : (
              <p className="text-slate-900 dark:text-slate-200 font-medium leading-relaxed">
                {profileData.skills || 'No specific skills listed.'}
              </p>
            )}
          </div>
          
          <div className="flex gap-4 w-full md:w-auto">
            <div className="bg-white dark:bg-slate-900 px-6 py-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-4 text-center shadow-sm flex-1 md:flex-none justify-center">
              <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                <Activity size={24} />
              </div>
              <div className="text-left">
                <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{profileData.active_tickets}</p>
                <p className="text-[11px] text-slate-500 font-bold mt-1 uppercase tracking-wider">Active Tasks</p>
              </div>
            </div>
          </div>
        </div>

        {/* System Meta Info */}
        <div className="col-span-1 lg:col-span-2 flex flex-col sm:flex-row gap-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Calendar size={16} /> Joined SANSI GURUKULAM: {new Date(profileData.date_joined).toLocaleDateString() || 'N/A'}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Clock size={16} /> Last Login: {new Date(profileData.last_login).toLocaleString() || 'N/A'}
          </div>
        </div>

      </div>
    </div>
  );
};

export default EngineerProfile;