import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { 
    ArrowLeft, User, Mail, Phone, Calendar, Shield, Briefcase, 
    UserCheck, UserX, Loader2, MapPin, Droplets, Activity, 
    CheckCircle, Clock, AlertCircle, ArrowRight, Wrench, BarChart3
} from 'lucide-react';

const AdminUserDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [user, setUser] = useState(null);
    const [relatedPlants, setRelatedPlants] = useState([]);
    const [relatedTickets, setRelatedTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                // 1. Fetch User Data (Bulletproof Fallback Strategy)
                let userData = null;
                try {
                    const res = await api.get(`/users/${id}/`);
                    userData = res.data;
                } catch (e1) {
                    try {
                        const res = await api.get(`/auth/users/${id}/`);
                        userData = res.data;
                    } catch (e2) {
                        const listRes = await api.get('/users/').catch(() => api.get('/auth/users/'));
                        const allUsers = listRes.data?.results || listRes.data || [];
                        userData = allUsers.find(u => u.id.toString() === id.toString());
                    }
                }
                
                if (!userData) throw new Error("User not found in system.");
                setUser(userData);

                // 2. Fetch Role-Specific Data
                if (userData.role === 'USER' || userData.role === 'PLANT_OWNER') {
                    // Fetch Plants owned by this user
                    const plantRes = await api.get('/plants/').catch(() => api.get('/ro_plants/'));
                    const allPlants = plantRes.data?.results || plantRes.data || [];
                    const ownedPlants = allPlants.filter(p => 
                        p.owner === userData.id || 
                        p.owner?.id === userData.id || 
                        p.owner?.username === userData.username
                    );
                    setRelatedPlants(ownedPlants);
                } 
                else if (userData.role === 'ENGINEER') {
                    // Fetch Tickets assigned to this engineer
                    const ticketRes = await api.get('/complaints/');
                    const allTickets = ticketRes.data?.results || ticketRes.data || [];
                    const assignedTickets = allTickets.filter(t => 
                        t.assigned_engineer === userData.id || 
                        t.assigned_engineer_name === userData.username
                    );
                    setRelatedTickets(assignedTickets);
                }

            } catch (err) {
                console.error("Failed to fetch user data:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, [id]);

    const formatRole = (role) => {
        if (!role) return 'UNKNOWN';
        if (role === 'USER') return 'PLANT OWNER';
        return role.replace('_', ' ');
    };

    if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-purple-500" size={32} /></div>;
    if (!user) return <div className="text-center p-10 text-slate-500">No user data found.</div>;

    // --- Engineer Performance Calculations ---
    const totalTickets = relatedTickets.length;
    const resolvedTickets = relatedTickets.filter(t => ['RESOLVED', 'CLOSED'].includes(t.status)).length;
    const activeTickets = totalTickets - resolvedTickets;
    const resolutionRate = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-10 animate-fade-in">
            <button onClick={() => navigate('/admin/users')} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-purple-600 transition-colors">
                <ArrowLeft size={16} /> Back to Directory
            </button>

            {/* --- 1. MASTER PROFILE HEADER --- */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-800/50 p-8 sm:p-12 flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-slate-200 dark:border-slate-800">
                    <div className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white dark:border-slate-800 shadow-lg flex items-center justify-center text-4xl sm:text-5xl font-black text-white ${
                        user.role === 'ADMIN' ? 'bg-purple-600' : user.role === 'ENGINEER' ? 'bg-blue-600' : 'bg-slate-600'
                    }`}>
                        {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className="text-center sm:text-left flex-1 mt-2">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                            <h1 className="text-3xl font-black text-slate-900 dark:text-white">{user.username}</h1>
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                                user.is_active !== false ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'
                            }`}>
                                {user.is_active !== false ? <UserCheck size={12}/> : <UserX size={12}/>}
                                {user.is_active !== false ? 'Active Account' : 'Suspended'}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1.5 uppercase tracking-wide"><Shield size={16}/> {formatRole(user.role)}</span>
                            {user.date_joined && <span className="flex items-center gap-1.5"><Calendar size={16}/> Joined {new Date(user.date_joined).toLocaleDateString()}</span>}
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 bg-white dark:bg-slate-900">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl"><Mail size={24}/></div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Email Address</p>
                            <p className="text-slate-900 dark:text-white font-medium text-lg">{user.email}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-xl"><Phone size={24}/></div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">Phone Number</p>
                            <p className="text-slate-900 dark:text-white font-medium text-lg">{user.phone_number || 'Not Provided'}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- 2A. PLANT OWNER SPECIFIC VIEW --- */}
            {(user.role === 'USER' || user.role === 'PLANT_OWNER') && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 px-2">
                        <Droplets className="text-blue-500" /> Registered Assets ({relatedPlants.length})
                    </h2>
                    
                    {relatedPlants.length === 0 ? (
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-10 text-center border border-slate-200 dark:border-slate-800">
                            <Activity className="mx-auto text-slate-400 mb-3" size={32} />
                            <p className="text-slate-500 font-medium">This user does not own any registered RO Plants yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {relatedPlants.map(plant => (
                                <div key={plant.id || plant.mac_address} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{plant.name}</h3>
                                            <p className="text-xs font-mono font-bold text-slate-400 mt-1 bg-slate-50 dark:bg-slate-800 inline-block px-2 py-1 rounded">MAC: {plant.mac_address}</p>
                                        </div>
                                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-md text-[10px] font-bold uppercase tracking-wider">Active AMC</span>
                                    </div>
                                    <div className="flex items-start gap-2 text-sm text-slate-500 mb-6">
                                        <MapPin size={16} className="mt-0.5 flex-shrink-0" />
                                        <p className="line-clamp-2">{plant.address || 'Address not provided'}</p>
                                    </div>
                                    <Link to={`/admin/plants/${plant.mac_address}`} className="w-full flex justify-center items-center gap-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold py-3 rounded-xl transition-colors">
                                        View Live Telemetry <ArrowRight size={16} />
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* --- 2B. ENGINEER SPECIFIC VIEW --- */}
            {user.role === 'ENGINEER' && (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 px-2">
                        <BarChart3 className="text-blue-500" /> Engineer Performance & History
                    </h2>
                    
                    {/* Performance KPI Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Total Assigned</p>
                            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{totalTickets}</h3>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-emerald-200 dark:border-emerald-800/50 shadow-sm">
                            <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2">Successfully Resolved</p>
                            <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{resolvedTickets}</h3>
                        </div>
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-orange-200 dark:border-orange-800/50 shadow-sm">
                            <p className="text-xs font-bold text-orange-500 uppercase tracking-wider mb-2">Active / Pending</p>
                            <h3 className="text-3xl font-black text-orange-600 dark:text-orange-400">{activeTickets}</h3>
                        </div>
                        <div className="bg-slate-900 dark:bg-black p-6 rounded-3xl border border-slate-800 shadow-sm text-white relative overflow-hidden">
                            <div className="absolute right-0 bottom-0 opacity-10"><Activity size={100} className="-mr-4 -mb-4"/></div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 relative z-10">Resolution Rate</p>
                            <h3 className="text-3xl font-black text-white relative z-10">{resolutionRate}%</h3>
                        </div>
                    </div>

                    {/* Ticket History Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/30">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                <Wrench className="text-slate-500" size={20} /> Assigned Dispatch Queue
                            </h3>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                                <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-bold text-slate-500 border-b border-slate-100 dark:border-slate-800">
                                    <tr>
                                        <th className="px-6 py-4">Job Identity</th>
                                        <th className="px-6 py-4">Plant & Location</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {relatedTickets.length === 0 ? (
                                        <tr><td colSpan="4" className="p-10 text-center text-slate-500 font-medium">No tickets assigned to this engineer yet.</td></tr>
                                    ) : (
                                        relatedTickets.map(ticket => (
                                            <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-xs font-bold text-slate-400">#{ticket.id}</span>
                                                        <span className="font-bold text-slate-900 dark:text-white">
                                                            {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown'}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-slate-500 flex items-center gap-1">
                                                        <Clock size={12} /> {new Date(ticket.created_at).toLocaleDateString()}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-blue-600 dark:text-blue-400">{ticket.plant_name || 'Unknown Plant'}</div>
                                                    <div className="text-xs text-slate-500 truncate max-w-[200px]" title={ticket.location}>
                                                        {ticket.location || 'Location pending'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold border ${
                                                        ['RESOLVED', 'CLOSED'].includes(ticket.status) ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                                                        ticket.status === 'REVISIT' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                                                        'bg-blue-50 text-blue-600 border-blue-200'
                                                    }`}>
                                                        {ticket.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link to={`/admin/complaints/${ticket.id}`} className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
                                                        View Job <ArrowRight size={16} />
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AdminUserDetail;