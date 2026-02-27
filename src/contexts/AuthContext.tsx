import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthUser, UserRole } from '@/types';
import { getCurrentUser, setCurrentUser, getUserByUsername, addUser, initializeDefaults } from '@/lib/localStorage';

interface AuthContextType {
  user: AuthUser | null;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (username: string, password: string, name: string, email: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    initializeDefaults();
    const stored = getCurrentUser();
    if (stored) setUser(stored);
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const account = getUserByUsername(username);
    if (!account) return { success: false, error: 'Account not found' };
    if (account.password !== password) return { success: false, error: 'Incorrect password' };

    const authUser: AuthUser = { id: account.id, username: account.username, role: account.role, name: account.name };
    setUser(authUser);
    setCurrentUser(authUser);
    return { success: true };
  };

  const signup = async (username: string, password: string, name: string, email: string, phone: string): Promise<{ success: boolean; error?: string }> => {
    if (getUserByUsername(username)) return { success: false, error: 'Username already exists' };

    const newUser = {
      id: `user-${Date.now()}`,
      username, password, name, email, phone,
      role: 'user' as UserRole,
      createdAt: new Date().toISOString(),
    };
    addUser(newUser);

    const authUser: AuthUser = { id: newUser.id, username: newUser.username, role: 'user', name: newUser.name };
    setUser(authUser);
    setCurrentUser(authUser);
    return { success: true };
  };

  const logout = () => { setUser(null); setCurrentUser(null); };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
