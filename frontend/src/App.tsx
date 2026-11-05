import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { CartDrawer } from './components/cart/CartDrawer';
import { ScrollToTop } from './components/common/ScrollToTop';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <CartProvider>
        <ScrollToTop />
        <CartDrawer />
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
      </CartProvider>
    </BrowserRouter>
  );
};

export default App;
