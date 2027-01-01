import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  Home,
  LayoutGrid,
  ShieldCheck,
  MessageCircle,
  Phone,
  MapPin,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppChatUrl } from '../data/defaults';
import { BrandLogo } from './BrandLogo';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    cartCount,
    settings,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => {
        if (!prev && y > 80) return true;
        if (prev && y < 20) return false;
        return prev;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const quickNavItems = [
    { label: 'Home', icon: Home, target: { page: 'home' } as const, active: route.page === 'home' },
    {
      label: 'Products',
      icon: LayoutGrid,
      target: { page: 'shop' } as const,
      active: route.page === 'shop' || route.page === 'khoya' || route.page === 'mehndi',
    },
    {
      label: 'Cart',
      icon: ShoppingBag,
      target: { page: 'cart' } as const,
      active: route.page === 'cart' || route.page === 'checkout',
      badge: cartCount,
    },
    {
      label: 'Info',
      icon: ShieldCheck,
      target: { page: 'guide' } as const,
      active:
        route.page === 'guide' ||
        route.page === 'about' ||
        route.page === 'contact' ||
        route.page === 'faq',
    },
  ];

  const whatsappUrl = buildWhatsAppChatUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum, I want to place an order.',
  );

  return (
    <>
      {/* Slim announcement bar */}
      <div className="no-print bg-[#1B4A2E] text-[#FFFDF6] text-[11px] sm:text-xs py-1.5 px-4 text-center tracking-wide">
        <p className="truncate font-medium">
          {settings.announcementText || 'Mehar Khoya Special · Online Delivery FREE · TCS Rs. 250/kg'}
        </p>
      </div>

      {/* Pure centered logo-only header at top; compacts to left-aligned logo + details on scroll */}
      <header
        className={`no-print sticky top-0 z-40 bg-white border-b border-[#EFE3CE] transition-all duration-300 ease-out ${
          scrolled
            ? 'shadow-[0_4px_16px_rgba(27,74,46,0.09)]'
            : 'shadow-[0_2px_12px_rgba(32,37,31,0.04)]'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-3.5 sm:px-6 flex items-center transition-all duration-300 ease-out ${
            scrolled
              ? 'py-1.5 justify-between gap-2'
              : 'py-2.5 sm:py-3 justify-center'
          }`}
        >
          {/* Logo: big & centered at top, smaller & left-aligned on scroll */}
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            aria-label="Meher Special Khoya Home"
            className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B7B32] rounded-xl flex items-center shrink-0 transition-all duration-300 ease-out"
          >
            {scrolled ? (
              <>
                <span className="hidden sm:inline-flex items-center">
                  <BrandLogo logoUrl={settings.logoUrl} size={42} />
                </span>
                <span className="inline-flex sm:hidden items-center">
                  <BrandLogo logoUrl={settings.logoUrl} size={36} />
                </span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline-flex items-center justify-center">
                  <BrandLogo logoUrl={settings.logoUrl} size={78} />
                </span>
                <span className="inline-flex sm:hidden items-center justify-center">
                  <BrandLogo logoUrl={settings.logoUrl} size={64} />
                </span>
              </>
            )}
          </button>

          {/* Compact details shown on right side ONLY when scrolled */}
          {scrolled && (
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="hidden md:flex items-center gap-2.5 text-[11px] text-[#5C6B61]">
                <span className="inline-flex items-center gap-1 font-medium whitespace-nowrap">
                  <MapPin className="w-3.5 h-3.5 text-[#C9A45C]" />
                  Mehar, Sindh
                </span>
                <span className="text-[#D9C6A0]" aria-hidden="true">•</span>
                <span className="font-semibold text-[#13602F] whitespace-nowrap">
                  Online Delivery {settings.localTransportFee === 0 ? 'FREE' : `Rs. ${settings.localTransportFee}`} · TCS Rs. {settings.tcsFee}/kg
                </span>
              </div>

              <a
                href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
                className="inline-flex flex-col sm:flex-row items-end sm:items-center sm:gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#EEF6F1] hover:bg-[#1B4A2E] text-[#1B4A2E] hover:text-white border border-[#CBE2D2] transition-colors shrink-0"
              >
                <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold tabular-nums leading-tight">
                  <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  {settings.phone}
                </span>
                <span className="sm:hidden text-[9px] font-semibold text-[#13602F] leading-none">
                  Mehar · Free Delivery
                </span>
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Fixed Bottom Navigation (Mobile full bar, Desktop clean centered pill bar) */}
      <nav
        aria-label="Quick navigation"
        className="no-print fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F0DFE5] shadow-[0_-4px_20px_rgba(32,37,31,0.06)] lg:bottom-4 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:border lg:border-[#E7D8BA] lg:rounded-full lg:px-3 lg:shadow-[0_10px_30px_rgba(27,74,46,0.14)]"
      >
        <div className="grid grid-cols-5 h-16 px-1 lg:flex lg:items-center lg:gap-1.5 lg:h-14">
          {quickNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.target)}
                className="relative flex flex-col lg:flex-row items-center justify-center gap-0.5 lg:gap-2 lg:px-4 lg:py-2 lg:rounded-full cursor-pointer transition-colors"
              >
                <span
                  className={`relative px-3.5 py-1 lg:px-2 lg:py-1 rounded-full transition-colors ${
                    item.active
                      ? 'bg-[#D4145A] text-white'
                      : 'text-[#5C6B61]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={item.active ? 2.2 : 1.8} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`absolute -top-1 -right-0.5 min-w-[16px] h-4 px-1 text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums ${
                        item.active
                          ? 'bg-[#1B4A2E] text-white'
                          : 'bg-[#D4145A] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10px] lg:text-xs leading-none font-medium whitespace-nowrap ${
                    item.active ? 'text-[#D4145A] font-semibold' : 'text-[#5C6B61]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="relative flex flex-col lg:flex-row items-center justify-center gap-0.5 lg:gap-1.5 lg:px-4 lg:py-2 lg:rounded-full cursor-pointer"
          >
            <span className="relative px-3.5 py-1 lg:p-1 rounded-full bg-[#25D366]/15 text-[#128C4B]">
              <MessageCircle className="w-[18px] h-[18px]" strokeWidth={2.1} />
            </span>
            <span className="text-[10px] lg:text-xs leading-none font-semibold text-[#128C4B] whitespace-nowrap">
              WhatsApp
            </span>
          </a>
        </div>
      </nav>
    </>
  );
};
