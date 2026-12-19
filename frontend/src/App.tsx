import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/cart/CartDrawer';
import { ScrollToTop } from './components/common/ScrollToTop';
import { HomePage } from './pages/HomePage';

const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((module) => ({ default: module.CategoryPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage }))
);

export const AppRoutes: React.FC = () => {
  return (
    <CartProvider>
      <ScrollToTop />
      <CartDrawer />
      <Suspense fallback={<div className="min-h-screen bg-white" />}>
        <Routes>
          {/* 1. Preserved Homepage */}
          <Route path="/" element={<HomePage />} />

          {/* 2. Category Listing Routes */}
          <Route path="/collection/women/:category" element={<CategoryPage />} />

          {/* Also support shorthand or alternate category paths */}
          <Route path="/women/:category" element={<CategoryPage />} />
          <Route path="/category/:category" element={<CategoryPage />} />

          {/* 3. Product Detail Routes */}
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/collection/women/:category/:slug" element={<ProductDetailPage />} />

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </CartProvider>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
