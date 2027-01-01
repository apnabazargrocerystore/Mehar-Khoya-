import React from 'react';
import { Phone, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { navigate, settings } = useStore();

  return (
    <footer className="no-print bg-gradient-to-b from-[#FFF2F7] via-[#FCE7EF] to-[#FFF6F9] border-t border-[#F0C8D7] pb-20 lg:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col items-center text-center gap-4">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="cursor-pointer focus:outline-none"
        >
          <span className="hidden sm:inline-flex">
            <BrandLogo logoUrl={settings.logoUrl} size={82} variant="dark" />
          </span>
          <span className="inline-flex sm:hidden">
            <BrandLogo logoUrl={settings.logoUrl} size={66} variant="dark" />
          </span>
        </button>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#6B4A58]">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin className="w-3.5 h-3.5 text-[#D4145A]" />
            <span>Near CNG Pump, Bypass Road, Mehar, Sindh</span>
          </span>
          <span className="text-[#D99BB3]" aria-hidden="true">•</span>
          <span className="font-semibold text-[#1B4A2E]">
            Mehar Khoya Special · Online Delivery {settings.localTransportFee === 0 ? 'FREE' : `Rs. ${settings.localTransportFee}`} · TCS Rs. {settings.tcsFee}/kg
          </span>
          <span className="text-[#D99BB3]" aria-hidden="true">•</span>
          <a
            href="https://meharkhoya.online"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#B8104E] hover:underline"
          >
            Meharkhoya.online
          </a>
        </div>

        <a
          href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white hover:bg-[#D4145A] text-[#B8104E] hover:text-white border border-[#ECC2D3] text-sm font-bold shadow-[0_3px_12px_rgba(212,20,90,0.08)] transition-colors tabular-nums"
        >
          <Phone className="w-4 h-4 shrink-0" />
          <span>{settings.phone}</span>
        </a>
      </div>
    </footer>
  );
};
