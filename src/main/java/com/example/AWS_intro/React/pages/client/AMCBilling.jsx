import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Shield, Receipt, CreditCard, X, AlertCircle, Loader2, Star } from 'lucide-react';
import api from '../../api/axios'; 

const AMC_PLANS = [
    { id: 'basic_amc', name: 'Basic AMC', price: 2499, duration: '1 Year', features: ['Quarterly service visits', 'Filter replacements (1 set)', 'Technical support', 'Water quality check'], isPopular: false },
    { id: 'premium_amc', name: 'Premium AMC', price: 3999, duration: '1 Year', features: ['Bi-monthly service visits', 'Filter replacements (2 sets)', 'Priority technical support', 'Water quality check', 'Extended warranty'], isPopular: true },
    { id: 'standard_recharge', name: 'Standard Recharge', price: 1499, duration: '6 Months', features: ['One service visit', 'Filter replacements (1 set)', 'Basic technical support', 'Water quality check'], isPopular: false }
];

const AMCBilling = () => {
    const [activeTab, setActiveTab] = useState('plans');
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentHistory, setPaymentHistory] = useState([]);
    
    const [plantMac, setPlantMac] = useState(null); 
    const [isLoadingData, setIsLoadingData] = useState(true);

    useEffect(() => {
        const fetchInitialData = async () => {
            setIsLoadingData(true);
            try {
                const plantRes = await api.get('/plants/');
                const plantsArray = plantRes.data.results || plantRes.data;
                if (plantsArray && plantsArray.length > 0) {
                    setPlantMac(plantsArray[0].mac_address); 
                }
            } catch (err) { console.error("Failed to load plant data:", err); }

            try {
                const subRes = await api.get('/billing/subscriptions/');
                const subsArray = subRes.data.results || subRes.data;
                if (subsArray) {
                    setPaymentHistory(subsArray);
                }
            } catch (err) { console.error("Failed to load billing history:", err); } 
            finally {
                setIsLoadingData(false);
            }
        };
        fetchInitialData();
    }, []);

    const handlePaymentProcessing = async () => {
        if (!plantMac) {
            return alert("No RO Plant found to associate with this AMC. Please check if your plant has a MAC address registered.");
        }
        setIsProcessing(true);

        setTimeout(async () => {
            try {
                const mockTxnId = `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
                const response = await api.post('/billing/subscriptions/', {
                    plant: plantMac,
                    plan_name: selectedPlan.name,
                    amount: selectedPlan.price,
                    transaction_id: mockTxnId
                });

                setPaymentHistory([response.data, ...paymentHistory]);
                setSelectedPlan(null);
                alert("Payment Successful! Your AMC is now active.");
                setActiveTab('history');
            } catch (error) {
                console.error("Payment API Error:", error.response?.data || error);
                alert("Payment failed to record in system. Please check console for details.");
            } finally {
                setIsProcessing(false);
            }
        }, 2000);
    };

    // --- HELPER FUNCTION: Calculate Exact Status based on Expiry Date ---
    const getStatusInfo = (expiryDateString) => {
        const expiryDate = new Date(expiryDateString);
        expiryDate.setHours(0, 0, 0, 0); // Normalize to midnight
        
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize to midnight
        
        // Calculate difference in days
        const diffDays = Math.round((expiryDate - today) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
            return { label: 'Expired', color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' };
        } else if (diffDays === 0) {
            return { label: 'Expires Today', color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' };
        } else if (diffDays <= 30) {
            return { label: `Expires in ${diffDays} Days`, color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' };
        } else {
            return { label: 'Active', color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' };
        }
    };

    return (
        <div className="space-y-8 animate-fade-in max-w-6xl mx-auto pb-12">
            {/* Header & Tabs */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-2xl shadow-sm">
                        <Shield size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">AMC & Billing</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your Annual Maintenance Contracts and payments.</p>
                    </div>
                </div>
                
                <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-xl w-fit">
                    <button 
                        onClick={() => setActiveTab('plans')} 
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold flex gap-2 ${activeTab === 'plans' ? 'bg-white dark:bg-slate-900 text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <Shield size={16} /> Plans
                    </button>
                    <button 
                        onClick={() => setActiveTab('history')} 
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold flex gap-2 ${activeTab === 'history' ? 'bg-white dark:bg-slate-900 text-purple-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <Receipt size={16} /> History
                    </button>
                </div>
            </div>

            {/* Optional Warning if no plant is loaded */}
            {!isLoadingData && !plantMac && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-start gap-3 mb-6">
                    <AlertCircle className="text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-bold text-red-800 dark:text-red-300">Plant Registration Required</h3>
                        <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                            We could not detect an RO Plant linked to your account. You will not be able to checkout until a plant is registered.
                        </p>
                    </div>
                </div>
            )}

            {/* Plans Tab */}
            {activeTab === 'plans' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {AMC_PLANS.map((plan) => (
                        <div key={plan.id} className={`relative bg-white dark:bg-slate-900 rounded-3xl border-2 flex flex-col p-8 ${plan.isPopular ? 'border-purple-500 scale-105 shadow-xl z-10' : 'border-slate-100 dark:border-slate-800'}`}>
                            {plan.isPopular && (
                                <div className="absolute top-6 -right-8 bg-purple-500 text-white text-xs font-bold uppercase py-1 px-10 rotate-45 flex gap-1">
                                    <Star size={12}/> Popular
                                </div>
                            )}
                            <h3 className="text-xl font-bold text-center mb-2 text-slate-900 dark:text-white">{plan.name}</h3>
                            <div className="text-center mb-8">
                                <span className="text-4xl font-black text-purple-600">₹{plan.price}</span>
                                <span className="text-slate-500"> /{plan.duration}</span>
                            </div>
                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feat, i) => (
                                    <li key={i} className="flex gap-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                                        <Check size={16} className="text-purple-500 shrink-0"/> {feat}
                                    </li>
                                ))}
                            </ul>
                            <button 
                                onClick={() => setSelectedPlan(plan)} 
                                disabled={!plantMac}
                                className={`w-full py-3.5 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${plan.isPopular ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-500/30' : 'bg-purple-50 hover:bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:hover:bg-purple-900/40'}`}
                            >
                                {plantMac ? 'Select Plan' : 'No Plant Found'}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                    {paymentHistory.length === 0 ? (
                        <div className="p-12 text-center text-slate-500">
                            <Receipt size={48} className="mx-auto mb-4 opacity-50"/>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Payment History</h3>
                            <p>You haven't purchased any plans yet.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 dark:bg-slate-800/50 uppercase text-slate-500 text-xs font-bold">
                                    <tr>
                                        <th className="px-6 py-4">Txn ID</th>
                                        <th className="px-6 py-4">Plan</th>
                                        <th className="px-6 py-4">Purchase Date</th>
                                        <th className="px-6 py-4">Expires On</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Status</th> {/* New Status Column */}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {paymentHistory.map((txn) => {
                                        const statusInfo = getStatusInfo(txn.expiry_date); // Calculate exact status
                                        return (
                                            <tr key={txn.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                                <td className="px-6 py-4 font-mono text-xs text-slate-600 dark:text-slate-400">{txn.transaction_id}</td>
                                                <td className="px-6 py-4 font-bold text-purple-600 dark:text-purple-400">{txn.plan_name}</td>
                                                <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{new Date(txn.start_date).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{new Date(txn.expiry_date).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">₹{txn.amount}</td>
                                                
                                                {/* The Status Badge */}
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Checkout Modal */}
            <AnimatePresence>
                {selectedPlan && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800"
                        >
                            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between bg-slate-50 dark:bg-slate-800/50">
                                <h2 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                                    <CreditCard className="text-purple-500"/> Checkout Preview
                                </h2>
                                <button onClick={() => !isProcessing && setSelectedPlan(null)} className="hover:bg-slate-200 dark:hover:bg-slate-700 p-1.5 rounded-full">
                                    <X size={20} className="text-slate-500"/>
                                </button>
                            </div>
                            
                            <div className="p-6 space-y-6">
                                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 text-center rounded-2xl border border-purple-100 dark:border-purple-800/50">
                                    <h3 className="font-bold mb-1 text-slate-900 dark:text-white">{selectedPlan.name}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">Valid for {selectedPlan.duration}</p>
                                    <div className="text-3xl font-black text-purple-600 dark:text-purple-400">₹{selectedPlan.price}</div>
                                </div>
                                
                                <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                                    <AlertCircle size={20} className="text-blue-500 shrink-0 mt-0.5" />
                                    <p className="text-xs text-blue-800 dark:text-blue-300 font-medium">
                                        You will be redirected to our secure payment gateway to complete this transaction.
                                    </p>
                                </div>

                                <button 
                                    onClick={handlePaymentProcessing} 
                                    disabled={isProcessing} 
                                    className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-70 transition-colors shadow-lg shadow-purple-500/30"
                                >
                                    {isProcessing ? <><Loader2 size={20} className="animate-spin" /> Processing Securely...</> : 'Proceed to Pay'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AMCBilling;  