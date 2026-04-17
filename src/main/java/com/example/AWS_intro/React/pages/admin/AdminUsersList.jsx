import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { 
    Users, Search, Plus, Shield, UserX, 
    UserCheck, Trash2, ChevronRight, Loader2
} from 'lucide-react';

const AdminUsersList = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL'); 

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users/').catch(() => api.get('/auth/users/'));
            const data = res.data?.results || res.data || [];
            setUsers(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to fetch users:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleToggleStatus = async (id, currentStatus) => {
        const isCurrentlyActive = currentStatus !== false; 
        if (!window.confirm(`Are you sure you want to mark this user as ${isCurrentlyActive ? 'Inactive' : 'Active'}?`)) return;
        
        try {
            setUsers(users.map(u => u.id === id ? { ...u, is_active: !isCurrentlyActive } : u));
            await api.patch(`/users/${id}/`, { is_active: !isCurrentlyActive })
                .catch(() => api.patch(`/auth/users/${id}/`, { is_active: !isCurrentlyActive }));
        } catch (err) {
            console.error("Failed to update status", err);
            alert("Failed to update user status.");
            fetchUsers(); 
        }
    };

    // --- CRITICAL FIX: The new Delete Handler ---
    const handleDelete = async (id) => {
        if (!window.confirm("WARNING: Are you absolutely sure you want to permanently delete this user? All their associated plants and tickets will be affected. This action cannot be undone.")) return;
        
        try {
            // Pointing to the new custom Admin-Delete endpoint we created
            await api.delete(`/users/${id}/admin-delete/`);
            
            // Optimistically remove user from UI
            setUsers(users.filter(u => u.id !== id));
            alert("User deleted successfully.");
            
        } catch (err) {
            console.error("Failed to delete user", err);
            const errMsg = err.response?.data?.error || "Failed to delete user. They may be tied to protected database records.";
            alert(errMsg);
        }
    };

    const formatRole = (role) => {
        if (!role) return 'UNKNOWN';
        if (role === 'USER') return 'PLANT OWNER';
        return role.replace('_', ' ');
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch = 
            user.username?.toLowerCase().includes(searchTerm.toLowerCase()) || 
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === 'ALL' || user.role === roleFilter || (roleFilter === 'USER' && user.role === 'PLANT_OWNER');
        const isActive = user.is_active !== false; 
        const matchesStatus = statusFilter === 'ALL' || 
                              (statusFilter === 'ACTIVE' && isActive) || 
                              (statusFilter === 'INACTIVE' && !isActive);
        return matchesSearch && matchesRole && matchesStatus;
    });

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-10 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Users className="text-purple-500" /> User Directory
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage platform access, roles, and staff.</p>
                </div>
                <Link to="/admin/users/add" className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95 w-full md:w-auto">
                    <Plus size={18} /> Add New User
                </Link>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search by username or email..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 outline-none dark:text-white"
                    />
                </div>
                <div className="flex gap-4">
                    <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="ALL">All Roles</option>
                        <option value="ADMIN">Administrators</option>
                        <option value="ENGINEER">Service Engineers</option>
                        <option value="USER">Plant Owners</option>
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-purple-500">
                        <option value="ALL">All Status</option>
                        <option value="ACTIVE">Active Only</option>
                        <option value="INACTIVE">Inactive / Suspended</option>
                    </select>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-bold text-slate-500 border-b border-slate-100 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4">User Identity</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loading ? (
                                <tr><td colSpan="4" className="p-16 text-center"><Loader2 className="mx-auto animate-spin text-purple-500" size={32} /></td></tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan="4" className="p-16 text-center text-slate-500">No users found.</td></tr>
                            ) : (
                                filteredUsers.map((user) => {
                                    const isActive = user.is_active !== false;
                                    return (
                                        <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white ${user.role === 'ADMIN' ? 'bg-purple-600' : user.role === 'ENGINEER' ? 'bg-blue-600' : 'bg-slate-400'}`}>
                                                        {(user.username || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <Link to={`/admin/users/${user.id}`} className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                                                            {user.username}
                                                        </Link>
                                                        <div className="text-xs text-slate-500">{user.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                                                    {user.role === 'ADMIN' && <Shield size={14} className="text-purple-500"/>}
                                                    {formatRole(user.role)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <button 
                                                    onClick={() => handleToggleStatus(user.id, isActive)}
                                                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors border ${
                                                        isActive 
                                                        ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100' 
                                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-300 dark:border-slate-600 hover:bg-slate-200'
                                                    }`}
                                                >
                                                    {isActive ? <UserCheck size={14}/> : <UserX size={14}/>}
                                                    {isActive ? 'Active' : 'Inactive'}
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end items-center gap-2">
                                                    <button 
                                                        onClick={() => handleDelete(user.id)}
                                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                        title="Delete User"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                    <Link 
                                                        to={`/admin/users/${user.id}`}
                                                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                                    >
                                                        <ChevronRight size={20} />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminUsersList;