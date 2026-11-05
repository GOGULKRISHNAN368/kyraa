import React from 'react';
import { Database, Cloud, ExternalLink } from 'lucide-react';

interface NavbarProps {
  title: string;
  subtitle?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title, subtitle }) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 px-8 flex items-center justify-between shrink-0">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 leading-tight">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        {/* Cloud Status Badges */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 text-xs font-medium">
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span>MongoDB Atlas Connected</span>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-sky-50 text-sky-800 rounded-full border border-sky-200 text-xs font-medium">
          <Cloud className="w-3.5 h-3.5 text-sky-600" />
          <span>Cloudinary Active</span>
        </div>

        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#6B1D2F] bg-[#6B1D2F]/5 hover:bg-[#6B1D2F]/10 rounded-lg border border-[#6B1D2F]/20 transition-colors"
        >
          <span>View Website</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </header>
  );
};

