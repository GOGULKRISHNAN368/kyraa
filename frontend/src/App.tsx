import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { AuthModalProvider } from './context/AuthModalContext';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { ProtectedCheckoutRoute } from './components/checkout/ProtectedCheckoutRoute';
import { FavoritesProvider } from './context/FavoritesContext';
import { ScrollToTop } from './components/common/ScrollToTop';
import { StoreWakeNotice } from './components/StoreWakeNotice';
import { HomePage } from './pages/HomePage';

const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((module) => ({ default: module.CategoryPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage }))
);
const BagPage = lazy(() => import('./pages/BagPage').then((module) => ({ default: module.BagPage })));
const AuthPage = lazy(() => import('./pages/AuthPage').then((module) => ({ default: module.AuthPage })));
const CheckoutDetailsPage = lazy(() => import('./pages/CheckoutDetailsPage'));
const CheckoutPaymentPage = lazy(() => import('./pages/CheckoutPaymentPage'));
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'));
const OrderFailurePage = lazy(() => import('./pages/OrderFailurePage'));
const OrdersPage = lazy(() => import('./pages/AccountPages').then((module) => ({ default: module.OrdersPage })));
const OrderDetailPage = lazy(() => import('./pages/AccountPages').then((module) => ({ default: module.OrderDetailPage })));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage').then((module) => ({ default: module.FavoritesPage })));
const SavedAddressesPage = lazy(() => import('./pages/AccountPages').then((module) => ({ default: module.SavedAddressesPage })));
const StoreInfoPage = lazy(() => import('./pages/StoreInfoPage').then((module) => ({ default: module.StoreInfoPage })));
const CustomerCarePage = lazy(() => import('./pages/CustomerCarePage').then((module) => ({ default: module.CustomerCarePage })));

export const AppRoutes: React.FC = () => {
  return (
    <AuthProvider>
      <FavoritesProvider>
      <CartProvider>
        <AuthModalProvider>
        <ScrollToTop />
        <StoreWakeNotice />
        <CartDrawer />
        <AuthModal />
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          <Routes>
          {/* 1. Preserved Homepage */}
          <Route path="/" element={<HomePage />} />

          {/* 2. Category Listing Routes */}
          <Route path="/collection/women/sale" element={<CategoryPage />} />
          <Route path="/collection/women/:category" element={<CategoryPage />} />
          <Route path="/occasion/:occasion" element={<CategoryPage occasionPage />} />

          {/* Also support shorthand or alternate category paths */}
          <Route path="/women/:category" element={<CategoryPage />} />
          <Route path="/category/:category" element={<CategoryPage />} />

          {/* 3. Product Detail Routes */}
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/collection/women/:category/:slug" element={<ProductDetailPage />} />

          <Route path="/bag" element={<BagPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/orders" element={<ProtectedCheckoutRoute><OrdersPage /></ProtectedCheckoutRoute>} />
          <Route path="/orders/:id" element={<ProtectedCheckoutRoute><OrderDetailPage /></ProtectedCheckoutRoute>} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/about-us" element={<StoreInfoPage />} />
          <Route path="/careers" element={<StoreInfoPage />} />
          <Route path="/events" element={<StoreInfoPage />} />
          <Route path="/press" element={<StoreInfoPage />} />
          <Route path="/magazine" element={<StoreInfoPage />} />
          <Route path="/contact-us" element={<CustomerCarePage />} />
          <Route path="/shipping-delivery" element={<CustomerCarePage />} />
          <Route path="/returns-exchanges" element={<CustomerCarePage />} />
          <Route path="/faqs" element={<CustomerCarePage />} />
          <Route path="/privacy-policy" element={<CustomerCarePage />} />
          <Route path="/terms-conditions" element={<CustomerCarePage />} />
          <Route path="/designers" element={<StoreInfoPage />} />
          <Route path="/designers/:slug" element={<StoreInfoPage />} />
          <Route path="/addresses" element={<ProtectedCheckoutRoute><SavedAddressesPage /></ProtectedCheckoutRoute>} />
          <Route
            path="/checkout/address"
            element={<ProtectedCheckoutRoute requireBag><CheckoutDetailsPage /></ProtectedCheckoutRoute>}
          />
          <Route
            path="/checkout/details"
            element={
              <ProtectedCheckoutRoute requireBag>
                <CheckoutDetailsPage />
              </ProtectedCheckoutRoute>
            }
          />
          <Route
            path="/checkout/payment"
            element={
              <ProtectedCheckoutRoute requireBag>
                <CheckoutPaymentPage />
              </ProtectedCheckoutRoute>
            }
          />
          <Route
            path="/order-success/:orderId"
            element={
              <ProtectedCheckoutRoute>
                <OrderSuccessPage />
              </ProtectedCheckoutRoute>
            }
          />
          <Route
            path="/order-failed/:orderId"
            element={
              <ProtectedCheckoutRoute>
                <OrderFailurePage />
              </ProtectedCheckoutRoute>
            }
          />
          <Route
            path="/payment/cashfree/return/:orderId"
            element={
              <ProtectedCheckoutRoute>
                <OrderFailurePage />
              </ProtectedCheckoutRoute>
            }
          />

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        </AuthModalProvider>
      </CartProvider>
      </FavoritesProvider>
    </AuthProvider>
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
