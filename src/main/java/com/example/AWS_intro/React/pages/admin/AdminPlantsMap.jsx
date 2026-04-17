// src/pages/admin/AdminPlantsMap.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import api from '../../api/axios';
import { MapPin, Search, Activity, Droplets, Loader2, ArrowRight, Trash2 } from 'lucide-react';

// Fix for default Leaflet marker icons in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const AdminPlantsMap = () => {
    const [plants, setPlants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchPlants();
    }, []);

    const fetchPlants = async () => {
        try {
            const response = await api.get('/plants/').catch(() => api.get('/ro_plants/'));
            const data = response.data?.results || response.data || [];
            setPlants(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Failed to fetch plants:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- Delete Handler ---
    const handleDelete = async (id, name) => {
        if (!window.confirm(`WARNING: Are you absolutely sure you want to permanently delete the plant "${name}"? This action cannot be undone and will delete all associated tickets.`)) return;

        try {
            await api.delete(`/plants/${id}/`).catch(() => api.delete(`/ro_plants/${id}/`));
            // Optimistically update the UI
            setPlants(plants.filter(p => p.id !== id));
        } catch (err) {
            console.error("Failed to delete plant", err);
            alert("Failed to delete plant. Please try again.");
        }
    };

    const filteredPlants = plants.filter(plant => 
        plant.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        plant.mac_address?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const mapPlants = plants.filter(p => 
        p.latitude !== null && p.longitude !== null && 
        p.latitude !== "" && p.longitude !== "" &&
        !isNaN(parseFloat(p.latitude)) && !isNaN(parseFloat(p.longitude))
    );

    const defaultCenter = mapPlants.length > 0 
        ? [parseFloat(mapPlants[0].latitude), parseFloat(mapPlants[0].longitude)] 
        : [17.3850, 78.4867]; 

    if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;

    return (
        <div className="space-y-6 animate-fade-in pb-10 max-w-7xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MapPin className="text-emerald-500" /> Global Plant Fleet
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Live geographic tracking and asset management.</p>
            </div>

            {/* --- 1. THE MASTER MAP --- */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm h-[500px] z-0 relative">
                {mapPlants.length === 0 ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                        <MapPin size={48} className="text-slate-300 mb-4" />
                        <p className="text-slate-500 font-medium">No plants with valid GPS coordinates found.</p>
                    </div>
                ) : (
                    <MapContainer center={defaultCenter} zoom={11} className="w-full h-full rounded-2xl z-0">
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        {mapPlants.map(plant => (
                            <Marker 
                                key={plant.id || plant.mac_address} 
                                position={[parseFloat(plant.latitude), parseFloat(plant.longitude)]}
                            >
                                <Popup>
                                    <div className="text-center p-1">
                                        <h3 className="font-bold text-slate-900 text-sm">{plant.name}</h3>
                                        <p className="text-xs text-slate-500 mb-3 font-mono">{plant.mac_address}</p>
                                        <Link to={`/admin/plants/${plant.mac_address}`} className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg inline-block font-bold transition-colors">
                                            View Details
                                        </Link>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                )}
            </div>

            {/* --- 2. ASSET TABLE --- */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                        <Droplets className="text-blue-500" size={20} /> Registered Plants Directory
                    </h3>
                    <div className="relative w-full sm:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search by name or MAC..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white transition-all"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-bold text-slate-500">
                            <tr>
                                <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">Plant Identity</th>
                                <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">Location</th>
                                <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">Owner</th>
                                <th className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredPlants.length === 0 ? (
                                <tr><td colSpan="4" className="p-10 text-center text-slate-500 font-medium">No plants found.</td></tr>
                            ) : (
                                filteredPlants.map((plant) => (
                                    <tr key={plant.id || plant.mac_address} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <Link to={`/admin/plants/${plant.mac_address}`} className="font-bold text-slate-900 dark:text-white hover:text-blue-600 transition-colors">
                                                {plant.name}
                                            </Link>
                                            <div className="text-xs text-slate-500 mt-1 font-mono">{plant.mac_address}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="truncate max-w-[200px]" title={plant.address}>{plant.address || 'Location not set'}</div>
                                            {plant.latitude && plant.longitude ? (
                                                <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider mt-1 block">GPS Active</span>
                                            ) : (
                                                <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider mt-1 block">No GPS Data</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 font-medium">{plant.owner?.username || 'Unassigned'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end items-center gap-2">
                                                <button 
                                                    onClick={() => handleDelete(plant.id, plant.name)}
                                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                    title="Delete Plant"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                                <Link to={`/admin/plants/${plant.mac_address}`} className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">
                                                    Manage <ArrowRight size={14} />
                                                </Link>
                                            </div>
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

export default AdminPlantsMap;