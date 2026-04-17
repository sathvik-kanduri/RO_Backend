// src/pages/Dashboard.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();

    return (
        <div className="p-10 text-center space-y-4">
            <h1 className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                Dashboard Accessed
            </h1>
            <p className="text-2xl text-slate-700 dark:text-slate-200">
                Welcome, <span className="font-bold">{user?.username}</span>!
            </p>
            <div className="inline-block p-4 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="text-sm font-mono text-slate-500">Current Role: {user?.role}</p>
            </div>
            <p className="text-slate-500">We will build the specific features for this role next.</p>
        </div>
    );
};

export default Dashboard;