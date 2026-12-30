/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { LaunchSplash } from './components/LaunchSplash';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AboutPage, ContactPage, FaqPage, PolicyPage } from './pages/InfoPages';
import { AuthPage, MyOrdersPage, ProfilePage } from './pages/AccountPages';
import { SplashScreenPage, OnboardingPage } from './pages/SplashOnboardingPages';
import { AddressesPage, NotificationsPage, WishlistPage } from './pages/AccountExtrasPages';
import { StoreGuidePage } from './pages/StoreGuidePage';
import { AdminDashboard } from './pages/AdminDashboard';

const ToastBanner: React.FC = () => {
  const { toast } = useStore();
  if (!toast) return null;

  const toneStyles =
    toast.tone === 'error'
      ? 'bg-red-800 text-white'
      : toast.tone === 'info'
        ? 'bg-[#20251F] text-[#FFFDF6]'
        : 'bg-[#245B3A] text-[#FFFDF6]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-lg max-w-[92vw] text-center ${toneStyles}`}
    >
      {toast.message}
    </div>
  );
};

const StorefrontRouter: React.FC = () => {
  const { route } = useStore();

  // Pure full-screen views for Splash & Onboarding (Screens 01 & 02)
  if (route.page === 'splash') {
    return (
      <>
        <SplashScreenPage />
        <ToastBanner />
      </>
    );
  }
  if (route.page === 'onboarding') {
    return (
      <>
        <OnboardingPage />
        <ToastBanner />
      </>
    );
  }

  let content: React.ReactNode;
  switch (route.page) {
    case 'home':
      content = <HomePage />;
      break;
    case 'shop':
      content = <CatalogPage mode="all" initialQuery={route.query} />;
      break;
    case 'khoya':
      content = <CatalogPage mode="khoya" />;
      break;
    case 'mehndi':
      content = <CatalogPage mode="mehndi" />;
      break;
    case 'product':
      content = <ProductDetailPage slug={route.slug} />;
      break;
    case 'cart':
      content = <CartPage />;
      break;
    case 'checkout':
      content = <CheckoutPage />;
      break;
    case 'order-success':
      content = <OrderSuccessPage orderId={route.orderId} />;
      break;
    case 'track-order':
      content = <TrackOrderPage initialOrderId={route.orderId} />;
      break;
    case 'about':
      content = <AboutPage />;
      break;
    case 'contact':
      content = <ContactPage />;
      break;
    case 'faq':
      content = <FaqPage />;
      break;
    case 'privacy':
      content = <PolicyPage type="privacy" />;
      break;
    case 'terms':
      content = <PolicyPage type="terms" />;
      break;
    case 'returns':
      content = <PolicyPage type="returns" />;
      break;
    case 'login':
      content = <AuthPage mode="login" />;
      break;
    case 'register':
      content = <AuthPage mode="register" />;
      break;
    case 'profile':
      content = <ProfilePage />;
      break;
    case 'wishlist':
      content = <WishlistPage />;
      break;
    case 'addresses':
      content = <AddressesPage />;
      break;
    case 'notifications':
      content = <NotificationsPage />;
      break;
    case 'my-orders':
      content = <MyOrdersPage />;
      break;
    case 'guide':
      content = <StoreGuidePage />;
      break;
    case 'admin':
      content = <AdminDashboard />;
      break;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF6] text-[#20251F]">
      <LaunchSplash />
      <Header />
      <main className="flex-1 pb-20 lg:pb-0">{content}</main>
      <Footer />
      <CartDrawer />
      <WhatsAppOrderModal />
      <WhatsAppFloat />
      <ToastBanner />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
