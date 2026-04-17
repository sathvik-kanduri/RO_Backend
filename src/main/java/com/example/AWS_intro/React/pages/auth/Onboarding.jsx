import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { MapPin, User, Phone, CheckCircle, Loader2, Cpu } from 'lucide-react';

const Onboarding = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [needsOnboarding, setNeedsOnboarding] = useState(false);

    // --- State for Plant Owners ---
    const [plantData, setPlantData] = useState({
        name: '',
        mac_address: '',
        address: '',
        capacity_lph: 500,
        latitude: '',
        longitude: ''
    });

    // --- State for Engineers ---
    const [engineerData, setEngineerData] = useState({
        first_name: '',
        last_name: '',
        phone_number: ''
    });

    // 1. Check Onboarding Status using the secure /me/ endpoint
    useEffect(() => {
        const checkStatus = async () => {
            if (!user) return;

            try {
                if (user.role === 'ENGINEER') {
                    // Check profile via the new custom backend endpoint
                    const res = await api.get('/users/me/');
                    
                    if (!res.data.phone_number) {
                        setNeedsOnboarding(true);
                    } else {
                        navigate('/engineer/dashboard');
                    }
                } else if (user.role === 'USER' || user.role === 'PLANT_OWNER') {
                    const res = await api.get('/plants/').catch(() => api.get('/ro_plants/'));
                    if (res.data.length === 0) {
                        setNeedsOnboarding(true);
                    } else {
                        navigate('/dashboard');
                    }
                } else if (user.role === 'ADMIN') {
                    navigate('/admin/dashboard');
                }
            } catch (err) {
                console.error("Onboarding check failed", err);
                setNeedsOnboarding(true); // Failsafe
            } finally {
                setLoading(false);
            }
        };
        
        checkStatus();
    }, [user, navigate]);

    // 2. Geolocation Handler
    const captureLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setPlantData({ 
                        ...plantData, 
                        latitude: pos.coords.latitude, 
                        longitude: pos.coords.longitude 
                    });
                }, 
                (err) => alert("Location access denied or failed. Please allow location permissions in your browser to proceed."),
                { enableHighAccuracy: true }
            );
        } else {
            alert("Geolocation is not supported by your browser.");
        }
    };

    // 3. Handle Form Submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            if (user.role === 'ENGINEER') {
                
                // CRITICAL FIX: Patch directly to the custom /users/me/ endpoint
                await api.patch('/users/me/', engineerData);
                
                alert("Profile completed successfully!");
                navigate('/engineer/dashboard');

            } else if (user.role === 'USER' || user.role === 'PLANT_OWNER') {
                if (!plantData.latitude || !plantData.longitude) {
                    alert("Please click 'Auto-Detect Location' to capture your GPS coordinates before saving.");
                    setSubmitting(false);
                    return;
                }

                // Explicitly map the plant to the currently logged-in user's ID
                const payload = { ...plantData, owner: user.id };

                await api.post('/plants/', payload).catch(() => api.post('/ro_plants/', payload));
                
                alert("Plant registered successfully!");
                navigate('/dashboard');
            }
        } catch (err) {
            console.error("Failed to save onboarding data", err);
            const msg = err.response?.data ? JSON.stringify(err.response.data) : "Please check your inputs and try again.";
            alert(`Failed to save details: ${msg}`);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center min-h-[80vh]"><Loader2 className="animate-spin text-blue-600" size={40} /></div>;
    if (!needsOnboarding) return null; 

    return (
        <div className="max-w-2xl mx-auto mt-10 p-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 animate-fade-in">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle size={32} />
                </div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Welcome aboard!</h1>
                <p className="text-slate-500 dark:text-slate-400">Please complete your profile configuration to access your dashboard.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* --- PLANT OWNER SPECIFIC FORM --- */}
                {(user.role === 'USER' || user.role === 'PLANT_OWNER') && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">RO Plant Registration</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Plant Name (e.g., Main Branch)</label>
                                <input required type="text" value={plantData.name} onChange={(e) => setPlantData({...plantData, name: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Hardware Device ID</label>
                                <div className="relative">
                                    <Cpu className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="text" placeholder="example: DID_001" value={plantData.mac_address} onChange={(e) => setPlantData({...plantData, mac_address: e.target.value})} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Full Physical Address</label>
                            <textarea required value={plantData.address} onChange={(e) => setPlantData({...plantData, address: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" rows="2"></textarea>
                        </div>

                        <div className="p-5 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-200 dark:border-blue-800/30">
                            <p className="text-sm font-bold mb-3 text-blue-800 dark:text-blue-400 flex items-center gap-2">
                                <MapPin size={18}/> Establish GPS Fleet Tracking
                            </p>
                            <p className="text-xs text-slate-500 mb-4">We require exact coordinates so service engineers can locate your plant for maintenance.</p>
                            
                            <div className="flex flex-col sm:flex-row items-center gap-4">
                                <button type="button" onClick={captureLocation} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md">
                                    <MapPin size={16} /> Auto-Detect My Location
                                </button>
                                
                                {plantData.latitude && (
                                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-bold bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2 rounded-lg">
                                        <CheckCircle size={16} /> GPS Locked
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* --- ENGINEER SPECIFIC FORM --- */}
                {user.role === 'ENGINEER' && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">Engineer Profile Setup</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">First Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input required type="text" value={engineerData.first_name} onChange={(e) => setEngineerData({...engineerData, first_name: e.target.value})} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Last Name</label>
                                <input required type="text" value={engineerData.last_name} onChange={(e) => setEngineerData({...engineerData, last_name: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Official Contact Number *</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input required type="tel" placeholder="+91 XXXXX XXXXX" value={engineerData.phone_number} onChange={(e) => setEngineerData({...engineerData, phone_number: e.target.value})} className="w-full pl-10 pr-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" />
                            </div>
                            <p className="text-xs text-slate-500 mt-2">This number will be used for dispatch notifications and client contact.</p>
                        </div>
                    </div>
                )}

                <div className="pt-4">
                    <button type="submit" disabled={submitting} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-70 text-lg">
                        {submitting ? <Loader2 className="animate-spin" size={24} /> : 'Save & Proceed to Dashboard'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Onboarding;