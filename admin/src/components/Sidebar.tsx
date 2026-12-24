import React, { useEffect, useState } from 'react';
import { adminFetch, API_BASE_URL } from '../services/adminApi';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  ShoppingBag,
  ClipboardList,
  Settings,
  ExternalLink,
  Sparkles,
  X,
  BookOpen,
  Activity
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const [pendingCount, setPendingCount] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => void adminFetch(`${API_BASE_URL}/admin/stats`).then((response) => response.json()).then((json) => { if (active) setPendingCount(Number(json.data?.pendingOrders) || 0); }).catch(() => undefined);
    load(); const timer = window.setInterval(load, 30000); window.addEventListener('focus', load);
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', load); };
  }, []);
  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-xs transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 min-h-screen fixed lg:static inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#6B1D2F] text-white flex items-center justify-center font-serif text-lg font-bold shadow-xs">
              K
            </div>
            <div>
              <h1 className="font-serif text-base font-semibold text-gray-900 tracking-wide leading-none">
                KYRAA
              </h1>
              <span className="text-[10px] tracking-widest text-[#c5a880] uppercase font-medium">
                Admin Console
              </span>
            </div>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 lg:hidden"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
            Management
          </div>

          <NavLink
            to="/"
            end
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6B1D2F] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`
            }
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Dashboard
          </NavLink>

          <NavLink
            to="/categories"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6B1D2F] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`
            }
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Categories</span>
          </NavLink>

          <NavLink
            to="/banners"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6B1D2F] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`
            }
          >
            <Sparkles className="w-4 h-4 shrink-0 text-[#c5a880]" />
            <span>Banners</span>
            <span className="ml-auto text-[10px] bg-sky-100 text-sky-800 font-semibold px-2 py-0.5 rounded-full">
              Hero
            </span>
          </NavLink>

          <NavLink
            to="/products"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6B1D2F] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`
            }
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Products</span>
            <span className="ml-auto text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
              Dresses
            </span>
          </NavLink>

          <NavLink to="/orders" end onClick={() => onClose?.()} className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#6B1D2F] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}>
            <ClipboardList className="w-4 h-4 shrink-0" /><span>Orders</span>{pendingCount>0&&<span className="ml-auto rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">{pendingCount}</span>}
          </NavLink>
          <NavLink to="/orders/completed" onClick={() => onClose?.()} className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#6B1D2F] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}><ClipboardList className="w-4 h-4 shrink-0"/><span>Completed Orders</span></NavLink>
          <NavLink to="/orders/cancelled" onClick={() => onClose?.()} className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#6B1D2F] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}><ClipboardList className="w-4 h-4 shrink-0"/><span>Cancelled Orders</span></NavLink>
          <NavLink to="/diaries" onClick={() => onClose?.()} className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#6B1D2F] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}><BookOpen className="w-4 h-4 shrink-0"/><span>Kyraa Diaries</span></NavLink>
          <NavLink to="/activity" onClick={() => onClose?.()} className={({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#6B1D2F] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'}`}><Activity className="w-4 h-4 shrink-0"/><span>Activity</span></NavLink>
          <div className="px-3 pt-6 pb-1 text-[11px] font-semibold tracking-wider text-gray-400 uppercase">
            System
          </div>

          <NavLink
            to="/settings"
            onClick={() => onClose && onClose()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#6B1D2F] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`
            }
          >
            <Settings className="w-4 h-4 shrink-0" />
            Settings
          </NavLink>
        </nav>

        {/* Storefront Link Footer */}
        <div className="p-4 border-t border-gray-100">
          <a
            href="https://kyraastyle.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full px-3.5 py-2.5 text-xs font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors group"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a880]" />
              Live Customer Store
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-700" />
          </a>
        </div>
      </aside>
    </>
  );
};
