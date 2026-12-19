import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthModal } from '../context/AuthModalContext';

export const AuthPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { openAuthModal } = useAuthModal();
  useEffect(() => {
    const target = params.get('returnTo');
    openAuthModal(target?.startsWith('/checkout/') && !target.startsWith('//') ? target : null, params.get('resetToken'));
    navigate('/', { replace: true });
  }, [navigate, openAuthModal, params]);
  return null;
};
