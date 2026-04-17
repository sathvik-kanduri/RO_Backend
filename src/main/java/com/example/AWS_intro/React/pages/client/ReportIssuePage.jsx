import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas'; // <--- Import Library
import { ArrowLeft, Camera, MapPin, Send, CheckCircle2, AlertCircle, PenTool, Eraser, FileText } from 'lucide-react';
import api from '../../api/axios';

const CHECKLIST_QUESTIONS = [
    { id: 1, text: "Check for any leaks or damage to piping, valves, or other components." },
    { id: 2, text: "Check for proper water level, and for any signs of sludge buildup or other contamination." },
    { id: 3, text: "Check for proper water flow and pressure, and for any signs of clogging or other contamination." },
    { id: 4, text: "Check for proper chemical levels and dosing, and for any signs of leaks or other malfunctions." },
    { id: 5, text: "Check for proper lamp intensity and for any signs of damage or other malfunctions." },
    { id: 6, text: "Check for proper water flow and pressure, and for any signs of fouling or other contamination on membranes." },
    { id: 7, text: "Check for proper water flow and pressure, and for any signs of salt bridging or other malfunctions." },
    { id: 8, text: "Check for proper water flow and pressure, and for any signs of leaks or other malfunctions." },
    { id: 9, text: "Check for proper operation, and for any signs of leaks or other malfunctions." },
    { id: 10, text: "Check for any signs of damage or malfunction, and for proper settings and programming." },
    { id: 11, text: "Check for proper operation, and for any signs of leaks or other malfunctions." },
    { id: 12, text: "Check for proper operation, and for any signs of leaks or other malfunctions." }
];

const ReportIssuePage = () => {
    const navigate = useNavigate();
    const { state } = useLocation();
    const plantMac = state?.macAddress;

    // Form State
    const [answers, setAnswers] = useState({});
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [locationCoords, setLocationCoords] = useState('');

    // Toggle for Description
    const [showDescription, setShowDescription] = useState(false);
    const [description, setDescription] = useState('');

    const [loading, setLoading] = useState(false);

    // Refs
    const fileInputRef = useRef(null);
    const sigPadRef = useRef(null); // Reference for the signature pad

    const handleAnswer = (id, value) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocationCoords(`${position.coords.latitude}, ${position.coords.longitude}`);
                },
                () => alert("Could not fetch location.")
            );
        } else {
            alert("Geolocation not supported.");
        }
    };

    // Helper to convert Signature Data URL to Blob
    const getSignatureBlob = () => {
        if (sigPadRef.current.isEmpty()) return null;

        // Use .getCanvas() instead to bypass the bundler bug
        const canvas = sigPadRef.current.getCanvas(); 
        const dataURL = canvas.toDataURL('image/png');

        const byteString = atob(dataURL.split(',')[1]);
        const mimeString = dataURL.split(',')[0].split(':')[1].split(';')[0];
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
        }
        return new Blob([ab], { type: mimeString });
    };

    const handleSubmit = async () => {
        if (!plantMac) {
            alert("Error: Plant MAC Address missing. Please go back to dashboard.");
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('ro_plant', plantMac);
            formData.append('issue_type', 'OTHER');
            formData.append('description', description);
            formData.append('location', locationCoords);
            formData.append('checklist_data', JSON.stringify(answers));
            formData.append('status', 'OPEN');

            if (image) {
                formData.append('image', image);
            }

            // Handle Signature
            const signatureBlob = getSignatureBlob();
            if (signatureBlob) {
                formData.append('signature', signatureBlob, 'signature.png');
            } else {
                // Optional: Force signature?
                // alert("Please sign before submitting."); return;
            }

            await api.post('/complaints/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            alert("Report Submitted Successfully!");
            navigate('/dashboard');
        } catch (err) {
            console.error("Submission failed:", err);
            alert("Failed to submit report.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 pb-20 animate-fade-in">
            <div className="max-w-3xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-center gap-4 mb-6">
                    <button onClick={() => navigate(-1)} className="p-2 bg-white dark:bg-slate-900 rounded-full shadow-sm">
                        <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
                    </button>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Service Report</h1>
                </div>

                {/* 1. Checklist */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                        <CheckCircle2 className="text-blue-500" /> Inspection Checklist
                    </h2>
                    <div className="space-y-4">
                        {CHECKLIST_QUESTIONS.map((q) => (
                            <div key={q.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1">{q.text}</p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleAnswer(q.id, 'Yes')}
                                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${answers[q.id] === 'Yes' ? 'bg-emerald-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}
                                    >YES</button>
                                    <button
                                        onClick={() => handleAnswer(q.id, 'No')}
                                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${answers[q.id] === 'No' ? 'bg-red-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}
                                    >NO</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Photo & Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Camera className="text-purple-500" /> Photo Evidence
                        </h2>
                        <div
                            onClick={() => fileInputRef.current.click()}
                            className="relative h-48 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors overflow-hidden"
                        >
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                            ) : (
                                <div className="text-center">
                                    <Camera className="mx-auto mb-2 text-slate-400" />
                                    <p className="text-sm text-slate-500">Tap to Capture</p>
                                </div>
                            )}
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <MapPin className="text-orange-500" /> Location
                        </h2>
                        <div className="space-y-4">
                            <button
                                onClick={handleGetLocation}
                                className="w-full py-3 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 font-bold rounded-xl border border-orange-200 dark:border-orange-800 flex items-center justify-center gap-2"
                            >
                                <MapPin size={18} /> Detect Location
                            </button>
                            <input
                                type="text"
                                value={locationCoords}
                                onChange={(e) => setLocationCoords(e.target.value)}
                                placeholder="Or enter manually..."
                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* 3. Detailed Description (Toggleable) */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <AlertCircle className="text-slate-500" /> Description
                        </h2>
                        {/* The Requested Button */}
                        <button
                            onClick={() => setShowDescription(!showDescription)}
                            className="flex items-center gap-2 text-sm font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors"
                        >
                            <FileText size={16} />
                            {showDescription ? 'Hide Details' : 'Add Details'}
                        </button>
                    </div>

                    {showDescription && (
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Please provide detailed remarks about the issue..."
                            rows="4"
                            className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-none animate-in fade-in slide-in-from-top-2"
                        ></textarea>
                    )}
                </div>

                {/* 4. Digital Signature */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <PenTool className="text-slate-500" /> Customer Signature
                        </h2>
                        <button
                            onClick={() => sigPadRef.current.clear()}
                            className="text-xs font-bold text-red-500 flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded"
                        >
                            <Eraser size={14} /> Clear
                        </button>
                    </div>

                    <div className="border-2 border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden touch-none bg-white">
                        <SignatureCanvas
                            ref={sigPadRef}
                            penColor="black"
                            canvasProps={{
                                className: 'w-full h-40 bg-white cursor-crosshair',
                            }}
                        />
                    </div>
                    <p className="text-xs text-slate-400 mt-2 text-center">Please sign in the box above to verify this report.</p>
                </div>

                {/* Submit */}
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-2xl shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                >
                    {loading ? 'Submitting...' : <><Send size={20} /> Submit Report</>}
                </button>

            </div>
        </div>
    );
};

export default ReportIssuePage;