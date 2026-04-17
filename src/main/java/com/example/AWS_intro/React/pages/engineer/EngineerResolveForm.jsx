import React, { useState } from 'react';
import { Camera, MapPin, AlertCircle, CheckSquare, RefreshCcw } from 'lucide-react';

const EngineerResolveForm = ({ ticketId, onSubmitSuccess }) => {
    const [actionType, setActionType] = useState('RESOLVE'); // 'RESOLVE' or 'REVISIT'
    
    // Checklists (Matching the customer's initial questions)
    const [checklist, setChecklist] = useState({
        filterCleaned: false,
        pumpChecked: false,
        tdsVerified: false,
    });

    const [files, setFiles] = useState({ image: null, signature: null });
    const [revisitReason, setRevisitReason] = useState('');
    const [feedback, setFeedback] = useState('');

    const handleFileChange = (e, type) => {
        setFiles({ ...files, [type]: e.target.files[0] });
    };

    const submitForm = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        
        if (actionType === 'REVISIT') {
            formData.append('status', 'REVISIT');
            formData.append('revisit_reason', revisitReason);
            if (files.image) formData.append('revisit_image', files.image);
        } else {
            formData.append('status', 'RESOLVED');
            formData.append('engineer_checklist_data', JSON.stringify(checklist));
            formData.append('solution_description', feedback);
            if (files.image) formData.append('engineer_image', files.image);
            if (files.signature) formData.append('engineer_signature', files.signature);
        }

        try {
            // PATCH the data to the server
            // await api.patch(`/complaints/${ticketId}/`, formData, { headers: { 'Content-Type': 'multipart/form-data' }});
            alert("Report submitted successfully!");
            onSubmitSuccess();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <form onSubmit={submitForm} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200">
            {/* Action Toggle */}
            <div className="flex gap-4 mb-6">
                <button type="button" onClick={() => setActionType('RESOLVE')} className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 ${actionType === 'RESOLVE' ? 'bg-emerald-100 text-emerald-700 border-2 border-emerald-500' : 'bg-slate-100 text-slate-500 border-2 border-transparent'}`}>
                    <CheckSquare size={18} /> Resolve Issue
                </button>
                <button type="button" onClick={() => setActionType('REVISIT')} className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 ${actionType === 'REVISIT' ? 'bg-orange-100 text-orange-700 border-2 border-orange-500' : 'bg-slate-100 text-slate-500 border-2 border-transparent'}`}>
                    <RefreshCcw size={18} /> Request Revisit
                </button>
            </div>

            {actionType === 'REVISIT' ? (
                <div className="space-y-4 animate-fade-in">
                    <div>
                        <label className="text-sm font-bold text-slate-700">Reason for Revisit (e.g. Missing parts)</label>
                        <textarea required value={revisitReason} onChange={e => setRevisitReason(e.target.value)} className="w-full mt-1 p-3 rounded-xl border border-slate-300 dark:bg-slate-800" rows="3"></textarea>
                    </div>
                    <div>
                        <label className="text-sm font-bold text-slate-700 flex items-center gap-2"><Camera size={16}/> Photo of missing/damaged part</label>
                        <input type="file" required onChange={e => handleFileChange(e, 'image')} className="w-full mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                    </div>
                </div>
            ) : (
                <div className="space-y-6 animate-fade-in">
                    {/* Checklist */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                        <p className="font-bold text-sm">Resolution Checklist</p>
                        {Object.keys(checklist).map(key => (
                            <label key={key} className="flex items-center gap-3 text-sm cursor-pointer">
                                <input type="checkbox" checked={checklist[key]} onChange={e => setChecklist({...checklist, [key]: e.target.checked})} className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500" />
                                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </label>
                        ))}
                    </div>

                    <div>
                        <label className="text-sm font-bold">Work Done & Customer Feedback</label>
                        <textarea required value={feedback} onChange={e => setFeedback(e.target.value)} className="w-full mt-1 p-3 rounded-xl border border-slate-300" rows="3"></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold flex items-center gap-2"><Camera size={16}/> Post-Work Photo</label>
                            <input type="file" required onChange={e => handleFileChange(e, 'image')} className="text-xs mt-2" />
                        </div>
                        <div>
                            <label className="text-sm font-bold">Customer Signature</label>
                            <input type="file" required onChange={e => handleFileChange(e, 'signature')} className="text-xs mt-2" />
                        </div>
                    </div>
                </div>
            )}

            <button type="submit" className="w-full mt-8 bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg">
                Submit Report
            </button>
        </form>
    );
};