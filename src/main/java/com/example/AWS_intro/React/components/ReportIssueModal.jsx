import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Send, Loader2 } from 'lucide-react';
import api from '../api/axios';

const ReportIssueModal = ({ isOpen, onClose, plantId, onSuccess }) => {
    const [issueType, setIssueType] = useState('OTHER');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Matches the choices in your Django 'models.py'
    const issueOptions = [
        { value: 'LEAKAGE', label: 'Water Leakage' },
        { value: 'NO_WATER', label: 'No Water Output' },
        { value: 'BAD_TASTE', label: 'Bad Taste / Smell' },
        { value: 'NOISE', label: 'Loud Noise' },
        { value: 'OTHER', label: 'Other Issue' },
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/complaints/', {
                ro_plant: plantId, // The ID of the plant
                issue_type: issueType,
                description: description,
                status: 'OPEN' // Default status
            });
            
            setLoading(false);
            onSuccess(); // Refresh the dashboard or show success message
            onClose();   // Close modal
        } catch (err) {
            console.error("Submission failed:", err);
            setError("Failed to submit ticket. Please try again.");
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />
                    
                    {/* Modal Content */}
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-0 m-auto w-full max-w-md h-fit bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 z-50"
                    >
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <div className="p-2 bg-red-100 text-red-600 rounded-lg">
                                    <AlertTriangle size={20} />
                                </div>
                                Report Issue
                            </h2>
                            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                <X size={20} className="text-slate-500" />
                            </button>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            
                            {/* Issue Type Dropdown */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                                    Nature of Problem
                                </label>
                                <select 
                                    value={issueType}
                                    onChange={(e) => setIssueType(e.target.value)}
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all"
                                >
                                    {issueOptions.map(opt => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Description Textarea */}
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                                    Description
                                </label>
                                <textarea 
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Please describe the issue in detail..."
                                    rows="4"
                                    className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-red-500 outline-none transition-all resize-none"
                                    required
                                ></textarea>
                            </div>

                            {/* Submit Button */}
                            <div className="pt-2">
                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                                    {loading ? 'Submitting...' : 'Submit Ticket'}
                                </button>
                            </div>
                        </form>

                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ReportIssueModal;