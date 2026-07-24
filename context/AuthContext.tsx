import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const API_URL = 'http://192.168.54.240:3000';

const TOKEN_STORAGE_KEY = 'taskify_auth_token';
const USER_STORAGE_KEY = 'taskify_auth_user';

// Memory Storage Fallback in case Native Storage is unavailable
const memoryStore: Record<string, string> = {};

const safeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (AsyncStorage && typeof AsyncStorage.getItem === 'function') {
        const value = await AsyncStorage.getItem(key);
        if (value !== null) return value;
      }
    } catch (e) {
      console.warn('AsyncStorage getItem error, fallback to memoryStore:', e);
    }
    return memoryStore[key] || null;
  },

  setItem: async (key: string, value: string): Promise<void> => {
    memoryStore[key] = value;
    try {
      if (AsyncStorage && typeof AsyncStorage.setItem === 'function') {
        await AsyncStorage.setItem(key, value);
      }
    } catch (e) {
      console.warn('AsyncStorage setItem error, fallback to memoryStore:', e);
    }
  },

  removeItem: async (key: string): Promise<void> => {
    delete memoryStore[key];
    try {
      if (AsyncStorage && typeof AsyncStorage.removeItem === 'function') {
        await AsyncStorage.removeItem(key);
      }
    } catch (e) {
      console.warn('AsyncStorage removeItem error:', e);
    }
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Restore stored token and user session on mount
  useEffect(() => {
    loadStoredAuth();
  }, []);

const withTimeout = <T,>(promise: Promise<T>, ms: number, fallback: T): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
};

  const loadStoredAuth = async () => {
    try {
      setIsLoading(true);
      const savedToken = await withTimeout(safeStorage.getItem(TOKEN_STORAGE_KEY), 1000, null);
      const savedUser = await withTimeout(safeStorage.getItem(USER_STORAGE_KEY), 1000, null);

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));

        // Verify token with backend
        fetch(`${API_URL}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${savedToken}`,
          },
        })
          .then(res => {
            if (res.status === 401) {
              logout();
              return null;
            }
            return res.json();
          })
          .then(data => {
            if (data && data.user) {
              setUser(data.user);
              safeStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
            }
          })
          .catch(err => {
            console.log('⚠️ Could not connect to API server at:', API_URL);
          });
      }
    } catch (e) {
      console.error('Error loading stored auth:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWithFallback = async (endpoint: string, options: RequestInit = {}) => {
    try {
      return await fetch(`${API_URL}${endpoint}`, options);
    } catch (primaryErr) {
      const fallbackHost = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
      return await fetch(`${fallbackHost}${endpoint}`, options);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetchWithFallback('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      await safeStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      await safeStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      return true;
    } catch (err: any) {
      console.error('❌ Login error:', err.message);
      setError(err.message || 'Login failed. Please check network connection.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetchWithFallback('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      await safeStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      await safeStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);

      return true;
    } catch (err: any) {
      console.error('❌ Registration error:', err.message);
      setError(err.message || 'Registration failed. Please check network connection.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      setToken(null);
      setUser(null);
      await safeStorage.removeItem(TOKEN_STORAGE_KEY);
      await safeStorage.removeItem(USER_STORAGE_KEY);
    } catch (e) {
      console.error('Error logging out:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        error,
        login,
        register,
        logout,
        clearError,
      }}
    >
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
