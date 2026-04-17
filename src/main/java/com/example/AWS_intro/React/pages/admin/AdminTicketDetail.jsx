import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import usePlantData from '../../hooks/usePlantData';
import { motion } from 'framer-motion';
import { 
    ArrowLeft, User, MapPin, Clock, Image as ImageIcon, 
    FileText, CheckSquare, ShieldCheck, Activity, Save, X,
    Waves, ArrowUpFromLine, ArrowDownToLine, CheckCircle2, Droplets, Gauge, Wifi
} from 'lucide-react';

const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const BACKEND_URL = 'http://localhost:8000'; 
    return `${BACKEND_URL}${path}`;
};

const LiveMetricCard = ({ label, value, unit, icon: Icon, color, type = 'normal', max = 100, isOnline }) => {
    const activeColor = isOnline ? color : 'slate';
    const displayValue = isOnline && value !== undefined && value !== null ? value : '--';
    const percentage = isOnline ? Math.min((value / max) * 100, 100) : 0;
    
    let finalColor = activeColor;
    if (isOnline && label.includes('Product TDS') && value > 500) finalColor = 'orange';
    if (isOnline && label.includes('Product TDS') && value > 800) finalColor = 'red';

    return (
        <motion.div
            className={`relative overflow-hidden bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border ${isOnline ? 'border-slate-200 dark:border-slate-800' : 'border-slate-200/50 dark:border-slate-800/50 opacity-80'} shadow-sm flex flex-col justify-between`}
        >
            <div className="relative z-10 flex justify-between items-center">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <div className={`p-1.5 rounded-lg bg-${finalColor}-50 dark:bg-${finalColor}-900/20 text-${finalColor}-600 dark:text-${finalColor}-400`}>
                            <Icon size={18} strokeWidth={2.5} />
                        </div>
                    </div>
                    <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">{label}</p>
                    <div className="flex items-baseline gap-1">
                        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-none">
                            {displayValue}
                        </h3>
                        <span className="text-xs font-semibold text-slate-400">{unit}</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const AdminTicketDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAssigning, setIsAssigning] = useState(false);
    const [engineers, setEngineers] = useState([]);
    const [selectedEngineer, setSelectedEngineer] = useState('');
    const [assignLoading, setAssignLoading] = useState(false);

    const { data: liveData } = usePlantData(ticket?.ro_plant); 

    useEffect(() => {
        fetchTicket();
        fetchEngineers();
    }, [id]);

    const fetchTicket = async () => {
        try {
            const res = await api.get(`/complaints/${id}/`);
            setTicket(res.data);
        } catch (err) {
            console.error("Failed to fetch ticket", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchEngineers = async () => {
        try {
            const res = await api.get('/auth/users/').catch(() => api.get('/users/'));
            const data = res.data?.results || res.data || [];
            setEngineers(data.filter(u => u.role === 'ENGINEER'));
        } catch (err) {
            console.error("Failed to fetch engineers", err);
        }
    };

    const handleAssignEngineer = async () => {
        if (!selectedEngineer) return alert("Please select an engineer.");
        setAssignLoading(true);
        try {
            await api.patch(`/complaints/${id}/assign/`, { assigned_engineer: selectedEngineer });
            alert("Engineer successfully assigned!");
            setIsAssigning(false);
            fetchTicket(); 
        } catch (err) {
            alert("Failed to assign engineer.");
        } finally {
            setAssignLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;
    if (!ticket) return <div className="text-center p-10 text-slate-500 font-medium">Ticket Not Found</div>;

    const isResolved = ['RESOLVED', 'CLOSED'].includes(ticket.status);
    const isOnline = true; 

    // CRITICAL FIX: Correct Google Maps Query parameter logic
    const mapQuery = encodeURIComponent(ticket.location || ticket.plant_name || 'India');

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-10 animate-fade-in">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
                <ArrowLeft size={16} /> Back
            </button>

            {/* Header Area */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-bold text-slate-400">Job #{ticket.id}</span>
                        <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg ${isResolved ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                            {ticket.status.replace('_', ' ')}
                        </span>
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown Issue'}
                    </h1>
                    <p className="text-blue-600 dark:text-blue-400 font-medium mt-1">Plant: {ticket.plant_name} ({ticket.ro_plant})</p>
                </div>
                
                {/* Inline Engineer Assignment */}
                {!isResolved && (
                    <div className="w-full md:w-auto">
                        {isAssigning ? (
                            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                                <select 
                                    value={selectedEngineer} 
                                    onChange={(e) => setSelectedEngineer(e.target.value)}
                                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium min-w-[200px]"
                                >
                                    <option value="">Select Engineer...</option>
                                    {engineers.map(eng => (
                                        <option key={eng.id} value={eng.id}>
                                            {eng.username} {eng.is_on_duty ? '(Available)' : '(Offline)'}
                                        </option>
                                    ))}
                                </select>
                                <button onClick={handleAssignEngineer} disabled={assignLoading} className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                                    <Save size={18} />
                                </button>
                                <button onClick={() => setIsAssigning(false)} className="p-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg">
                                    <X size={18} />
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => setIsAssigning(true)} className="w-full md:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all">
                                {ticket.assigned_engineer ? 'Re-Assign Engineer' : 'Assign Engineer'}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* LIVE TELEMETRY WIDGET */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 border border-slate-100 dark:border-slate-700/50 shadow-inner">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="text-emerald-500" size={20} /> 
                        Plant Telemetry Snapshot
                    </h2>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 bg-emerald-100 dark:bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-500/20">
                        <Wifi size={14} /> Telemetry Link Active
                    </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    <LiveMetricCard isOnline={isOnline} label="Product TDS" value={liveData?.pwt} unit="PPM" icon={CheckCircle2} color="emerald" />
                    <LiveMetricCard isOnline={isOnline} label="Feed TDS" value={liveData?.rwt} unit="PPM" icon={Droplets} color="purple" />
                    <LiveMetricCard isOnline={isOnline} label="Product Flow" value={liveData?.fr} unit="LPH" icon={Waves} color="blue" type="flow" />
                    <LiveMetricCard isOnline={isOnline} label="Reject Flow" value={liveData?.rf} unit="LPH" icon={ArrowUpFromLine} color="orange" type="flow" />
                    <LiveMetricCard isOnline={isOnline} label="Feed Flow" value={liveData?.wf} unit="LPH" icon={ArrowDownToLine} color="cyan" type="flow" />
                    <LiveMetricCard isOnline={isOnline} label="Pressure" value={liveData?.pf} unit="PSI" icon={Gauge} color="red" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* 1. CUSTOMER REPORT DATA & MAP */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <User className="text-blue-500"/> Customer Report
                    </h2>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                        <div className="flex gap-4 items-center text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <span className="flex items-center gap-1"><User size={16}/> {ticket.plant_owner_name || 'System'}</span>
                            <span className="flex items-center gap-1"><Clock size={16}/> {new Date(ticket.created_at).toLocaleString()}</span>
                        </div>

                        {/* CRITICAL FIX: Correct Google Maps Embed */}
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase mb-2">Complaint Location Map</p>
                            <div className="w-full h-48 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                                <iframe 
                                    title="Complaint Location" 
                                    width="100%" 
                                    height="100%" 
                                    style={{ border: 0 }} 
                                    loading="lazy" 
                                    src={`https://maps.google.com/maps?q=${mapQuery}&z=15&output=embed`}
                                ></iframe>
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mt-2 flex items-center gap-1">
                                <MapPin size={16} className="text-slate-400" /> {ticket.location || 'Location text not provided'}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase mb-2">User Remarks</p>
                            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl text-slate-700 dark:text-slate-300">
                                {ticket.description || 'No description provided.'}
                            </div>
                        </div>
                        
                        {ticket.image && (
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Uploaded Evidence</p>
                                <a href={getImageUrl(ticket.image)} target="_blank" rel="noreferrer" className="block cursor-zoom-in">
                                    <img src={getImageUrl(ticket.image)} alt="Customer Upload" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 hover:opacity-90 transition-opacity" />
                                </a>
                            </div>
                        )}
                        
                        {ticket.signature && (
                            <div>
                                <p className="text-xs font-bold text-slate-400 uppercase mb-2">Customer Signature</p>
                                <div className="bg-white p-2 rounded-xl border border-slate-200 inline-block">
                                    <img src={getImageUrl(ticket.signature)} alt="Signature" className="h-20 object-contain" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. ENGINEER RESOLUTION DATA */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <ShieldCheck className="text-emerald-500"/> Engineer Resolution
                    </h2>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                        <div className="flex gap-4 items-center text-sm font-bold text-slate-600 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-4">
                            <span className="flex items-center gap-1"><User size={16}/> {ticket.assigned_engineer_name || 'Unassigned'}</span>
                            {ticket.resolved_at && <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-500"><CheckSquare size={16}/> {new Date(ticket.resolved_at).toLocaleString()}</span>}
                        </div>

                        {isResolved ? (
                            <>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-2">Solution Provided</p>
                                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl text-slate-700 dark:text-slate-300">
                                        {ticket.solution_description || 'No description provided.'}
                                    </div>
                                </div>
                                {ticket.engineer_image && (
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase mb-2">Post-Work Evidence</p>
                                        <a href={getImageUrl(ticket.engineer_image)} target="_blank" rel="noreferrer" className="block cursor-zoom-in">
                                            <img src={getImageUrl(ticket.engineer_image)} alt="Engineer Upload" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 hover:opacity-90 transition-opacity" />
                                        </a>
                                    </div>
                                )}
                                {ticket.engineer_signature && (
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase mb-2">Engineer Sign-off</p>
                                        <div className="bg-white p-2 rounded-xl border border-slate-200 inline-block">
                                            <img src={getImageUrl(ticket.engineer_signature)} alt="Signature" className="h-20 object-contain" />
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : ticket.status === 'REVISIT' ? (
                            <div className="bg-orange-50 dark:bg-orange-900/10 p-5 rounded-xl border border-orange-200 dark:border-orange-800/30">
                                <h3 className="font-bold text-orange-700 dark:text-orange-500 mb-2">Revisit Requested</h3>
                                <p className="text-sm text-orange-600 dark:text-orange-400">{ticket.revisit_reason}</p>
                                {ticket.revisit_image && (
                                    <a href={getImageUrl(ticket.revisit_image)} target="_blank" rel="noreferrer" className="block cursor-zoom-in mt-4">
                                        <img src={getImageUrl(ticket.revisit_image)} alt="Parts Needed" className="w-full rounded-lg hover:opacity-90 transition-opacity" />
                                    </a>
                                )}
                            </div>
                        ) : (
                            <div className="text-center p-10 text-slate-500">
                                <Activity className="mx-auto mb-2 opacity-50 text-slate-400" size={32}/>
                                <p>Job is currently active. Resolution data pending.</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminTicketDetail;