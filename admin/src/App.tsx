import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { ADMIN_TOKEN_KEY, ADMIN_UNAUTHORIZED_EVENT } from './services/adminApi';
import { DashboardPage } from './pages/DashboardPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { BannersPage } from './pages/BannersPage';
import { ProductsPage } from './pages/ProductsPage';
import { SettingsPage } from './pages/SettingsPage';
import { OrdersPage } from './pages/OrdersPage';
import { DiariesPage, DiaryEditorPage } from './pages/DiariesPage';
import { ActivityPage } from './pages/ActivityPage';
import { BackButton } from './components/BackButton';

const AdminManagement: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(() => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));
  useEffect(() => {
    const onUnauthorized = () => setAuthenticated(false);
    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);
  if (!authenticated) return <LoginPage onSignedIn={() => setAuthenticated(true)} />;
  return <div className="flex min-h-screen bg-gray-50 text-gray-900 font-sans relative"><Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} /><div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden"><Navbar title="KYRAA Atelier Management" subtitle="Category, Banner & Dress Inventory Control" onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} /><main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"><BackButton /><Routes><Route path="/" element={<DashboardPage />} /><Route path="/categories" element={<CategoriesPage />} /><Route path="/banners" element={<BannersPage />} /><Route path="/products" element={<ProductsPage />} /><Route path="/orders" element={<OrdersPage />} /><Route path="/orders/completed" element={<OrdersPage mode="completed" />} /><Route path="/orders/cancelled" element={<OrdersPage mode="cancelled" />} /><Route path="/diaries" element={<DiariesPage />} /><Route path="/diaries/new" element={<DiaryEditorPage />} /><Route path="/diaries/:id/edit" element={<DiaryEditorPage />} /><Route path="/activity" element={<ActivityPage />} /><Route path="/settings" element={<SettingsPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></main></div></div>;
};

export const App: React.FC = () => <BrowserRouter><AdminManagement /></BrowserRouter>;
export default App;

