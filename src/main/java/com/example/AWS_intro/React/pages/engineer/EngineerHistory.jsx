import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Loader2, Droplets } from 'lucide-react';
import api from '../../api/axios';

const EngineerHistory = () => {
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ACTIVE');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await api.get('/complaints/');
        // Axios might wrap paginated responses in .results, handle both:
        const data = response.data.results || response.data;
        setComplaints(data);
      } catch (error) {
        console.error("Failed to fetch complaints", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchComplaints();
  }, []);

  // Filter based on your Django Status choices
  const activeTasks = complaints.filter(c => ['OPEN', 'ASSIGNED', 'IN_PROGRESS'].includes(c.status));
  const historyTasks = complaints.filter(c => ['RESOLVED', 'CLOSED'].includes(c.status));
  
  const displayData = activeTab === 'ACTIVE' ? activeTasks : historyTasks;

  const formatIssueType = (type) => type.replace('_', ' ');

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Jobs & History</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your assigned plant complaints and past work.</p>
        </div>
        
        {/* Tabs */}
        <div className="flex p-1 bg-slate-200 dark:bg-slate-800 rounded-xl w-full sm:w-auto">
          <button 
            onClick={() => setActiveTab('ACTIVE')}
            className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ACTIVE' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
          >
            Active Tasks ({activeTasks.length})
          </button>
          <button 
            onClick={() => setActiveTab('HISTORY')}
            className={`flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'HISTORY' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
          >
            History ({historyTasks.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayData.length === 0 ? (
          <div className="col-span-full p-10 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
            No {activeTab.toLowerCase()} complaints found.
          </div>
        ) : (
          displayData.map((complaint) => (
            <Link key={complaint.id} to={`/engineer/ticket/${complaint.id}`} className="group bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/10 transition-all cursor-pointer flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-lg ${
                  ['RESOLVED', 'CLOSED'].includes(complaint.status) ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  complaint.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                }`}>
                  {complaint.status.replace('_', ' ')}
                </span>
                <span className="text-xs font-bold text-slate-400">#{complaint.id}</span>
              </div>
              
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 line-clamp-1">{formatIssueType(complaint.issue_type)}</h3>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400 flex items-center gap-1.5 mb-3">
                <Droplets size={14} /> {complaint.plant_name}
              </p>
              
              <div className="mt-auto space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <MapPin size={16} className="mt-0.5 flex-shrink-0 text-slate-400" />
                  <span className="line-clamp-1">{complaint.location || 'Location not provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Clock size={16} className="text-slate-400" />
                  <span>{new Date(complaint.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default EngineerHistory;