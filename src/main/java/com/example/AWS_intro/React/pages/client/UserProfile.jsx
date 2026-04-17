import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { 
    User, Mail, Phone, Lock, Save, Loader2, 
    ShieldCheck, Key, CheckCircle, Droplets, MapPin, Cpu, ArrowRight 
} from 'lucide-react';

const UserProfile = () => {
    const { user, updateCurrentUser } = useAuth();
    const navigate = useNavigate();
    
    // UI State
    const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'security', 'plants'
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // Data State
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
    const [userPlants, setUserPlants] = useState([]);
    const [loadingPlants, setLoadingPlants] = useState(true);

    // Load initial profile data
    useEffect(() => {
        if (user) {
            setProfileData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                phone_number: user.phone_number || ''
            });
        }
    }, [user]);

    // Load associated plants if the user is a plant owner
    useEffect(() => {
        const fetchUserPlants = async () => {
            if (!user || (user.role !== 'USER' && user.role !== 'PLANT_OWNER')) {
                setLoadingPlants(false);
                return;
            }
            try {
                const res = await api.get('/plants/').catch(() => api.get('/ro_plants/'));
                const allPlants = res.data?.results || res.data || [];
                // Filter to only plants owned by this exact user
                const myPlants = allPlants.filter(p => p.owner === user.id || p.owner?.id === user.id);
                setUserPlants(myPlants);
            } catch (err) {
                console.error("Failed to fetch plants", err);
            } finally {
                setLoadingPlants(false);
            }
        };
        fetchUserPlants();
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
            setSuccessMsg('Profile updated successfully!');
        } catch (err) {
            setErrorMsg('Failed to update profile. Please try again.');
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
            setSuccessMsg('Password changed successfully!');
            setPasswordData({ current_password: '', new_password: '', re_new_password: '' });
        } catch (err) {
            const msg = err.response?.data ? JSON.stringify(err.response.data) : 'Failed to change password. Ensure your current password is correct.';
            setErrorMsg(msg);
        } finally {
            setLoading(false);
            setTimeout(() => setSuccessMsg(''), 5000);
        }
    };

    if (!user) return null;

    const isPlantOwner = user.role === 'USER' || user.role === 'PLANT_OWNER';

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in">
            
            {/* Header Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-blue-600 text-white flex items-center justify-center text-4xl font-black shadow-lg shadow-blue-500/30 border-4 border-white dark:border-slate-800 shrink-0">
                    {(user.first_name || user.username || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="text-center sm:text-left flex-1 mt-2">
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white">{user.first_name} {user.last_name || user.username}</h1>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3">
                        <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50">
                            {user.role === 'USER' ? 'PLANT OWNER' : user.role?.replace('_', ' ')}
                        </span>
                        <span className="flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                            <Mail size={14} /> {user.email}
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit mx-auto sm:mx-0 gap-1">
                <button onClick={() => setActiveTab('profile')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'profile' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                    <User size={16} /> Personal Details
                </button>
                {isPlantOwner && (
                    <button onClick={() => setActiveTab('plants')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'plants' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                        <Droplets size={16} /> My Asset(s)
                    </button>
                )}
                <button onClick={() => setActiveTab('security')} className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'security' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                    <ShieldCheck size={16} /> Security & Password
                </button>
            </div>

            {/* Notification Alerts */}
            {successMsg && <div className="p-4 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-2 font-bold text-sm animate-fade-in"><CheckCircle size={18} /> {successMsg}</div>}
            {errorMsg && <div className="p-4 rounded-xl bg-red-50 text-red-700 border border-red-200 flex items-center gap-2 font-bold text-sm animate-fade-in"><AlertCircle size={18} /> {errorMsg}</div>}

            {/* Dynamic Content Area */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[400px]">
                
                {/* 1. PERSONAL DETAILS TAB */}
                {activeTab === 'profile' && (
                    <form onSubmit={submitProfileUpdate} className="p-6 sm:p-10 space-y-6 animate-fade-in">
                        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg"><User size={20} /></div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Edit Profile Information</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Username (Read Only)</label>
                                <input type="text" disabled value={user.username} className="w-full p-3 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email Address (Read Only)</label>
                                <input type="text" disabled value={user.email} className="w-full p-3 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">First Name</label>
                                <input type="text" name="first_name" value={profileData.first_name} onChange={handleProfileChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Last Name</label>
                                <input type="text" name="last_name" value={profileData.last_name} onChange={handleProfileChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input type="tel" name="phone_number" value={profileData.phone_number} onChange={handleProfileChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all active:scale-95 disabled:opacity-70 shadow-lg shadow-blue-500/30 w-full sm:w-auto">
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} Save Changes
                            </button>
                        </div>
                    </form>
                )}

                {/* 2. MY ASSETS TAB (Plant Owners Only) */}
                {activeTab === 'plants' && (
                    <div className="p-6 sm:p-10 space-y-6 animate-fade-in">
                        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg"><Droplets size={20} /></div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Registered RO Plants</h2>
                                <p className="text-sm text-slate-500">Hardware assets linked to your account.</p>
                            </div>
                        </div>

                        {loadingPlants ? (
                            <div className="flex justify-center items-center py-10"><Loader2 className="animate-spin text-blue-500" size={32} /></div>
                        ) : userPlants.length === 0 ? (
                            <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                                <Droplets className="mx-auto text-slate-400 mb-3" size={40} />
                                <p className="text-slate-500 font-bold">No plants found.</p>
                                <p className="text-sm text-slate-400 mt-1">If you recently acquired a plant, please contact support.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {userPlants.map(plant => (
                                    <div key={plant.id || plant.mac_address} className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col h-full">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{plant.name}</h3>
                                                <div className="flex items-center gap-1.5 mt-1 text-slate-500 bg-white dark:bg-slate-900 w-fit px-2 py-1 rounded border border-slate-200 dark:border-slate-700">
                                                    <Cpu size={14} />
                                                    <span className="text-xs font-mono font-bold">{plant.mac_address}</span>
                                                </div>
                                            </div>
                                            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                                Active
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300 mb-6 flex-1">
                                            <MapPin size={16} className="mt-0.5 text-slate-400 flex-shrink-0" />
                                            <p className="line-clamp-3">{plant.address || 'Address not provided during registration.'}</p>
                                        </div>

                                        <Link to="/dashboard" className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-md mt-auto">
                                            Go to Dashboard <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* 3. SECURITY TAB */}
                {activeTab === 'security' && (
                    <form onSubmit={submitPasswordUpdate} className="p-6 sm:p-10 space-y-6 animate-fade-in">
                        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <div className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg"><Key size={20} /></div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Change Account Password</h2>
                                <p className="text-sm text-slate-500">Ensure your account is using a long, random password to stay secure.</p>
                            </div>
                        </div>

                        <div className="space-y-6 max-w-xl">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Current Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="password" name="current_password" value={passwordData.current_password} onChange={handlePasswordChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="password" name="new_password" value={passwordData.new_password} onChange={handlePasswordChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Confirm New Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="password" name="re_new_password" value={passwordData.re_new_password} onChange={handlePasswordChange} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <button type="submit" disabled={loading} className="flex items-center justify-center gap-2 px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl transition-all active:scale-95 disabled:opacity-70 shadow-lg w-full sm:w-auto">
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <Lock size={20} />} Update Password
                            </button>
                        </div>
                    </form>
                )}

            </div>
        </div>
    );
};

export default UserProfile;