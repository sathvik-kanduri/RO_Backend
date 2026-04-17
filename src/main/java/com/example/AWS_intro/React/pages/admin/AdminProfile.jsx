import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { 
    User, Mail, Lock, Save, Loader2, 
    ShieldAlert, Key, CheckCircle, Database
} from 'lucide-react';

const AdminProfile = () => {
    const { user, updateCurrentUser } = useAuth();
    
    const [activeTab, setActiveTab] = useState('profile');
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const [profileData, setProfileData] = useState({
        first_name: '',
        last_name: '',
        phone_number: ''
    });

    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        re_new_password: ''
    });

    useEffect(() => {
        if (user) {
            setProfileData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                phone_number: user.phone_number || ''
            });
        }
    }, [user]);

    const handleProfileChange = (e) => setProfileData({ ...profileData, [e.target.name]: e.target.value });
    const handlePasswordChange = (e) => setPasswordData({ ...passwordData, [e.target.name]: e.target.value });

    const submitProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        setSuccessMsg('');

        try {
            const res = await api.patch(`/users/me/`, profileData).catch(() => api.patch(`/auth/users/me/`, profileData));
            if (updateCurrentUser) updateCurrentUser(res.data);
            setSuccessMsg('Admin profile updated successfully.');
        } catch (err) {
            setErrorMsg('Failed to update profile. Please check your connection.');
        } finally {
            setLoading(false);
            setTimeout(() => setSuccessMsg(''), 5000);
        }
    };

    const submitPasswordUpdate = async (e) => {
        e.preventDefault();
        if (passwordData.new_password !== passwordData.re_new_password) {
            setErrorMsg("New passwords do not match.");
            return;
        }

        setLoading(true);
        setErrorMsg('');
        setSuccessMsg('');

        try {
            await api.post('/auth/users/set_password/', passwordData);
            setSuccessMsg('Administrator password changed successfully.');
            setPasswordData({ current_password: '', new_password: '', re_new_password: '' });
        } catch (err) {
            const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Failed to change password. Verify your current password.';
            setErrorMsg(msg);
        } finally {
            setLoading(false);
            setTimeout(() => setSuccessMsg(''), 5000);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in">
            
            {/* Admin Header Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-10 shadow-xl flex flex-col sm:flex-row items-center sm:items-start gap-6 border border-slate-700">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-purple-600 text-white flex items-center justify-center text-4xl font-black shadow-lg shadow-purple-500/40 border-4 border-slate-800 shrink-0">
                    {(user.first_name || user.username || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="text-center sm:text-left flex-1 mt-2 text-white">
                    <div className="flex items-center justify-center sm:justify-start gap-2 mb-1 text-purple-400">
                        <ShieldAlert size={20} />
                        <span className="font-bold tracking-widest uppercase text-xs">System Administrator</span>
                    </div>
                    <h1 className="text-3xl font-black">{user.first_name} {user.last_name || user.username}</h1>
                    <div className="flex items-center justify-center sm:justify-start gap-2 mt-3 text-slate-300">
                        <Mail size={16} className="text-slate-500" />
                        <span className="font-medium text-sm">{user.email}</span>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit mx-auto sm:mx-0 gap-1 shadow-sm">
                <button onClick={() => setActiveTab('profile')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'profile' ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 shadow-sm border border-purple-100 dark:border-purple-800/50' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                    <User size={16} /> Admin Details
                </button>
                <button onClick={() => setActiveTab('security')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'security' ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 shadow-sm border border-purple-100 dark:border-purple-800/50' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                    <Key size={16} /> Security Protocol
                </button>
            </div>

            {/* Alerts */}
            {successMsg && <div className="p-4 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-2 font-bold text-sm animate-fade-in"><CheckCircle size={18} /> {successMsg}</div>}
            {errorMsg && <div className="p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center gap-2 font-bold text-sm animate-fade-in"><ShieldAlert size={18} /> {errorMsg}</div>}

            {/* Dynamic Content Area */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[400px]">
                
                {/* 1. ADMIN DETAILS TAB */}
                {activeTab === 'profile' && (
                    <form onSubmit={submitProfileUpdate} className="p-6 sm:p-10 space-y-6 animate-fade-in">
                        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg"><Database size={20} /></div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Master Records</h2>
                                <p className="text-sm text-slate-500">Update your root contact identifiers.</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Username (Immutable)</label>
                                <input type="text" disabled value={user.username} className="w-full p-3 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 cursor-not-allowed font-mono text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email Address (Immutable)</label>
                                <input type="text" disabled value={user.email} className="w-full p-3 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-400 cursor-not-allowed font-mono text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">First Name</label>
                                <input type="text" name="first_name" value={profileData.first_name} onChange={handleProfileChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Last Name</label>
                                <input type="text" name="last_name" value={profileData.last_name} onChange={handleProfileChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all active:scale-95 disabled:opacity-70 shadow-lg shadow-purple-500/30 w-full sm:w-auto">
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} Commit Changes
                            </button>
                        </div>
                    </form>
                )}

                {/* 2. SECURITY TAB */}
                {activeTab === 'security' && (
                    <form onSubmit={submitPasswordUpdate} className="p-6 sm:p-10 space-y-6 animate-fade-in">
                        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg"><Lock size={20} /></div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Root Authentication</h2>
                                <p className="text-sm text-slate-500">Update your master password to secure the console.</p>
                            </div>
                        </div>

                        <div className="space-y-6 max-w-xl">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Current Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="password" name="current_password" value={passwordData.current_password} onChange={handlePasswordChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                                </div>
                            </div>
                            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="password" name="new_password" value={passwordData.new_password} onChange={handlePasswordChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Confirm New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="password" name="re_new_password" value={passwordData.re_new_password} onChange={handlePasswordChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all active:scale-95 disabled:opacity-70 shadow-lg shadow-red-500/30 w-full sm:w-auto">
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <Key size={20} />} Enforce New Password
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AdminProfile;