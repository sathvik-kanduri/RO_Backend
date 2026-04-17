import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    History, FileText, CheckCircle2, Clock, AlertCircle, X, 
    MapPin, Wrench, User, Calendar, AlertTriangle, ClipboardList, Activity 
} from 'lucide-react';
import api from '../../api/axios';

// --- Helper to fix relative Django Media URLs ---
const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const BACKEND_URL = 'http://localhost:8000'; 
    return `${BACKEND_URL}${path}`;
};

// --- Visual Status Stepper Component ---
const StatusStepper = ({ status, engineerName }) => {
    // Dynamically adjust the 3rd step if the status is REVISIT
    const steps = [
        { key: 'OPEN', label: 'Reported', desc: 'Issue logged', icon: ClipboardList },
        { key: 'ASSIGNED', label: 'Assigned', desc: engineerName ? engineerName : 'Finding engineer', icon: User },
        { 
            key: 'IN_PROGRESS', 
            label: status === 'REVISIT' ? 'Revisit Needed' : 'In Progress', 
            desc: status === 'REVISIT' ? 'Pending parts/visit' : 'Fixing issue', 
            icon: status === 'REVISIT' ? AlertTriangle : Wrench 
        },
        { key: 'RESOLVED', label: 'Resolved', desc: 'Service complete', icon: CheckCircle2 }
    ];

    // CRITICAL FIX: Explicitly map ALL possible statuses to their correct index
    let currentIndex = 0;
    if (status === 'OPEN') currentIndex = 0;
    else if (status === 'ASSIGNED') currentIndex = 1;
    else if (status === 'IN_PROGRESS' || status === 'REVISIT') currentIndex = 2;
    else if (status === 'RESOLVED' || status === 'CLOSED') currentIndex = 3;

    return (
        <div className="relative py-6">
            {/* Background Line */}
            <div className="absolute top-1/2 left-8 right-8 h-1.5 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 rounded-full"></div>
            
            {/* Animated Progress Line */}
            <motion.div 
                className={`absolute top-1/2 left-8 h-1.5 -translate-y-1/2 rounded-full z-0 ${status === 'REVISIT' ? 'bg-orange-500' : 'bg-blue-500'}`}
                initial={{ width: 0 }}
                animate={{ width: `calc(${(currentIndex / (steps.length - 1)) * 100}% - 4rem)` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            ></motion.div>

            <div className="relative z-10 flex justify-between">
                {steps.map((step, index) => {
                    const isCompleted = index <= currentIndex;
                    const isActive = index === currentIndex;
                    const StepIcon = step.icon;
                    
                    // Determine colors based on state (Orange for revisit, Blue for normal progression)
                    let circleColor = 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500';
                    let textColor = 'text-slate-400 dark:text-slate-600';
                    
                    if (isActive) {
                        circleColor = status === 'REVISIT' ? 'bg-orange-500 text-white shadow-orange-500/30 scale-110' : 'bg-blue-600 text-white shadow-blue-500/30 scale-110';
                        textColor = status === 'REVISIT' ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400';
                    } else if (isCompleted) {
                        circleColor = 'bg-blue-500 text-white';
                        textColor = 'text-slate-800 dark:text-slate-200';
                    }

                    return (
                        <div key={step.key} className="flex flex-col items-center w-1/4">
                            {/* Circle Indicator */}
                            <motion.div 
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: index * 0.15 }}
                                className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-white dark:border-slate-900 shadow-sm transition-all duration-500 ${circleColor}`}
                            >
                                <StepIcon size={20} className={isActive ? 'animate-pulse' : ''} />
                            </motion.div>
                            
                            {/* Text Labels */}
                            <div className="text-center mt-3">
                                <p className={`text-sm font-bold ${textColor}`}>
                                    {step.label}
                                </p>
                                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-[80px] sm:max-w-none mx-auto truncate">
                                    {step.desc}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const ServiceHistory = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null);
    const [activeTab, setActiveTab] = useState('tracking'); // 'tracking' or 'history'

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await api.get('/complaints/');
                setComplaints(response.data);
            } catch (err) {
                console.error("Failed to fetch history:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    // Filter tickets based on status
    const activeTickets = complaints.filter(c => c.status !== 'RESOLVED' && c.status !== 'CLOSED');
    const pastTickets = complaints.filter(c => c.status === 'RESOLVED' || c.status === 'CLOSED');

    return (
        <div className="space-y-8 animate-fade-in max-w-5xl mx-auto pb-12">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl shadow-sm">
                        <Activity size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">Track & History</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Monitor active requests and view past service reports.</p>
                    </div>
                </div>

                {/* Custom Tabs */}
                <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
                    <button 
                        onClick={() => setActiveTab('tracking')}
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'tracking' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        <AlertTriangle size={16} /> Live Tracking 
                        {activeTickets.length > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{activeTickets.length}</span>}
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')}
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'history' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                    >
                        <History size={16} /> Past Logbook
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center text-slate-500 animate-pulse bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                    Loading your data...
                </div>
            ) : (
                <>
                    {/* --- TAB 1: LIVE TRACKING --- */}
                    {activeTab === 'tracking' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                            {activeTickets.length === 0 ? (
                                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center">
                                    <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4 opacity-50" />
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Active Issues</h3>
                                    <p className="text-slate-500">Your RO Plant is operating perfectly. All caught up!</p>
                                </div>
                            ) : (
                                activeTickets.map(ticket => (
                                    <div key={ticket.id} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6 sm:p-8 relative">
                                        
                                        {/* Status Badge Background Glow */}
                                        <div className={`absolute top-0 right-0 w-32 h-32 rounded-bl-[100px] pointer-events-none ${ticket.status === 'REVISIT' ? 'bg-orange-500/5 dark:bg-orange-500/10' : 'bg-blue-500/5 dark:bg-blue-500/10'}`}></div>

                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 relative z-10">
                                            <div>
                                                <div className="flex items-center gap-3 mb-1">
                                                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{ticket.issue_type.replace('_', ' ')}</h3>
                                                    <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-1 rounded-md">ID: TCK-{ticket.id}</span>
                                                </div>
                                                <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center gap-1">
                                                    <Calendar size={14} /> Reported on {formatDate(ticket.created_at)}
                                                </p>
                                            </div>
                                            <div className={`px-4 py-2 rounded-xl font-bold text-sm border ${ticket.status === 'REVISIT' ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-800/50' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-800/50'}`}>
                                                Update: {ticket.status.replace('_', ' ')}
                                            </div>
                                        </div>

                                        {/* The Stepper Component */}
                                        <StatusStepper status={ticket.status} engineerName={ticket.assigned_engineer_name} />
                                        
                                        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300"><span className="font-bold text-slate-400">Your Remarks:</span> {ticket.description || 'None provided.'}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </motion.div>
                    )}

                    {/* --- TAB 2: PAST LOGBOOK --- */}
                    {activeTab === 'history' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6">
                                {pastTickets.length === 0 ? (
                                    <div className="py-20 flex flex-col items-center justify-center text-slate-500">
                                        <ClipboardList size={48} className="text-slate-300 dark:text-slate-700 mb-4" />
                                        <p className="font-bold text-lg text-slate-900 dark:text-white">No Past Records</p>
                                        <p className="text-sm">You haven't had any completed service requests yet.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {pastTickets.map((ticket) => (
                                            <motion.div 
                                                key={ticket.id}
                                                whileHover={{ scale: 1.01 }}
                                                onClick={() => setSelectedReport(ticket)}
                                                className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 cursor-pointer transition-colors group"
                                            >
                                                <div className="flex items-start sm:items-center gap-4">
                                                    <div className="p-3 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                                                        <CheckCircle2 size={24} />
                                                    </div>
                                                    
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                                                                {ticket.issue_type.replace('_', ' ')}
                                                            </h3>
                                                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-emerald-100 text-emerald-600">
                                                                {ticket.status}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-3 text-xs font-medium text-slate-400">
                                                            <span className="flex items-center gap-1"><Calendar size={12}/> Resolved on {formatDate(ticket.resolved_at || ticket.created_at)}</span>
                                                            <span className="flex items-center gap-1"><MapPin size={12}/> {ticket.plant_name}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div className="mt-4 sm:mt-0 flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm group-hover:underline bg-white dark:bg-slate-900 px-4 py-2 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                                                    <FileText size={16} /> Open Report
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </>
            )}

            {/* --- Digital Service Report Modal --- */}
            <AnimatePresence>
                {selectedReport && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedReport(null)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        />
                        <motion.div 
                            initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.95 }}
                            className="fixed inset-4 md:inset-10 m-auto max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden flex flex-col"
                        >
                            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-600 text-white rounded-lg"><FileText size={24} /></div>
                                    <div>
                                        <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Performance Report</h2>
                                        <p className="text-xs text-slate-500 font-mono">REPORT NO: TCK-{selectedReport.id.toString().padStart(4, '0')} | DATE: {new Date(selectedReport.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors">
                                    <X size={24} className="text-slate-500" />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto flex-1 space-y-8 custom-scrollbar">
                                <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    <div><p className="text-slate-400 text-xs font-bold uppercase mb-1">Plant Name</p><p className="font-medium text-slate-900 dark:text-white">{selectedReport.plant_name}</p></div>
                                    <div><p className="text-slate-400 text-xs font-bold uppercase mb-1">Issue Nature</p><p className="font-medium text-slate-900 dark:text-white">{selectedReport.issue_type.replace('_', ' ')}</p></div>
                                    <div><p className="text-slate-400 text-xs font-bold uppercase mb-1">Status</p><span className="px-2 py-0.5 rounded text-xs font-bold uppercase bg-emerald-100 text-emerald-600">{selectedReport.status}</span></div>
                                    <div><p className="text-slate-400 text-xs font-bold uppercase mb-1">Assigned Technician</p><p className="font-medium text-slate-900 dark:text-white flex items-center gap-1"><User size={14}/> {selectedReport.assigned_engineer_name || 'Not Assigned'}</p></div>
                                </div>

                                {selectedReport.engineer_checklist_data && Object.keys(selectedReport.engineer_checklist_data).length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2 mb-4 flex items-center gap-2"><Wrench size={18} className="text-slate-400"/> Checklist Items</h3>
                                        <div className="space-y-2">
                                            {Object.entries(selectedReport.engineer_checklist_data).map(([questionId, answer]) => (
                                                <div key={questionId} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                                                    <div className="mt-0.5">{answer === 'Yes' ? <CheckCircle2 size={18} className="text-emerald-500" /> : <AlertCircle size={18} className="text-red-500" />}</div>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300"><span className="font-bold mr-2">{answer === 'Yes' ? 'Pass' : 'Fail'}:</span>Checklist Item #{questionId}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">Remarks</h3>
                                    <div className="p-4 bg-yellow-50 dark:bg-yellow-900/10 text-yellow-800 dark:text-yellow-500 rounded-2xl border border-yellow-200 dark:border-yellow-900/30 italic">
                                        "{selectedReport.solution_description || selectedReport.description || 'No additional remarks provided by the technician.'}"
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200 dark:border-slate-800 mt-8">
                                    <div className="text-center">
                                        {/* CRITICAL FIX: Safe image URL loading for signatures */}
                                        {selectedReport.signature || selectedReport.engineer_signature ? (
                                            <img src={getImageUrl(selectedReport.engineer_signature || selectedReport.signature)} alt="Signature" className="h-16 mx-auto mb-2 object-contain" />
                                        ) : (
                                            <div className="h-16 border-b-2 border-slate-300 dark:border-slate-700 mb-2 w-3/4 mx-auto border-dashed"></div>
                                        )}
                                        <p className="text-xs font-bold text-slate-500 uppercase">Technician Signature</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="h-16 border-b-2 border-slate-300 dark:border-slate-700 mb-2 w-3/4 mx-auto flex items-end justify-center pb-1 font-handwriting text-xl text-blue-600">{selectedReport.assigned_engineer_name ? selectedReport.assigned_engineer_name : ''}</div>
                                        <p className="text-xs font-bold text-slate-500 uppercase">Authorized Technician</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end">
                                <button onClick={() => setSelectedReport(null)} className="px-6 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors">Close Report</button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ServiceHistory;