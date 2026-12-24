import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthUser, authApi } from '../services/checkoutService';

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  verifyEmailCode: (email: string, code: string) => Promise<{ user: AuthUser; isNewUser: boolean }>;
  register: (input: { fullName: string; email: string; mobile?: string; password: string }) => Promise<AuthUser>;
  googleLogin: (credential: string) => Promise<{ user: AuthUser; isNewUser: boolean }>;
  resetPassword: (token: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateProfile: (input: { fullName: string; email: string; mobile: string }) => Promise<AuthUser>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sessionRevision = useRef(0);

  const refreshUser = useCallback(async () => {
    const requestRevision = sessionRevision.current;
    try {
      const currentUser = await authApi.me();
      if (requestRevision === sessionRevision.current) {
        setUser(currentUser);
        setError(null);
      }
    } catch (requestError) {
      if (requestRevision === sessionRevision.current) {
        if (requestError instanceof Error && 'status' in requestError && requestError.status === 401) {
          setUser(null);
          setError(null);
        } else {
          console.error('[Auth] Could not restore the customer session:', requestError);
          setError('We could not verify your session. Please refresh and try again.');
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const currentUser = await authApi.login(email, password);
    sessionRevision.current += 1;
    setUser(currentUser);
    setIsLoading(false);
    setError(null);
    return currentUser;
  }, []);

  const verifyEmailCode = useCallback(async (email: string, code: string) => {
    const result = await authApi.verifyEmailCode(email, code);
    sessionRevision.current += 1;
    setUser(result.user);
    setIsLoading(false);
    setError(null);
    return result;
  }, []);

  const register = useCallback(async (input: {
    fullName: string;
    email: string;
    mobile?: string;
    password: string;
  }) => {
    const currentUser = await authApi.register(input);
    sessionRevision.current += 1;
    setUser(currentUser);
    setIsLoading(false);
    setError(null);
    return currentUser;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    sessionRevision.current += 1;
    setUser(null);
  }, []);

  const googleLogin = useCallback(async (credential: string) => {
    const result = await authApi.google(credential);
    sessionRevision.current += 1;
    setUser(result.user);
    setIsLoading(false);
    setError(null);
    return result;
  }, []);

  const resetPassword = useCallback(async (token: string, password: string) => {
    const currentUser = await authApi.resetPassword(token, password);
    sessionRevision.current += 1;
    setUser(currentUser);
    setIsLoading(false);
    setError(null);
    return currentUser;
  }, []);

  const updateProfile = useCallback(async (input: { fullName: string; email: string; mobile: string }) => {
    const updatedUser = await authApi.updateMe(input);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, verifyEmailCode, register, googleLogin, resetPassword, logout, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
