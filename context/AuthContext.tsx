import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, TOKEN_KEY } from '../services/api';
import { User } from '../types';
import { useToast } from './ToastContext';

// Configuration: Set to true to enable real backend authentication calls.
// Set to false to simulate login/register locally (for development/demo).
const ENABLE_BACKEND_AUTH = true;

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    // Check for existing token and user data on mount
    const token = localStorage.getItem(TOKEN_KEY);
    const savedUser = localStorage.getItem('study_link_user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = async (username: string, password: string) => {
    try {
      let data;

      if (ENABLE_BACKEND_AUTH) {
        // Real Backend Call
        // Backend auth endpoint
        data = await api.post('/auth/login', { username, password });
      } else {
        // Mock Simulation
        console.log('Backend auth verification is DISABLED. Simulating login...');
        await new Promise(resolve => setTimeout(resolve, 600)); // Simulate network delay

        // Simulate a basic check (optional)
        if (!username || !password) {
          throw new Error('用户名或密码不能为空');
        }

        // Return mock data matching UserLoginVo
        data = {
          id: `user-${Date.now()}`, // Generate a fake ID
          username: username,
          token: `mock-jwt-token-${Date.now()}-${Math.random().toString(36).substr(2)}`
        };
      }

      const loggedInUser: User = {
        id: data.id,
        username: data.username,
        token: data.token
      };

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem('study_link_user', JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      showToast('登录成功', 'success');
    } catch (error: any) {
      console.error('Login failed', error);
      showToast(error.message || '登录失败', 'error');
      throw error;
    }
  };

  const register = async (username: string, password: string) => {
    try {
      if (ENABLE_BACKEND_AUTH) {
        // Backend register endpoint
        await api.post('/users', { username, password });
      } else {
        // Mock Simulation
        console.log('Backend auth verification is DISABLED. Simulating register...');
        await new Promise(resolve => setTimeout(resolve, 600));

        if (!username || !password) {
          throw new Error('用户名或密码不能为空');
        }
      }
      showToast('注册成功，请登录', 'success');
    } catch (error: any) {
      console.error('Register failed', error);
      showToast(error.message || '注册失败', 'error');
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('study_link_user');
    setUser(null);
    showToast('已退出登录');
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};
