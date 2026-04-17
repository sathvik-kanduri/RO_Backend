import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import usePlantData from '../../hooks/usePlantData';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Activity, Droplets, History, AlertTriangle, MapPin,
    Gauge, Waves, ArrowDownToLine, ArrowUpFromLine, Wind, CheckCircle2
} from 'lucide-react';

// --- 1. Refined Animated Metric Card (No Linear Bar) ---
const LiveMetricCard = ({ label, value, unit, icon: Icon, color, type = 'normal', max = 100 }) => {
    // Calculate percentage for the circular gauge
    const percentage = Math.min((value / max) * 100, 100);

    // Dynamic Color Logic (e.g., High TDS = Warning)
    let activeColor = color;
    if (label.includes('Product TDS') && value > 500) activeColor = 'orange';
    if (label.includes('Product TDS') && value > 800) activeColor = 'red';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
            className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300 h-full flex flex-col justify-between"
        >
            {/* Water Flow Background Animation (Only for Flow types) */}
            {type === 'flow' && value > 0 && (
                <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
                    <motion.div
                        className={`w-[200%] h-full bg-gradient-to-r from-transparent via-${color}-500 to-transparent`}
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        style={{ skewX: -20 }}
                    />
                </div>
            )}

            {/* Main Content Area */}
            <div className="relative z-10 flex justify-between items-center h-full">

                {/* Left Side: Label & Value */}
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <div className={`p-2 rounded-xl bg-${activeColor}-50 dark:bg-${activeColor}-900/20 text-${activeColor}-600 dark:text-${activeColor}-400`}>
                            {/* Icon Animation based on type */}
                            <motion.div
                                animate={
                                    type === 'flow' && value > 0 ? { rotate: [0, 5, -5, 0], x: [0, 2, -2, 0] } :
                                        type === 'pressure' ? { scale: [1, 1.1, 1] } :
                                            {}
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
                            {value.toLocaleString()}
                        </h3>
                        <span className="text-sm font-semibold text-slate-400">{unit}</span>
                    </div>
                </div>

                {/* Right Side: Circular Gauge */}
                <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0 ml-4">
                    <svg className="w-full h-full -rotate-90">
                        {/* Background Circle */}
                        <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-100 dark:text-slate-800" />

                        {/* Animated Progress Circle */}
                        <motion.circle
                            cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent"
                            className={`text-${activeColor}-500 drop-shadow-md`}
                            strokeDasharray={175} // Circumference of r=28 (2*pi*28 ≈ 175)
                            initial={{ strokeDashoffset: 175 }}
                            animate={{ strokeDashoffset: 175 - (percentage / 100) * 175 }}
                            strokeLinecap="round"
                            transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                    </svg>

                    {/* Center Dot (Decoration) */}
                    <div className={`absolute w-10 h-10 rounded-full bg-${activeColor}-50 dark:bg-${activeColor}-900/20 flex items-center justify-center`}>
                        <div className={`w-2 h-2 rounded-full bg-${activeColor}-500`}></div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

// --- 2. Main Dashboard Layout ---
const ClientDashboard = () => {
    const navigate = useNavigate();
    const [plant, setPlant] = useState(null);
    const [dbLoading, setDbLoading] = useState(true);

    useEffect(() => {
        const fetchMyPlant = async () => {
            try {
                const response = await api.get('/plants/');
                if (response.data.length > 0) setPlant(response.data[0]);
                setDbLoading(false);
            } catch (err) {
                console.error("Error fetching plant:", err);
                setDbLoading(false);
            }
        };
        fetchMyPlant();
    }, []);

    const { data: liveData } = usePlantData(plant?.mac_address);

    if (dbLoading) return <div className="p-10 text-center animate-pulse text-slate-500">Connecting to Plant...</div>;
    if (!plant) return <div className="p-10 text-center text-slate-500">No Plant Assigned.</div>;

    const isRunning = liveData.fr > 0;

    return (
        <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto">

            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{plant.name}</h1>
                    <div className="flex items-center gap-3 mt-2">
                        <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                            {plant.mac_address}
                        </span>
                        <div className="flex items-center gap-1.5 text-slate-500 text-sm font-medium">
                            <MapPin size={16} className="text-blue-500" /> {plant.address}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Status Pill */}
                    <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <div className="flex items-center gap-2">
                            <div className="relative flex h-3 w-3">
                                {isRunning && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                                <span className={`relative inline-flex rounded-full h-3 w-3 ${isRunning ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                            </div>
                            <span className={`font-black uppercase text-sm tracking-wide ${isRunning ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                                {isRunning ? "Plant Running" : "Standby Mode"}
                            </span>
                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/report-issue', { state: { macAddress: plant.mac_address } })} // <--- Navigate with ID
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-red-600/20 active:scale-95 transition-all flex items-center gap-2"
                    >
                        <AlertTriangle size={18} /> <span className="hidden sm:inline">Report Issue</span>
                    </button>
                </div>
            </motion.div>

            {/* LIVE SENSOR GRID */}
            <div>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="text-blue-600" size={24} /> Live Metrics
                    </h2>
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Live Connection
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {/* 1. FR: Product Flow Rate */}
                    <LiveMetricCard
                        label="Product Flow (FR)"
                        value={liveData.fr}
                        unit="LPH"
                        icon={Waves}
                        color="blue"
                        type="flow"
                        max={2000}
                    />

                    {/* 2. RF: Reject Flow Rate */}
                    <LiveMetricCard
                        label="Reject Flow (RF)"
                        value={liveData.rf}
                        unit="LPH"
                        icon={ArrowUpFromLine}
                        color="orange"
                        type="flow"
                        max={3000}
                    />

                    {/* 3. WF: Water Feed Flow */}
                    <LiveMetricCard
                        label="Feed Flow (WF)"
                        value={liveData.wf}
                        unit="LPH"
                        icon={ArrowDownToLine}
                        color="cyan"
                        type="flow"
                        max={5000}
                    />

                    {/* 4. PWT: Product Water TDS */}
                    <LiveMetricCard
                        label="Product TDS (PWT)"
                        value={liveData.pwt}
                        unit="PPM"
                        icon={CheckCircle2}
                        color="emerald"
                        type="normal"
                        max={500}
                    />

                    {/* 5. RWT: Raw Water TDS */}
                    <LiveMetricCard
                        label="Raw Water TDS (RWT)"
                        value={liveData.rwt}
                        unit="PPM"
                        icon={Droplets}
                        color="purple"
                        type="normal"
                        max={2000}
                    />

                    {/* 6. PF: Pressure Feed */}
                    <LiveMetricCard
                        label="Feed Pressure (PF)"
                        value={liveData.pf}
                        unit="PSI"
                        icon={Gauge}
                        color="red"
                        type="pressure"
                        max={150}
                    />

                </div>
            </div>

            {/* Bottom Grid: Maintenance & AMC */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Maintenance Log */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <History className="text-slate-400" /> Recent Activity
                        </h2>
                        {/* New View Full History Button Added Here */}
                        <button onClick={() => navigate('/service-history')} className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline">
                            Track Active Tickets & History
                        </button>
                    </div>
                    <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50">
                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm flex items-center justify-center mb-3">
                            <History size={24} className="text-slate-300" />
                        </div>
                        <p className="text-slate-500 font-medium">No recent maintenance logs</p>
                    </div>
                </div>

                {/* AMC Card */}
                <div className="bg-slate-900 dark:bg-black rounded-3xl p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-xl">
                    <div className="absolute -right-10 -top-10 text-white/5 rotate-12">
                        <Wind size={200} />
                    </div>

                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/30">
                                ACTIVE PLAN
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold mb-1">Premium AMC</h3>
                        <p className="text-slate-400 text-sm">Valid until Dec 2026</p>
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/10 space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Plant Capacity</span>
                            <span className="font-bold">{plant.capacity_lph} LPH</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Next Service</span>
                            <span className="font-bold">In 25 Days</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClientDashboard;