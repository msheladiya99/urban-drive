import { useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { User } from '../types';
import { AuthContext } from './auth';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            if (token && storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser);
                    setUser(parsedUser);
                    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                } catch {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    const login = async (email: string, password: string): Promise<User> => {
        const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        return data;
    };

    const register = async (name: string, email: string, password: string): Promise<User> => {
        const { data } = await axios.post('http://localhost:5000/api/auth/register', { name, email, password });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        setUser(data);
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        return data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
    };

    const updateUser = async (userData: Partial<User> & { password?: string }): Promise<User> => {
        const { data } = await axios.put('http://localhost:5000/api/auth/profile', userData);
        localStorage.setItem('user', JSON.stringify(data));
        // If token changes (it does in our backend implementation), update it
        if (data.token) {
            localStorage.setItem('token', data.token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        }
        setUser(data);
        return data;
    };

    const toggleFavorite = async (vehicleId: string): Promise<string[]> => {
        const { data } = await axios.put(`http://localhost:5000/api/auth/favorites/${vehicleId}`);
        // Update local user state
        if (user) {
            const updatedUser = { ...user, favorites: data };
            setUser(updatedUser);
            localStorage.setItem('user', JSON.stringify(updatedUser)); // Persist locally!
        }
        return data;
    };

    useEffect(() => {
        const interceptor = axios.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    logout();
                    alert('Session expired. Please log in again.');
                    window.location.href = '/login';
                }
                return Promise.reject(error);
            }
        );

        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, toggleFavorite }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
