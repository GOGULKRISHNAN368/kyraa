import React from 'react';
import { Database, Cloud, ExternalLink, Menu } from 'lucide-react';

interface NavbarProps {
  title: string;
  subtitle?: string;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title, subtitle, onToggleSidebar }) => {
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
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 text-xs font-medium">
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span>MongoDB Atlas Connected</span>
        </div>

        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-sky-50 text-sky-800 rounded-full border border-sky-200 text-xs font-medium">
          <Cloud className="w-3.5 h-3.5 text-sky-600" />
          <span>Cloudinary Active</span>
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
      </div>
    </header>
  );
};
