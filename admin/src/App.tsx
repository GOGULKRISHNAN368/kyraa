import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { DashboardPage } from './pages/DashboardPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { BannersPage } from './pages/BannersPage';
import { ProductsPage } from './pages/ProductsPage';
import { SettingsPage } from './pages/SettingsPage';
import { OrdersPage } from './pages/OrdersPage';
import { UsersPage } from './pages/UsersPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { getAdminToken } from './services/adminSession';

const AdminManagement: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return <div className="flex min-h-screen bg-gray-50 text-gray-900 font-sans relative"><Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} /><div className="flex-1 flex flex-col min-w-0 w-full overflow-x-hidden"><Navbar title="KYRAA Atelier Management" subtitle="Category, Banner & Dress Inventory Control" onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} /><main className="flex-1 overflow-y-auto"><Routes><Route path="/" element={<DashboardPage />} /><Route path="/categories" element={<CategoriesPage />} /><Route path="/banners" element={<BannersPage />} /><Route path="/products" element={<ProductsPage />} /><Route path="/orders" element={<OrdersPage />} /><Route path="/users" element={<UsersPage />} /><Route path="/settings" element={<SettingsPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></main></div></div>;
};

const AdminGate: React.FC = () => getAdminToken() ? <AdminManagement /> : <Navigate to="/login" replace />;

export const App: React.FC = () => <BrowserRouter><Routes><Route path="/login" element={getAdminToken() ? <Navigate to="/" replace /> : <AdminLoginPage />} /><Route path="/*" element={<AdminGate />} /></Routes></BrowserRouter>;
export default App;
