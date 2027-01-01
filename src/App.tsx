/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { LaunchSplash } from './components/LaunchSplash';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary & admin pages so the initial Home Page bundle loads fast
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })),
);
const OrderSuccessPage = lazy(() =>
  import('./pages/OrderSuccessPage').then((m) => ({ default: m.OrderSuccessPage })),
);
const TrackOrderPage = lazy(() =>
  import('./pages/TrackOrderPage').then((m) => ({ default: m.TrackOrderPage })),
);
const AboutPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.ContactPage })),
);
const FaqPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.FaqPage })),
);
const PolicyPage = lazy(() =>
  import('./pages/InfoPages').then((m) => ({ default: m.PolicyPage })),
);
const AuthPage = lazy(() =>
  import('./pages/AccountPages').then((m) => ({ default: m.AuthPage })),
);
const MyOrdersPage = lazy(() =>
  import('./pages/AccountPages').then((m) => ({ default: m.MyOrdersPage })),
);
const ProfilePage = lazy(() =>
  import('./pages/AccountPages').then((m) => ({ default: m.ProfilePage })),
);
const SplashScreenPage = lazy(() =>
  import('./pages/SplashOnboardingPages').then((m) => ({ default: m.SplashScreenPage })),
);
const OnboardingPage = lazy(() =>
  import('./pages/SplashOnboardingPages').then((m) => ({ default: m.OnboardingPage })),
);
const AddressesPage = lazy(() =>
  import('./pages/AccountExtrasPages').then((m) => ({ default: m.AddressesPage })),
);
const NotificationsPage = lazy(() =>
  import('./pages/AccountExtrasPages').then((m) => ({ default: m.NotificationsPage })),
);
const WishlistPage = lazy(() =>
  import('./pages/AccountExtrasPages').then((m) => ({ default: m.WishlistPage })),
);
const StoreGuidePage = lazy(() =>
  import('./pages/StoreGuidePage').then((m) => ({ default: m.StoreGuidePage })),
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
);

const PageLoader: React.FC = () => (
  <div className="min-h-[50vh] flex items-center justify-center px-4 py-16">
    <div className="w-8 h-8 rounded-full border-2 border-[#E5D3AD] border-t-[#16734A] animate-spin" />
  </div>
);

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
        <Suspense fallback={<PageLoader />}>
          <SplashScreenPage />
        </Suspense>
        <ToastBanner />
      </>
    );
  }
  if (route.page === 'onboarding') {
    return (
      <>
        <Suspense fallback={<PageLoader />}>
          <OnboardingPage />
        </Suspense>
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
      <main className="flex-1 pb-20 lg:pb-0">
        <Suspense fallback={<PageLoader />}>{content}</Suspense>
      </main>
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
