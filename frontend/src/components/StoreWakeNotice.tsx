import React, { useSyncExternalStore } from 'react';
import {
  getBackendWakeServerSnapshot,
  getBackendWakeSnapshot,
  subscribeBackendWake
} from '../services/apiClient';

export const StoreWakeNotice: React.FC = () => {
  const waking = useSyncExternalStore(
    subscribeBackendWake,
    getBackendWakeSnapshot,
    getBackendWakeServerSnapshot
  );

  if (!waking) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[200] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#e6d9c7] bg-white/95 px-4 py-2 text-xs font-medium text-[#3d2a1d] shadow-lg backdrop-blur-sm"
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-[#c5a880]" />
      Starting store...
    </div>
  );
};
