// src/components/PrivateRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ allowedRoles }) => {
    const { user, loading } = useAuth();

    // 1. If we are still checking if the user is logged in, show a spinner (or nothing)
    if (loading) {
        return <div className="p-10 text-center">Loading...</div>;
    }

    // 2. If no user is logged in, kick them out to the Login page
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // 3. If roles are specified (e.g., ['ADMIN']) and the user doesn't match, kick them out
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // You can redirect to an "Unauthorized" page or just the main dashboard
        return <Navigate to="/dashboard" replace />;
    }

    // 4. If everything is good, let them see the page (Outlet)
    return <Outlet />;
};

export default PrivateRoute;