import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BackButton: React.FC<{ className?: string }> = ({ className = '' }) => {
  const navigate = useNavigate();

  const goBack = () => {
    const historyState = window.history.state as { idx?: number } | null;
    if (typeof historyState?.idx === 'number' && historyState.idx > 0) {
      navigate(-1);
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Go back"
      title="Back"
      className={`inline-flex min-h-8 items-center gap-1 rounded-md px-1 text-gray-700 transition-colors hover:bg-[#FAF8F5] hover:text-[#6B1D2F] ${className}`}
    >
      <ArrowLeft className="h-4 w-4 shrink-0 stroke-[1.8]" />
      <span className="text-[11px] font-medium">Back</span>
    </button>
  );
};
