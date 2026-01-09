import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCurrentUser, login as apiLogin, register as apiRegister, setToken, removeToken, getToken } from '@/lib/api';

interface User {
  id: string;
  email: string;
  username: string;
  balance?: number;
  isAnonymous?: boolean;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUser: (partial: Partial<User>) => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = getToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userData = await getCurrentUser();
        // Extract user object if wrapped
        const user = userData?.user || userData;
        // Only set user if we have valid user data with id
        if (user && user.id) {
          setUser(user);
        } else {
          // Invalid user data, clear token
          removeToken();
          setUser(null);
        }
      } catch (error) {
        // Token invalid or expired, clear it
        console.log('Auth check failed, clearing token:', error);
        removeToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const { token, user: userData } = await apiLogin(email, password);
    setToken(token);
    setUser(userData);
  };

  const register = async (email: string, username: string, password: string) => {
    const { token, user: userData } = await apiRegister(email, username, password);
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const userData = await getCurrentUser();
      const user = userData?.user || userData;
      if (user && user.id) {
        setUser(user);
      }
    } catch (error) {
      console.log('Failed to refresh user:', error);
    }
  };

  const updateUser = (partial: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      register, 
      logout,
      refreshUser,
      updateUser,
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}