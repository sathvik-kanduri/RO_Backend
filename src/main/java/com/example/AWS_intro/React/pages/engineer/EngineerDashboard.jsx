import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Navigation, Clock, CheckSquare, CheckCircle, Wrench, User, 
    AlertTriangle, MapPin, Calendar, Activity, Search
} from 'lucide-react';

const EngineerDashboard = () => {
    const { user, updateCurrentUser } = useAuth(); 
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    
    const [isOnDuty, setIsOnDuty] = useState(user?.is_on_duty ?? true);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL'); 

    const fetchJobs = async () => {
        try {
            const response = await api.get('/complaints/');
            setJobs(response.data);
        } catch (err) { 
            console.error(err); 
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchJobs(); 
    }, []);

    const updateTicketStatus = async (ticketId, newStatus) => {
        try {
            await api.patch(`/complaints/${ticketId}/`, { status: newStatus });
            fetchJobs(); 
        } catch (error) {
            console.error("Failed to update ticket status", error);
            alert("Failed to update ticket status.");
        }
    };

    const toggleDutyStatus = async (status) => {
        try {
            setIsOnDuty(status);
            await api.patch(`/users/${user.id}/`, { is_on_duty: status })
                .catch(() => api.patch(`/auth/users/${user.id}/`, { is_on_duty: status }));
            
            if (updateCurrentUser) updateCurrentUser({ ...user, is_on_duty: status });
        } catch (error) {
            console.error("Failed to update duty status", error);
            setIsOnDuty(!status);
            alert("Could not update your status in the system.");
        }
    };

    const pendingCount = jobs.filter(j => j.status === 'ASSIGNED' || j.status === 'OPEN').length;
    const inProgressCount = jobs.filter(j => j.status === 'IN_PROGRESS').length;
    const resolvedCount = jobs.filter(j => j.status === 'RESOLVED' || j.status === 'CLOSED').length;

    const filteredJobs = useMemo(() => {
        let result = jobs;
        
        if (filterStatus === 'PENDING') {
            result = result.filter(j => j.status !== 'RESOLVED' && j.status !== 'CLOSED');
        } else if (filterStatus === 'RESOLVED') {
            result = result.filter(j => j.status === 'RESOLVED' || j.status === 'CLOSED');
        }

        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            result = result.filter(j => 
                j.plant_name?.toLowerCase().includes(lowerQuery) || 
                j.issue_type?.toLowerCase().includes(lowerQuery) ||
                j.id.toString().includes(lowerQuery)
            );
        }

        return result.sort((a, b) => {
            const priority = { 'IN_PROGRESS': 1, 'ASSIGNED': 2, 'OPEN': 2, 'RESOLVED': 3, 'CLOSED': 3 };
            return (priority[a.status] || 99) - (priority[b.status] || 99);
        });
    }, [jobs, searchQuery, filterStatus]);

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto pb-12">
            
            {/* Top Bar: Profile & Duty Status */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-white dark:bg-slate-900 p-5 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="flex gap-4 items-center">
                    <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center border border-blue-100 dark:border-blue-800/50">
                        <User size={28} />
                    </div>
                    <div>
                        <h2 className="font-bold text-xl text-slate-900 dark:text-white">Hello, Engineer {user?.username}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`w-2.5 h-2.5 rounded-full ${isOnDuty ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                            <p className="text-sm font-bold text-slate-500">{isOnDuty ? 'Active & Ready' : 'Offline'}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
                    <button 
                        onClick={() => toggleDutyStatus(true)} 
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${isOnDuty ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >On Duty</button>
                    <button 
                        onClick={() => toggleDutyStatus(false)} 
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${!isOnDuty ? 'bg-slate-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >Off Duty</button>
                </div>
            </div>

            {/* Overview Stats Block */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 text-white shadow-lg shadow-blue-500/20">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-blue-100 text-sm font-medium uppercase tracking-wider">New Assigned</p>
                        <Clock className="text-blue-200" size={20}/>
                    </div>
                    <h2 className="text-4xl font-black">{pendingCount}</h2>
                </div>

                <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-lg shadow-orange-500/20">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-orange-100 text-sm font-medium uppercase tracking-wider">In Progress</p>
                        <Wrench className="text-orange-200" size={20}/>
                    </div>
                    <h2 className="text-4xl font-black">{inProgressCount}</h2>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-500/20">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-emerald-100 text-sm font-medium uppercase tracking-wider">Resolved</p>
                        <CheckCircle className="text-emerald-200" size={20}/>
                    </div>
                    <h2 className="text-4xl font-black">{resolvedCount}</h2>
                </div>
            </div>

            {/* Toolbar: Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-2 pl-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2 w-full sm:w-auto text-slate-400">
                    <Search size={18} />
                    <input 
                        type="text" 
                        placeholder="Search plant, issue, or ID..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm font-medium text-slate-700 dark:text-slate-200 w-full sm:w-64 placeholder:text-slate-400"
                    />
                </div>
                
                <div className="flex w-full sm:w-auto overflow-x-auto gap-2 hide-scrollbar pr-2">
                    {['ALL', 'PENDING', 'RESOLVED'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setFilterStatus(tab)}
                            className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-colors ${filterStatus === tab ? 'bg-slate-800 text-white dark:bg-white dark:text-slate-900' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Job List */}
            <div>
                {loading ? (
                    <div className="text-center py-20 text-slate-500 animate-pulse bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                        <Activity className="mx-auto mb-4 animate-spin text-blue-500" size={32} />
                        Loading your schedule...
                    </div>
                ) : filteredJobs.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center">
                        <CheckSquare size={56} className="text-emerald-100 fill-emerald-500 dark:text-emerald-900 dark:fill-emerald-400 mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">Queue is Empty</h3>
                        <p className="text-slate-500">No jobs match your current filters.</p>
                    </div>
                ) : (
                    <motion.div layout className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <AnimatePresence>
                            {filteredJobs.map((job) => (
                                <JobCard 
                                    key={job.id} 
                                    ticket={job} 
                                    onUpdateStatus={updateTicketStatus}
                                    navigate={navigate} 
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

// --- Extracted Job Card Component ---
const JobCard = ({ ticket, onUpdateStatus, navigate }) => {
    const isDone = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';
    const isInProgress = ticket.status === 'IN_PROGRESS';

    const statusConfig = {
        'RESOLVED': { color: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50', label: 'Completed' },
        'CLOSED': { color: 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50', label: 'Closed' },
        'IN_PROGRESS': { color: 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50', label: 'In Progress' },
        'ASSIGNED': { color: 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50', label: 'Assigned' },
        'OPEN': { color: 'bg-red-50 text-red-700 border-red-100 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50', label: 'New Open' }
    };

    const currentConfig = statusConfig[ticket.status] || statusConfig['OPEN'];

    const handleCardClick = () => {
        navigate(`/engineer/complaints/${ticket.id}`);
    };

    // CRITICAL FIX: Proper Google Maps Universal external search URL
    const mapQuery = encodeURIComponent(ticket.location || ticket.plant_name || 'India');

    return (
        <motion.div 
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={handleCardClick}
            className={`flex flex-col bg-white dark:bg-slate-900 p-6 rounded-3xl border shadow-sm transition-all duration-300 cursor-pointer ${
                isDone 
                ? 'border-slate-100 dark:border-slate-800 opacity-70 hover:opacity-100' 
                : 'border-slate-200 dark:border-slate-700 hover:shadow-xl hover:border-blue-200 dark:hover:border-blue-800'
            }`}
        >
            <div className="flex justify-between items-start mb-4">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wide border ${currentConfig.color}`}>
                    {currentConfig.label}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded">
                    TCK-{ticket.id}
                </span>
            </div>

            <div className="flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-xl mb-1 leading-tight line-clamp-1">
                    {ticket.plant_name}
                </h3>
                
                <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle size={14} className={isDone ? 'text-slate-400' : 'text-orange-500'} />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown'}
                    </span>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl mb-6">
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 italic">
                        "{ticket.description || 'No specific remarks provided by client.'}"
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 py-4 border-t border-slate-100 dark:border-slate-800 mb-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                    <Calendar size={14} className="text-slate-400"/>
                    {new Date(ticket.created_at).toLocaleDateString()}
                </div>
                <div className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 max-w-[150px]">
                    <MapPin size={14} className="text-slate-400 shrink-0"/>
                    <span className="truncate">{ticket.location || 'Location Pending'}</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-auto">
                <button 
                    onClick={(e) => {
                        e.stopPropagation(); // Prevents the card click event from firing
                        window.open(`https://www.google.com/maps/search/?api=1&query=${mapQuery}`, '_blank');
                    }}
                    className="py-3 rounded-xl text-sm font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex justify-center gap-2 items-center hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                    <Navigation size={16}/> Map
                </button>

                {(!isDone && !isInProgress) && (
                    <button 
                        onClick={async (e) => {
                            e.stopPropagation();
                            await onUpdateStatus(ticket.id, 'IN_PROGRESS');
                            navigate(`/engineer/complaints/${ticket.id}`);
                        }} 
                        className="py-3 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white flex justify-center gap-2 items-center transition-all active:scale-95 shadow-lg shadow-blue-500/30"
                    >
                        <Wrench size={16}/> Start Work
                    </button>
                )}
                
                {isInProgress && (
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/engineer/complaints/${ticket.id}`, { state: { autoOpenResolve: true } });
                        }} 
                        className="py-3 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex justify-center gap-2 items-center transition-all active:scale-95 shadow-lg shadow-emerald-500/30"
                    >
                        <CheckSquare size={16}/> Resolve Issue
                    </button>
                )}

                {isDone && (
                    <button disabled onClick={(e) => e.stopPropagation()} className="py-3 rounded-xl text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 flex justify-center gap-2 items-center cursor-not-allowed">
                        <CheckSquare size={16}/> Completed
                    </button>
                )}
            </div>
        </motion.div>
    );
};

export default EngineerDashboard;