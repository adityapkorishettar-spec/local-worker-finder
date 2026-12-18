'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User } from '@/types';
import { fetchApi } from './api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: { username: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await fetchApi('/auth/me');
      if (data.success && data.user) {
        setUser({
          id: data.user.id,
          username: data.user.username,
          role: data.user.role,
          fullName: data.user.profile?.full_name || data.user.profile?.fullName || data.user.username,
          phone: data.user.profile?.phone || '',
          isActive: data.user.isActive,
          createdAt: data.user.createdAt,
          profile: data.user.profile
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('lwf_token');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials: { username: string; password: string }): Promise<User> => {
    const data = await fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });

    if (data.token && typeof window !== 'undefined') {
      localStorage.setItem('lwf_token', data.token);
    }

    const loggedInUser: User = {
      id: data.user.id,
      username: data.user.username,
      role: data.user.role,
      fullName: data.user.fullName,
      phone: data.user.phone
    };

    setUser(loggedInUser);
    await refreshUser();
    return loggedInUser;
  };

  const logout = async (): Promise<void> => {
    try {
      await fetchApi('/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error', e);
    } finally {
      setUser(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('lwf_token');
        window.location.href = '/login';
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
