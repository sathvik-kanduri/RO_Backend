import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { ArrowLeft, UserPlus, Shield, Loader2, Save } from 'lucide-react';

const AdminAddUser = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    
    const [role, setRole] = useState('USER');
    
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        first_name: '',
        last_name: '',
        phone_number: ''
    });

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/users/', { ...formData, role })
                .catch(() => api.post('/auth/users/', { ...formData, role }));
            
            alert("User created successfully!");
            navigate('/admin/users');
        } catch (err) {
            console.error("Failed to create user", err);
            const errMsg = err.response?.data ? JSON.stringify(err.response.data) : err.message;
            alert(`Failed to create user: ${errMsg}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6 pb-10 animate-fade-in">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-purple-600 transition-colors">
                <ArrowLeft size={16} /> Back to Directory
            </button>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <UserPlus className="text-purple-500" /> Provision New Account
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Create a new user and assign their platform permissions.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                    
                    {/* Role Selection Area */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
                            <Shield size={16} className="text-slate-400"/> Account Role / Authorization Level
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {['USER', 'ENGINEER', 'ADMIN'].map(r => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRole(r)}
                                    className={`p-3 rounded-xl border text-sm font-bold transition-all ${
                                        role === r 
                                        ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-500 text-purple-700 dark:text-purple-400 shadow-sm' 
                                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300 dark:hover:border-slate-600'
                                    }`}
                                >
                                    {r === 'USER' ? 'PLANT OWNER' : r}
                                </button>
                            ))}
                        </div>
                    </div>

                    <hr className="border-slate-100 dark:border-slate-800" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Username *</label>
                            <input required type="text" name="username" value={formData.username} onChange={handleChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                            <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">First Name</label>
                            <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Last Name</label>
                            <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                            <input type="text" name="phone_number" value={formData.phone_number} onChange={handleChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Temporary Password *</label>
                            <input required type="password" name="password" value={formData.password} onChange={handleChange} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-purple-500 dark:text-white" />
                        </div>
                    </div>

                    <div className="pt-4">
                        <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-500/30 transition-all active:scale-95 disabled:opacity-70">
                            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} Create User Account
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AdminAddUser;