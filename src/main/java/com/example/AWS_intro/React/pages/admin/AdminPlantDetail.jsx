import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import usePlantData from '../../hooks/usePlantData'; 
import { motion } from 'framer-motion';
import { 
    ArrowLeft, MapPin, User, Activity, ShieldCheck, 
    AlertCircle, Clock, CheckCircle, Droplets, 
    Waves, ArrowUpFromLine, ArrowDownToLine, CheckCircle2, Gauge, Trash2
} from 'lucide-react';

const LiveMetricCard = ({ label, value, unit, icon: Icon, color, type = 'normal', max = 100 }) => {
    const safeValue = value || 0;
    const percentage = Math.min((safeValue / max) * 100, 100);
    let activeColor = color;
    if (label.includes('Product TDS')) {
        if (safeValue > 500) activeColor = 'orange';
        if (safeValue > 800) activeColor = 'red';
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
            className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300 h-full flex flex-col justify-between"
        >
            {type === 'flow' && safeValue > 0 && (
                <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
                    <motion.div
                        className={`w-[200%] h-full bg-gradient-to-r from-transparent via-${activeColor}-500 to-transparent`}
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        style={{ skewX: -20 }}
                    />
                </div>
            )}
            <div className="relative z-10 flex justify-between items-center h-full">
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <div className={`p-2 rounded-xl bg-${activeColor}-50 dark:bg-${activeColor}-900/20 text-${activeColor}-600 dark:text-${activeColor}-400`}>
                            <motion.div
                                animate={
                                    type === 'flow' && safeValue > 0 ? { rotate: [0, 5, -5, 0], x: [0, 2, -2, 0] } :
                                    type === 'pressure' ? { scale: [1, 1.1, 1] } : {}
                                }
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                <Icon size={22} strokeWidth={2.5} />
                            </motion.div>
                        </div>
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">{label}</p>
                    <div className="flex items-baseline gap-1.5">
                        <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                            {value !== undefined && value !== null ? value.toLocaleString() : '--'}
                        </h3>
                        <span className="text-sm font-semibold text-slate-400">{unit}</span>
                    </div>
                </div>
                <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0 ml-4">
                    <svg className="w-full h-full -rotate-90">
                        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                        <motion.circle
                            cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent"
                            className={`text-${activeColor}-500 drop-shadow-md`}
                            strokeDasharray={175}
                            initial={{ strokeDashoffset: 175 }}
                            animate={{ strokeDashoffset: 175 - (percentage / 100) * 175 }}
                            strokeLinecap="round"
                            transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                    </svg>
                    <div className={`absolute w-10 h-10 rounded-full bg-${activeColor}-50 dark:bg-${activeColor}-900/20 flex items-center justify-center`}>
                        <div className={`w-2 h-2 rounded-full bg-${activeColor}-500`}></div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const AdminPlantDetail = () => {
    const { id: macAddress } = useParams(); 
    const navigate = useNavigate();
    
    const [plant, setPlant] = useState(null);
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    const { data: liveData } = usePlantData(macAddress);
    const isRunning = liveData?.fr > 0;

    useEffect(() => {
        const fetchRelationalData = async () => {
            try {
                const plantRes = await api.get('/plants/').catch(() => api.get('/ro_plants/'));
                const allPlants = plantRes.data?.results || plantRes.data || [];
                
                const currentPlant = allPlants.find(p => p.mac_address === macAddress);
                if (!currentPlant) throw new Error("Plant not found in database.");
                
                setPlant(currentPlant);

                const compRes = await api.get('/complaints/');
                const allComps = compRes.data?.results || compRes.data || [];
                
                const plantComps = allComps.filter(c => 
                    c.ro_plant === macAddress || 
                    c.plant_name === currentPlant.name
                );
                setComplaints(plantComps);
                
            } catch (error) {
                console.error("Failed to fetch relational data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRelationalData();
    }, [macAddress]);

    const handleDeletePlant = async () => {
        if (!plant) return;
        if (!window.confirm(`WARNING: Are you absolutely sure you want to permanently delete the plant "${plant.name}"? This action cannot be undone and will delete all associated tickets.`)) return;

        try {
            await api.delete(`/plants/${plant.id}/`).catch(() => api.delete(`/ro_plants/${plant.id}/`));
            alert("Plant successfully deleted.");
            navigate('/admin/plants');
        } catch (err) {
            console.error("Failed to delete plant", err);
            alert("Failed to delete plant. Please try again.");
        }
    };

    const activeTickets = complaints.filter(c => ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'REVISIT'].includes(c.status));
    const historyTickets = complaints.filter(c => ['RESOLVED', 'CLOSED'].includes(c.status));

    // CRITICAL FIX: Using correct query structure for Google Maps Iframe
    const mapQuery = plant?.latitude && plant?.longitude 
        ? `${plant.latitude},${plant.longitude}` 
        : encodeURIComponent(plant?.address || plant?.name || 'India');

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium animate-pulse">Synchronizing Plant Data...</p>
        </div>
    );
    
    if (!plant) return (
        <div className="text-center mt-20 p-10 bg-white dark:bg-slate-900 rounded-2xl max-w-md mx-auto shadow-sm border border-slate-200 dark:border-slate-800">
            <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Plant Not Found</h2>
            <p className="text-slate-500 mb-6">Could not locate a plant with MAC Address: {macAddress}</p>
            <button onClick={() => navigate('/admin/plants')} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold">Return to Map</button>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10 animate-fade-in">
            
            <button onClick={() => navigate('/admin/plants')} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
                <ArrowLeft size={16} /> Back to Fleet Map
            </button>

            {/* --- HEADER --- */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{plant.name}</h1>
                    <div className="flex items-center gap-3 mt-2">
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                            MAC: {macAddress}
                        </span>
                    </div>
                </div>

                <div className="flex items-center flex-wrap gap-3">
                    <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center gap-2">
                            <div className="relative flex h-3 w-3">
                                {isRunning && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                                <span className={`relative inline-flex rounded-full h-3 w-3 ${isRunning ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                            </div>
                            <span className={`font-black uppercase text-sm tracking-wide ${isRunning ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                                {isRunning ? "Plant Active & Running" : "Plant Offline / Standby"}
                            </span>
                        </div>
                    </div>
                    {/* Delete Plant Button */}
                    <button 
                        onClick={handleDeletePlant}
                        className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/50 hover:bg-red-100 dark:hover:bg-red-900/40 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-sm"
                    >
                        <Trash2 size={16} /> Delete Plant
                    </button>
                </div>
            </motion.div>

            {/* --- LIVE SENSOR GRID --- */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="text-blue-600" size={24} /> Live Telemetry
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <LiveMetricCard label="Product Flow (FR)" value={liveData?.fr || 0} unit="LPH" icon={Waves} color="blue" type="flow" max={2000} />
                    <LiveMetricCard label="Reject Flow (RF)" value={liveData?.rf || 0} unit="LPH" icon={ArrowUpFromLine} color="orange" type="flow" max={3000} />
                    <LiveMetricCard label="Feed Flow (WF)" value={liveData?.wf || 0} unit="LPH" icon={ArrowDownToLine} color="cyan" type="flow" max={5000} />
                    <LiveMetricCard label="Product TDS (PWT)" value={liveData?.pwt || 0} unit="PPM" icon={CheckCircle2} color="emerald" type="normal" max={500} />
                    <LiveMetricCard label="Raw Water TDS (RWT)" value={liveData?.rwt || 0} unit="PPM" icon={Droplets} color="purple" type="normal" max={2000} />
                    <LiveMetricCard label="Feed Pressure (PF)" value={liveData?.pf || 0} unit="PSI" icon={Gauge} color="red" type="pressure" max={150} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-4">
                
                {/* --- LEFT COLUMN: STATIC SPECS & MAP --- */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">Asset Registration</h3>
                        
                        {/* CRITICAL FIX: Direct Google Maps URL formatting */}
                        <div className="w-full h-48 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-6 overflow-hidden border border-slate-200 dark:border-slate-700">
                            <iframe 
                                title="Plant Location"
                                width="100%" 
                                height="100%" 
                                style={{ border: 0 }}
                                loading="lazy" 
                                referrerPolicy="no-referrer-when-downgrade" 
                                src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
                            ></iframe>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-start gap-4 text-sm">
                                <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl"><MapPin size={20}/></div>
                                <div>
                                    <p className="font-bold text-slate-700 dark:text-slate-300">Installation Address</p>
                                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">{plant.address || 'No address provided in system.'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 text-sm">
                                <div className="p-2.5 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-xl"><User size={20}/></div>
                                <div>
                                    <p className="font-bold text-slate-700 dark:text-slate-300">Registered Owner</p>
                                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">{plant.owner?.username || 'Unassigned'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 text-sm">
                                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-xl"><ShieldCheck size={20}/></div>
                                <div>
                                    <p className="font-bold text-slate-700 dark:text-slate-300">AMC Status</p>
                                    <span className="inline-block mt-1 text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/30">Active Subscription</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- RIGHT COLUMN: COMPLAINTS & TICKETS --- */}
                <div className="lg:col-span-2 space-y-8">
                    
                    {/* Active Tickets */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-red-50/50 dark:bg-red-900/10">
                            <h3 className="font-bold text-lg text-red-700 dark:text-red-400 flex items-center gap-2">
                                <AlertCircle size={20} /> Active Incidents ({activeTickets.length})
                            </h3>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                            {activeTickets.length === 0 ? (
                                <p className="p-8 text-center text-slate-500 text-sm font-medium">No active issues. Plant is operating nominally.</p>
                            ) : (
                                activeTickets.map(ticket => (
                                    <Link key={ticket.id} to={`/admin/complaints/${ticket.id}`} className="block p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                                                {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown Issue'}
                                            </h4>
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded border ${
                                                ticket.status === 'OPEN' ? 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:border-red-800/50' :
                                                ticket.status === 'REVISIT' ? 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30' :
                                                'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30'
                                            }`}>
                                                {ticket.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{ticket.description || 'No description provided.'}</p>
                                        <div className="flex gap-4 text-xs font-bold text-slate-400">
                                            <span className="flex items-center gap-1.5"><Clock size={14}/> {new Date(ticket.created_at).toLocaleDateString()}</span>
                                            <span className="flex items-center gap-1.5"><User size={14}/> {ticket.assigned_engineer_name || 'Unassigned'}</span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Resolution History */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/30">
                            <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                <CheckCircle className="text-emerald-500" size={20} /> Resolution History ({historyTickets.length})
                            </h3>
                        </div>
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto custom-scrollbar">
                            {historyTickets.length === 0 ? (
                                <p className="p-8 text-center text-slate-500 text-sm">No past records found.</p>
                            ) : (
                                historyTickets.map(ticket => (
                                    <Link key={ticket.id} to={`/admin/complaints/${ticket.id}`} className="block p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <div className="flex justify-between items-center mb-1">
                                            <h4 className="font-bold text-slate-700 dark:text-slate-300">
                                                {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown'}
                                            </h4>
                                            <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded border border-emerald-200 dark:border-emerald-800/30">Resolved</span>
                                        </div>
                                        <div className="flex gap-4 text-xs font-medium text-slate-400 mt-2">
                                            <span>Date: {new Date(ticket.resolved_at || ticket.updated_at).toLocaleDateString()}</span>
                                            <span>Eng: {ticket.assigned_engineer_name || 'System'}</span>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdminPlantDetail;