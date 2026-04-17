import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { 
    BarChart3, Star, Map, Clock, CheckCircle, 
    AlertCircle, TrendingUp, Calendar, Loader2 
} from 'lucide-react';

const EngineerReports = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [metrics, setMetrics] = useState({
        pending: 0,
        resolved: 0,
        total: 0,
        rating: 4.8, // Placeholder: Wire to backend feedback model
        distance: 124, // Placeholder: Wire to backend routing/GPS model
        recentResolutions: []
    });

    useEffect(() => {
        const fetchPerformanceData = async () => {
            try {
                // Fetch all complaints assigned to this engineer
                const res = await api.get('/complaints/');
                const allTickets = res.data?.results || res.data || [];
                
                const myTickets = allTickets.filter(t => 
                    t.assigned_engineer === user.id || 
                    t.assigned_engineer_name === user.username
                );

                const resolved = myTickets.filter(t => ['RESOLVED', 'CLOSED'].includes(t.status));
                const pending = myTickets.filter(t => !['RESOLVED', 'CLOSED'].includes(t.status));

                // Sort resolved tickets by date (newest first) to show recent activity
                const sortedResolved = resolved.sort((a, b) => 
                    new Date(b.resolved_at || b.updated_at) - new Date(a.resolved_at || a.updated_at)
                ).slice(0, 5); // Get top 5

                setMetrics({
                    pending: pending.length,
                    resolved: resolved.length,
                    total: myTickets.length,
                    rating: 4.8, 
                    distance: 124, 
                    recentResolutions: sortedResolved
                });

            } catch (err) {
                console.error("Failed to fetch report data:", err);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchPerformanceData();
    }, [user]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <Loader2 className="animate-spin text-blue-600" size={40} />
            </div>
        );
    }

    const resolutionRate = metrics.total > 0 
        ? Math.round((metrics.resolved / metrics.total) * 100) 
        : 0;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10 animate-fade-in">
            
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                    <BarChart3 className="text-blue-600" size={32} /> Performance Reports
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Track your efficiency, client ratings, and service metrics.</p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Pending Jobs */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400">
                            <Clock size={24} />
                        </div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Pending</p>
                    </div>
                    <div>
                        <h3 className="text-4xl font-black text-slate-900 dark:text-white">{metrics.pending}</h3>
                        <p className="text-sm text-slate-400 font-medium mt-1">Assignments waiting</p>
                    </div>
                </div>

                {/* Resolved Jobs */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-emerald-200 dark:border-emerald-800/50 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle size={24} />
                        </div>
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider">Resolved</p>
                    </div>
                    <div>
                        <h3 className="text-4xl font-black text-emerald-700 dark:text-emerald-400">{metrics.resolved}</h3>
                        <p className="text-sm text-emerald-600/70 dark:text-emerald-500/70 font-medium mt-1">Total jobs completed</p>
                    </div>
                </div>

                {/* Distance Traveled */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                            <Map size={24} />
                        </div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Distance</p>
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1">
                            <h3 className="text-4xl font-black text-slate-900 dark:text-white">{metrics.distance}</h3>
                            <span className="text-lg font-bold text-slate-400">km</span>
                        </div>
                        <p className="text-sm text-slate-400 font-medium mt-1">Logged this month</p>
                    </div>
                </div>

                {/* Average Rating */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-500">
                            <Star size={24} />
                        </div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Rating</p>
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1">
                            <h3 className="text-4xl font-black text-slate-900 dark:text-white">{metrics.rating}</h3>
                            <span className="text-lg font-bold text-slate-400">/ 5.0</span>
                        </div>
                        <p className="text-sm text-slate-400 font-medium mt-1">Client satisfaction</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Resolution Rate Graphic */}
                <div className="bg-slate-900 dark:bg-black rounded-3xl p-8 border border-slate-800 shadow-lg text-white relative overflow-hidden flex flex-col justify-center">
                    <div className="absolute -right-10 -bottom-10 opacity-10 text-blue-500">
                        <TrendingUp size={200} />
                    </div>
                    <div className="relative z-10">
                        <h3 className="text-lg font-bold text-slate-300 mb-6">Overall Completion Rate</h3>
                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-6xl font-black">{resolutionRate}%</span>
                        </div>
                        <p className="text-slate-400 font-medium">Of assigned tasks successfully resolved.</p>
                        
                        {/* Progress Bar */}
                        <div className="w-full bg-slate-800 rounded-full h-3 mt-8 overflow-hidden">
                            <div className="bg-blue-500 h-3 rounded-full transition-all duration-1000" style={{ width: `${resolutionRate}%` }}></div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity Feed */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/30">
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                            <Calendar className="text-slate-400" size={20} /> Recent Resolutions
                        </h3>
                    </div>
                    
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {metrics.recentResolutions.length === 0 ? (
                            <div className="p-10 text-center flex flex-col items-center">
                                <AlertCircle className="text-slate-300 mb-3" size={40} />
                                <p className="text-slate-500 font-medium">No recently resolved jobs found.</p>
                            </div>
                        ) : (
                            metrics.recentResolutions.map(ticket => (
                                <Link key={ticket.id} to={`/engineer/complaints/${ticket.id}`} className="block p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-slate-900 dark:text-white">
                                            {ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown Issue'}
                                        </h4>
                                        <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded border border-emerald-200 dark:border-emerald-800/30">
                                            Completed
                                        </span>
                                    </div>
                                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-2">{ticket.plant_name}</p>
                                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                                        <Clock size={14} /> Resolved on {new Date(ticket.resolved_at || ticket.updated_at).toLocaleDateString()}
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EngineerReports;