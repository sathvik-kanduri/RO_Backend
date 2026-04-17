import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas';
import { 
  ArrowLeft, MapPin, User, Clock, Navigation, Loader2, Image as ImageIcon, 
  CheckSquare, XCircle, PenTool, Eraser, Camera, Send
} from 'lucide-react';
import api from '../../api/axios';

// --- Helper to fix relative Django Media URLs ---
const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const BACKEND_URL = 'http://localhost:8000'; 
    return `${BACKEND_URL}${path}`;
};

// The exact questions used in the ReportIssuePage to map answers correctly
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

const EngineerTicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation(); // Hook to read passed state from dashboard
  
  const [complaint, setComplaint] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // UI Flow State
  const [activeForm, setActiveForm] = useState('NONE'); // 'NONE', 'RESOLVE', 'REVISIT'

  // Resolve Form State
  const [engAnswers, setEngAnswers] = useState({});
  const [solutionDesc, setSolutionDesc] = useState('');
  const [engImage, setEngImage] = useState(null);
  const [engImagePreview, setEngImagePreview] = useState(null);
  const resolveSigPadRef = useRef(null);
  const resolveFileRef = useRef(null);

  // Revisit Form State
  const [revisitReason, setRevisitReason] = useState('');
  const [revisitImage, setRevisitImage] = useState(null);
  const [revisitImagePreview, setRevisitImagePreview] = useState(null);
  const revisitFileRef = useRef(null);

  // Fetch Ticket Data
  useEffect(() => {
    fetchComplaint();
  }, [id]);

  // Teleportation Hook: Check if we were instructed to open the form immediately from the dashboard
  useEffect(() => {
      if (location.state?.autoOpenResolve) {
          setActiveForm('RESOLVE');
      }
  }, [location.state]);

  const fetchComplaint = async () => {
    try {
      const response = await api.get(`/complaints/${id}/`);
      setComplaint(response.data);
    } catch (error) {
      console.error("Error fetching complaint", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Status Update (e.g., Marking IN_PROGRESS)
  const handleQuickStatus = async (newStatus) => {
    setIsUpdating(true);
    try {
      const response = await api.patch(`/complaints/${id}/`, { status: newStatus });
      setComplaint(response.data);
      alert(`Status updated to ${newStatus.replace('_', ' ')}`);
    } catch (error) {
      console.error("Failed to update status", error);
      alert("Failed to update status.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Image Upload Handlers
  const handleImageSelect = (e, setFile, setPreview) => {
    const file = e.target.files[0];
    if (file) {
      setFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  // Signature Blob Converter
  const getSignatureBlob = (padRef) => {
    if (padRef.current.isEmpty()) return null;
    const dataURL = padRef.current.getCanvas().toDataURL('image/png');
    const byteString = atob(dataURL.split(',')[1]);
    const mimeString = dataURL.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    return new Blob([ab], { type: mimeString });
  };

  // Submit Resolution Data
  const submitResolution = async () => {
    if (!solutionDesc) {
      alert("Please provide a description of the solution.");
      return;
    }
    const signatureBlob = getSignatureBlob(resolveSigPadRef);
    if (!signatureBlob) {
      alert("Please provide your signature to verify completion.");
      return;
    }

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append('status', 'RESOLVED');
      formData.append('solution_description', solutionDesc);
      formData.append('engineer_checklist_data', JSON.stringify(engAnswers));
      
      if (engImage) formData.append('engineer_image', engImage);
      formData.append('engineer_signature', signatureBlob, 'eng_signature.png');

      await api.patch(`/complaints/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert("Job marked as resolved successfully!");
      setActiveForm('NONE');
      fetchComplaint(); // Refresh data
    } catch (error) {
      console.error("Resolution failed", error);
      alert("Failed to submit resolution.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Submit Revisit Request
  const submitRevisit = async () => {
    if (!revisitReason) {
      alert("Please specify the reason for the revisit (e.g., parts needed).");
      return;
    }

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append('status', 'REVISIT');
      formData.append('revisit_reason', revisitReason);
      if (revisitImage) formData.append('revisit_image', revisitImage);

      await api.patch(`/complaints/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      alert("Revisit requested successfully.");
      setActiveForm('NONE');
      fetchComplaint();
    } catch (error) {
      console.error("Revisit request failed", error);
      alert("Failed to request revisit.");
    } finally {
      setIsUpdating(false);
    }
  };


  if (isLoading) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;
  if (!complaint) return <div className="text-center text-slate-500">Complaint not found.</div>;

  // Google Maps Universal Link Generator
  const mapQuery = complaint.location || complaint.plant_name || 'India';
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      
      <button onClick={() => navigate('/engineer/dashboard')} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {/* --- ENGINEER ACTIONS PANEL --- */}
      {complaint.status !== 'RESOLVED' && complaint.status !== 'CLOSED' && activeForm === 'NONE' && (
        <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="text-white">
            <h3 className="font-bold text-lg">Action Required</h3>
            <p className="text-slate-400 text-sm">Update the status or close this job.</p>
          </div>
          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            {complaint.status === 'ASSIGNED' && (
               <button onClick={() => handleQuickStatus('IN_PROGRESS')} disabled={isUpdating} className="flex-1 sm:flex-none px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg">
                 Start Job (In Progress)
               </button>
            )}
            <button onClick={() => setActiveForm('REVISIT')} className="flex-1 sm:flex-none px-6 py-3 bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-white border border-orange-500/20 font-bold rounded-xl transition-all">
              Request Revisit
            </button>
            <button onClick={() => setActiveForm('RESOLVE')} className="flex-1 sm:flex-none px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-bold rounded-xl transition-all shadow-lg">
              Mark as Resolved
            </button>
          </div>
        </div>
      )}

      {/* --- REVISIT FORM --- */}
      {activeForm === 'REVISIT' && (
        <div className="bg-orange-50 dark:bg-orange-900/10 rounded-2xl p-6 border border-orange-200 dark:border-orange-800/30 shadow-lg animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-xl font-bold text-orange-700 dark:text-orange-500 flex items-center gap-2">
               <XCircle /> Request Revisit / Parts Needed
             </h2>
             <button onClick={() => setActiveForm('NONE')} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">Cancel</button>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Reason for Revisit</label>
              <textarea value={revisitReason} onChange={(e) => setRevisitReason(e.target.value)} placeholder="E.g., Require new RO membrane, client not available..." rows="4" className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Upload Photo of Parts (Optional)</label>
              <div onClick={() => revisitFileRef.current.click()} className="h-32 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:bg-white dark:hover:bg-slate-800 bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
                  {revisitImagePreview ? <img src={revisitImagePreview} className="absolute inset-0 w-full h-full object-cover" alt="Preview"/> : <><Camera className="text-slate-400 mb-2" /><p className="text-sm text-slate-500">Tap to upload</p></>}
                  <input type="file" ref={revisitFileRef} className="hidden" accept="image/*" onChange={(e) => handleImageSelect(e, setRevisitImage, setRevisitImagePreview)} />
              </div>
            </div>

            <button onClick={submitRevisit} disabled={isUpdating} className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-all shadow-lg flex justify-center items-center gap-2">
              {isUpdating ? <Loader2 className="animate-spin" /> : <Send size={20} />} Submit Revisit Request
            </button>
          </div>
        </div>
      )}

      {/* --- RESOLUTION FORM --- */}
      {activeForm === 'RESOLVE' && (
        <div className="bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl p-6 sm:p-8 border border-emerald-200 dark:border-emerald-800/30 shadow-xl animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-500 flex items-center gap-2">
               <CheckSquare /> Job Resolution Report
             </h2>
             <button onClick={() => setActiveForm('NONE')} className="text-slate-500 font-medium hover:text-slate-800 dark:hover:text-white">Cancel</button>
          </div>
          
          <div className="space-y-8">
            {/* Engineer Checklist */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Post-Service Checklist</h3>
              <div className="space-y-3">
                {CHECKLIST_QUESTIONS.map((q) => (
                    <div key={q.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1">{q.text}</p>
                        <div className="flex gap-2">
                            <button onClick={() => setEngAnswers(prev => ({ ...prev, [q.id]: 'Yes' }))} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${engAnswers[q.id] === 'Yes' ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>YES</button>
                            <button onClick={() => setEngAnswers(prev => ({ ...prev, [q.id]: 'No' }))} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${engAnswers[q.id] === 'No' ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>NO</button>
                        </div>
                    </div>
                ))}
              </div>
            </div>

            {/* Solution Description */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Solution Provided *</h3>
              <textarea value={solutionDesc} onChange={(e) => setSolutionDesc(e.target.value)} placeholder="Describe exactly what was fixed, replaced, or adjusted..." rows="4" className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Photo Evidence */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Proof of Work (Photo)</h3>
                <div onClick={() => resolveFileRef.current.click()} className="h-48 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 bg-white dark:bg-slate-900 relative overflow-hidden">
                    {engImagePreview ? <img src={engImagePreview} className="absolute inset-0 w-full h-full object-cover" alt="Preview"/> : <><Camera className="text-slate-400 mb-2" /><p className="text-sm text-slate-500">Tap to Capture</p></>}
                    <input type="file" ref={resolveFileRef} className="hidden" accept="image/*" onChange={(e) => handleImageSelect(e, setEngImage, setEngImagePreview)} />
                </div>
              </div>

              {/* Engineer Signature */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Engineer Signature *</h3>
                  <button onClick={() => resolveSigPadRef.current.clear()} className="text-xs font-bold text-red-500 flex items-center gap-1"><Eraser size={14}/> Clear</button>
                </div>
                <div className="border-2 border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-white touch-none">
                    <SignatureCanvas ref={resolveSigPadRef} penColor="black" canvasProps={{ className: 'w-full h-48 cursor-crosshair' }} />
                </div>
              </div>
            </div>

            <button onClick={submitResolution} disabled={isUpdating} className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-lg font-bold rounded-xl transition-all shadow-xl shadow-emerald-500/20 flex justify-center items-center gap-2">
              {isUpdating ? <Loader2 className="animate-spin" /> : <Send size={20} />} Finalize & Resolve Job
            </button>
          </div>
        </div>
      )}

      {/* --- STANDARD COMPLAINT VIEW (Always Visible Below Forms) --- */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${activeForm !== 'NONE' ? 'opacity-50 pointer-events-none' : ''}`}>
        
        {/* Left Column: Core Data */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
            
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm font-bold text-slate-400">Job #{complaint.id}</span>
              <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                {complaint.status.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-1">
              {complaint.issue_type ? complaint.issue_type.replace('_', ' ') : 'Unknown Issue'}
            </h1>
            <p className="text-blue-600 dark:text-blue-400 font-medium mb-6">Plant: {complaint.plant_name}</p>

            {/* User Checklist Data - Beautifully Rendered */}
            {complaint.checklist_data && Object.keys(complaint.checklist_data).length > 0 && (
              <div className="mb-8">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                  <CheckSquare size={16} /> User Initial Checklist
                </h3>
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-slate-700 space-y-3">
                  {Object.entries(complaint.checklist_data).map(([qId, answer]) => {
                    const questionText = CHECKLIST_QUESTIONS.find(q => q.id === parseInt(qId))?.text || `Question ${qId}`;
                    return (
                      <div key={qId} className="flex justify-between items-start gap-4 pb-3 border-b border-slate-200 dark:border-slate-700 last:border-0 last:pb-0">
                        <span className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{questionText}</span>
                        <span className={`text-sm font-black px-2 py-1 rounded ${answer === 'Yes' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}>
                          {answer}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* User Description */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">User Remarks</h3>
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {complaint.description || <span className="italic text-slate-400">No additional description provided.</span>}
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 text-sm text-slate-500 font-medium pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2"><Clock size={16} /> Raised: {new Date(complaint.created_at).toLocaleString()}</div>
            </div>
          </div>

          {/* Client Details */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <User size={20} className="text-blue-500" /> Client Information
            </h3>
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center gap-3 w-full sm:w-1/2">
                <User className="text-slate-400" size={18} />
                <span className="font-medium text-slate-900 dark:text-white">{complaint.plant_owner_name || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Map & Media */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <MapPin size={20} className="text-blue-500" /> Location Details
              </h3>
              <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed">{complaint.location || 'No location provided'}</p>
            </div>
            {mapEmbedUrl ? (
              <>
                <div className="relative w-full aspect-square bg-slate-100 dark:bg-slate-800">
                  <iframe src={mapEmbedUrl} className="absolute inset-0 w-full h-full border-0" allowFullScreen="" loading="lazy"></iframe>
                </div>
                <div className="p-6 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800">
                  <button onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(mapQuery)}`, '_blank')} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all">
                    <Navigation size={18} /> Open in Google Maps
                  </button>
                </div>
              </>
            ) : (
              <div className="p-10 text-center text-slate-500">Map unavailable.</div>
            )}
          </div>

          {/* User's Photo */}
          {complaint.image && (
             <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <ImageIcon size={20} className="text-blue-500" /> User's Photo
                </h3>
                <a href={getImageUrl(complaint.image)} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  <img src={getImageUrl(complaint.image)} alt="Complaint Attachment" className="w-full h-auto object-cover hover:scale-105 transition-transform duration-300" />
                </a>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EngineerTicketDetail;