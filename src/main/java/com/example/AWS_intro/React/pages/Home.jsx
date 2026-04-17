import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext'; // <--- Import useAuth
import { 
    Droplets, Activity, Wrench, ShieldCheck, 
    ChevronRight, BarChart3, Clock, Smartphone 
} from 'lucide-react';

// --- Animation Variants ---
const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15 }
    }
};

const FeatureCard = ({ icon: Icon, title, description, color }) => (
    <motion.div 
        variants={fadeInUp}
        whileHover={{ y: -5 }}
        className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 group"
    >
        <div className={`w-14 h-14 rounded-2xl bg-${color}-50 dark:bg-${color}-900/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
            <Icon size={28} className={`text-${color}-600 dark:text-${color}-400`} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{title}</h3>
        <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            {description}
        </p>
    </motion.div>
);

const Home = () => {
    const { user } = useAuth(); // <--- Get current user

    // Determine the correct path based on authentication and role
    let targetPath = '/login';
    if (user) {
        if (user.role === 'ADMIN') targetPath = '/admin/dashboard';
        else if (user.role === 'ENGINEER') targetPath = '/engineer/dashboard';
        else targetPath = '/dashboard'; // Default for USER / PLANT_OWNER
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-center -mt-6">
            
            {/* Hero Section */}
            <section className="relative pt-20 pb-16 md:pt-32 md:pb-24 overflow-hidden">
                {/* Background Decorative Elements */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 dark:bg-blue-500/20 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen"></div>
                    <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] bg-emerald-500/10 dark:bg-emerald-500/20 blur-[100px] rounded-full mix-blend-multiply dark:mix-blend-screen"></div>
                </div>

                <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={staggerContainer}
                        className="space-y-8"
                    >
                        <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold text-sm border border-blue-100 dark:border-blue-800/50 mb-4">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                            Smart Water Management V2.0
                        </motion.div>
                        
                        <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                            The Intelligent <br className="hidden md:block"/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500">
                                RO EcoSystem
                            </span>
                        </motion.h1>
                        
                        <motion.p variants={fadeInUp} className="max-w-2xl mx-auto text-lg md:text-xl text-slate-600 dark:text-slate-400 leading-relaxed">
                            Experience complete control over your water purification plants. Monitor real-time TDS, schedule proactive maintenance, and manage your AMC all in one intuitive dashboard.
                        </motion.p>
                        
                        <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                            {/* Dynamically set 'to' based on user state */}
                            <Link to={targetPath} className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-xl shadow-blue-500/30 transition-all hover:-translate-y-1 flex items-center justify-center gap-2">
                                Access Dashboard <ChevronRight size={20} />
                            </Link>
                            <a href="#features" className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-lg transition-all flex items-center justify-center">
                                Explore Features
                            </a>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="features" className="py-20 relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div 
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-100px" }}
                        variants={staggerContainer}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
                    >
                        <FeatureCard 
                            icon={Activity} 
                            color="blue"
                            title="Live Telemetry" 
                            description="Monitor TDS levels, flow rates, and feed pressure in real-time straight from your plant's IoT sensors."
                        />
                        <FeatureCard 
                            icon={Wrench} 
                            color="orange"
                            title="Smart Ticketing" 
                            description="Report issues instantly. Our system automatically routes your ticket to the nearest available service engineer."
                        />
                        <FeatureCard 
                            icon={ShieldCheck} 
                            color="emerald"
                            title="AMC Tracking" 
                            description="Never miss a service cycle. Keep track of your Annual Maintenance Contract status and billing seamlessly."
                        />
                        <FeatureCard 
                            icon={BarChart3} 
                            color="purple"
                            title="Digital Logbook" 
                            description="Access detailed digital service reports, engineer remarks, and historical performance data at any time."
                        />
                    </motion.div>
                </div>
            </section>

            {/* Simple Footer/Bottom CTA */}
            <section className="py-12 border-t border-slate-200 dark:border-slate-800 mt-auto">
                <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
                    <div className="flex items-center gap-2">
                        <Droplets size={24} className="text-blue-500" />
                        <span className="font-bold text-slate-900 dark:text-white text-xl tracking-tight">SUNWAT RO</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                        © {new Date().getFullYear()} Sunwat EcoSystem. All rights reserved.
                    </p>
                </div>
            </section>
        </div>
    );
};

export default Home;