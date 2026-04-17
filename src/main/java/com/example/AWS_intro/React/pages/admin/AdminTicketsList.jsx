import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { 
    Search, Clock, MapPin, Loader2, ArrowRight, Calendar 
} from 'lucide-react';

const AdminTicketsList = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialStatus = queryParams.get('status') || 'ALL';

    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // --- Filters State ---
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState(initialStatus);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const res = await api.get('/complaints/');
                const data = res.data?.results || res.data || [];
                setComplaints(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Failed to fetch tickets:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTickets();
    }, []);

    // --- Master Filtering Logic ---
    const filteredTickets = complaints.filter(ticket => {
        // 1. Status Filter
        let matchesStatus = true;
        if (activeFilter === 'UNASSIGNED') {
            matchesStatus = ticket.status === 'OPEN' && !ticket.assigned_engineer;
        } else if (activeFilter === 'ACTIVE') {
            matchesStatus = ['ASSIGNED', 'IN_PROGRESS', 'REVISIT'].includes(ticket.status);
        } else if (activeFilter === 'RESOLVED') {
            matchesStatus = ['RESOLVED', 'CLOSED'].includes(ticket.status);
        } else if (activeFilter !== 'ALL') {
            matchesStatus = ticket.status === activeFilter;
        }

        // 2. Search Filter (checks ID, Plant Name, and Issue Type)
        const matchesSearch = 
            ticket.id.toString().includes(searchTerm) ||
            (ticket.plant_name && ticket.plant_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (ticket.issue_type && ticket.issue_type.toLowerCase().includes(searchTerm.toLowerCase()));

        // 3. Date Range Filter
        let matchesDate = true;
        if (startDate || endDate) {
            const ticketDate = new Date(ticket.created_at);
            
            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0); // Start of the selected day
                if (ticketDate < start) matchesDate = false;
            }
            
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999); // End of the selected day
                if (ticketDate > end) matchesDate = false;
            }
        }

        return matchesStatus && matchesSearch && matchesDate;
    });

    const tabs = [
        { id: 'ALL', label: 'All Tickets' },
        { id: 'UNASSIGNED', label: 'To Be Assigned' },
        { id: 'ACTIVE', label: 'In Progress' },
        { id: 'REVISIT', label: 'Revisits' },
        { id: 'RESOLVED', label: 'Done' }
    ];

    // Helper to clear dates
    const handleClearDates = () => {
        setStartDate('');
        setEndDate('');
    };

    return (
        <div className="max-w-7xl mx-auto space-y-6 pb-10 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <FileText className="text-blue-500" /> Master Ticket Queue
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage, assign, and track all service requests.</p>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col xl:flex-row gap-4 justify-between">
                
                {/* Left Side: Status Tabs */}
                <div className="flex overflow-x-auto custom-scrollbar pb-1 xl:pb-0 gap-2 items-center w-full xl:w-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveFilter(tab.id)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                                activeFilter === tab.id 
                                ? 'bg-blue-600 text-white shadow-md' 
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Right Side: Search & Date Filters */}
                <div className="flex flex-col lg:flex-row gap-3 w-full xl:w-auto">
                    {/* Date Range Picker */}
                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 focus-within:ring-2 focus-within:ring-blue-500 transition-all w-full lg:w-auto">
                        <Calendar className="text-slate-400 flex-shrink-0" size={16} />
                        <div className="flex items-center gap-2 text-sm w-full">
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="bg-transparent outline-none text-slate-600 dark:text-slate-300 w-full lg:w-32 cursor-pointer"
                                title="Start Date"
                            />
                            <span className="text-slate-400 font-medium">to</span>
                            <input 
                                type="date" 
                                value={endDate}
                                min={startDate} // Prevent selecting an end date before start date
                                onChange={(e) => setEndDate(e.target.value)}
                                className="bg-transparent outline-none text-slate-600 dark:text-slate-300 w-full lg:w-32 cursor-pointer"
                                title="End Date"
                            />
                        </div>
                        {(startDate || endDate) && (
                            <button 
                                onClick={handleClearDates}
                                className="ml-2 text-[10px] font-bold uppercase tracking-wider bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 px-2 py-1 rounded-md hover:bg-slate-300 transition-colors"
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full lg:w-64 flex-shrink-0">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search ID, Plant, Issue..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-bold text-slate-500 border-b border-slate-100 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-4">Ticket Details</th>
                                <th className="px-6 py-4">Plant & Location</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Assigned Engineer</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {loading ? (
                                <tr><td colSpan="5" className="p-16 text-center"><Loader2 className="mx-auto animate-spin text-blue-500" size={32} /></td></tr>
                            ) : filteredTickets.length === 0 ? (
                                <tr><td colSpan="5" className="p-16 text-center text-slate-500">No tickets found matching your criteria.</td></tr>
                            ) : (
                                filteredTickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-bold text-slate-400">#{ticket.id}</span>
                                                <span className="font-bold text-slate-900 dark:text-white">{ticket.issue_type ? ticket.issue_type.replace('_', ' ') : 'Unknown'}</span>
                                            </div>
                                            <div className="text-xs text-slate-500 flex items-center gap-1">
                                                <Clock size={12} /> {new Date(ticket.created_at).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-blue-600 dark:text-blue-400">{ticket.plant_name}</div>
                                            <div className="text-xs text-slate-500 truncate max-w-[200px]" title={ticket.location}>
                                                {ticket.location || 'Location pending'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1.5 rounded-md text-[10px] uppercase tracking-wider font-bold border ${
                                                ticket.status === 'OPEN' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20' :
                                                ['RESOLVED', 'CLOSED'].includes(ticket.status) ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20' :
                                                ticket.status === 'REVISIT' ? 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20' :
                                                'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20'
                                            }`}>
                                                {ticket.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {ticket.assigned_engineer_name ? (
                                                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                                                    <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold">
                                                        {ticket.assigned_engineer_name.charAt(0).toUpperCase()}
                                                    </div>
                                                    {ticket.assigned_engineer_name}
                                                </div>
                                            ) : (
                                                <span className="text-[11px] font-bold text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 px-2 py-1 rounded">Unassigned</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/admin/complaints/${ticket.id}`} className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
                                                Review <ArrowRight size={16} />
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
    );
};

// Proxy icon component to keep imports clean
const FileText = ({ className }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>;

export default AdminTicketsList;