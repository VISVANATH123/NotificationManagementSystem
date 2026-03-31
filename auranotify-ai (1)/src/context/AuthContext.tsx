/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authService, AuthResponse } from '../services/authService';
import { markBootstrapped } from '../services/http';

interface AuthContextType {
  user: User | null;
  setUser?: (user: User | null) => void;
  login: (email: string, password: string, role?: 'admin' | 'user') => Promise<void>;
  register: (name: string, email: string, password: string, role: 'admin' | 'user') => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const cached = authService.getCurrentUser();
    if (!cached) {
      return null;
    }

    return {
      id: String(cached.id),
      name: cached.name,
      email: cached.email,
      role: cached.role.toLowerCase() as 'admin' | 'user',
      avatar: `https://picsum.photos/seed/${cached.email}/100/100`,
    };
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hydrateUser = (rawUser: any): User => ({
      id: rawUser.id.toString(),
      name: rawUser.name,
      email: rawUser.email,
      role: rawUser.role.toLowerCase() as 'admin' | 'user',
      avatar: `https://picsum.photos/seed/${rawUser.email}/100/100`,
      emailNotifications: rawUser.emailNotifications,
      pushNotifications: rawUser.pushNotifications,
      securityAlerts: rawUser.securityAlerts,
      twoFactorEnabled: rawUser.twoFactorEnabled,
      language: rawUser.language
    });

    const validateAuth = async () => {
      try {
        if (!authService.getToken()) {
          setUser(null);
          return;
        }

        const result = await authService.validateToken();
        if (result.valid && result.user) {
          setUser(hydrateUser(result.user));
        } else if (result.status === 'invalid') {
          authService.logout();
          setUser(null);
        } else {
          // Keep cached user when backend is temporarily unreachable on refresh.
          const cachedUser = authService.getCurrentUser();
          if (cachedUser) {
            setUser(hydrateUser(cachedUser));
          }
        }
      } catch (error) {
        console.error('Auth validation failed:', error);
        setUser(null);
        authService.logout();
      } finally {
        setLoading(false);
      }
    };

    validateAuth();

    const onUnauthorized = () => {
      setUser(null);
      setLoading(false);
    };

    window.addEventListener('auth:unauthorized', onUnauthorized);

    return () => {
      window.removeEventListener('auth:unauthorized', onUnauthorized);
    };
  }, []);

  useEffect(() => {
    if (!loading) {
      markBootstrapped();
    }
  }, [loading]);

  const login = async (email: string, password: string, role?: 'admin' | 'user') => {
    try {
      setLoading(true);
      const authResponse: AuthResponse = await authService.login(email, password);
      
      const userData: User = {
        id: authResponse.id.toString(),
        name: authResponse.name,
        email: authResponse.email,
        role: authResponse.role.toLowerCase() as 'admin' | 'user',
        avatar: `https://picsum.photos/seed/${authResponse.email}/100/100`,
        emailNotifications: authResponse.emailNotifications,
        pushNotifications: authResponse.pushNotifications,
        securityAlerts: authResponse.securityAlerts,
        twoFactorEnabled: authResponse.twoFactorEnabled,
        language: authResponse.language
      };
      
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, role: 'admin' | 'user') => {
    try {
      setLoading(true);
      const authResponse: AuthResponse = await authService.register(name, email, password, role);
      
      const userData: User = {
        id: authResponse.id.toString(),
        name: authResponse.name,
        email: authResponse.email,
        role: authResponse.role.toLowerCase() as 'admin' | 'user',
        avatar: `https://picsum.photos/seed/${authResponse.email}/100/100`,
        emailNotifications: authResponse.emailNotifications,
        pushNotifications: authResponse.pushNotifications,
        securityAlerts: authResponse.securityAlerts,
        twoFactorEnabled: authResponse.twoFactorEnabled,
        language: authResponse.language
      };
      
      setUser(userData);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, register, logout, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
