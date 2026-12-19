import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAuthModal } from '../../context/AuthModalContext';
import { useCart } from '../../context/CartContext';

interface ProtectedCheckoutRouteProps { children: React.ReactNode; requireBag?: boolean; }

export const ProtectedCheckoutRoute: React.FC<ProtectedCheckoutRouteProps> = ({ children, requireBag = false }) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { items, isLoading: isCartLoading } = useCart();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthLoading && !user) openAuthModal(`${location.pathname}${location.search}`);
  }, [isAuthLoading, user, location.pathname, location.search, openAuthModal]);

  if (isAuthLoading || isCartLoading) return <div className="min-h-screen flex items-center justify-center text-sm text-gray-500">Loading checkout…</div>;
  if (!user) return <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-sm text-gray-600"><p>Sign in to continue to checkout.</p><Link to="/bag" className="text-[#6B1D2F] underline">Return to your bag</Link></div>;
  if (requireBag && items.length === 0) return <Link to="/bag" className="block p-10 text-center text-sm text-[#6B1D2F] underline">Your bag is empty. Return to your bag.</Link>;
  return <>{children}</>;
};
