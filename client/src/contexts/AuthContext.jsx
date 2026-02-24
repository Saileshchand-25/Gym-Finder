import { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem('token');
            if (token && token !== 'undefined') {
                try {
                    const response = await authAPI.getMe();
                    setUser(response.data.data);
                } catch (error) {
                    console.error('Authentication failed:', error);
                    localStorage.removeItem('token');
                }
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (credentials) => {
        const response = await authAPI.login(credentials);
        const { token, ...userData } = response.data.data;
        localStorage.setItem('token', token);
        setUser(userData);
        return response;
    };

    const register = async (userData) => {
        const response = await authAPI.register(userData);
        const { token, ...data } = response.data.data;
        localStorage.setItem('token', token);
        setUser(data);
        return response;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        isGymOwner: user?.role === 'gym-owner',
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
