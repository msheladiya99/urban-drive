import { createContext, useContext } from 'react';
import { User } from '../types';

export interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (name: string, email: string, password: string) => Promise<User>;
    logout: () => void;
    updateUser: (userData: Partial<User> & { password?: string }) => Promise<User>;
    toggleFavorite: (vehicleId: string) => Promise<string[]>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
