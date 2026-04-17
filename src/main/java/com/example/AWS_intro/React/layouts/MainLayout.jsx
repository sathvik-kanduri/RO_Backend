import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Sun, Moon, LogOut, Menu, X, User, Droplets, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios'; 

// --- Role-Based Navigation Configuration ---
const clientLinks = [ 
    { label: 'My Plant', path: '/dashboard' },
    { label: 'Track Tickets', path: '/service-history' },
    { label: 'Report Issue', path: '/report-issue' },
    { label: 'AMC Billing', path: '/billing' },
];

const NAV_LINKS = {
    ADMIN: [
        { label: 'Control Center', path: '/admin/dashboard' },
        { label: 'Plants Map', path: '/admin/plants' },
        { label: 'All Tickets', path: '/admin/complaints' },
        { label: 'Manage Users', path: '/admin/users' },
    ],
    ENGINEER: [
        { label: 'My Jobs', path: '/engineer/dashboard' },
        { label: 'History', path: '/engineer/history' },
        { label: 'Reports', path: '/engineer/reports' },
    ],
    PLANT_OWNER: clientLinks,
    USER: clientLinks 
};

const Navbar = () => {
    const { theme, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isExpiringSoon, setIsExpiringSoon] = useState(false); 
    const profileRef = useRef(null);

    // Determine role and links
    const role = user?.role || 'USER';
    const currentLinks = NAV_LINKS[role] || NAV_LINKS.USER; 
    const displayRole = role.replace('_', ' ');

    // --- DYNAMIC PROFILE ROUTING ---
    // This ensures each role gets sent to their specific profile page
    const getProfilePath = (userRole) => {
        switch(userRole) {
            case 'ENGINEER': return '/engineer/profile';
            case 'ADMIN': return '/admin/profile';
            default: return '/profile'; // Fallback for USER and PLANT_OWNER
        }
    };
    const profilePath = getProfilePath(role);

    // --- CHECK AMC EXPIRY FOR NAV NOTIFICATION ---
    useEffect(() => {
        const checkAMCExpiry = async () => {
            if (user && (user.role === 'USER' || user.role === 'PLANT_OWNER')) {
                try {
                    const res = await api.get('/billing/subscriptions/');
                    const subs = res.data.results || res.data;
                    
                    if (subs && subs.length > 0) {
                        const latestSub = subs[0]; 
                        const expiryDate = new Date(latestSub.expiry_date);
                        expiryDate.setHours(0, 0, 0, 0); 
                        
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        
                        const diffDays = Math.round((expiryDate - today) / (1000 * 60 * 60 * 24));

                        if (diffDays <= 30) {
                            setIsExpiringSoon(true);
                        }
                    }
                } catch (error) {
                    console.error("Failed to check AMC expiry for navbar:", error);
                }
            }
        };
        checkAMCExpiry();
    }, [user]);

    // Close profile dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Close mobile menu when route changes
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsProfileOpen(false); // Also close profile dropdown on navigation
    }, [location.pathname]);

    return (
        <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                
                {/* 1. Logo */}
                <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                        <Droplets size={20} />
                    </div>
                    <span className="text-slate-800 dark:text-white">RO <span className="font-light">EcoSystem</span></span>
                </Link>

                {/* 2. Desktop Navigation Links */}
                {user && (
                    <div className="hidden md:flex items-center gap-1">
                        {currentLinks.map((link) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`relative px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${
                                        isActive 
                                        ? 'bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400' 
                                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
                                    }`}
                                >
                                    {link.label}
                                    {link.path === '/billing' && isExpiringSoon && (
                                        <span className="relative flex h-2 w-2 ml-1">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* 3. Desktop Actions (Theme + Profile) */}
                <div className="hidden md:flex items-center gap-4">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all"
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    {user ? (
                        <div className="relative" ref={profileRef}>
                            <button 
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 p-1.5 pr-3 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300 uppercase">
                                    {user?.username?.charAt(0) || 'U'}
                                </div>
                                <div className="text-left hidden lg:block">
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">
                                        {user?.username}
                                    </p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        {displayRole}
                                    </p>
                                </div>
                                <ChevronDown size={16} className={`text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* Dropdown Menu */}
                            <AnimatePresence>
                                {isProfileOpen && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-14 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                                    >
                                        <div className="p-2">
                                            {/* UPDATED: Dynamic Profile Link */}
                                            <Link to={profilePath} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors">
                                                <User size={16} /> Profile Settings
                                            </Link>
                                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-2 mx-2"></div>
                                            <button 
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                                            >
                                                <LogOut size={16} /> Sign Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <Link to="/login" className="px-5 py-2 text-sm font-bold text-white bg-blue-600 rounded-lg shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-transform active:scale-95">
                            Sign In
                        </Link>
                    )}
                </div>

                {/* 4. Mobile Controls */}
                <div className="md:hidden flex items-center gap-2">
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all"
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                    {user && (
                        <button 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    )}
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            <AnimatePresence>
                {isMobileMenuOpen && user && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xl"
                    >
                        <div className="px-4 py-4 space-y-1">
                            <div className="flex items-center gap-3 px-3 py-3 mb-4 bg-slate-50 dark:bg-slate-950 rounded-xl">
                                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center font-bold text-blue-600 dark:text-blue-400 uppercase">
                                    {user?.username?.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.username}</p>
                                    <p className="text-xs text-slate-500">{displayRole}</p>
                                </div>
                            </div>

                            {currentLinks.map((link) => {
                                const isActive = location.pathname === link.path;
                                return (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-bold transition-colors ${
                                            isActive 
                                            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
                                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        {link.label}
                                        {link.path === '/billing' && isExpiringSoon && (
                                            <span className="relative flex h-2.5 w-2.5">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}

                            <div className="h-px bg-slate-200 dark:bg-slate-800 my-4"></div>
                            
                            {/* NEW: Added Profile Settings to Mobile Menu */}
                            <Link 
                                to={profilePath}
                                className="flex items-center gap-2 px-4 py-3 text-base font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
                            >
                                <User size={20} /> Profile Settings
                            </Link>
                            
                            <button 
                                onClick={handleLogout}
                                className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 text-base font-bold text-red-600 bg-red-50 dark:bg-red-900/10 rounded-xl active:scale-95 transition-transform"
                            >
                                <LogOut size={20} /> Sign Out
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

const MainLayout = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-500/30 transition-colors duration-300">
            <Navbar />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;