import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { 
    Users, AlertCircle, CheckCircle, Activity, MapPin, 
    Plus, Filter, ArrowRight, Clock, AlertTriangle, Briefcase, Expand
} from 'lucide-react';

// --- Fix for default Leaflet marker icons in React ---
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const StatCard = ({ icon: Icon, label, value, color, subtext, to, pulse }) => (
    <Link 
        to={to} 
        className="block bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group relative overflow-hidden"
    >
        {pulse && (
            <span className="absolute top-0 right-0 flex h-3 w-3 mt-4 mr-4">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-${color}-400 opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-3 w-3 bg-${color}-500`}></span>
            </span>
        )}
        <div className="flex items-start justify-between">
            <div>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-sm mb-1 group-hover:text-blue-600 transition-colors">{label}</p>
                <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{value || 0}</h3>
                <span className={`text-xs px-2 py-1 rounded-full font-bold bg-${color}-50 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400`}>
                    {subtext}
                </span>
            </div>
            <div className={`p-3 rounded-xl bg-${color}-50 dark:bg-${color}-900/20 text-${color}-600 dark:text-${color}-400 group-hover:scale-110 transition-transform`}>
                <Icon size={24} />
            </div>
        </div>
    </Link>
);

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [plants, setPlants] = useState([]);
    const [complaints, setComplaints] = useState([]); 
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setLoading(true);
            
            // 1. Fetch Users
            try {
                let res;
                try {
                    res = await api.get('/auth/users/');
                } catch (e) {
                    res = await api.get('/users/');
                }
                const data = res.data?.results || res.data || [];
                setUsers(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Failed to fetch Users:", err);
            }

            // 2. Fetch Complaints
            try {
                const res = await api.get('/complaints/');
                const data = res.data?.results || res.data || [];
                setComplaints(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Failed to fetch Complaints:", err);
            }

            // 3. Fetch Plants
            try {
                const res = await api.get('/plants/');
                const data = res.data?.results || res.data || [];
                setPlants(Array.isArray(data) ? data : []);
            } catch (err) {
                try {
                    const fallbackRes = await api.get('/ro_plants/');
                    const fallbackData = fallbackRes.data?.results || fallbackRes.data || [];
                    setPlants(Array.isArray(fallbackData) ? fallbackData : []);
                } catch (fallbackErr) {
                    console.error("Failed to fetch Plants:", fallbackErr);
                }
            }

            setLoading(false);
        };

        fetchDashboardData();
    }, []);

    const safeComplaints = Array.isArray(complaints) ? complaints : [];
    const safeUsers = Array.isArray(users) ? users : [];

    const activeTickets = safeComplaints.filter(c => ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'REVISIT'].includes(c.status));
    const unassignedTickets = safeComplaints.filter(c => c.status === 'OPEN' && !c.assigned_engineer);
    
    const activeEngineers = safeUsers.filter(u => u.role === 'ENGINEER');

    const getEngineerWorkload = (username) => {
        return activeTickets.filter(c => c.assigned_engineer_name === username).length;
    };

    // --- Heatmap Processing Logic ---
    const mapPlants = plants.filter(p => 
        p.latitude !== null && p.longitude !== null && 
        p.latitude !== "" && p.longitude !== "" &&
        !isNaN(parseFloat(p.latitude)) && !isNaN(parseFloat(p.longitude))
    );

    const defaultCenter = mapPlants.length > 0 
        ? [parseFloat(mapPlants[0].latitude), parseFloat(mapPlants[0].longitude)] 
        : [17.3850, 78.4867]; // Default fallback location

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Control Center</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">System overview and operational dispatch.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link to="/admin/users/add" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-transform active:scale-95">
                        <Plus size={18} /> Add User/Plant
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    to="/admin/complaints?status=OPEN" 
                    icon={AlertTriangle} 
                    label="Unassigned Tickets" 
                    value={unassignedTickets.length} 
                    color="red" 
                    subtext="Action Required" 
                    pulse={unassignedTickets.length > 0}
                />
                <StatCard 
                    to="/admin/complaints" 
                    icon={Activity} 
                    label="Total Active Jobs" 
                    value={activeTickets.length} 
                    color="blue" 
                    subtext="In Progress" 
                />
                <StatCard 
                    to="/admin/users?role=ENGINEER" 
                    icon={Users} 
                    label="Service Engineers" 
                    value={activeEngineers.length} 
                    color="purple" 
                    subtext="Total Staff" 
                />
                <StatCard 
                    to="/admin/plants" 
                    icon={MapPin} 
                    label="Total RO Plants" 
                    value={plants.length} 
                    color="emerald" 
                    subtext="Registered Assets" 
                />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                
                {/* Left Column: Recent & Urgent Tickets */}
                <div className="xl:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm flex flex-col h-full">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/30">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                <Clock className="text-blue-500" size={20} /> Recent Dispatch Queue
                            </h3>
                            <Link to="/admin/complaints" className="flex items-center gap-1 text-sm text-blue-600 font-bold hover:underline hover:text-blue-700 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg">
                                View All <ArrowRight size={14} />
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                                <thead className="bg-white dark:bg-slate-900 text-xs uppercase font-bold text-slate-400 border-b border-slate-100 dark:border-slate-800">
                                    <tr>
                                        <th className="px-6 py-4">Issue Details</th>
                                        <th className="px-6 py-4">Plant & Location</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Dispatch Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {loading ? (
                                        <tr><td colSpan="4" className="p-10 text-center"><span className="animate-pulse">Loading queue...</span></td></tr>
                                    ) : safeComplaints.length === 0 ? (
                                        <tr><td colSpan="4" className="p-10 text-center text-slate-500">No tickets in the system.</td></tr>
                                    ) : (
                                        safeComplaints.slice(0, 6).map((ticket) => ( 
                                            <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-slate-900 dark:text-white">
                                                        {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown Issue'}
                                                    </div>
                                                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                                        <Clock size={12} /> 
                                                        {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString() : 'N/A'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-bold text-blue-600 dark:text-blue-400">{ticket.plant_name || 'Unknown Plant'}</div>
                                                    <div className="text-xs text-slate-500 truncate max-w-[150px] mt-0.5" title={ticket.location || ''}>
                                                        {ticket.location || 'Location pending'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold ${
                                                        ticket.status === 'OPEN' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800' :
                                                        ['RESOLVED', 'CLOSED'].includes(ticket.status) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800' :
                                                        ticket.status === 'REVISIT' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800' :
                                                        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                                                    }`}>
                                                        {ticket.status || 'OPEN'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {ticket.assigned_engineer_name ? (
                                                        <div className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                                                            <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-bold">
                                                                {ticket.assigned_engineer_name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{ticket.assigned_engineer_name}</span>
                                                        </div>
                                                    ) : (
                                                        <Link 
                                                            to={`/admin/complaints/${ticket.id}/assign`} 
                                                            className="inline-flex items-center gap-1 text-xs font-bold text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition-colors shadow-sm shadow-red-500/30"
                                                        >
                                                            Assign Now <ArrowRight size={12} />
                                                        </Link>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Fleet Management & Map */}
                <div className="space-y-6">
                    
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col h-[400px]">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                <Briefcase className="text-purple-500" size={20} /> Field Engineers
                            </h3>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                            {activeEngineers.length === 0 ? (
                                <p className="text-slate-500 text-center text-sm py-4">No engineers found.</p>
                            ) : (
                                activeEngineers.map(engineer => {
                                    const workload = getEngineerWorkload(engineer.username);
                                    const isOnline = engineer.is_on_duty === true; 

                                    return (
                                        <div key={engineer.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 transition-colors group cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                    <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center font-bold text-sm text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 shadow-sm">
                                                        {(engineer.username || 'E').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-800 ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{engineer.username}</p>
                                                    <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
                                                        {isOnline ? 'Online' : 'Offline'}
                                                    </p>
                                                </div>
                                            </div>
                                            
                                            <div className="text-right">
                                                <div className={`flex items-center justify-center min-w-[24px] h-6 px-2 rounded-md text-xs font-bold ${
                                                    workload > 3 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                                                    workload > 0 ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                                                    'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                                                }`}>
                                                    {workload}
                                                </div>
                                                <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">Active Jobs</p>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        <Link 
                            to="/admin/users" 
                            className="mt-4 w-full block text-center py-3 text-sm font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
                        >
                            Manage Team Directory
                        </Link>
                    </div>

                    {/* --- Integrated Live Plant Heatmap --- */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-64 relative overflow-hidden group hover:shadow-md transition-shadow z-0">
                        {mapPlants.length === 0 ? (
                            <div className="absolute inset-0 bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center p-4 text-center z-10">
                                <MapPin size={32} className="mx-auto mb-3 text-emerald-500 opacity-50" />
                                <p className="font-bold text-slate-700 dark:text-slate-300">Live Plant Heatmap</p>
                                <p className="text-xs text-slate-500 mt-1">No valid GPS data found for {plants.length} Installations</p>
                            </div>
                        ) : (
                            <>
                                <Link 
                                    to="/admin/plants" 
                                    className="absolute top-3 right-3 z-[1000] bg-white/90 dark:bg-slate-900/90 backdrop-blur text-slate-700 dark:text-slate-200 p-2 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                    title="View Full Map"
                                >
                                    <Expand size={16} />
                                </Link>
                                <MapContainer center={defaultCenter} zoom={10} className="w-full h-full z-0" zoomControl={false}>
                                    <TileLayer
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        attribution='© OpenStreetMap'
                                    />
                                    {mapPlants.map(plant => (
                                        <Marker 
                                            key={plant.id || plant.mac_address} 
                                            position={[parseFloat(plant.latitude), parseFloat(plant.longitude)]}
                                        >
                                            <Popup>
                                                <div className="text-center p-1">
                                                    <h3 className="font-bold text-slate-900 text-xs mb-1">{plant.name}</h3>
                                                    <Link to={`/admin/plants/${plant.mac_address}`} className="text-[10px] bg-blue-600 text-white px-2 py-1 rounded inline-block">
                                                        View Data
                                                    </Link>
                                                </div>
                                            </Popup>
                                        </Marker>
                                    ))}
                                </MapContainer>
                            </>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;