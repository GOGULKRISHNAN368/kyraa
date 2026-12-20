import React, { createContext, useCallback, useContext, useState } from 'react';

interface AuthModalState {
  isOpen: boolean;
  returnTo: string | null;
  resetToken: string | null;
  openAuthModal: (returnTo?: string | null, resetToken?: string | null) => void;
  closeAuthModal: () => void;
}

const AuthModalContext = createContext<AuthModalState | undefined>(undefined);

export const AuthModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const openAuthModal = useCallback((nextReturnTo: string | null = null, nextResetToken: string | null = null) => {
    setReturnTo(nextReturnTo);
    setResetToken(nextResetToken);
    setIsOpen(true);
  }, []);
  const closeAuthModal = useCallback(() => setIsOpen(false), []);
  return <AuthModalContext.Provider value={{ isOpen, returnTo, resetToken, openAuthModal, closeAuthModal }}>{children}</AuthModalContext.Provider>;
};

export const useAuthModal = () => {
  const value = useContext(AuthModalContext);
  if (!value) throw new Error('useAuthModal must be used within AuthModalProvider');
  return value;
};
