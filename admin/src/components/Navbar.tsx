import React, { useEffect, useState } from 'react';
import { Database, Cloud, ExternalLink, Menu, LogOut } from 'lucide-react';
import { ADMIN_TOKEN_KEY, API_BASE_URL } from '../services/adminApi';

interface NavbarProps {
  title: string;
  subtitle?: string;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title, subtitle, onToggleSidebar }) => {
  const [databaseConnected, setDatabaseConnected] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    const checkDatabase = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/health`, { cache: 'no-store' });
        const result = await response.json();
        if (active) setDatabaseConnected(response.ok && result.mongoConnection === 'Connected to MongoDB Atlas');
      } catch {
        if (active) setDatabaseConnected(false);
      }
    };
    void checkDatabase();
    const timer = window.setInterval(() => void checkDatabase(), 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Button */}
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="p-2 -ml-1 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg lg:hidden"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div>
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 leading-tight truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] sm:text-xs text-gray-500 hidden sm:block truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Cloud Status Badges */}
        <div className={`hidden md:flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${databaseConnected ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'}`}>
          <Database className={`w-3.5 h-3.5 ${databaseConnected ? 'text-emerald-600' : 'text-amber-600'}`} />
          <span>{databaseConnected === null ? 'Checking database' : databaseConnected ? 'MongoDB Atlas Connected' : 'MongoDB Atlas Unavailable'}</span>
        </div>

        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-sky-50 text-sky-800 rounded-full border border-sky-200 text-xs font-medium">
          <Cloud className="w-3.5 h-3.5 text-sky-600" />
          <span>Local media</span>
        </div>

        <a
          href="https://kyraastyle.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#6B1D2F] bg-[#6B1D2F]/5 hover:bg-[#6B1D2F]/10 rounded-lg border border-[#6B1D2F]/20 transition-colors"
        >
          <span className="hidden xs:inline">Live Store</span>
          <span className="xs:hidden">Store</span>
          <ExternalLink className="w-3 h-3" />
        </a>

        <button
          type="button"
          onClick={() => { localStorage.removeItem(ADMIN_TOKEN_KEY); window.location.reload(); }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
};
