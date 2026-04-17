import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    const [loading, setLoading] = useState(false);

    // The Login Function
    const login = async (username, password) => {
    setLoading(true);
    try {
        const response = await api.post('/auth/login/', {
            identifier: username,  // ✅ FIXED
            password
        });

        const { accessToken, refreshToken, user } = response.data; // ✅ FIXED

        localStorage.setItem('token', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('user', JSON.stringify(user));

        setUser(user);

        return { success: true, role: user.role };
    } catch (error) {
        console.error("Login failed", error);
        return { success: false, error: "Invalid credentials" };
    } finally {
        setLoading(false);
    }
};

    // 4. The Logout Function
    const logout = () => {
        // Clear everything. It's like wiping the slate clean.
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
    };

    // 5. Provide these tools to the rest of the app
    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);