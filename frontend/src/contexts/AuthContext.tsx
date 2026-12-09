import React, { createContext, useState, useEffect, useContext } from 'react';
import type { ReactNode } from 'react';
import axiosInstance from '../api/axiosInstance';
import type { User, TokenResponse, ApiResponse } from '../types/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Validate session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await axiosInstance.get<ApiResponse<User>>('/auth/me');
          if (res.data.success) {
            setUser(res.data.data);
          } else {
            handleAuthClear();
          }
        } catch (error) {
          console.error('Failed to validate session token:', error);
          handleAuthClear();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const handleAuthClear = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    setUser(null);
  };

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const res = await axiosInstance.post<ApiResponse<TokenResponse>>('/auth/login', { email, password });
      const { accessToken, refreshToken, user: loggedUser } = res.data.data;
      
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      setUser(loggedUser);
      return loggedUser;
    } catch (error) {
      handleAuthClear();
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    setLoading(true);
    try {
      const res = await axiosInstance.post<ApiResponse<TokenResponse>>('/auth/register', data);
      const { accessToken, refreshToken, user: loggedUser } = res.data.data;
      
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      setUser(loggedUser);
    } catch (error) {
      handleAuthClear();
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      if (refreshToken) {
        await axiosInstance.post('/auth/logout', { refreshToken });
      }
    } catch (error) {
      console.error('Error during backend logout:', error);
    } finally {
      handleAuthClear();
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
